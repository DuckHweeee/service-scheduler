// The spoken script for the submission video (target 5:20): caption shown on screen → what is said aloud.
// Captions stay terse (readable on mute); the narration is the sentence. Read by scripts/record-voice.mjs (you record
// it), scripts/record-video.mjs and scripts/record-flow.mjs (they wait for each line's real length).
// `node scripts/print-narration.mjs > docs/NARRATION.md` renders it for reading from paper.
// Written to be spoken as a presentation: a hook, transitions, one idea per screen. Pace: ~140 words per minute. A caption with no entry here is not used in the video.

export const INTRO = {
  // ---- 1. Introduction
  'Mai Duc Huy — Full-Stack Engineer · Ho Chi Minh City, Vietnam':
    "Hi, I'm Mai Duc Huy, a full-stack engineer from Ho Chi Minh City, with three years in industrial software, where a schedule must match reality.",
  'Digital Twin University · Qwaste MES (50–100 CNC machines) · Digital Twin Shopfloor':
    'Digital twins, and a system for CNC machines. So this brief felt familiar.',
  'Keyloop assessment — Scenario A: Unified Service Scheduler':
    'This is my Keyloop assessment, Scenario A: the Unified Service Scheduler.',
  'A booking is real only if a bay AND a qualified technician are free for the whole job':
    'It all comes down to one promise: when a customer books, a bay and a qualified technician are free for the entire job.',
  'Chosen layer: backend fully implemented and tested · React UI as a client':
    "I built the backend, fully tested, with a React client. Here's how it keeps that promise.",

  // ---- 2. System design
  'Stateless Fastify API · PostgreSQL · shared zod contracts':
    'A stateless Fastify API on PostgreSQL. At its heart, a pure availability engine: no database, no clock, just minutes. Easy to test, easy to trust.',
  'Two layers against double booking': 'Now, the hard part: double booking. I defend against it twice.',
  '1 · Advisory lock per dealership-day → re-check, reason, alternatives, same-day quota':
    'First, a lock per dealership and day. Inside it, we check again, offer alternatives, and apply the same-day quota.',
  '2 · PostgreSQL EXCLUDE constraints on bays and technicians: the invariant holds even if app code is wrong':
    'Second, the database itself: even if my code had a bug, an overlap cannot be saved.',
  'The database itself refuses an overlapping technician or bay': 'This is that rule, a few lines of SQL.',
  'Reservations are rows with time ranges; overlap is rejected by the database':
    'Each reservation is a time range, so the data refuses overlap.',
  'Reschedule and same-day Express rules (SYSTEM_DESIGN §4.3)':
    "And same-day express has clear rules: two hours' notice, a twenty percent quota, and parts in stock.",

  // ---- 3. Implementation
  'The availability engine: pure functions over minutes, tested without a database':
    "Here's the engine: pure functions, tested without a database.",
  'Booking transaction: take the dealership-day lock, then re-check and insert':
    'And the booking itself: lock, check again, then save.',
  '20 parallel requests for one slot → exactly one 201, one row. Remove the lock → the test goes red':
    'My favourite test: twenty requests race for one slot, and exactly one wins. Remove the lock, and it fails.',
  'One command proves it all. Numbers and commands: docs/quality.md':
    'One command, pnpm verify, runs it all: two hundred sixty-four API tests, sixty-seven web tests, and nearly ninety-nine percent mutation score.',

  // ---- 4. AI collaboration
  'Strategy: decisions stay human — spec and contracts first':
    'I used AI deliberately. Claude Opus coordinated, Claude Sonnet agents built in parallel, but the decisions stayed mine: spec and contracts first.',
  'Small work packages · exclusive file ownership · parallel worktrees':
    'Each agent got a small package and owned its own files.',
  'Agents must report evidence and flag spec contradictions, not invent behaviour':
    'Every agent had to prove its work, and flag spec gaps instead of guessing.',
  'Verification: diff review · mutation tests at every gate · run the real system':
    'Did it catch real problems? Yes: a test runner that passed failing tests, and a rescheduling deadlock every test missed, until an independent review agent found it. Lesson: verify the verification.',

  // ---- 6. Closing
  'What I learned, and what comes next':
    'What did I learn? AI agents scale when the spec comes first, but integration needs a human eye. Next: authentication, technician shifts, and a database-enforced quota.',
  'Thanks for watching': 'Thank you for watching.',
};

export const FLOW = {
  'Pick a day. Slots that cannot be covered are greyed out, with the reason.':
    "Let's see it live. Pick a service and a day; times that can't be covered are greyed out, with the reason.",
  'The first free time is already chosen. On the right: the bay and technician we will reserve.':
    'On the right, the exact bay and technician they will get.',
  'Confirm — both are checked again and reserved together.':
    'On confirm, both are checked again and reserved together.',
  'Booked. You get a booking number and the exact bay and technician.': 'Booked.',

  'You pick…': 'Now, what if I pick a time…',
  '…but somebody else just booked it.': 'and someone else gets there first?',
  'No error code, no dead end: the closest free times are offered right away.':
    'No dead end: the closest free times appear right away.',
  'Nothing is chosen for you. Pick one of the alternatives, then confirm.': 'I pick one, and confirm.',
  'Booked — no double booking, even when two people race for one slot.':
    'Two people raced for one slot, and nobody was double booked.',

  'Your vehicle, service and dealership stay the same. Your current time is marked.':
    'Plans change. Same booking number, nothing pre-selected, so nobody moves it by accident.',
  'Move it — the new time is checked and reserved before the old one is released.':
    'The new time is secured before the old one is released.',

  'Today is marked SAME-DAY. Express slots start two hours from now.':
    'Need it today? Same-day is for express jobs, starting two hours from now.',
  'A longer job like brake pads cannot be booked for today. We say so — and what to do.':
    "Longer jobs like brake pads can't be squeezed in, and the page says why.",
  'Booked for today. The parts are reserved too, so the job cannot be blocked by missing stock.':
    "Booked, with parts reserved, so missing stock can't block the job.",

  'Each row is a bay or a technician. Express jobs are tagged.':
    'And the advisor sees every bay and technician, hour by hour.',
  'The customer arrives: the advisor taps "Check in".':
    "The customer arrives. One tap, and they're checked in.",
};

/** Heading (and time budget) printed in front of the line with this caption in docs/NARRATION.md. */
export const SECTION_STARTS = {
  'Mai Duc Huy — Full-Stack Engineer · Ho Chi Minh City, Vietnam': '1. Introduction — 0:00 to 0:38',
  'Stateless Fastify API · PostgreSQL · shared zod contracts': '2. System design — 0:38 to 1:35',
  'The availability engine: pure functions over minutes, tested without a database':
    '3. Implementation — 1:35 to 2:10',
  'Strategy: decisions stay human — spec and contracts first': '4. AI collaboration — 2:10 to 3:00',
  'Pick a day. Slots that cannot be covered are greyed out, with the reason.':
    '5. Product demo — 3:00 to 5:00',
  'What I learned, and what comes next': '6. Closing — 5:00 to 5:20',
};
