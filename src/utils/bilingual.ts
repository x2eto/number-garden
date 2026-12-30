import type { VoiceLang } from '../services/audioService';

export interface BilingualText {
  main: string;
  sub: string;
}

/**
 * 按当前语音语言返回「主语言 + 辅助语言」两行文本：
 * 中文模式下 main 为中文、sub 为英文；英文模式下相反。
 */
export function bilingual(lang: VoiceLang, zh: string, en: string): BilingualText {
  return lang === 'en-US' ? { main: en, sub: zh } : { main: zh, sub: en };
}
