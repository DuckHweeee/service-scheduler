// Renders the spoken script as Markdown, in the order it is said (intro → product demo → closing), for reading aloud.
//   node scripts/print-narration.mjs > docs/NARRATION.md
import { FLOW, INTRO, SECTION_STARTS } from './narration.mjs';

const words = (t) => t.split(/\s+/).length;
const intro = Object.entries(INTRO);
const closing = intro.splice(intro.findIndex(([k]) => k === 'What I learned, and what comes next'));
const rows = [...intro, ...Object.entries(FLOW), ...closing];
const total = rows.reduce((n, [, t]) => n + words(t), 0);

let out = `# Narration — generated from scripts/narration.mjs (do not edit by hand)

The spoken script for the 5:20 submission video: ${total} words, about ${(total / 140).toFixed(1)} minutes at 140 words per minute;
the rest of the 5:20 is screen action. Read each block against the caption shown on screen, at a calm, even pace.
Record it line by line with \`node scripts/record-voice.mjs\`.
`;
for (const [caption, line] of rows) {
  if (SECTION_STARTS[caption]) out += `\n## ${SECTION_STARTS[caption]}\n`;
  out += `\n> On screen: ${caption}\n\n${line} _(${words(line)} words)_\n`;
}
console.log(out);
