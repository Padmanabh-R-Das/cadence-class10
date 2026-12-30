# Working on this app together

More than one session edits this repository, sometimes in the same hour. The app that students get is the sum of all of it, so nobody's work may replace anybody else's. Read this before the first edit.

## Every time

1. `git pull --rebase` before you start **and** right before you push. Never force-push, never copy a whole older file over a newer one. If two edits touch one line, keep what both of them do.
2. Put a new feature into its own file, and hook it into `app.js` with as few lines as possible. Commit small.
3. A new file goes into `index.html` **and** into `FILES` in `sw.js`. Raise the number in `V` in `sw.js` with every release, or phones keep the old version.
4. Run every test in `tests/` (`node tests/plan.test.js` takes a few minutes, the others seconds).
5. Never commit names, addresses, phone numbers, account emails, school details, family codes or keys. This repository is public.
6. Say in the commit message what the student gets, and add a line under "What must stay" when you add something.

## Who makes what

| File | What it holds |
| --- | --- |
| `data.js`, `detail.js` | Syllabus, exam dates, topics, NCERT exercises, what CBSE's sample paper asks |
| `plan.js` | The brain: which task on which day. No text of the screen, no DOM |
| `steps.js` | The steps that finish one task, and the message for the AI. No DOM |
| `own.js` | What a student changes by hand: own tasks, busy hours, rest days, another day for a task, doubts. Rules first, then the sheets |
| `check.js`, `q/` | Quick questions that show what stayed after a task |
| `kit.js` | The AI prompts and the text of the Board Prep Gem |
| `ai.js` | Reads the CADENCE commands that come back from an AI |
| `speak.js` | Reads a lesson aloud |
| `sync.js`, `src/account.js`, `account.js` | One plan on every device |
| `lotus.js` | Everything drawn: petals, wheel, clock face, mark, small flowers, sky, sounds, first look around. Knows nothing of the plan |
| `day.js` | Today as a flower: the wheel, the clock it turns into, the small clock, the window on top, the bar above every page. `app.js` gives it helpers once and calls `G.draw()` after every change |
| `app.js`, `app.css` | The screens. Everything above can be drawn by another design |

## What must stay when the screens are redesigned or the brain is replaced

