# Cadence

A day-by-day study planner for the CBSE Class 10 boards. It runs on a phone, works offline, and works with any AI.

- No account, no server, no API keys, no tracking. Everything a student types stays on their own phone.
- Plain HTML, CSS and JavaScript. No build step: serve the folder as it is.
- The student's own AI can change the plan. It writes a short block of commands under the word `CADENCE`; the student copies it, sees every change, and taps Apply.
- Backup is one file, saved and opened from Settings.

Exam dates come from the CBSE date sheet of 6 November 2026 and the chapter list from the 2026-27 syllabus. Always check dates against the admit card.

`data/contests.json` is a separate public calendar of programming contests, refreshed every 6 hours by `scripts/fetch-contests.mjs`. The study planner does not use it.

Not connected with CBSE, NCERT, Google, OpenAI or Anthropic. The heading font is Fraunces, under the SIL Open Font License (`fonts/OFL.txt`).
