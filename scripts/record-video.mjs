// Records the submission video (see docs/VIDEO_SCRIPT.md): intro via the portfolio site, design diagrams, code
// highlights, AI-collaboration evidence and closing card, with burned-in captions. Every caption is also spoken
// (scripts/narration.mjs) and the recording waits for the voice to finish; the audio timeline is written next to the
// video. The product demo comes from scripts/record-flow.mjs; scripts/build-narrated-video.mjs joins everything.
//
//   node scripts/record-video.mjs [outDir]      # → <outDir>/intro/*.webm, outro/*.webm and *.timeline.json
//   NARRATE=0 node scripts/record-video.mjs     # captions only, the previous silent behaviour
//
// Needs network access for the portfolio page. It does not need the app to be running.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { createNarrator } from './lib/narrator.mjs';
import { INTRO } from './narration.mjs';

const OUT = process.argv[2] ?? 'test-results/video';
const ROOT = resolve(import.meta.dirname, '..');
const NARRATE = process.env.NARRATE !== '0';
const PORTFOLIO = 'https://huymai2107.framer.website/';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const read = (p) => readFileSync(resolve(ROOT, p), 'utf8');
const png = (p) => `data:image/png;base64,${readFileSync(resolve(ROOT, p)).toString('base64')}`;

const CSS = `
  body{margin:0;background:#15171A;color:#e8eaed;font-family:system-ui,sans-serif;height:100vh;display:flex;
    flex-direction:column;align-items:center;justify-content:center}
  h1{font-size:54px;margin:0 0 14px} h2{font-size:26px;font-weight:500;color:#9DB4FF;margin:0;max-width:960px;text-align:center}
  img{max-width:1180px;max-height:640px;background:#fff;border-radius:6px}
  pre{margin:0;width:1160px;max-height:640px;overflow:hidden;background:#0d0f12;color:#d7dae0;padding:18px 22px;
    border-radius:6px;font:15px/1.5 ui-monospace,Menlo,monospace}
  .hl{background:#2b3a67;display:block;margin:0 -22px;padding:0 22px}
  .file{color:#9DB4FF;font:600 15px ui-monospace,Menlo,monospace;margin-bottom:8px;width:1160px}
  table{border-collapse:collapse;font-size:24px} td,th{border-bottom:1px solid #333;padding:10px 26px;text-align:left}`;

