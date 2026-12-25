# Cadence, Class 10

A day-by-day study planner for the CBSE Class 10 boards. It is designed for a phone, has its own laptop layout, works offline, and works with any AI.

- Works without an account. Everything a student types stays on their own device.
- A family that has been invited can sign in with Google, and the plan is then the same on every device (`sync.js`, `src/account.js`). Only the plan is stored, only that account can read it, and it can be deleted from Settings. See `privacy.html`.
- No API keys, no tracking, no ads.
- Plain HTML, CSS and JavaScript. Only `account.js` is built (from `src/account.js`); serve the folder as it is.
- The student's own AI can change the plan. It writes a short block of commands under the word `CADENCE`; the student copies it, sees every change, and taps Apply.
- Backup is one file, saved and opened from Settings.

Exam dates come from the CBSE date sheet of 6 November 2026 and the chapter list from the 2026-27 syllabus. Always check dates against the admit card.

Not connected with CBSE, NCERT, Google, OpenAI or Anthropic. The fonts are Fraunces and Mukta, under the SIL Open Font License (`fonts/OFL.txt`).

## How the plan is made

`plan.js` makes it on the device, with no AI: `data.js` has the chapters and their marks, `detail.js` what each chapter covers, where it is in the NCERT book and what CBSE's sample paper asked. A chapter goes through learn, practise and test, at least a day apart, then comes back before it is forgotten. Low marks send it back a step. The days before a paper belong to that paper.

Today is drawn as a lotus (`lotus.js`, `day.js`): one petal for each task at its hour, and one for each step once the clock runs.

Every task then says how to finish it: `steps.js` makes its steps and the one message for the AI. Working on the code: read `WORKING.md` first.

`node tests/plan.test.js` lives through every day up to the last paper for 60 different students and stops on anything that must never happen: something new the evening before a paper, two tasks at one time, a test before practice, a chapter that is never opened.
