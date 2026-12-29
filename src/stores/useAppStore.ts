import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { VoiceLang } from '../services/audioService';

export interface LearningProgress {
  number: number;
  exposureCount: number;
  lastStudiedAt: number | null;
  countingInteractions: number;
  matchingSuccessCount: number;
  matchingAttemptCount: number;
}

export interface AppSettings {
  preferredLanguage: VoiceLang;
  soundEnabled: boolean;
  difficultyMax: 5 | 10;
  dailyTimeLimit: 0 | 5 | 10 | 15; // 0 代表不限制（单位：分钟）
}

interface AppState {
  settings: AppSettings;
  progress: Record<number, LearningProgress>;
  activeSecondsToday: number;
  lastActiveDate: string;
  isSleeping: boolean;

  updateSettings: (patch: Partial<AppSettings>) => void;
  recordExposure: (num: number) => void;
  recordCounting: (num: number) => void;
  recordMatchAttempt: (num: number, success: boolean) => void;
  tickActiveSecond: () => void;
  triggerSleepMode: () => void;
  wakeUp: () => void;
  resetProgress: () => void;
}

function getTodayString(): string {
  return new Date().toISOString().slice(0, 10);
}

function createInitialProgress(): Record<number, LearningProgress> {
  const map: Record<number, LearningProgress> = {};
  for (let i = 1; i <= 10; i++) {
    map[i] = {
      number: i,
      exposureCount: 0,
      lastStudiedAt: null,
      countingInteractions: 0,
      matchingSuccessCount: 0,
      matchingAttemptCount: 0,
    };
  }
  return map;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      settings: {
        preferredLanguage: 'zh-CN',
        soundEnabled: true,
        difficultyMax: 5,
        dailyTimeLimit: 10,
      },
      progress: createInitialProgress(),
      activeSecondsToday: 0,
      lastActiveDate: getTodayString(),
      isSleeping: false,

      updateSettings: (patch) =>
        set((state) => {
          const nextSettings = { ...state.settings, ...patch };
          const limitSeconds = nextSettings.dailyTimeLimit * 60;
          const stillWithinLimit =
            nextSettings.dailyTimeLimit === 0 || state.activeSecondsToday < limitSeconds;
          return {
            settings: nextSettings,
            isSleeping: stillWithinLimit ? false : state.isSleeping,
          };
        }),

      recordExposure: (num) =>
        set((state) => {
          const prev = state.progress[num] ?? {
            number: num,
            exposureCount: 0,
            lastStudiedAt: null,
            countingInteractions: 0,
            matchingSuccessCount: 0,
            matchingAttemptCount: 0,
          };
          return {
            progress: {
              ...state.progress,
              [num]: {
                ...prev,
                exposureCount: prev.exposureCount + 1,
                lastStudiedAt: Date.now(),
              },
            },
          };
        }),

      recordCounting: (num) =>
        set((state) => {
          const prev = state.progress[num];
          if (!prev) return state;
          return {
            progress: {
              ...state.progress,
              [num]: {
                ...prev,
                countingInteractions: prev.countingInteractions + 1,
                lastStudiedAt: Date.now(),
              },
            },
          };
        }),

      recordMatchAttempt: (num, success) =>
        set((state) => {
          const prev = state.progress[num];
          if (!prev) return state;
          return {
            progress: {
              ...state.progress,
              [num]: {
                ...prev,
                matchingAttemptCount: prev.matchingAttemptCount + 1,
                matchingSuccessCount: prev.matchingSuccessCount + (success ? 1 : 0),
                lastStudiedAt: Date.now(),
              },
            },
          };
        }),

      tickActiveSecond: () => {
        const state = get();
        const today = getTodayString();
        if (state.lastActiveDate !== today) {
          set({
            lastActiveDate: today,
            activeSecondsToday: 1,
            isSleeping: false,
          });
          return;
        }
        const nextSeconds = state.activeSecondsToday + 1;
        const limitMinutes = state.settings.dailyTimeLimit;
        const shouldSleep = limitMinutes > 0 && nextSeconds >= limitMinutes * 60;
        set({
          activeSecondsToday: nextSeconds,
          isSleeping: shouldSleep ? true : state.isSleeping,
        });
      },

      triggerSleepMode: () => set({ isSleeping: true }),

      wakeUp: () =>
        set({
          isSleeping: false,
          activeSecondsToday: 0,
          lastActiveDate: getTodayString(),
        }),

      resetProgress: () =>
        set({
          progress: createInitialProgress(),
          activeSecondsToday: 0,
          isSleeping: false,
        }),
    }),
    {
      name: 'number-garden-storage',
    }
  )
);