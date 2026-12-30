export type VoiceLang = 'zh-CN' | 'en-US';
export type SoundEffectType = 'click' | 'pop' | 'correct' | 'celebrate' | 'tryAgain';

/** 2 个采样的静音 WAV，用于在用户手势内“解锁”iOS 的共享音频元素 */
const SILENT_WAV =
  'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';

class AudioService {
  private ctx: AudioContext | null = null;
  /** 全局共享的语音播放器：首次在用户手势内播放静音后，后续异步 play() 才能被 iOS 放行 */
  private player: HTMLAudioElement | null = null;
  private playerPrimed = false;
  private currentAudio: HTMLAudioElement | null = null;
  private soundEnabled = true;
  /**
   * 优先播放 public/assets/audio 下的预录神经语音（由 scripts/generate-audio.mjs 生成），
   * 音频缺失或加载失败时自动回退至 Web Speech API。
   */
  private preferPreRecorded = true;

  /** 每次发起或停止语音时自增，用于丢弃已经过期的异步回调 */
  private voiceSession = 0;
  /** 当前语音结束（播完 / 被打断 / 出错）时调用，用于结算 playVoice 的 Promise */
  private settleCurrentVoice: (() => void) | null = null;

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    if (!enabled) {
      this.stopVoice();
    }
  }

  /** 当前是否有语音正在播报（用于决定能否切换题目而不打断播报） */
  public get isSpeaking(): boolean {
    return this.settleCurrentVoice !== null;
  }

  private getPlayer(): HTMLAudioElement {
    if (!this.player) {
      const audio = new Audio();
      audio.preload = 'auto';
      this.player = audio;
    }
    return this.player;
  }

  /**
   * 在用户首次触摸屏幕时解锁移动端浏览器的 AudioContext 与音频元素
   */
  public unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    if (!this.playerPrimed) {
      const audio = this.getPlayer();
      audio.src = SILENT_WAV;
      this.playerPrimed = true;
      audio.play().catch((error: unknown) => {
        // 首次调用不在用户手势内会被自动播放策略拦下，重置标记以便下次手势重试；
        // 切换真实语音导致的 AbortError 不算失败，避免把已解锁状态误判为未解锁
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          this.playerPrimed = false;
        }
      });
    }
  }

  public stopVoice() {
    this.voiceSession += 1;

    if (this.currentAudio) {
      this.currentAudio.onended = null;
      this.currentAudio.onerror = null;
      this.currentAudio.onloadedmetadata = null;
      this.currentAudio.pause();
      try {
        this.currentAudio.currentTime = 0;
      } catch {
        // 忽略尚未加载出元数据时的 currentTime 赋值异常
      }
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const settle = this.settleCurrentVoice;
    this.settleCurrentVoice = null;
    settle?.();
  }

  /**
   * 播放语音（自动打断上一条，保证单语音互斥）。
   * 返回的 Promise 在语音自然播完、被下一条语音打断、或播放失败时 resolve，
   * 调用方可借此等待播报结束再切换题目，避免下一句把这一句掐断。
   */
  public playVoice(
    text: string,
    lang: VoiceLang,
    preRecordedUrl?: string
  ): Promise<void> {
    if (!this.soundEnabled) return Promise.resolve();
    this.unlock();
    this.stopVoice();

    const session = this.voiceSession;

    return new Promise<void>((resolve) => {
      let settled = false;
      let safetyTimer: ReturnType<typeof setTimeout> | undefined;

      const armSafety = (ms: number) => {
        if (safetyTimer !== undefined) clearTimeout(safetyTimer);
        safetyTimer = setTimeout(settle, ms);
      };

      const settle = () => {
        if (settled) return;
        settled = true;
        if (safetyTimer !== undefined) clearTimeout(safetyTimer);
        if (this.currentAudio) {
          this.currentAudio.onloadedmetadata = null;
        }
        if (this.settleCurrentVoice === settle) {
          this.settleCurrentVoice = null;
        }
        resolve();
      };
      this.settleCurrentVoice = settle;

      // 兜底：部分浏览器（尤其 iOS Safari）可能不触发 onend，按文本长度估算上限
      const charMs = lang === 'zh-CN' ? 320 : 90;
      armSafety(Math.min(15000, Math.max(2500, text.length * charMs + 2000)));

      if (this.preferPreRecorded && preRecordedUrl) {
        const audio = this.getPlayer();
        this.currentAudio = audio;
        audio.onloadedmetadata = () => {
          if (settled || session !== this.voiceSession) return;
          if (Number.isFinite(audio.duration) && audio.duration > 0) {
            armSafety(audio.duration * 1000 + 2500);
          }
        };
        audio.onended = settle;
        audio.onerror = () => {
          if (settled || session !== this.voiceSession) return;
          this.speakWithTTS(text, lang, settle, session);
        };
        audio.src = preRecordedUrl;
        try {
          audio.currentTime = 0;
        } catch {
          // 忽略元数据未就绪时的赋值异常
        }
        audio.play().catch(() => {
          if (settled || session !== this.voiceSession) return;
          this.speakWithTTS(text, lang, settle, session);
        });
        return;
      }

      this.speakWithTTS(text, lang, settle, session);
    });
  }

  private speakWithTTS(
    text: string,
    lang: VoiceLang,
    onFinish: () => void,
    session: number
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onFinish();
      return;
    }

    const synth = window.speechSynthesis;

    const speakNow = () => {
      if (session !== this.voiceSession) return;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      utterance.rate = lang === 'zh-CN' ? 0.9 : 0.86;
      utterance.pitch = 1.1;

      const voices = synth.getVoices();
      const target = lang.toLowerCase();
      const matched =
        voices.find((v) => v.lang.toLowerCase() === target) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(target.slice(0, 2)));
      if (matched) {
        utterance.voice = matched;
      }

      utterance.onend = onFinish;
      utterance.onerror = onFinish;

      // Chrome 在 cancel() 之后同步 speak() 偶尔会吞掉新语音，延后一拍再播
      setTimeout(() => {
        if (session !== this.voiceSession) return;
        if (synth.paused) {
          synth.resume();
        }
        synth.speak(utterance);
      }, 30);
    };

    // 部分浏览器首次进入时 getVoices() 仍为空，需等 voiceschanged 或短暂轮询后再播报
    if (synth.getVoices().length > 0) {
      speakNow();
      return;
    }

    let started = false;
    const startOnce = () => {
      if (started) return;
      started = true;
      synth.removeEventListener('voiceschanged', startOnce);
      speakNow();
    };
    synth.addEventListener('voiceschanged', startOnce);
    setTimeout(startOnce, 800);
  }

  /**
   * 温和的木琴/风铃风格合成音效（避免刺耳电子音）
   */
  public playEffect(type: SoundEffectType) {
    if (!this.soundEnabled) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    if (type === 'click') {
      this.playTone(523.25, now, 0.08, 0.12, 'sine');
    } else if (type === 'pop') {
      this.playTone(587.33, now, 0.06, 0.14, 'sine');
      this.playTone(880, now + 0.04, 0.09, 0.1, 'triangle');
    } else if (type === 'correct') {
      this.playTone(523.25, now, 0.12, 0.15, 'triangle');
      this.playTone(659.25, now + 0.09, 0.14, 0.15, 'triangle');
      this.playTone(783.99, now + 0.18, 0.22, 0.16, 'sine');
    } else if (type === 'celebrate') {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        this.playTone(freq, now + idx * 0.09, 0.22, 0.15, 'triangle');
      });
    } else if (type === 'tryAgain') {
      this.playTone(392.0, now, 0.12, 0.1, 'sine');
      this.playTone(349.23, now + 0.11, 0.15, 0.08, 'sine');
    }
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    volume: number,
    type: OscillatorType
  ) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}

export const audioService = new AudioService();
