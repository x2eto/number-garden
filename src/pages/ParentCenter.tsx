import { useState } from 'react';
import { Volume2, VolumeX, Moon, Trash2 } from 'lucide-react';
import { GardenLayout } from '../components/GardenLayout';
import { NUMBER_LESSONS } from '../data/numbers';
import { useAppStore } from '../stores/useAppStore';
import { audioService } from '../services/audioService';

export function ParentCenter() {
  const settings = useAppStore((s) => s.settings);
  const progress = useAppStore((s) => s.progress);
  const activeSecondsToday = useAppStore((s) => s.activeSecondsToday);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const triggerSleepMode = useAppStore((s) => s.triggerSleepMode);
  const resetProgress = useAppStore((s) => s.resetProgress);

  const [confirmReset, setConfirmReset] = useState(false);

  const minutesToday = Math.floor(activeSecondsToday / 60);

  return (
    <GardenLayout title="家长中心">
      <div className="mx-auto flex h-full w-full max-w-2xl flex-col gap-4 overflow-y-auto py-2 pr-1">
        {/* 学习设置卡片 */}
        <section className="rounded-3xl bg-white/95 p-5 shadow-sm border-2 border-[#EFE2CE]">
          <h2 className="text-lg font-extrabold text-[#4F3A2B]">启蒙设置</h2>
          <div className="mt-4 flex flex-col gap-4">
            {/* 首选引导语言 */}
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="whitespace-nowrap font-bold text-[#4F3A2B]">默认引导语音</p>
                <p className="whitespace-nowrap text-xs text-[#8A705D]">游戏默认语音</p>
              </div>
              <div className="flex shrink-0 rounded-full bg-[#F5EDE2] p-1">
                {(['zh-CN', 'en-US'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => updateSettings({ preferredLanguage: lang })}
                    className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-bold transition ${
                      settings.preferredLanguage === lang
                        ? 'bg-[#A8D8F0] text-[#224A60] shadow-xs'
                        : 'text-[#7E6655]'
                    }`}
                  >
                    {lang === 'zh-CN' ? '中文' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            {/* 声音开关 */}
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="whitespace-nowrap font-bold text-[#4F3A2B]">声音与语音</p>
                <p className="whitespace-nowrap text-xs text-[#8A705D]">柔和音效与双语读音</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !settings.soundEnabled;
                  updateSettings({ soundEnabled: next });
                  audioService.setSoundEnabled(next);
                }}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${
                  settings.soundEnabled
                    ? 'bg-[#A8D5A0] text-[#274F23]'
                    : 'bg-[#E5DDD3] text-[#6E5644]'
                }`}
              >
                {settings.soundEnabled ? (
                  <>
                    <Volume2 className="h-4 w-4" /> 已开启
                  </>
                ) : (
                  <>
                    <VolumeX className="h-4 w-4" /> 已静音
                  </>
                )}
              </button>
            </div>

            {/* 游戏数字范围 */}
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="whitespace-nowrap font-bold text-[#4F3A2B]">游戏难度范围</p>
                <p className="whitespace-nowrap text-xs text-[#8A705D]">建议 2 岁先从 1～5 开始</p>
              </div>
              <div className="flex shrink-0 rounded-full bg-[#F5EDE2] p-1">
                {([5, 10] as const).map((max) => (
                  <button
                    key={max}
                    type="button"
                    onClick={() => updateSettings({ difficultyMax: max })}
                    className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-bold ${
                      settings.difficultyMax === max
                        ? 'bg-[#FFE28A] text-[#4F3A2B] shadow-xs'
                        : 'text-[#7E6655]'
                    }`}
                  >
                    1～{max}
                  </button>
                ))}
              </div>
            </div>

            {/* 每日使用时间 */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="whitespace-nowrap font-bold text-[#4F3A2B]">
                  护眼时长（今日 {minutesToday} 分）
                </p>
                <p className="whitespace-nowrap text-xs text-[#8A705D]">到时自动进入晚安模式</p>
              </div>
              <div className="flex shrink-0 gap-1.5">
                {([0, 5, 10, 15] as const).map((min) => (
                  <button
                    key={min}
                    type="button"
                    onClick={() => updateSettings({ dailyTimeLimit: min })}
                    className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
                      settings.dailyTimeLimit === min
                        ? 'bg-[#FFBC91] text-[#4F3A2B]'
                        : 'bg-[#F5EDE2] text-[#7E6655]'
                    }`}
                  >
                    {min === 0 ? '不限' : `${min}分`}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 学习花园成长记录（只展示接触与互动，不打分） */}
        <section className="rounded-3xl bg-white/95 p-5 shadow-sm border-2 border-[#EFE2CE]">
          <div className="flex items-center justify-between gap-2">
            <h2 className="whitespace-nowrap text-lg font-extrabold text-[#4F3A2B]">
              数字探索足迹
            </h2>
            <span className="whitespace-nowrap text-xs font-bold text-[#8A705D]">
              仅供参考 · 不评分
            </span>
          </div>

          <div className="mt-3 grid grid-cols-5 gap-1.5">
            {NUMBER_LESSONS.map((item) => {
              const p = progress[item.id];
              const active =
                (p?.exposureCount ?? 0) > 0 ||
                (p?.countingInteractions ?? 0) > 0 ||
                (p?.matchingSuccessCount ?? 0) > 0;
              return (
                <div
                  key={item.id}
                  className={`flex flex-col items-center rounded-2xl p-1.5 border ${
                    active
                      ? 'bg-[#FFF9ED] border-[#F4D8A8]'
                      : 'bg-[#F9F6F2] border-[#EFEAE4] opacity-65'
                  }`}
                >
                  <span
                    style={{ color: item.accentColor }}
                    className="text-2xl font-black"
                  >
                    {item.id}
                  </span>
                  <span className="mt-1 whitespace-nowrap text-[10px] font-bold text-[#7E6655] sm:text-[11px]">
                    看 {p?.exposureCount ?? 0}
                  </span>
                  <span className="whitespace-nowrap text-[10px] font-bold text-[#7E6655] sm:text-[11px]">
                    数 {p?.countingInteractions ?? 0}
                  </span>
                  <span className="whitespace-nowrap text-[10px] font-bold text-[#5E9C55] sm:text-[11px]">
                    <span className="sm:hidden">对</span>
                    <span className="hidden sm:inline">找对</span> {p?.matchingSuccessCount ?? 0}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* 辅助测试与数据重置 */}
        <section className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <button
            type="button"
            onClick={triggerSleepMode}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#3A4D6F] px-4 py-2.5 text-sm font-bold text-white"
          >
            <Moon className="h-4 w-4 shrink-0" />
            预览晚安模式
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 py-2.5 text-sm font-bold text-[#B85C5C] border border-[#ECCACA]"
            >
              <Trash2 className="h-4 w-4 shrink-0" />
              清空记录
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="rounded-full bg-[#E06D6D] px-4 py-2 text-sm font-bold text-white"
              >
                确认清空
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-full bg-white px-3 py-2 text-sm font-bold text-[#7E6655]"
              >
                取消
              </button>
            </div>
          )}
        </section>
      </div>
    </GardenLayout>
  );
}