import type { VoiceLang } from '../services/audioService.ts';
import { NUMBER_LESSONS } from './numbers.ts';

export interface VoiceLine {
  /** 朗读文本（预录音频缺失时交给浏览器 TTS 兜底） */
  text: string;
  /** 预录音频路径，文件由 scripts/generate-audio.mjs 生成 */
  clip: string;
}

function clipPath(lang: VoiceLang, name: string): string {
  return `/assets/audio/${lang}/${name}.mp3`;
}

function lessonOf(num: number) {
  return NUMBER_LESSONS.find((item) => item.id === num) ?? NUMBER_LESSONS[0];
}

/** 首页欢迎语 */
export function homeWelcomeLine(lang: VoiceLang): VoiceLine {
  return {
    text:
      lang === 'en-US'
        ? 'Welcome to Number Garden!'
        : '欢迎来到数字花园！我们一起玩吧！',
    clip: clipPath(lang, 'home-welcome'),
  };
}

/** 数字单词：一 / One …… 十 / Ten */
export function numberWordLine(num: number, lang: VoiceLang): VoiceLine {
  const lesson = lessonOf(num);
  return {
    text: lang === 'en-US' ? lesson.en : lesson.zh,
    clip: clipPath(lang, `number-${lesson.id}`),
  };
}

/** 认识数字：点大数字卡片时念「数字三」 */
export function learnNumberLine(num: number): VoiceLine {
  const lesson = lessonOf(num);
  return {
    text: `数字${lesson.zh}`,
    clip: clipPath('zh-CN', `learn-number-${lesson.id}`),
  };
}

/** 认识数字：中文 / 英文整句 */
export function learnSentenceLine(num: number, lang: VoiceLang): VoiceLine {
  const lesson = lessonOf(num);
  return {
    text:
      lang === 'en-US'
        ? `${lesson.en}! ${lesson.enPhrase}`
        : `${lesson.zh}，${lesson.zhPhrase}`,
    clip: clipPath(lang, `learn-sentence-${lesson.id}`),
  };
}

/** 快乐数数：开场引导 */
export function countingIntroLine(num: number, lang: VoiceLang): VoiceLine {
  const lesson = lessonOf(num);
  return {
    text:
      lang === 'en-US'
        ? `Let's count the ${lesson.object.nameEnPlural}!`
        : `${lesson.object.nameZh}出来玩啦，我们一起数一数吧！`,
    clip: clipPath(lang, `counting-intro-${lesson.id}`),
  };
}

/** 快乐数数：全部点完后的庆祝语 */
export function countingDoneLine(num: number, lang: VoiceLang): VoiceLine {
  const lesson = lessonOf(num);
  return {
    text:
      lang === 'en-US'
        ? `Great job! ${lesson.enPhrase}!`
        : `太棒了！一共有${lesson.zh}${lesson.object.unitZh}${lesson.object.nameZh}！`,
    clip: clipPath(lang, `counting-done-${lesson.id}`),
  };
}

/** 寻找数字：提问 / 答对 / 再听一次 */
export function huntLine(
  kind: 'prompt' | 'correct' | 'retry',
  num: number,
  lang: VoiceLang
): VoiceLine {
  const lesson = lessonOf(num);
  const text =
    kind === 'prompt'
      ? lang === 'en-US'
        ? `Baby, can you find number ${lesson.en}?`
        : `宝宝，请找到数字${lesson.zh}！`
      : kind === 'correct'
        ? lang === 'en-US'
          ? `Awesome! That is ${lesson.en}!`
          : `太棒了！这就是数字${lesson.zh}！`
        : lang === 'en-US'
          ? `Let's listen again! Find number ${lesson.en}.`
          : `我们再听一次吧，找数字${lesson.zh}！`;

  return {
    text,
    clip: clipPath(lang, `hunt-${kind}-${lesson.id}`),
  };
}

/** 数字拼图：引导语 */
export function puzzlePromptLine(num: number, lang: VoiceLang): VoiceLine {
  const lesson = lessonOf(num);
  return {
    text:
      lang === 'en-US'
        ? `Tap the pieces to build number ${lesson.en}!`
        : `点一点下面的碎片，拼出数字${lesson.zh}吧！`,
    clip: clipPath(lang, `puzzle-prompt-${lesson.id}`),
  };
}

/** 数字拼图：拼好后的庆祝语 */
export function puzzleDoneLine(num: number, lang: VoiceLang): VoiceLine {
  const lesson = lessonOf(num);
  return {
    text:
      lang === 'en-US'
        ? `Yay! Number ${lesson.en}! ${lesson.enPhrase}!`
        : `拼好啦！这是数字${lesson.zh}，${lesson.zhPhrase}！`,
    clip: clipPath(lang, `puzzle-done-${lesson.id}`),
  };
}

export interface VoiceClipSpec {
  lang: VoiceLang;
  clip: string;
  text: string;
}

/** 需要生成的全部预录音频清单（App 与音频生成脚本共用） */
export function getAllVoiceClips(): VoiceClipSpec[] {
  const langs: VoiceLang[] = ['zh-CN', 'en-US'];
  const clips: VoiceClipSpec[] = [];

  const push = (lang: VoiceLang, line: VoiceLine) => {
    clips.push({ lang, clip: line.clip, text: line.text });
  };

  for (const lang of langs) push(lang, homeWelcomeLine(lang));

  for (const lesson of NUMBER_LESSONS) {
    for (const lang of langs) {
      push(lang, numberWordLine(lesson.id, lang));
      push(lang, learnSentenceLine(lesson.id, lang));
      push(lang, countingIntroLine(lesson.id, lang));
      push(lang, countingDoneLine(lesson.id, lang));
      push(lang, huntLine('prompt', lesson.id, lang));
      push(lang, huntLine('correct', lesson.id, lang));
      push(lang, huntLine('retry', lesson.id, lang));
      push(lang, puzzlePromptLine(lesson.id, lang));
      push(lang, puzzleDoneLine(lesson.id, lang));
    }
    push('zh-CN', learnNumberLine(lesson.id));
  }

  return clips;
}
