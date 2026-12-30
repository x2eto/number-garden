export type VoiceLang = 'zh-CN' | 'en-US';
export type SoundEffectType = 'click' | 'pop' | 'correct' | 'celebrate' | 'tryAgain';

class AudioService {
  private ctx: AudioContext | null = null;
  private currentAudio: HTMLAudioElement | null = null;
  private soundEnabled = true;
  /**
   * 正式版放置真人录音 .mp3 后，可将此开关设为 true，
   * 会优先播放静态音频，加载失败时自动回退至 Web Speech API。
   */
  private preferPreRecorded = false;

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

  /**
   * 在用户首次触摸屏幕时解锁移动端浏览器的 AudioContext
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
  }

  public stopVoice() {
    this.voiceSession += 1;

    if (this.currentAudio) {
      this.currentAudio.onended = null;
      this.currentAudio.onerror = null;
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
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

      const settle = () => {
        if (settled) return;
        settled = true;
        if (safetyTimer !== undefined) clearTimeout(safetyTimer);
        if (this.settleCurrentVoice === settle) {
          this.settleCurrentVoice = null;
        }
        resolve();
      };
      this.settleCurrentVoice = settle;

      // 兜底：部分浏览器（尤其 iOS Safari）可能不触发 onend，按文本长度估算上限
      const charMs = lang === 'zh-CN' ? 320 : 90;
      const safetyMs = Math.min(15000, Math.max(2500, text.length * charMs + 2000));
      safetyTimer = setTimeout(settle, safetyMs);

      if (this.preferPreRecorded && preRecordedUrl) {
        const audio = new Audio(preRecordedUrl);
        this.currentAudio = audio;
        audio.onended = settle;
        audio.onerror = () => {
          if (session !== this.voiceSession) return;
          this.speakWithTTS(text, lang, settle, session);
        };
        audio.play().catch(() => {
          if (session !== this.voiceSession) return;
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
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = lang === 'zh-CN' ? 0.9 : 0.86;
    utterance.pitch = 1.1;

    const voices = synth.getVoices();
    const matched = voices.find((v) =>
      v.lang.toLowerCase().startsWith(lang.toLowerCase().slice(0, 2))
    );
    if (matched) {
      utterance.voice = matched;
    }

    utterance.onend = onFinish;
    utterance.onerror = onFinish;

    // Chrome 在 cancel() 之后同步 speak() 偶尔会吞掉新语音，延后一拍再播
    setTimeout(() => {
      if (session !== this.voiceSession) return;
      synth.speak(utterance);
    }, 30);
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
