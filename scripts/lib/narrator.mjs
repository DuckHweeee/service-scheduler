// Voice cues for the recording scripts. A line is played from, in order of preference:
//   1. your own recording, voice-over/<id>.wav (made by scripts/record-voice.mjs);
//   2. ElevenLabs, if ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID are set (optional ELEVENLABS_MODEL);
//   3. macOS `say`, as a placeholder.
// Either way the recording waits for the audio, remembers when it was triggered relative to the start of the recording, and writes that timeline to disk so
// scripts/build-narrated-video.mjs can lay the audio over the silent screen capture.
//
//   VOICE=Samantha RATE=170   # any voice from `say -v '?'`; words per minute
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const VOICE = process.env.VOICE ?? 'Samantha';
const RATE = process.env.RATE ?? '170';

export const VOICE_DIR = resolve(import.meta.dirname, '../../voice-over');
/** Id of a recorded line: depends only on its text, so editing a line invalidates just that recording. */
export const recordingId = (text) => createHash('sha1').update(text).digest('hex').slice(0, 12);
const idOf = (text) => createHash('sha1').update(`${VOICE}|${RATE}|${text}`).digest('hex').slice(0, 12);

const probe = (file) =>
  Math.round(
    Number(
      execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]),
    ) * 1000,
  );

const EL_KEY = process.env.ELEVENLABS_API_KEY;
const EL_VOICE = process.env.ELEVENLABS_VOICE_ID;
const EL_MODEL = process.env.ELEVENLABS_MODEL ?? 'eleven_multilingual_v2';

// ElevenLabs text-to-speech, cached on disk by content so a re-record never pays for the same line twice.
const elFile = (dir, text) =>
  resolve(
    dir,
    `el-${createHash('sha1').update(`${EL_VOICE}|${EL_MODEL}|${text}`).digest('hex').slice(0, 12)}.mp3`,
  );

async function elevenlabs(dir, text) {
  const file = elFile(dir, text);
  if (existsSync(file)) return file;
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${EL_VOICE}?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: { 'xi-api-key': EL_KEY, 'content-type': 'application/json' },
      body: JSON.stringify({
        text,
        model_id: EL_MODEL,
        // Looser stability = more natural variation; similarity keeps the chosen voice recognisable.
        voice_settings: { stability: 0.45, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true },
      }),
    },
  );
  if (!res.ok) throw new Error(`ElevenLabs ${res.status}: ${(await res.text()).slice(0, 300)}`);
  writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  return file;
}

function synth(dir, text) {
  const mine = resolve(VOICE_DIR, `${recordingId(text)}.wav`);
  if (existsSync(mine)) return { file: mine, ms: probe(mine) };
  if (EL_KEY && EL_VOICE) {
    const cached = elFile(dir, text);
    if (existsSync(cached)) return { file: cached, ms: probe(cached) };
    throw new Error('ElevenLabs line not fetched yet: call warm() first');
  }
  const file = resolve(dir, `${idOf(text)}.wav`);
  if (!existsSync(file)) {
    execFileSync('say', ['-v', VOICE, '-r', RATE, '-o', file, '--data-format=LEI16@44100', text]);
  }
  return { file, ms: probe(file) };
}

export async function createNarrator(dir, lines = []) {
  mkdirSync(dir, { recursive: true });
  // Fetch every ElevenLabs line (skipping those you recorded yourself) before the browser starts.
  if (EL_KEY && EL_VOICE) {
    for (const text of lines)
      if (!existsSync(resolve(VOICE_DIR, `${recordingId(text)}.wav`))) await elevenlabs(dir, text);
  }
  for (const text of lines) synth(dir, text); // warm the cache so no synthesis happens mid-recording
  let t0 = Date.now();
  const cues = [];
  return {
    /** Call right after the browser context is created: cue times are measured from here. */
    start: () => {
      t0 = Date.now();
    },
    /** Start `text` now. Returns how long it takes to say, in ms. */
    cue: (text) => {
      const { file, ms } = synth(dir, text);
      cues.push({ file, at: Date.now() - t0, ms, text });
      return ms;
    },
    save: (path) => writeFileSync(path, JSON.stringify(cues, null, 1)),
  };
}
