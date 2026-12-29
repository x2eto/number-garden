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

  public setSoundEnabled(enabled: boolean) {
    this.soundEnabled = enabled;
    if (!enabled) {
      this.stopVoice();
    }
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
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public playVoice(text: string, lang: VoiceLang, preRecordedUrl?: string) {
    if (!this.soundEnabled) return;
    this.unlock();
    this.stopVoice();

    if (this.preferPreRecorded && preRecordedUrl) {
      const audio = new Audio(preRecordedUrl);
      this.currentAudio = audio;
      audio.play().catch(() => {
        this.speakWithTTS(text, lang);
      });
      return;
    }

    this.speakWithTTS(text, lang);
  }

  private speakWithTTS(text: string, lang: VoiceLang) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = lang === 'zh-CN' ? 0.9 : 0.86;
    utterance.pitch = 1.1;

    const voices = window.speechSynthesis.getVoices();
    const matched = voices.find((v) =>
      v.lang.toLowerCase().startsWith(lang.toLowerCase().slice(0, 2))
    );
    if (matched) {
      utterance.voice = matched;
    }

    window.speechSynthesis.speak(utterance);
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