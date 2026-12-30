# AGENTS.md — Number Garden（数字花园）开发规范

本文件为 AI 编程助手（Codex / Claude Code / Cursor 等）在本仓库中协作开发时必须遵守的架构约束、产品红线与代码规范。

---

## 1. 产品底线与低龄交互红线（修改 UI 前必读）

本项目服务对象为 **2～3 岁幼儿**，任何功能迭代不得破坏以下原则：

1. **禁止失败惩罚**：
   - 答错时**绝不允许**显示红色叉号（❌）、扣分、倒计时压迫感或刺耳错误音。
   - 必须使用温和抖动 + 温柔鼓励语音（如「我们再听一次吧，找找看！」）。
2. **禁止游戏页面出现滚动条**：
   - 所有儿童游戏页面必须使用 `GardenLayout`（`h-[100dvh] overflow-hidden`），确保从 iPhone SE 到 iPad Pro 均在一屏内完成交互。
   - 唯一允许纵向滚动的页面是面向大人的 `/parent`（`ParentCenter.tsx` 内容区）。
3. **超大触控热区**：
   - 核心数字、游戏选项与可点击物品不得小于 `64x64px`（建议 `>= 88x88px`）。
   - 返回、语言切换、家长设置等辅助控件不得小于 `44x44px`。
   - 物品排布禁止使用无边界限制的随机绝对坐标，防止小屏手机上物体重叠。
4. **防误触家长锁**：
   - 禁止把 `/parent` 入口做成普通单击按钮，必须通过 `ParentGate`（长按 1.5s）进入。
5. **温和护眼退场**：
   - 到达 `dailyTimeLimit` 时不得弹出强硬锁屏提示，只能触发 `isSleeping` 进入「小熊睡觉」晚安遮罩。
6. **儿童隐私与纯净度**：
   - 保持 Local-First，严禁接入广告 SDK、第三方统计埋点、外部跳转链接或收集儿童个人身份信息。
7. **区分「接触」与「掌握」**：
   - 家长中心只展示探索足迹（`exposureCount` / `countingInteractions` / `matchingSuccessCount`），**禁止**给孩子计算百分制分数或评级排名。

---

## 2. 技术栈与常用命令

- **技术栈**：React + TypeScript + Vite + Tailwind CSS v4 + `motion/react` + Zustand + React Router + `vite-plugin-pwa`。
- **包管理器**：统一使用 **pnpm**（锁文件为 `pnpm-lock.yaml`，`package.json` 中通过 `packageManager` 锁定版本），**禁止使用 npm / yarn** 安装依赖或执行脚本。
- **常用命令**：
  - 安装依赖：`pnpm install`
  - 开发预览：`pnpm dev`
  - 代码检查：`pnpm lint`（oxlint）
  - 生产构建：`pnpm build`（含 `tsc -b` 类型检查）
  - 预览构建产物：`pnpm preview`

**完成任何代码修改后，务必运行 `pnpm lint` 和 `pnpm build` 验证无代码规范、编译与类型错误。**

---

## 3. 架构约定与关键模块规范

### 3.1 数据驱动教学内容 (`src/data/numbers.ts`)
- 所有 1～10 的双语读音、短句、配色及对应实物类型均由 `NUMBER_LESSONS` 统一配置。
- **严禁**在页面组件中硬编码数字文本或随意拼凑不对应的物品数量。
- 物品数量必须与 `lesson.id` 严格一致，每个数字对应独立且语义匹配的 `GardenObjectType`。

