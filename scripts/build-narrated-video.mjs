// Lays the narration over the silent screen captures and joins them: intro → product demo → outro.
//
//   node scripts/build-narrated-video.mjs [outDir] [out.mp4]      # FIT=320 (seconds) by default
//
// If the parts add up to less than FIT, the closing card is held so the video is exactly that long; if they add up
// to more, nothing is cut and the overrun is reported (shorten a line in scripts/narration.mjs or re-record it faster).
//
// Needs <outDir>/{intro,flow,outro}/*.webm and <outDir>/{intro,flow,outro}.timeline.json, i.e. record-video.mjs
// (intro, outro) and `NARRATE=1 record-flow.mjs <outDir>/flow` have been run with the same outDir.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const OUT = resolve(process.argv[2] ?? 'test-results/video');
const TARGET = resolve(process.argv[3] ?? 'docs/submission-video.mp4');
const PARTS = ['intro', 'flow', 'outro'];
const FIT = Number(process.env.FIT ?? 320);
const seconds = (file) =>
  Number(
    execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]),
  );
const recordings = PARTS.map((name) => {
  const dir = existsSync(`${OUT}/${name}`) ? `${OUT}/${name}` : OUT;
  const webm = readdirSync(dir).find((f) => f.endsWith('.webm'));
  if (!webm) throw new Error(`No recording in ${dir}`);
  return `${dir}/${webm}`;
});
const slack = FIT - recordings.reduce((n, f) => n + seconds(f), 0);
if (slack < 0)
  console.warn(`Over by ${(-slack).toFixed(1)} s (target ${FIT} s): trim narration or speak faster.`);
const ff = (...args) => execFileSync('ffmpeg', ['-y', '-v', 'error', ...args], { stdio: 'inherit' });

const segments = PARTS.map((name, part) => {
  const timeline = [`${OUT}/${name}.timeline.json`, `${OUT}/${name}/${name}.timeline.json`].find(existsSync);
  if (!timeline) throw new Error(`No ${name}.timeline.json under ${OUT}`);
  const cues = JSON.parse(readFileSync(timeline, 'utf8'));
  const seg = `${OUT}/${name}.mp4`;
  const hold =
    part === PARTS.length - 1 && slack > 0 ? `,tpad=stop_mode=clone:stop_duration=${slack.toFixed(2)}` : '';
  // One adelay per cue, mixed together; padded with silence so the audio runs as long as the picture.
  const delays = cues.map((c, i) => `[${i + 1}:a]adelay=${c.at}:all=1[a${i}]`);
  const mix = `${cues.map((_, i) => `[a${i}]`).join('')}amix=inputs=${cues.length}:normalize=0:dropout_transition=0,apad[aud]`;
  ff(
    '-i',
    recordings[part],
    ...cues.flatMap((c) => ['-i', c.file]),
    '-filter_complex',
    `${delays.join(';')};${mix};[0:v]fps=25,scale=1280:800,setsar=1${hold}[v]`,
    '-map',
    '[v]',
    '-map',
    '[aud]',
    '-shortest',
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-crf',
    '20',
    '-c:a',
    'aac',
    '-ar',
    '44100',
    '-ac',
    '2',
    seg,
  );
  return seg;
});

const list = `${OUT}/parts.txt`;
writeFileSync(list, segments.map((s) => `file '${s}'`).join('\n'));
ff('-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', TARGET);
console.log(`Wrote ${TARGET}`);
