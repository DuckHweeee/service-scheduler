// Record the narration in your own voice, one line at a time, into voice-over/. The recording scripts then use
// these files (and wait for their real length) instead of the synthetic voice.
//
//   node scripts/record-voice.mjs              # lines that have no recording yet
//   node scripts/record-voice.mjs --all        # every line again
//   node scripts/record-voice.mjs --list       # microphones ffmpeg can see
//   MIC=1 node scripts/record-voice.mjs        # pick another microphone (default 0)
//
// Quiet room, same distance from the mic every time, read at your normal pace. Per line: Enter = start, Enter =
// stop, then listen: k = keep, r = redo, s = skip. macOS asks once to let the terminal use the microphone.
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import { recordingId, VOICE_DIR } from './lib/narrator.mjs';
import { FLOW, INTRO } from './narration.mjs';

if (process.argv.includes('--list')) {
  spawnSync('ffmpeg', ['-f', 'avfoundation', '-list_devices', 'true', '-i', ''], { stdio: 'inherit' });
  process.exit(0);
}

mkdirSync(VOICE_DIR, { recursive: true });
const MIC = process.env.MIC ?? '0';
// Video order: intro (up to the AI section) → product demo → closing.
const intro = Object.values(INTRO);
const closing = intro.splice(intro.indexOf(INTRO['What I learned, and what comes next']));
const lines = [...new Set([...intro, ...Object.values(FLOW), ...closing])];
const todo = lines
  .map((text, i) => ({ text, i }))
  .filter(
    ({ text }) =>
      process.argv.includes('--all') || !existsSync(resolve(VOICE_DIR, `${recordingId(text)}.wav`)),
  );

const rl = createInterface({ input: process.stdin, output: process.stdout });
console.log(`${todo.length} of ${lines.length} lines to record.\n`);

for (const [n, { text, i }] of todo.entries()) {
  const final = resolve(VOICE_DIR, `${recordingId(text)}.wav`);
  const raw = `${final}.raw.wav`;
  for (;;) {
    console.log(`\n[${n + 1}/${todo.length}  line ${i + 1}]\n\n  ${text}\n`);
    await rl.question('Enter to start recording… ');
    const ff = spawn(
      'ffmpeg',
      ['-y', '-v', 'error', '-f', 'avfoundation', '-i', `:${MIC}`, '-ac', '1', '-ar', '44100', raw],
      {
        stdio: ['pipe', 'inherit', 'inherit'],
      },
    );
    await rl.question('● recording — Enter to stop… ');
    ff.stdin.write('q');
    await new Promise((done) => ff.on('close', done));
    // Trim leading/trailing silence so cues start the moment you speak, and even out the level a little.
    const trim =
      'silenceremove=start_periods=1:start_threshold=-45dB:stop_periods=1:stop_threshold=-45dB:stop_duration=0.6,' +
      'areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2';
    spawnSync('ffmpeg', [
      '-y',
      '-v',
      'error',
      '-i',
      raw,
      '-af',
      trim,
      '-ar',
      '44100',
      '-ac',
      '1',
      `${final}.tmp.wav`,
    ]);
    spawnSync('afplay', [`${final}.tmp.wav`]);
    const a = (await rl.question('k = keep · r = redo · s = skip  [k] ')).trim().toLowerCase() || 'k';
    if (a === 'k') {
      renameSync(`${final}.tmp.wav`, final);
      break;
    }
    if (a === 's') break;
  }
}
rl.close();
console.log('\nDone. Re-run with no arguments to see what is still missing.');
