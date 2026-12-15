// How long will the video be with the voice-over you recorded? Sums the real length of each recording in voice-over/
// (lines not recorded yet are estimated at 140 words per minute) and adds the screen-action time measured on a
// rehearsal. The build holds the closing card so any total under 5:20 still ends at exactly 5:20.
//
//   node scripts/narration-timing.mjs
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { recordingId, VOICE_DIR } from './lib/narrator.mjs';
import { FLOW, INTRO, SECTION_STARTS } from './narration.mjs';

const TARGET = 320;
const SCREEN_ACTION = 91; // seconds not covered by speech: pauses, scrolling, chapter cards, clicks (measured)
const intro = Object.entries(INTRO);
const closing = intro.splice(intro.findIndex(([k]) => k === 'What I learned, and what comes next'));
const rows = [...intro, ...Object.entries(FLOW), ...closing]; // video order
let section = '';
const sections = new Map();
let total = 0;
let missing = 0;
for (const [caption, text] of rows) {
  section = SECTION_STARTS[caption] ?? section;
  const file = resolve(VOICE_DIR, `${recordingId(text)}.wav`);
  let sec;
  if (existsSync(file)) {
    sec = Number(
      execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]),
    );
  } else {
    sec = (text.split(/\s+/).length / 140) * 60;
    missing++;
  }
  total += sec;
  sections.set(section, (sections.get(section) ?? 0) + sec);
}
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
for (const [name, sec] of sections) console.log(`${name.padEnd(48)} speech ${sec.toFixed(0).padStart(4)} s`);
const video = total + SCREEN_ACTION;
console.log(
  `\nSpeech ${mmss(total)} + screen action ${mmss(SCREEN_ACTION)} = ${mmss(video)} (target ${mmss(TARGET)})`,
);
if (missing) console.log(`${missing} line(s) not recorded yet: estimated.`);
if (video > TARGET)
  console.log(
    `Over by ${(video - TARGET).toFixed(0)} s: speak a little faster or trim a line in scripts/narration.mjs.`,
  );
else
  console.log(
    `Under by ${(TARGET - video).toFixed(0)} s: the closing card is held to reach exactly ${mmss(TARGET)}.`,
  );
