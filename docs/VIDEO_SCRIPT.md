# Video script — text only, no voice-over (target 5:30; brief: 5–10 min, never go under 5:00)

> **Narrated cut (5:20, voice-over).** The submission now has a voice. What to say, line by line, is in
> [NARRATION.md](NARRATION.md) (generated from `scripts/narration.mjs`); the sections and captions below are the
> storyboard it follows, trimmed to fit. Procedure:
>
> 1. `node scripts/record-voice.mjs` — read each line into the mic (Enter = start/stop, k = keep, r = redo).
> 2. `node scripts/narration-timing.mjs` — predicted length; under 5:20 is padded on the closing card, over means trim or speed up.
> 3. `node scripts/record-video.mjs <dir>` and `NARRATE=1 node scripts/record-flow.mjs <dir>/flow` — both wait for your real recordings.
> 4. `node scripts/build-narrated-video.mjs <dir> docs/submission-video.mp4` — mixes, joins, fits to 5:20.
>
> Without a recording for a line, macOS `say` (or ElevenLabs via `ELEVENLABS_API_KEY` + `ELEVENLABS_VOICE_ID`) fills in.

Every line in quotes is an **on-screen caption** (burned-in subtitle or text card), not spoken. Keep each caption to
1–2 lines and on screen at least 4 s; viewers read ~3 words/second. `[ ]` is what's being shown. The captioning
approach is the same one used for [walkthrough.mp4](walkthrough.mp4) (see `scripts/record-flow.mjs`).

Before recording: follow "Before recording" in [VIDEO_OUTLINE.md](VIDEO_OUTLINE.md) (fresh seed, record before ~15:00
Asia/Ho_Chi_Minh, no `CLOCK_OVERRIDE`). Add soft background music or none; no narration needed.

## 1. Intro via portfolio — 0:00–0:40
`[https://huymai2107.framer.website/ — slow scroll: hero → intro → skills → featured projects → achievements]`

- (hero) "Mai Duc Huy — Full-Stack Engineer · Ho Chi Minh City, Vietnam"
- (skills) "3+ years building industrial software: React · TypeScript · Node.js · Spring Boot · Docker · MQTT"
- (projects) "Digital Twin University · Qwaste MES (50–100 CNC machines) · Digital Twin Shopfloor"
- (achievements) "Best Presentation (EIUSC 2024) · Best Poster (EIUSC 2023)"
- `[cut to README header + demo.gif]` "Keyloop assessment — Scenario A: Unified Service Scheduler"
- "A booking is real only if a bay AND a qualified technician are free for the whole job"
- "Chosen layer: backend fully implemented and tested · React UI as a client"

## 2. System design — 0:40–2:00
`[docs/diagrams/architecture.png]`
- "Stateless Fastify API · PostgreSQL · shared zod contracts"
- "Availability engine is pure: no I/O, no clock, integer minutes"

`[booking-sequence.png]`
- "Two layers against double booking"
- "1 · Advisory lock per dealership-day → re-check, reason, alternatives, same-day quota"
- "2 · PostgreSQL EXCLUDE constraints on bays and technicians — the invariant holds even if app code is wrong"

`[data-model.png]`
- "Bay and technician reservations are rows with time ranges; overlap is rejected by the database"

`[SYSTEM_DESIGN §4.3 reschedule sequence]`
- "Reschedule in place: same booking number, history kept"
- "Lock old and new day in a fixed order → re-check as if the appointment were gone → one guarded UPDATE"
- "Same-day Express: 2 h lead time · 20% daily quota · parts in stock"

## 3. Implementation highlights — 2:00–2:45
`[engine.ts → booking.ts → test/int/concurrency.test.ts → docs/quality.md]`
- "One command: pnpm verify — 264 API tests + 67 web tests, integration tests on real Postgres"
- "Engine: 100% coverage · 98.77% mutation score"
- "20 parallel requests for one slot → exactly one 201, one row"
- "Remove the lock → the test goes red"

## 4. AI collaboration — 2:45–3:55
`[README "AI Collaboration Narrative" → one docs/agent-briefs/ file → docs/ai-log.md]`
- "Strategy: decisions stay human — spec and contracts first"
- "Small work packages · exclusive file ownership · parallel worktrees"
- "Agents must report evidence and flag spec contradictions, not invent behaviour"
- "Verification: diff review · mutation tests at every gate · run the real system"
- "Caught: test runner exited 0 on failing tests — found by deliberately breaking code at each gate"
- "Caught: reschedule passed every test; an independent review agent forced an interleaving and found a deadlock"
- "Reproduced → one lock order → new tests fail if the fix is removed"
- "Lesson: also verify the verification"

## 5. Demo — 3:55–5:05
`[browser at :5173; or docs/walkthrough.mp4 sped up, re-captioned]`
- "Book a brake job → confirmation with linked customer, vehicle, technician, bay"
- "Slot taken by someone else → 409 with alternatives → pick one"
- "Reschedule: same reference, history shows 'rescheduled from … to …'"
- "Same-day oil change → Express slots · service board → check in"
- `[localhost:3000/docs, /metrics]` "Live API contract · booking outcomes by reason"

## 6. Learnings — 5:05–5:30
`[README header]`
- "Spec-first parallel agents scale — integration still needs a human smoke test"
- "Exclusion constraints turn a concurrency problem into a data invariant"
- "Next: authentication · technician shifts · storage-level quota"
- "Mai Duc Huy · huymai2107.framer.website — thanks for watching"

---
If you run long, cut demo items 4–5. If short, add the Grafana-under-load take (VIDEO_OUTLINE step 7).