### 3.2 音频管理 (`src/services/audioService.ts`)
- 音频播放必须统一通过全局单例 `audioService` 调用，**严禁**在组件中直接实例化 `new Audio()` 或直接调用 `window.speechSynthesis.speak()`。
- **单语音互斥原则**：`audioService.playVoice()` 会自动停止上一条正在播放的语音，避免双语或连点造成声音重叠。
- **React StrictMode 注意事项**：在 `useEffect` 中触发引导语音时，避免无条件重复叠音；用户主动点击触发的语音优先级最高，并应在点击回调中确保已调用 `audioService.unlock()` 解锁移动端 `AudioContext`。
- **语音文案与预录音频统一由 `src/data/voiceLines.ts` 管理**：所有 `playVoice` 调用必须传入对应的 `line.clip`，严禁拿「数字单词」录音去播整句。预录音频位于 `public/assets/audio/{zh-CN,en-US}/`，由 `node scripts/generate-audio.mjs`（依赖 `edge-tts`，可用 `EDGE_TTS` 指定可执行文件，`--force` 全量重生成）产出；文件缺失或加载失败时 `audioService` 自动回退 Web Speech API。
- **新增语音句子时**：先在 `voiceLines.ts` 增加对应函数并加入 `getAllVoiceClips()`，再重新运行生成脚本，保证 App、生成脚本与离线缓存一致。
- **语言默认规则**：默认优先中文（除非家长设置 `preferredLanguage === 'en-US'`），在「认识数字」页中英文按钮各自独立触发，不同时混播。

### 3.3 状态与本地存储 (`src/stores/useAppStore.ts`)
- 全局设置、今日使用时长、睡眠状态与学习足迹统一由 Zustand `useAppStore` 管理，并通过 `persist` 存储在 `number-garden-storage`。
- 计时器逻辑位于 `src/App.tsx` 的 `AppLifecycle` 中：仅在非 `/parent` 路径且非 `isSleeping` 状态时累加 `activeSecondsToday`。
- 若后续迁移至 IndexedDB（如 Dexie.js），需保持 `LearningProgress` 与 `AppSettings` 的接口字段向后兼容。

### 3.4 视觉规范与动效 (`src/index.css` & `motion/react`)
- 动画统一从 `'motion/react'` 导入（注意不是旧包名 `'framer-motion'`）。
- 色彩必须遵守绘本柔和色板（定义于 `src/index.css` 的 `@theme`，组件中亦可使用同值色值）：
  - 奶油白背景：`#FFF7E9`
  - 天空蓝：`#A8D8F0`
  - 草地绿：`#A8D5A0`
  - 蜜桃橙：`#FFBC91`
  - 柔和黄：`#FFE28A`
  - 薰衣草紫：`#C9B6E8`
  - 主文字深可可色：`#4F3A2B`
  - 次级文字浅可可色：`#7E6655`
- 按钮与可交互物体应配合 `whileTap={{ scale: 0.9~0.94 }}` 与弹簧动画，提供即时、Q 弹的视觉反馈，但避免高频连续闪烁。

---

## 4. 常见扩展指引

- **新增数字或启蒙主题（如 11～20、颜色、形状）**：
  1. 在 `src/data/` 下参照 `NumberLesson` 新建或扩展配置。
  2. 在 `src/components/GardenIllustrations.tsx` 的 `GardenObjectIcon` 中补充对应 SVG 插画。
  3. 确保 `CountingGame` 等游戏中的物品尺寸随数量自动缩放，不撑破单屏布局。
- **媒体与 PWA 资源**：
  - 需通过 URL 直接访问的静态资源（图标、预录音频等）放置于 `public/`；随组件打包的图片放置于 `src/assets/`。
  - 图标约定：`icon.svg`（SVG favicon）、`icon-192.png`（192×192，`any`）、`icon-512.png`（512×512，满幅背景 `any maskable`）、`apple-touch-icon.png`（180×180，iOS 添加到主屏幕）。更换图标时需同步更新 `index.html`、`vite.config.ts` 的 `includeAssets` 与 `manifest.icons`，并重新构建。
  - 新增媒体文件后缀时，确认 `vite.config.ts` 中 `VitePWA` 的 `workbox.globPatterns` 已覆盖，保证离线可用。