- **Steps on every task.** `stepsOf(it)` gives the list, `stepsDrop(it)` draws it as a drop-down, `stepsBox(it)` inside a sheet. Ticks live in `S.ticks[task id][step id]` and sync like the rest. The step in the AI copies `say` and opens the student's own Gem (`ai()[1]`), and offers the full prompt (`wholeMsg`) when no Gem is set up. A new kind of task (a new `stage` in `plan.js`) needs its steps in `steps.js`; the test fails until it has them.
- **The message for the AI on the task itself.** `askAI(it)` in `app.js` draws "Ask Gemini" (or the student's own AI) in today's list, in the middle of the wheel, on the clock and in the sheet of a task. One tap copies the message and opens the student's Gem. It must never again be only inside the steps: it was asked for so that starting takes one tap.
- **Questions after a task.** `quiz()` and `shown()` in `app.js`: what the student can do decides, not the minutes. What went wrong lands in `S.mist`, and `steps.js` puts it into the next message for the AI.
- **Marks that arrive finish their task.** `closes()` in `app.js`: a `score` or `result` from an AI page ticks the practice, test or paper it came from.
- **Links that come in:** `#do/` commands, `#say=` words to read aloud, `#gem=ID` or `#gem=ID&as=EMAIL` the student's own Gem.
- **The wheel tells the truth.** A petal stands at the hour the plan gave it. A task without an hour stands after the others and says "After this". A finished task is an open flower. On the clock each petal is a step of `stepsOf(it)`: half open from `S.ticks`, fully open from the answers in `S.run.got`, which `tick()` then uses instead of asking again.
- **Every size and both looks.** 320 to 1440 wide, text from 15px, targets from 46px, contrast from 4.5 at every hour of the sky (`node tests/lotus.test.js`).
- **One plan.** Cadence plans. The Gem never builds a timetable of its own; asked what to study, it points to Today or hands over a change. STUDY PLAN stays in `kit.js` only for someone without Cadence.
- **One total for every score.** A page the AI makes counts every mark out of the full marks of all its questions, unticked written points as 0; the score card, the percentage, the bottom bar and Send to Cadence show that same result. `SCORE RULE` in `kit.js` (setup, PRACTICE SET, MOCK PAPER) and `SCORE` in `app.js` and `steps.js`.
- **The Gem holds the paper patterns** (`setup`), checks its keys twice, counts time from the clock, keeps taps in localStorage and draws no map of India. 27 Dec: written after reading all 18 prompts; only LESSON, PRACTICE SET, PDF and the plan change were run in the real Gemini.
- **English by default.** The app, and everything the AI answers or makes. She may talk in any language; Hindi comes only when she asks, and for the Hindi subject.
- **Plain speech.** The student never has to know a command word.
- **Changes without an AI.** Own tasks, busy hours, a rest day, another day and doubts are a few taps (`own.js`). An own task that was not done is asked about on the next three days (`left`), never moved by itself: her real plan had a pre-board revision and 180-minute tasks lying there. Its minutes come out of the day's plan. The same marks or the same task twice on one day are kept once (`mend`, `twice`).
- **One part at a time on a phone.** `byPart(page, [[key, name, nodes]])` in `app.js`, taken from the general Cadence: below 760 px a page shows one part under a switch that stays, on a laptop all of them. Long pages must not come back.
- **One look.** What the AI makes looks like Cadence: `kit.js` holds the look (pond green, ivory for PDFs, Fraunces and Mukta, the subject colours of `app.css`). Change a colour in both places. Her lotus look stays; the grey and amber of the general Cadence is not for this app.
- **PDF is a file, never a page.** Pages inside Gemini cannot print, save or open windows on a phone. No prompt may ask for a Print button, `window.print` or `window.open`; Speak and Send to Cadence are real links. `tests/own.test.js` stops such a prompt.
- **Works without an AI, without an account and without internet.**

## Facts found by testing (25 Dec 2026)

- Gemini has no link that types a message in: `?q=`, `?prompt=`, `?query=`, `?text=` and `prompt_text` were all ignored, in a Gem and in a normal chat. So: copy, open, paste. ChatGPT and Claude do take `?q=`.
- A Gem link needs `?authuser=EMAIL` when a browser is signed in to several Google accounts, or it opens in the wrong one.
- (26 Dec) On her phone a page in Canvas said "popup blocked" for `window.open`, and `window.print` did nothing. Asked for a PDF file, Gemini writes a document whose own Export menu has PDF, and that downloads.
- (26 Dec) Asked for a few questions in plain words, Gemini answered with its own quiz card, which can't send marks. The Gem's text now forbids those cards.
- (27 Dec) The Gem's Default tool Canvas does not switch Canvas on, and no instruction in the Gem does. The message has to say it. "Open this in Canvas." failed 1 of 3 times; "Open this in Canvas and build an interactive HTML page for me." worked 4 of 4. `A.page()` in `ai.js` puts it before page jobs, never before talk. Without it the Gem does the job in the chat.
- (27 Dec) The PDF notes are in HER OWN style, which she wrote herself: blackboard, calligraphic headings, bullets only, flowcharts, Venn diagrams, tables, exam questions. Don't change it unless she asks. The same LOOK text stands three times in `kit.js` (setup, PDF, WRAP UP): change all three.
- (27 Dec) Two faults seen in blackboard notes: "black from edge to edge" made one page-sized box and lost every page after the first; a <sub> tag inside an SVG broke the drawing. The LOOK text forbids both.
- (27 Dec) With the Canvas chip on, "make a PDF" gives code (she reported it). Chip off, the same chat gives a document with Export, PDF.
- Pages inside Gemini's Canvas have no voice. They hand their words to `#say=`.
