export type GardenObjectType =
  | 'rabbit'
  | 'duck'
  | 'apple'
  | 'balloon'
  | 'star'
  | 'fish'
  | 'flower'
  | 'butterfly'
  | 'orange'
  | 'candy';

export interface NumberLesson {
  id: number;
  zh: string;
  en: string;
  zhPhrase: string;
  enPhrase: string;
  zhAudio: string;
  enAudio: string;
  accentColor: string;
  cardBg: string;
  object: {
    type: GardenObjectType;
    nameZh: string;
    unitZh: string;
    nameEnSingular: string;
    nameEnPlural: string;
  };
}

export const NUMBER_LESSONS: NumberLesson[] = [
  {
    id: 1,
    zh: '一',
    en: 'One',
    zhPhrase: '一只小兔子',
    enPhrase: 'One little rabbit',
    zhAudio: '/assets/audio/zh-CN/number-1.mp3',
    enAudio: '/assets/audio/en-US/number-1.mp3',
    accentColor: '#FF8A65',
    cardBg: '#FFE8DD',
    object: {
      type: 'rabbit',
      nameZh: '小兔子',
      unitZh: '只',
      nameEnSingular: 'rabbit',
      nameEnPlural: 'rabbits',
    },
  },
  {
    id: 2,
    zh: '二',
    en: 'Two',
    zhPhrase: '两只小鸭子',
    enPhrase: 'Two little ducks',
    zhAudio: '/assets/audio/zh-CN/number-2.mp3',
    enAudio: '/assets/audio/en-US/number-2.mp3',
    accentColor: '#F59E0B',
    cardBg: '#FFF3C4',
    object: {
      type: 'duck',
      nameZh: '小鸭子',
      unitZh: '只',
      nameEnSingular: 'duck',
      nameEnPlural: 'ducks',
    },
  },
  {
    id: 3,
    zh: '三',
    en: 'Three',
    zhPhrase: '三个红苹果',
    enPhrase: 'Three apples',
    zhAudio: '/assets/audio/zh-CN/number-3.mp3',
    enAudio: '/assets/audio/en-US/number-3.mp3',
    accentColor: '#EF5350',
    cardBg: '#FFE2E2',
    object: {
      type: 'apple',
      nameZh: '苹果',
      unitZh: '个',
      nameEnSingular: 'apple',
      nameEnPlural: 'apples',
    },
  },
  {
    id: 4,
    zh: '四',
    en: 'Four',
    zhPhrase: '四个气球',
    enPhrase: 'Four balloons',
    zhAudio: '/assets/audio/zh-CN/number-4.mp3',
    enAudio: '/assets/audio/en-US/number-4.mp3',
    accentColor: '#38BDF8',
    cardBg: '#E0F4FF',
    object: {
      type: 'balloon',
      nameZh: '气球',
      unitZh: '个',
      nameEnSingular: 'balloon',
      nameEnPlural: 'balloons',
    },
  },
  {
    id: 5,
    zh: '五',
    en: 'Five',
    zhPhrase: '五颗小星星',
    enPhrase: 'Five stars',
    zhAudio: '/assets/audio/zh-CN/number-5.mp3',
    enAudio: '/assets/audio/en-US/number-5.mp3',
    accentColor: '#FBBF24',
    cardBg: '#FEF3C7',
    object: {
      type: 'star',
      nameZh: '星星',
      unitZh: '颗',
      nameEnSingular: 'star',
      nameEnPlural: 'stars',
    },
  },
  {
    id: 6,
    zh: '六',
    en: 'Six',
    zhPhrase: '六条小鱼',
    enPhrase: 'Six little fish',
    zhAudio: '/assets/audio/zh-CN/number-6.mp3',
    enAudio: '/assets/audio/en-US/number-6.mp3',
    accentColor: '#4BA3E3',
    cardBg: '#DFF1FF',
    object: {
      type: 'fish',
      nameZh: '小鱼',
      unitZh: '条',
      nameEnSingular: 'fish',
      nameEnPlural: 'fish',
    },
  },
  {
    id: 7,
    zh: '七',
    en: 'Seven',
    zhPhrase: '七朵小花',
    enPhrase: 'Seven flowers',
    zhAudio: '/assets/audio/zh-CN/number-7.mp3',
    enAudio: '/assets/audio/en-US/number-7.mp3',
    accentColor: '#EC4899',
    cardBg: '#FCE7F3',
    object: {
      type: 'flower',
      nameZh: '小花',
      unitZh: '朵',
      nameEnSingular: 'flower',
      nameEnPlural: 'flowers',
    },
  },
  {
    id: 8,
    zh: '八',
    en: 'Eight',
    zhPhrase: '八只蝴蝶',
    enPhrase: 'Eight butterflies',
    zhAudio: '/assets/audio/zh-CN/number-8.mp3',
    enAudio: '/assets/audio/en-US/number-8.mp3',
    accentColor: '#9F7AEA',
    cardBg: '#EFE7FF',
    object: {
      type: 'butterfly',
      nameZh: '蝴蝶',
      unitZh: '只',
      nameEnSingular: 'butterfly',
      nameEnPlural: 'butterflies',
    },
  },
  {
    id: 9,
    zh: '九',
    en: 'Nine',
    zhPhrase: '九个橘子',
    enPhrase: 'Nine oranges',
    zhAudio: '/assets/audio/zh-CN/number-9.mp3',
    enAudio: '/assets/audio/en-US/number-9.mp3',
    accentColor: '#FB923C',
    cardBg: '#FFEDD5',
    object: {
      type: 'orange',
      nameZh: '橘子',
      unitZh: '个',
      nameEnSingular: 'orange',
      nameEnPlural: 'oranges',
    },
  },
  {
    id: 10,
    zh: '十',
    en: 'Ten',
    zhPhrase: '十颗糖果',
    enPhrase: 'Ten candies',
    zhAudio: '/assets/audio/zh-CN/number-10.mp3',
    enAudio: '/assets/audio/en-US/number-10.mp3',
    accentColor: '#34D399',
    cardBg: '#D1FAE5',
    object: {
      type: 'candy',
      nameZh: '糖果',
      unitZh: '颗',
      nameEnSingular: 'candy',
      nameEnPlural: 'candies',
    },
  },
];

export function getLessonById(id: number): NumberLesson {
  return NUMBER_LESSONS.find((item) => item.id === id) ?? NUMBER_LESSONS[0];
}