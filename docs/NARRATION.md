# Narration — generated from scripts/narration.mjs (do not edit by hand)

The spoken script for the 5:20 submission video: 525 words, about 3.8 minutes at 140 words per minute;
the rest of the 5:20 is screen action. Read each block against the caption shown on screen, at a calm, even pace.
Record it line by line with `node scripts/record-voice.mjs`.

## 1. Introduction — 0:00 to 0:38

> On screen: Mai Duc Huy — Full-Stack Engineer · Ho Chi Minh City, Vietnam

Hi, I'm Mai Duc Huy, a full-stack engineer from Ho Chi Minh City, with three years in industrial software, where a schedule must match reality. _(25 words)_

> On screen: Digital Twin University · Qwaste MES (50–100 CNC machines) · Digital Twin Shopfloor

Digital twins, and a system for CNC machines. So this brief felt familiar. _(13 words)_

> On screen: Keyloop assessment — Scenario A: Unified Service Scheduler

This is my Keyloop assessment, Scenario A: the Unified Service Scheduler. _(11 words)_

> On screen: A booking is real only if a bay AND a qualified technician are free for the whole job

It all comes down to one promise: when a customer books, a bay and a qualified technician are free for the entire job. _(23 words)_

> On screen: Chosen layer: backend fully implemented and tested · React UI as a client

I built the backend, fully tested, with a React client. Here's how it keeps that promise. _(16 words)_

## 2. System design — 0:38 to 1:35

> On screen: Stateless Fastify API · PostgreSQL · shared zod contracts

A stateless Fastify API on PostgreSQL. At its heart, a pure availability engine: no database, no clock, just minutes. Easy to test, easy to trust. _(25 words)_

> On screen: Two layers against double booking

Now, the hard part: double booking. I defend against it twice. _(11 words)_

> On screen: 1 · Advisory lock per dealership-day → re-check, reason, alternatives, same-day quota

First, a lock per dealership and day. Inside it, we check again, offer alternatives, and apply the same-day quota. _(19 words)_

> On screen: 2 · PostgreSQL EXCLUDE constraints on bays and technicians: the invariant holds even if app code is wrong

Second, the database itself: even if my code had a bug, an overlap cannot be saved. _(16 words)_

> On screen: The database itself refuses an overlapping technician or bay

This is that rule, a few lines of SQL. _(9 words)_

> On screen: Reservations are rows with time ranges; overlap is rejected by the database

Each reservation is a time range, so the data refuses overlap. _(11 words)_

> On screen: Reschedule and same-day Express rules (SYSTEM_DESIGN §4.3)

And same-day express has clear rules: two hours' notice, a twenty percent quota, and parts in stock. _(17 words)_

## 3. Implementation — 1:35 to 2:10

> On screen: The availability engine: pure functions over minutes, tested without a database

Here's the engine: pure functions, tested without a database. _(9 words)_

> On screen: Booking transaction: take the dealership-day lock, then re-check and insert

And the booking itself: lock, check again, then save. _(9 words)_

> On screen: 20 parallel requests for one slot → exactly one 201, one row. Remove the lock → the test goes red

My favourite test: twenty requests race for one slot, and exactly one wins. Remove the lock, and it fails. _(19 words)_

> On screen: One command proves it all. Numbers and commands: docs/quality.md

One command, pnpm verify, runs it all: two hundred sixty-four API tests, sixty-seven web tests, and nearly ninety-nine percent mutation score. _(21 words)_

## 4. AI collaboration — 2:10 to 3:00

> On screen: Strategy: decisions stay human — spec and contracts first

I used AI deliberately. Claude Opus coordinated, Claude Sonnet agents built in parallel, but the decisions stayed mine: spec and contracts first. _(22 words)_

> On screen: Small work packages · exclusive file ownership · parallel worktrees

Each agent got a small package and owned its own files. _(11 words)_

> On screen: Agents must report evidence and flag spec contradictions, not invent behaviour

Every agent had to prove its work, and flag spec gaps instead of guessing. _(14 words)_

> On screen: Verification: diff review · mutation tests at every gate · run the real system

Did it catch real problems? Yes: a test runner that passed failing tests, and a rescheduling deadlock every test missed, until an independent review agent found it. Lesson: verify the verification. _(31 words)_

## 5. Product demo — 3:00 to 5:00

> On screen: Pick a day. Slots that cannot be covered are greyed out, with the reason.

Let's see it live. Pick a service and a day; times that can't be covered are greyed out, with the reason. _(21 words)_

> On screen: The first free time is already chosen. On the right: the bay and technician we will reserve.

On the right, the exact bay and technician they will get. _(11 words)_

> On screen: Confirm — both are checked again and reserved together.

On confirm, both are checked again and reserved together. _(9 words)_

> On screen: Booked. You get a booking number and the exact bay and technician.

Booked. _(1 words)_

> On screen: You pick…

Now, what if I pick a time… _(7 words)_

> On screen: …but somebody else just booked it.

and someone else gets there first? _(6 words)_

> On screen: No error code, no dead end: the closest free times are offered right away.

No dead end: the closest free times appear right away. _(10 words)_

> On screen: Nothing is chosen for you. Pick one of the alternatives, then confirm.

I pick one, and confirm. _(5 words)_

> On screen: Booked — no double booking, even when two people race for one slot.

Two people raced for one slot, and nobody was double booked. _(11 words)_

> On screen: Your vehicle, service and dealership stay the same. Your current time is marked.

Plans change. Same booking number, nothing pre-selected, so nobody moves it by accident. _(13 words)_

> On screen: Move it — the new time is checked and reserved before the old one is released.

The new time is secured before the old one is released. _(11 words)_

> On screen: Today is marked SAME-DAY. Express slots start two hours from now.

Need it today? Same-day is for express jobs, starting two hours from now. _(13 words)_

> On screen: A longer job like brake pads cannot be booked for today. We say so — and what to do.

Longer jobs like brake pads can't be squeezed in, and the page says why. _(14 words)_

> On screen: Booked for today. The parts are reserved too, so the job cannot be blocked by missing stock.

Booked, with parts reserved, so missing stock can't block the job. _(11 words)_

> On screen: Each row is a bay or a technician. Express jobs are tagged.

And the advisor sees every bay and technician, hour by hour. _(11 words)_

> On screen: The customer arrives: the advisor taps "Check in".

The customer arrives. One tap, and they're checked in. _(9 words)_

## 6. Closing — 5:00 to 5:20

> On screen: What I learned, and what comes next

What did I learn? AI agents scale when the spec comes first, but integration needs a human eye. Next: authentication, technician shifts, and a database-enforced quota. _(26 words)_

> On screen: Thanks for watching

Thank you for watching. _(4 words)_