const slide = (inner) => `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${inner}`;
const titleSlide = (h1, h2) => slide(`<h1>${esc(h1)}</h1><h2>${esc(h2)}</h2>`);
const imageSlide = (p) => slide(`<img src="${png(p)}">`);
// Show `lines` lines starting at the first line matching `from`; lines matching `mark` are highlighted.
const codeSlide = (file, from, lines, mark) => {
  const all = read(file).split('\n');
  const i = Math.max(
    0,
    all.findIndex((l) => from.test(l)),
  );
  const body = all
    .slice(i, i + lines)
    .map((l) => (mark?.test(l) ? `<span class="hl">${esc(l) || ' '}</span>` : `${esc(l)}\n`))
    .join('');
  return slide(`<div class="file">${esc(file)}</div><pre>${body}</pre>`);
};
const tableSlide = (rows) =>
  slide(`<table>${rows.map(([a, b]) => `<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</table>`);

async function recorder(name) {
  const voice = NARRATE ? await createNarrator(`${OUT}/audio`, Object.values(INTRO)) : null;
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir: `${OUT}/${name}`, size: { width: 1280, height: 800 } },
  });
  voice?.start();
  const page = await context.newPage();
  await page.addInitScript(() => {
    window.__say = (t) => {
      let el = document.getElementById('__cap');
      if (!el) {
        const s = document.createElement('style');
        s.textContent = `#__cap{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);max-width:1040px;
          z-index:99999;background:rgba(10,11,13,.92);color:#fff;font:600 21px/1.35 system-ui,sans-serif;
          padding:12px 22px;border-radius:4px;text-align:center;pointer-events:none;transition:opacity .25s}`;
        document.documentElement.append(s);
        el = document.createElement('div');
        el.id = '__cap';
        document.documentElement.append(el);
      }
      el.textContent = t ?? '';
      el.style.opacity = t ? '1' : '0';
    };
  });
  const pause = (ms) => page.waitForTimeout(ms);
  // Each caption stays until its narration ends; silent mode keeps it long enough to read (~2.5 words/s, ≥ 5 s).
  const say = async (text) => {
    await page.evaluate((t) => window.__say?.(t), text);
    if (!voice) return pause(Math.max(5000, text.split(/\s+/).length * 420));
    if (!INTRO[text]) throw new Error(`No narration for caption: ${text}`);
    await pause(voice.cue(INTRO[text]) + 450);
  };
  // Narration with no caption (the closing card already says it).
  const speak = async (text) => pause(voice ? voice.cue(INTRO[text]) + 1000 : 4000);
  const show = async (html) => {
    await page.setContent(html);
    await pause(400);
  };
  const scroll = async (y) => {
    await page.evaluate((top) => window.scrollTo({ top, behavior: 'smooth' }), y);
    await pause(1200);
  };
  const close = async () => {
    voice?.save(`${OUT}/${name}.timeline.json`);
    await context.close();
    await browser.close();
  };
  return { page, say, speak, show, scroll, pause, close };
}

// ===================== INTRO → AI collaboration =====================
{
  const { page, say, show, scroll, pause, close } = await recorder('intro');

  // 1. Intro via portfolio
  await page.goto(PORTFOLIO, { waitUntil: 'networkidle' });
  await pause(1500);
  await say('Mai Duc Huy — Full-Stack Engineer · Ho Chi Minh City, Vietnam');
  await scroll(1500);
  await say('Digital Twin University · Qwaste MES (50–100 CNC machines) · Digital Twin Shopfloor');
  await show(titleSlide('Unified Service Scheduler', 'Keyloop technical assessment · Scenario A'));
  await say('Keyloop assessment — Scenario A: Unified Service Scheduler');
  await say('A booking is real only if a bay AND a qualified technician are free for the whole job');
  await say('Chosen layer: backend fully implemented and tested · React UI as a client');

  // 2. System design
  await show(imageSlide('docs/diagrams/architecture.png'));
  await say('Stateless Fastify API · PostgreSQL · shared zod contracts');
  await show(imageSlide('docs/diagrams/booking-sequence.png'));
  await say('Two layers against double booking');
  await say('1 · Advisory lock per dealership-day → re-check, reason, alternatives, same-day quota');
  await say(
    '2 · PostgreSQL EXCLUDE constraints on bays and technicians: the invariant holds even if app code is wrong',
  );
  await show(codeSlide('apps/api/drizzle/0001_constraints.sql', /no_technician_overlap/, 4, /EXCLUDE/));
  await say('The database itself refuses an overlapping technician or bay');
  await show(imageSlide('docs/diagrams/data-model.png'));
  await say('Reservations are rows with time ranges; overlap is rejected by the database');
  await show(
    tableSlide([
      ['Reschedule', 'In place: same booking number, history kept'],
      ['Locking', 'Old and new day locked in a fixed order'],
      ['Check', 'Re-check as if the appointment were gone'],
      ['Write', 'One guarded UPDATE'],
      ['Same-day Express', '2 h lead time · 20% daily quota · parts in stock'],
    ]),
  );
  await say('Reschedule and same-day Express rules (SYSTEM_DESIGN §4.3)');

  // 3. Implementation highlights
  await show(codeSlide('apps/api/src/domain/availability/engine.ts', /export const checkWindow/, 24));
  await say('The availability engine: pure functions over minutes, tested without a database');
  await show(
    codeSlide('apps/api/src/services/booking.ts', /pg_advisory_xact_lock/, 14, /pg_advisory_xact_lock/),
  );
  await say('Booking transaction: take the dealership-day lock, then re-check and insert');
  await show(
    codeSlide('apps/api/test/int/concurrency.test.ts', /capacity 1 \(only TEC-03/, 16, /20 parallel/),
  );
  await say(
    '20 parallel requests for one slot → exactly one 201, one row. Remove the lock → the test goes red',
  );
  await show(
    tableSlide([
      ['pnpm verify', 'typecheck + lint + all tests'],
      ['API tests', '264 (integration on real Postgres)'],
      ['Web tests', '67'],
      ['Engine', '100% coverage · 98.77% mutation score'],
    ]),
  );
  await say('One command proves it all. Numbers and commands: docs/quality.md');

  // 4. AI collaboration
  await show(
    titleSlide(
      'AI collaboration',
      'Claude Opus orchestrates · Claude Sonnet agents implement in isolated worktrees',
    ),
  );
  await say('Strategy: decisions stay human — spec and contracts first');
  await say('Small work packages · exclusive file ownership · parallel worktrees');
  await show(codeSlide('docs/agent-briefs/W5-A8-reschedule.md', /./, 26));
  await say('Agents must report evidence and flag spec contradictions, not invent behaviour');
  await show(
    tableSlide([
      ['Caught', 'Test runner exited 0 on failing tests — found by deliberately breaking code at each gate'],
      [
        'Caught',
        'Reschedule passed every test; an independent review agent forced an interleaving and found a deadlock',
      ],
      ['Fixed', 'One lock order; new tests fail if the fix is removed'],
      ['Lesson', 'Also verify the verification'],
    ]),
  );
  await say('Verification: diff review · mutation tests at every gate · run the real system');

  await close();
}

// ===================== Closing =====================
{
  const { say, speak, show, close } = await recorder('outro');
  await show(
    tableSlide([
      ['Learned', 'Spec-first parallel agents scale; integration still needs a human smoke test'],
      ['Learned', 'Exclusion constraints turn a concurrency problem into a data invariant'],
      ['Next', 'Authentication · technician shifts · storage-level quota'],
    ]),
  );
  await say('What I learned, and what comes next');
  await show(titleSlide('Thanks for watching', 'Mai Duc Huy · huymai2107.framer.website'));
  await speak('Thanks for watching');
  await close();
}

console.log(`
Recorded to ${OUT}. Next: record the product demo with scripts/record-flow.mjs (same outDir), then
  node scripts/build-narrated-video.mjs ${OUT}
`);
