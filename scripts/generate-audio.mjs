#!/usr/bin/env node
/**
 * 生成 App 需要的全部预录语音（中英双语，MP3）。
 *
 * 用法：
 *   pip install edge-tts            # 首次需安装
 *   node scripts/generate-audio.mjs          # 仅补齐缺失文件
 *   node scripts/generate-audio.mjs --force  # 全部重新生成
 *
 * 可通过环境变量 EDGE_TTS=/path/to/edge-tts 指定可执行文件。
 * 文案与路径统一来自 src/data/voiceLines.ts，避免 App 与录音对不上。
 */
import { execFile } from 'node:child_process';
import { mkdir, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { getAllVoiceClips } from '../src/data/voiceLines.ts';

const execFileAsync = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const edgeTts = process.env.EDGE_TTS || 'edge-tts';
const force = process.argv.includes('--force');
const concurrency = Number(process.env.CONCURRENCY || 6);

const VOICES = {
  'zh-CN': { voice: 'zh-CN-XiaoxiaoNeural', rate: '-10%' },
  'en-US': { voice: 'en-US-AnaNeural', rate: '-8%' },
};

async function exists(file) {
  try {
    const info = await stat(file);
    return info.size > 1024;
  } catch {
    return false;
  }
}

async function generateOne(spec) {
  const outPath = path.join(publicDir, spec.clip.replace(/^\//, ''));
  if (!force && (await exists(outPath))) return 'skip';

  await mkdir(path.dirname(outPath), { recursive: true });
  const { voice, rate } = VOICES[spec.lang];
  await execFileAsync(
    edgeTts,
    ['--voice', voice, `--rate=${rate}`, '--text', spec.text, '--write-media', outPath],
    { timeout: 60_000 }
  );

  // 语音内容压缩到 32kbps 单声道，减小 PWA 离线预缓存体积（未安装 ffmpeg 时保留原始音质）
  const compressed = `${outPath}.tmp.mp3`;
  try {
    await execFileAsync(
      'ffmpeg',
      ['-y', '-loglevel', 'error', '-i', outPath, '-ac', '1', '-ar', '24000', '-b:a', '32k', compressed],
      { timeout: 30_000 }
    );
    await rename(compressed, outPath);
  } catch {
    await rm(compressed, { force: true });
  }
  return 'done';
}

async function main() {
  const clips = getAllVoiceClips();
  let cursor = 0;
  let done = 0;
  let skipped = 0;
  let failed = 0;

  async function worker() {
    while (cursor < clips.length) {
      const spec = clips[cursor++];
      try {
        const result = await generateOne(spec);
        if (result === 'skip') skipped += 1;
        else done += 1;
      } catch (error) {
        failed += 1;
        console.error(`✗ ${spec.clip}: ${error instanceof Error ? error.message : error}`);
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  console.log(`音频生成完成：新增 ${done}，跳过 ${skipped}，失败 ${failed}（共 ${clips.length}）`);
  if (failed > 0) process.exitCode = 1;
}

await main();
