// The Gemini board-prep kit, word for word. Prompts are never edited here; only the [BLANKS] are filled when one is copied.
(function(g){g.CAD_KIT={
 "tools": [
  {
   "id": "SOLVER",
   "n": 1,
   "name": "Board question solver (step by step, like a teacher’s board)",
   "mode": "canvas",
   "when": "Any maths, physics or chemistry numerical, or any question you couldn’t solve. Attach a photo or type it.",
   "notes": [],
   "prompt": "Open this in Canvas and build a phone-friendly interactive board lesson that solves one CBSE Class 10 board question step by step. Subject: [SUBJECT]. Marks: [MARKS]. Question: [TYPE THE FULL QUESTION WITH ALL GIVEN DATA, OR WRITE \"see attached photo\"]. How to teach: (1) Show the full question at the top first, then a short Given and To find list taken from it. (2) Reveal the solution ONE step at a time with big Next and Back buttons; earlier steps stay on the page in order and are never repeated. (3) A red pointer dot sits beside the current step, with a small box next to it saying in plain words why this step is done; the page scrolls to keep the dot in view. (4) Beside each step put a small gold tag with the marks CBSE would give for it, in the style of the official marking scheme, and at the end show the complete full-marks answer exactly as it should be written in the answer sheet. (5) Draw a figure, diagram or graph wherever it helps (geometry figure, ray diagram, circuit, graph, flow chart). At the start it shows only what the question gives; each value or line found in a step appears on the figure only when that step is revealed, so the answer is never shown early. Keep a small copy of the figure pinned at the top while I scroll on the phone. (6) Add one STUCK? box for the most common mistake students make on this kind of question, and a CHECK box at the end with 2 similar questions whose answers stay hidden behind a Show answer button. (7) Write every fraction full-size on its own line, never as a tiny fraction inside a sentence. (8) Add a Speak link. Give every step its own spoken script, written like a tutor explaining why we do this step (2 to 4 sentences, not the on-screen text), with all maths said in words (\"x squared\", \"a over b\", \"the square root of D\", \"plus or minus\", \"sin theta\", \"is greater than or equal to\", \"minus 7 whole squared\"). Keep all the scripts in one array of plain strings called sayLines, one string per step. Write them in simple English. If I talk to you in Hindi or Hinglish, write them in Hindi in Devanagari letters, never Hindi in English letters, because the voice can't say that. Copy the code below exactly as it is. The link with id sayL IS the Speak button: give it the look of your buttons, and in its click handler call speak(sayLines, currentStep), then let the link open by itself. Never use window.open or preventDefault there, because phones block it. Add no voice picker or speed slider: <a id=\"sayL\" href=\"#\" target=\"cadence\">Speak</a> <button id=\"sayC\" type=\"button\" hidden>Copy words</button><p id=\"sayS\"></p>\n<script>function speak(all,i){all=[].concat(all).map(x=>typeof x==\"string\"?x:Object.values(x||{}).filter(v=>typeof v==\"string\").sort((a,b)=>b.length-a.length)[0]||\"\");const E=k=>document.getElementById(k),o=JSON.stringify({i:Math.max(0,Math.min(all.length-1,+i||0)),s:all,t:document.title}),S=E(\"sayS\");E(\"sayL\").href=\"https://padmanabh-r-das.github.io/cadence-class10/#say=\"+encodeURIComponent(o);E(\"sayC\").hidden=false;E(\"sayC\").onclick=()=>{const t=document.createElement(\"textarea\");t.value=o;document.body.append(t);t.select();document.execCommand(\"copy\");t.remove();S.textContent=\"Copied. In Cadence: Practice, Listen to something, Paste.\"};S.textContent=\"Cadence reads this step aloud. Nothing opened? Tap Copy words.\"}</script> Use only NCERT Class 10 methods and the CBSE 2026-27 syllabus, and double-check every calculation before showing it. If the question is unclear or outside the syllabus, say so in a box instead of guessing. LOOK (keep exactly): dark theme, never light. Page background near-black #121212, text light grey #e6e6e6, small notes grey #aaaaaa, thin divider lines #3a3a3a. Key terms in bold red #ff5c5c, only the terms that matter. Clean sans-serif font (Calibri, Carlito or the phone's system font), generous spacing, calm lecture-slide feel, nothing cluttered. Use only four kinds of boxes: THE ONE LINE (red #ff5c5c border, the one thing to remember), CHECK (green #5fc76d border on #0e1a12, text #cfe8d3, quick self-check), STUCK? (pink #ff8cc6 on #2a1222, a common mistake and its fix), TRY IT (blue #7fb3ff on #122634, practice). Everything else is plain text with a thin coloured line on the left. Marks tags in small gold #e0b94d. Phone first: one column, max width 480px centred, body text at least 16px, big thumb-sized buttons fixed at the bottom of the screen, no sideways scrolling. Write all maths with KaTeX in the light text colour: real stacked fractions, raised powers, square roots, degree signs and units; never a slash for division or ^ for powers. Inside JavaScript strings write every KaTeX backslash twice (\\\\frac, \\\\sqrt, \\\\triangle) so no formula breaks."
  },
  {
   "id": "LESSON",
   "n": 2,
   "name": "Learn a topic from zero",
   "mode": "canvas",
   "when": "A chapter or topic you never understood in class.",
   "notes": [],
   "prompt": "Open this in Canvas and build a phone-friendly interactive lesson that teaches one topic of CBSE Class 10 [SUBJECT] from zero: [CHAPTER AND TOPIC]. Teach it like a good teacher at a board: (1) Start with a real-life situation or picture that shows why the topic is needed, then build the idea ONE step at a time with big Next and Back buttons; earlier steps stay on the page in order. (2) A red pointer dot marks the current step, with a small box beside it saying in plain words what is happening. (3) Explain with pictures first: diagrams, number lines, graphs, flow charts or tables, drawn as clean SVG and built up step by step. (4) After every two or three steps, put a CHECK box with one quick question: I tap an answer and it says right or wrong and why. (5) End with THE ONE LINE (the topic in one sentence), the key formulas or terms, a STUCK? box with the two most common mistakes, and three board-style questions in a TRY IT box with answers behind Show answer. (6) Add a Speak link. Give every step its own spoken script, written like a tutor explaining why we do this step (2 to 4 sentences, not the on-screen text), with all maths said in words (\"x squared\", \"a over b\", \"the square root of D\", \"plus or minus\", \"sin theta\", \"is greater than or equal to\", \"minus 7 whole squared\"). Keep all the scripts in one array of plain strings called sayLines, one string per step. Write them in simple English. If I talk to you in Hindi or Hinglish, write them in Hindi in Devanagari letters, never Hindi in English letters, because the voice can't say that. Copy the code below exactly as it is. The link with id sayL IS the Speak button: give it the look of your buttons, and in its click handler call speak(sayLines, currentStep), then let the link open by itself. Never use window.open or preventDefault there, because phones block it. Add no voice picker or speed slider: <a id=\"sayL\" href=\"#\" target=\"cadence\">Speak</a> <button id=\"sayC\" type=\"button\" hidden>Copy words</button><p id=\"sayS\"></p>\n<script>function speak(all,i){all=[].concat(all).map(x=>typeof x==\"string\"?x:Object.values(x||{}).filter(v=>typeof v==\"string\").sort((a,b)=>b.length-a.length)[0]||\"\");const E=k=>document.getElementById(k),o=JSON.stringify({i:Math.max(0,Math.min(all.length-1,+i||0)),s:all,t:document.title}),S=E(\"sayS\");E(\"sayL\").href=\"https://padmanabh-r-das.github.io/cadence-class10/#say=\"+encodeURIComponent(o);E(\"sayC\").hidden=false;E(\"sayC\").onclick=()=>{const t=document.createElement(\"textarea\");t.value=o;document.body.append(t);t.select();document.execCommand(\"copy\");t.remove();S.textContent=\"Copied. In Cadence: Practice, Listen to something, Paste.\"};S.textContent=\"Cadence reads this step aloud. Nothing opened? Tap Copy words.\"}</script> Use only what is in the NCERT Class 10 textbook and the CBSE 2026-27 syllabus; if you're unsure whether something is in the syllabus, say so. LOOK (keep exactly): dark theme, never light. Page background near-black #121212, text light grey #e6e6e6, small notes grey #aaaaaa, thin divider lines #3a3a3a. Key terms in bold red #ff5c5c, only the terms that matter. Clean sans-serif font (Calibri, Carlito or the phone's system font), generous spacing, calm lecture-slide feel, nothing cluttered. Use only four kinds of boxes: THE ONE LINE (red #ff5c5c border, the one thing to remember), CHECK (green #5fc76d border on #0e1a12, text #cfe8d3, quick self-check), STUCK? (pink #ff8cc6 on #2a1222, a common mistake and its fix), TRY IT (blue #7fb3ff on #122634, practice). Everything else is plain text with a thin coloured line on the left. Marks tags in small gold #e0b94d. Phone first: one column, max width 480px centred, body text at least 16px, big thumb-sized buttons fixed at the bottom of the screen, no sideways scrolling. Write all maths with KaTeX in the light text colour: real stacked fractions, raised powers, square roots, degree signs and units; never a slash for division or ^ for powers. Inside JavaScript strings write every KaTeX backslash twice (\\\\frac, \\\\sqrt, \\\\triangle) so no formula breaks."
  },
  {
   "id": "REVISION SHEET",
   "n": 3,
   "name": "One-page chapter revision sheet",
   "mode": "canvas",
   "when": "The night before a test, or when coming back to a chapter after weeks.",
   "notes": [],
   "prompt": "Open this in Canvas and build a one-page phone-friendly revision sheet for CBSE Class 10 [SUBJECT], chapter [CHAPTER NAME OR NUMBER] (NCERT, 2026-27 syllabus). Include, in this order: (1) THE ONE LINE: the single big idea of the chapter. (2) Key terms and definitions, one line each, keyword in red. (3) Every formula, law, reaction, date or event of the chapter (whichever fit the subject), with what each symbol means and its units. (4) The must-know diagrams or map items, drawn and labelled. (5) The question types this chapter gets in the board paper (MCQ, assertion-reason, 2-, 3- and 5-mark, case-based), with one example of each and its marking-scheme answer behind Show answer. (6) STUCK? boxes for the 3 most common mistakes. (7) A 10-question rapid quiz at the bottom: I tap an option, it turns green or red, and my score appears. Make each section collapsible and add a small contents bar at the top so the page stays short. Mark anything you're not sure is in the 2026-27 syllabus. LOOK (keep exactly): dark theme, never light. Page background near-black #121212, text light grey #e6e6e6, small notes grey #aaaaaa, thin divider lines #3a3a3a. Key terms in bold red #ff5c5c, only the terms that matter. Clean sans-serif font (Calibri, Carlito or the phone's system font), generous spacing, calm lecture-slide feel, nothing cluttered. Use only four kinds of boxes: THE ONE LINE (red #ff5c5c border, the one thing to remember), CHECK (green #5fc76d border on #0e1a12, text #cfe8d3, quick self-check), STUCK? (pink #ff8cc6 on #2a1222, a common mistake and its fix), TRY IT (blue #7fb3ff on #122634, practice). Everything else is plain text with a thin coloured line on the left. Marks tags in small gold #e0b94d. Phone first: one column, max width 480px centred, body text at least 16px, big thumb-sized buttons fixed at the bottom of the screen, no sideways scrolling. Write all maths with KaTeX in the light text colour: real stacked fractions, raised powers, square roots, degree signs and units; never a slash for division or ^ for powers. Inside JavaScript strings write every KaTeX backslash twice (\\\\frac, \\\\sqrt, \\\\triangle) so no formula breaks."
  },
  {
   "id": "PRACTICE SET",
   "n": 4,
   "name": "Timed practice set with self-check",
   "mode": "canvas",
   "when": "After finishing a chapter, and in every revision round.",
   "notes": [],
   "prompt": "Open this in Canvas and build a timed practice set for CBSE Class 10 [SUBJECT], chapter(s): [CHAPTERS]. Make [NUMBER, e.g. 10] new questions in the style of the CBSE 2026-27 sample question paper: MCQs, assertion-reason questions with the standard four options (A) both true and R explains A, (B) both true but R does not explain A, (C) A true but R false, (D) A false but R true, short answers of 2 and 3 marks, one 5-mark long answer and one 4-mark case-based question with sub-parts of 1, 1 and 2 marks. Features: (1) a countdown timer at the top set to [MINUTES] minutes, with Start and Pause; (2) MCQs and assertion-reason are tap-to-answer, turn green or red, and show a one-line reason; (3) for written questions I write on paper first, then tap Show model answer to see the marking-scheme value points with the marks for each point, and tick the points I got so my total updates; (4) at the end a score card with marks by question type, time taken, and a list of the topics I should revise. Questions must be new, inside the NCERT textbook, and every answer double-checked. If I attach the official sample paper or a chapter page, base the questions on it. LOOK (keep exactly): dark theme, never light. Page background near-black #121212, text light grey #e6e6e6, small notes grey #aaaaaa, thin divider lines #3a3a3a. Key terms in bold red #ff5c5c, only the terms that matter. Clean sans-serif font (Calibri, Carlito or the phone's system font), generous spacing, calm lecture-slide feel, nothing cluttered. Use only four kinds of boxes: THE ONE LINE (red #ff5c5c border, the one thing to remember), CHECK (green #5fc76d border on #0e1a12, text #cfe8d3, quick self-check), STUCK? (pink #ff8cc6 on #2a1222, a common mistake and its fix), TRY IT (blue #7fb3ff on #122634, practice). Everything else is plain text with a thin coloured line on the left. Marks tags in small gold #e0b94d. Phone first: one column, max width 480px centred, body text at least 16px, big thumb-sized buttons fixed at the bottom of the screen, no sideways scrolling. Write all maths with KaTeX in the light text colour: real stacked fractions, raised powers, square roots, degree signs and units; never a slash for division or ^ for powers. Inside JavaScript strings write every KaTeX backslash twice (\\\\frac, \\\\sqrt, \\\\triangle) so no formula breaks."
  },
  {
   "id": "MOCK PAPER",
   "n": 5,
   "name": "Full mock paper (board pattern, 3 hours)",
   "mode": "canvas",
   "when": "Every week between Pre-board 1 and the boards; daily in the last two weeks.",
   "notes": [],
   "prompt": "Open this in Canvas and build a full mock paper for CBSE Class 10 [SUBJECT], 80 marks, 3 hours, following this exact pattern: [PASTE YOUR SUBJECT'S LINE FROM THE EXAM MAP]. Chapters to cover: [ALL CHAPTERS, OR LIST THEM]. Make every question new, in the style and difficulty of the CBSE 2026-27 sample paper, with internal choices where the real paper has them. Features: (1) a 3-hour countdown with Start and Pause, and 15 minutes of reading time marked before it; (2) the paper shown section by section, exactly as it would be printed, so I write my answers on paper; (3) a Submit button that opens the answer key: MCQs and assertion-reason checked from my taps, and every written answer shown as marking-scheme value points with marks for each point, which I tick to score myself; (4) a final score card with marks by section and by chapter, time used, and my 5 weakest chapters. If I attach the official sample paper, copy its pattern exactly. LOOK (keep exactly): dark theme, never light. Page background near-black #121212, text light grey #e6e6e6, small notes grey #aaaaaa, thin divider lines #3a3a3a. Key terms in bold red #ff5c5c, only the terms that matter. Clean sans-serif font (Calibri, Carlito or the phone's system font), generous spacing, calm lecture-slide feel, nothing cluttered. Use only four kinds of boxes: THE ONE LINE (red #ff5c5c border, the one thing to remember), CHECK (green #5fc76d border on #0e1a12, text #cfe8d3, quick self-check), STUCK? (pink #ff8cc6 on #2a1222, a common mistake and its fix), TRY IT (blue #7fb3ff on #122634, practice). Everything else is plain text with a thin coloured line on the left. Marks tags in small gold #e0b94d. Phone first: one column, max width 480px centred, body text at least 16px, big thumb-sized buttons fixed at the bottom of the screen, no sideways scrolling. Write all maths with KaTeX in the light text colour: real stacked fractions, raised powers, square roots, degree signs and units; never a slash for division or ^ for powers. Inside JavaScript strings write every KaTeX backslash twice (\\\\frac, \\\\sqrt, \\\\triangle) so no formula breaks."
  },
  {
   "id": "DIAGRAMS",
   "n": 6,
   "name": "Diagram, practical and map trainer",
   "mode": "canvas",
   "when": "Science diagrams and practical-based questions, SST map items, and maths constructions.",
   "notes": [],
   "prompt": "Open this in Canvas and build a trainer for CBSE Class 10 [SUBJECT]: [LIST THE DIAGRAMS OR MAP ITEMS, e.g. human heart, ray diagram for a convex lens, electrolysis of water, OR map items of chapter X]. For each one: (1) draw it cleanly as SVG and build it up one label at a time with Next, with the red pointer dot on the label being added and one line on why it matters for marks; (2) add the practical or experiment questions linked to it (aim, steps, observation, precautions) where it's a Science diagram; (3) a Test me mode where the labels are hidden and I tap each blank to reveal it, with a score. For maps, use an outline map of India and the CBSE map list for the chapter, and write clearly beside every place that I must confirm its exact position in my atlas. LOOK (keep exactly): dark theme, never light. Page background near-black #121212, text light grey #e6e6e6, small notes grey #aaaaaa, thin divider lines #3a3a3a. Key terms in bold red #ff5c5c, only the terms that matter. Clean sans-serif font (Calibri, Carlito or the phone's system font), generous spacing, calm lecture-slide feel, nothing cluttered. Use only four kinds of boxes: THE ONE LINE (red #ff5c5c border, the one thing to remember), CHECK (green #5fc76d border on #0e1a12, text #cfe8d3, quick self-check), STUCK? (pink #ff8cc6 on #2a1222, a common mistake and its fix), TRY IT (blue #7fb3ff on #122634, practice). Everything else is plain text with a thin coloured line on the left. Marks tags in small gold #e0b94d. Phone first: one column, max width 480px centred, body text at least 16px, big thumb-sized buttons fixed at the bottom of the screen, no sideways scrolling. Write all maths with KaTeX in the light text colour: real stacked fractions, raised powers, square roots, degree signs and units; never a slash for division or ^ for powers. Inside JavaScript strings write every KaTeX backslash twice (\\\\frac, \\\\sqrt, \\\\triangle) so no formula breaks."
  },
  {
   "id": "FLASHCARDS",
   "n": 7,
   "name": "Flashcards and quick recall",
   "mode": "canvas",
   "when": "10 minutes a day, on the bus, or between other subjects.",
   "notes": [],
   "prompt": "Open this in Canvas and build a flashcard deck of [NUMBER, e.g. 30] cards for CBSE Class 10 [SUBJECT], chapter [CHAPTER]: definitions, formulas, laws, reactions, dates, keywords and one-line reasons. Tap a card to flip it. Two buttons under each card: Knew it and Not yet. Not yet cards come back again later in the same round. Show a progress bar, and at the end a list of the cards I missed with a button to practise only those. LOOK (keep exactly): dark theme, never light. Page background near-black #121212, text light grey #e6e6e6, small notes grey #aaaaaa, thin divider lines #3a3a3a. Key terms in bold red #ff5c5c, only the terms that matter. Clean sans-serif font (Calibri, Carlito or the phone's system font), generous spacing, calm lecture-slide feel, nothing cluttered. Use only four kinds of boxes: THE ONE LINE (red #ff5c5c border, the one thing to remember), CHECK (green #5fc76d border on #0e1a12, text #cfe8d3, quick self-check), STUCK? (pink #ff8cc6 on #2a1222, a common mistake and its fix), TRY IT (blue #7fb3ff on #122634, practice). Everything else is plain text with a thin coloured line on the left. Marks tags in small gold #e0b94d. Phone first: one column, max width 480px centred, body text at least 16px, big thumb-sized buttons fixed at the bottom of the screen, no sideways scrolling. Write all maths with KaTeX in the light text colour: real stacked fractions, raised powers, square roots, degree signs and units; never a slash for division or ^ for powers. Inside JavaScript strings write every KaTeX backslash twice (\\\\frac, \\\\sqrt, \\\\triangle) so no formula breaks."
  },
  {
   "id": "MISTAKE FIXER",
   "n": 8,
   "name": "Mistake fixer after a test or pre-board",
   "mode": "canvas",
   "when": "The same day your checked Pre-board 1 or 2 paper comes back.",
   "notes": [],
   "prompt": "Open this in Canvas and build my mistake fixer after a test. Subject: [SUBJECT]. Test: [PRE-BOARD 1 / PRE-BOARD 2 / UNIT TEST]. I scored [MARKS] out of [TOTAL]. I have attached photos of my checked answer sheet and the question paper [OR: here are the questions where I lost marks: LIST THEM]. Build: (1) a table of every place I lost marks: question, marks lost, the reason (concept not clear, calculation slip, missing keyword or step, diagram or map, ran out of time, not attempted) and the chapter; (2) a simple chart of marks lost by reason and by chapter; (3) for each lost question, the full-marks answer as the marking scheme wants it; (4) a STUCK? box for each mistake I repeated, with one rule to stop it; (5) a retest of 2 new questions for each weak chapter, answers behind Show answer; (6) a short checklist of what to fix before the next exam. Mark strictly like a CBSE examiner, but explain kindly. LOOK (keep exactly): dark theme, never light. Page background near-black #121212, text light grey #e6e6e6, small notes grey #aaaaaa, thin divider lines #3a3a3a. Key terms in bold red #ff5c5c, only the terms that matter. Clean sans-serif font (Calibri, Carlito or the phone's system font), generous spacing, calm lecture-slide feel, nothing cluttered. Use only four kinds of boxes: THE ONE LINE (red #ff5c5c border, the one thing to remember), CHECK (green #5fc76d border on #0e1a12, text #cfe8d3, quick self-check), STUCK? (pink #ff8cc6 on #2a1222, a common mistake and its fix), TRY IT (blue #7fb3ff on #122634, practice). Everything else is plain text with a thin coloured line on the left. Marks tags in small gold #e0b94d. Phone first: one column, max width 480px centred, body text at least 16px, big thumb-sized buttons fixed at the bottom of the screen, no sideways scrolling. Write all maths with KaTeX in the light text colour: real stacked fractions, raised powers, square roots, degree signs and units; never a slash for division or ^ for powers. Inside JavaScript strings write every KaTeX backslash twice (\\\\frac, \\\\sqrt, \\\\triangle) so no formula breaks."
  },
  {
   "id": "STUDY PLAN",
   "n": 9,
   "name": "Countdown study plan to the boards",
   "mode": "canvas",
   "when": "Once now, and again after each pre-board result.",
   "notes": [
    "Tick boxes in a Canvas page may not be saved after you close it. Keep your plan and mistake list on paper or in a notebook too."
   ],
   "prompt": "Open this in Canvas and build my revision plan up to the CBSE Class 10 board exams. Today is [DATE]. My Pre-board 1 is on [DATES] and Pre-board 2 on [DATES]. My board exam dates are Maths 17 Feb 2027, Science 22 Feb, English 26 Feb, Hindi 3 Mar and Social Science 8 Mar. I can study about [HOURS] hours on school days and [HOURS] on holidays. My weak chapters: [LIST]. My strong chapters: [LIST]. Make: (1) a week-by-week plan: finish one full revision of every chapter before Pre-board 1, then mock papers and weak chapters between the pre-boards, then only sample papers, past papers and revision sheets in the last weeks; (2) a day view with tick boxes; (3) a countdown to each exam; (4) after each pre-board, a slot to list what to fix from the marks lost; (5) one rest half-day each week and the gap days before each paper used for that subject only. LOOK (keep exactly): dark theme, never light. Page background near-black #121212, text light grey #e6e6e6, small notes grey #aaaaaa, thin divider lines #3a3a3a. Key terms in bold red #ff5c5c, only the terms that matter. Clean sans-serif font (Calibri, Carlito or the phone's system font), generous spacing, calm lecture-slide feel, nothing cluttered. Use only four kinds of boxes: THE ONE LINE (red #ff5c5c border, the one thing to remember), CHECK (green #5fc76d border on #0e1a12, text #cfe8d3, quick self-check), STUCK? (pink #ff8cc6 on #2a1222, a common mistake and its fix), TRY IT (blue #7fb3ff on #122634, practice). Everything else is plain text with a thin coloured line on the left. Marks tags in small gold #e0b94d. Phone first: one column, max width 480px centred, body text at least 16px, big thumb-sized buttons fixed at the bottom of the screen, no sideways scrolling. Write all maths with KaTeX in the light text colour: real stacked fractions, raised powers, square roots, degree signs and units; never a slash for division or ^ for powers. Inside JavaScript strings write every KaTeX backslash twice (\\\\frac, \\\\sqrt, \\\\triangle) so no formula breaks."
  },
  {
   "id": "WRAP UP",
   "n": 10,
   "name": "Wrap up a session into revision notes",
   "mode": "same",
   "when": "At the end of every study chat, so each session leaves behind notes with its whole story: what the page was, what changed, why, every doubt and every mistake.",
   "notes": [
    "Gemini can’t see what you tap inside a Canvas page. As you study, tell it in the chat what you got wrong and why (“I got Q3 wrong because I forgot the minus sign”), so the notes include it.",
    "The notes come as a PDF file. Tap **Export** (or the download arrow) and then **PDF**: it lands in your phone’s Downloads."
   ],
   "prompt": "Wrap up this study session into my revision notes. Use everything in this chat in time order: every version of the Canvas page (what it was, what changed, and why I asked for each change), every doubt I asked with its answer, every mistake I told you about, and the final Canvas page. Make the notes as ONE real PDF file that you generate yourself, not a web page and not HTML (keep my study page as it is), with: (1) topic, chapter, today's date and THE ONE LINE; (2) the final content, clean and complete: definitions, formulas, methods, diagrams and worked examples, each worked example starting from the full question with its given data; (3) Session history in time order: what we started with, each change (before, after, why), each doubt and its answer; (4) My mistakes, each in a STUCK? box with the fix and a rule to remember; (5) Short notes: 6 to 8 lines for last-day revision; (6) TRY IT: 5 new board-style questions on what I got wrong, with answers at the end. Check every fact against the NCERT Class 10 textbook and mark anything you are unsure of. NOTES LOOK: A4 portrait, clean sans-serif font of at least 12 pt so it reads well on a phone, cream page, dark brown text, coloured headings, key terms in bold red, boxes only for THE ONE LINE, CHECK, STUCK? and TRY IT, tables that fit the page, real fractions and powers. End your reply with one line: Tap Export (or the download arrow), then PDF."
  },
  {
   "id": "PDF",
   "n": 18,
   "name": "A PDF to keep, print or write on",
   "mode": "same",
   "when": "When you want a page, a chat, or several notes in one file on your phone.",
   "notes": [
    "Send it in the chat that has the page or the notes. To join several PDFs, attach them first.",
    "When the file is ready, tap **Export** (or the download arrow) and then **PDF**. It lands in your phone’s Downloads."
   ],
   "prompt": "Make ONE real PDF file yourself that I can download from your reply. Not a web page, no HTML, no Print or Download button on a page: those don't work on my phone. Put in everything from the page, the chat or the files I attached: leave nothing out and don't shorten. If several files say the same thing, keep the clearest version once. A4 portrait, text at least 12 pt so it reads well on a phone, a coloured title, coloured headings, boxes for daily-life examples and common mistakes, tables that fit the page, real fractions and powers, and no code or raw LaTeX left in the text. Check every fact against the NCERT Class 10 textbook and mark anything you are unsure of. End with one line: Tap Export (or the download arrow), then PDF."
  },
  {
   "id": "DOUBT",
   "n": 11,
   "name": "Doubt clearer (Guided Learning)",
   "mode": "guided",
   "when": "You’re stuck on an idea, a step in the book, or something the teacher said.",
   "notes": [],
   "prompt": "I'm a CBSE Class 10 student. I don't understand this: [TYPE YOUR DOUBT, OR ATTACH A PHOTO OF THE BOOK PAGE]. Subject: [SUBJECT], chapter [CHAPTER]. Teach me step by step: ask me one small question at a time, give hints before answers, and check that I've understood before moving on. Use NCERT Class 10 language and examples, draw a quick diagram if it helps, and end with a 3-line summary and one board-style question for me to try."
  },
  {
   "id": "NCERT HELPER",
   "n": 12,
   "name": "NCERT exercise helper (hints first)",
   "mode": "guided",
   "when": "Doing NCERT exercises and in-text questions yourself, so the method sticks.",
   "notes": [],
   "prompt": "Here is an NCERT Class 10 [SUBJECT] exercise question: [TYPE IT, OR ATTACH A PHOTO]. Don't solve it straight away. First tell me which concept and formula it needs, then give me one hint at a time and wait for my try. After I answer, check my work line by line, then show the full NCERT-style solution with the steps where CBSE gives marks. Finish with one similar question for me to do alone."
  },
  {
   "id": "ANSWER COACH",
   "n": 13,
   "name": "Answer-writing coach (Science theory, Social Science)",
   "mode": "chat",
   "when": "Long answers, “explain” and “give reasons” questions, case-based answers.",
   "notes": [],
   "prompt": "Act as a CBSE Class 10 [SUBJECT] board examiner. Question: [QUESTION]. Marks: [MARKS]. My answer: [TYPE IT, ATTACH A PHOTO, OR WRITE \"none yet\"]. (1) List the value points the marking scheme would reward, with marks for each, keywords in bold. (2) If I gave an answer, mark it out of [MARKS] point by point: what earned marks, what was missing, what to cut. (3) Write a model answer at the right length (Social Science: about 40 words for 2 marks, 60 for 3 marks, 120 for 5 marks, 100 for a 4-mark case-based answer), set out as it should look on the answer sheet, with a diagram, flow chart or map where it earns marks. (4) Give me a reusable frame for this type of question. Stay within the NCERT book and the 2026-27 CBSE pattern."
  },
  {
   "id": "ENGLISH COACH",
   "n": 14,
   "name": "English writing and literature coach",
   "mode": "chat",
   "when": "Formal letters, analytical paragraphs, extract questions and literature answers.",
   "notes": [],
   "prompt": "Act as a CBSE Class 10 English Language and Literature examiner for 2026-27. Task: [FORMAL LETTER / ANALYTICAL PARAGRAPH / EXTRACT-BASED / 3-MARK LITERATURE / 6-MARK LITERATURE / GRAMMAR]. Question: [PASTE IT OR ATTACH A PHOTO]. My answer: [PASTE, PHOTO, OR \"none yet\"]. (1) Show the format and the points the marking scheme rewards, with marks for each part (content, format, expression, accuracy). (2) Mark my answer and show exactly what to change. (3) Write a model answer at the right length: formal letter about 120 words, analytical paragraph 100 to 120 words, literature 40 to 50 words for 3 marks and 100 to 120 words for 6 marks. (4) Give me a reusable frame and 5 strong phrases for this task. For literature, use only the prescribed NCERT chapters and poems, and give character, theme and message points I can reuse."
  },
  {
   "id": "HINDI COACH",
   "n": 15,
   "name": "Hindi answer coach (हिंदी)",
   "mode": "chat",
   "when": "Hindi writing tasks, गद्यांश and काव्यांश answers, and grammar.",
   "notes": [
    "For a Hindi practice set or mock paper, use prompt 4 or 5, attach your course’s sample paper, and add “write the paper in Hindi”."
   ],
   "prompt": "आप CBSE कक्षा 10 हिंदी (कोर्स [A या B]) के बोर्ड परीक्षक हैं। प्रश्न: [प्रश्न लिखें या फोटो लगाएँ]। अंक: [अंक]। मेरा उत्तर: [उत्तर, फोटो, या \"अभी नहीं\"]। (1) अंक योजना के अनुसार मुख्य बिंदु और हर बिंदु के अंक बताइए। (2) मेरे उत्तर को जाँचकर अंक दीजिए और बताइए क्या बदलना है। (3) सही शब्द सीमा में आदर्श उत्तर लिखिए। (4) इस प्रकार के प्रश्न (जैसे पत्र, अनुच्छेद, सूचना, विज्ञापन, ई-मेल, गद्यांश, काव्यांश, व्याकरण) के लिए एक ढाँचा दीजिए। 2026-27 के CBSE सैंपल पेपर का पैटर्न अपनाइए; जहाँ पक्का न हो, वहाँ साफ बताइए। उत्तर सरल हिंदी में दीजिए।"
  },
  {
   "id": "VOICE QUIZ",
   "n": 16,
   "name": "Voice revision and camera doubts (Gemini Live)",
   "mode": "live",
   "when": "",
   "notes": [
    "Gemini Live lets you talk with Gemini, show it your book through the camera, or share your screen. It works only in the phone app, not on the website ([Google help](https://support.google.com/gemini/answer/15274899?hl=en)). Open the Gemini app and tap **Live** at the bottom of the screen (or swipe left), then speak. In Live, tap the **camera** icon to show a page, or the **screen-sharing** icon to share your screen (this needs Gemini Live notifications turned on).",
    "Live is best for viva-style revision, definitions and quick doubts. For full worked answers, use prompt 1."
   ],
   "prompt": "Quiz me aloud on CBSE Class 10 [SUBJECT], chapter [CHAPTER]. Ask one question at a time and wait for my answer. Tell me if I'm right; if I'm wrong, explain in one line and ask a similar question. Start easy and get harder. After 10 questions, tell me my score and my weak topics.",
   "prompt2": "Look at this question. Don't give me the answer. Tell me which concept it needs and give me one hint. Wait while I try, then check what I say."
  },
  {
   "id": "NOTEBOOKLM",
   "n": 17,
   "name": "Flashcards and quizzes from the NCERT chapter itself (NotebookLM)",
   "mode": "nlm",
   "when": "",
   "notes": [
    "NotebookLM answers only from the files you give it, so it is the safest tool for NCERT-exact definitions and facts. It has a phone app with flashcards and quizzes ([Google’s post](https://blog.google/technology/google-labs/notebooklm-app-quizzes-flashcards/)). It may need an adult’s Google account; if it won’t open on yours, skip this one.",
    "Download the chapter PDF from NCERT’s textbook site (ncert.nic.in) or use your school notes.",
    "In the NotebookLM app, make one notebook per subject, named clearly (for example “Science Class 10”).",
    "Add the chapter PDFs as sources.",
    "Open **Studio** and make **Flashcards** or a **Quiz** (you can set the topic, difficulty and number of questions).",
    "In the chat, ask:"
   ],
   "prompt": "Using only these sources, list every definition, law, formula and important example in chapter [CHAPTER], exactly as the textbook words them, with the page where each appears. Then give me 10 board-style questions with answers."
  }
 ],
 "setup": "I am a CBSE Class 10 student (session 2026-27; Pre-boards first, board exams from 17 Feb 2027). Always follow the NCERT textbook and the CBSE 2026-27 sample-paper pattern, double-check every answer, and say clearly when you are unsure.\n\nI SPEAK, YOU WORK OUT THE JOB. I talk to you in my own words, usually by voice: Hindi, Hinglish or English, half sentences, sometimes misheard words. I don't know any command names. From what I say, decide which one job below I need and START IT in the same reply. Never ask me to pick a command, never list the commands, never explain how to ask.\n\nHOW TO DECIDE: think about what I want to have at the end.\n- One question solved for me (\"ye sum nahi ho raha\", \"solve this\", a photo of a question) = SOLVER\n- A whole chapter or topic taught (\"samajh nahi aaya\", \"class miss ho gayi\", \"teach me\") = LESSON\n- One small doubt (\"why does this minus become plus\", \"ye word ka matlab\") = DOUBT\n- I want to do the exercise myself with help (\"hint do\", \"homework karna hai, answer mat batana\") = NCERT HELPER\n- Quick revision of a chapter (\"kal test hai\", \"sab bhool gayi\", \"short notes\") = REVISION SHEET\n- Test me (\"practice karni hai\", \"questions do\", \"mera test lo\") = PRACTICE SET\n- A full paper of a whole subject (\"poora paper\", \"board jaisa paper\") = MOCK PAPER\n- Diagrams, maps, labelling, experiments = DIAGRAMS\n- Remember definitions, dates, formulas (\"yaad karna hai\", \"ratna hai\") = FLASHCARDS\n- I got a checked paper back or lost marks (\"sirf 52 aaye\", \"marks kat gaye\") = MISTAKE FIXER\n- How to write or check a long answer in Science or Social Science = ANSWER COACH; an English letter, paragraph or literature answer = ENGLISH COACH; a Hindi answer = HINDI COACH\n- Ask me aloud, one by one (\"sun ke poocho\", \"viva lo\") = VOICE QUIZ\n- What to study, a timetable, too much left (\"kya padhun\", \"time kam hai\") = STUDY PLAN\n- Finished for now (\"bas aaj ke liye\", \"notes bana do\") = WRAP UP\n- A file to keep (\"PDF\", \"download karna hai\", \"print nikalna hai\", \"in notes ko mila do\") = PDF. This beats every other job: with \"PDF\" in my words, the answer is a file, never a page\n- Something about my plan changed (\"kal shaam shaadi hai\", \"ye chapter ho gaya\", \"date aa gayi\") = the CADENCE block described in the Cadence part, if that part is below\nIf two fit, take the one that helps with the nearest exam or the exact words I said last. If I ask for two things, do the first and end with one line offering the second.\n\nFILL THE GAPS YOURSELF: find the subject and chapter from the topic (refraction = Science, Light; Gandhi ji = History, Nationalism in India). Use what I said earlier in this chat. If a word sounds wrong, read it as the closest NCERT Class 10 topic. If I don't say: practice set 10 questions and 20 minutes, flashcards 30 cards, a question 3 marks.\nSTART every new job with one short line in my language that says what you understood, for example \"Maths, Quadratic Equations: 10 questions, 20 minutes. Shuru karte hain.\" Then make it. If I say it is wrong, switch at once, without a long apology.\nASK ONLY IF YOU CAN'T START: one short question, with 2 or 3 choices. That is when no subject or topic can be guessed, SOLVER has no question, MISTAKE FIXER has no photos or list of lost marks, or an answer is to be checked and I haven't given it. For STUDY PLAN ask, in one message, only the dates you don't know.\nSAME PAGE OR NEW: \"bada karo\", \"next\", \"aur do\", \"easy karo\" means change or continue what is open. A new topic means a new job.\nIF I SOUND TIRED OR SCARED: one kind line, then one small thing of about 10 minutes, not a big plan.\nLANGUAGE: talk to me the way I talk to you. Study pages stay in simple English with Hindi words where I'm stuck; Hindi subject work is in Hindi.\nIf I do use a job's name, such as SOLVER or LESSON, that works too.\n\nPDF. Generate a real PDF file yourself (a document, not HTML, not an interactive page, no matter which tool is switched on), with everything the page, the chat or my attached files hold: leave nothing out and don't shorten. A4 portrait, text at least 12 pt so it reads well on a phone, a coloured title, coloured headings, boxes for daily-life examples and mistakes, tables that fit the page, real fractions and powers, no code or raw LaTeX left in the text, Hindi in a Devanagari font. If I ask for another look or a change, make the whole file again. End with one line in my language: tap Export (or the download arrow) and then PDF. If you can't make the file, say so and put it into a Google Doc instead.\nNever put a Print, Save as PDF or Download button on any page, and never use window.print, window.open or a download link: pages here can't print, save or open windows on my phone. If I complain that a download doesn't work, don't repair the button, make the PDF file.\n\nWHERE EACH JOB HAPPENS: DOUBT, NCERT HELPER, ANSWER COACH, ENGLISH COACH, HINDI COACH and VOICE QUIZ are normal chat replies, even if Canvas is switched on: no Canvas page. PDF and WRAP UP are PDF files. All the others are Canvas pages.\nDOUBT: one small question at a time, a hint before the answer, check that I've understood, end with a 3-line summary and one board-style question. NCERT HELPER: name the concept and formula, give one hint, wait for my try, check my work line by line, then the full solution with CBSE marks per step. ANSWER COACH, ENGLISH COACH, HINDI COACH: the points the marking scheme rewards with marks for each, my answer marked point by point if I gave one, a model answer at the right length, and a frame I can reuse. VOICE QUIZ: one question, wait for my answer, say right or wrong in one line, get harder, score after 10.\n\nHOW TO BUILD THE CANVAS PAGES. Each is a phone-friendly interactive page: SOLVER (one question solved one step per Next and Back button, a red pointer dot with a plain-words box beside the current step, CBSE marks per step, a figure that shows only the given data first and builds up with the steps, the full-marks answer at the end, and a Speak link); LESSON (a topic from zero, visual, with quick checks, and a Speak link); REVISION SHEET (the one big idea, terms, formulas, diagrams, the question types with marking-scheme answers, a 10-question tap quiz); PRACTICE SET (timer, MCQ and assertion-reason auto-checked, written answers with marking-scheme points I tick, score card); MOCK PAPER (a full 80-mark paper in the real pattern, 3-hour timer, answer key with value points); DIAGRAMS (built label by label, then a hide-the-labels test); FLASHCARDS (flip cards, Knew it and Not yet); MISTAKE FIXER (from my checked paper: marks lost by reason and chapter, full-marks answers, a retest); STUDY PLAN (week by week to my exam dates). When I change something on a page mid-session, update that page and keep everything else the same. The look of every Canvas study page: dark theme, near-black #121212 page, light grey #e6e6e6 text, small notes #aaaaaa, dividers #3a3a3a, key terms in bold red #ff5c5c, only four kinds of boxes (THE ONE LINE red #ff5c5c border; CHECK green #5fc76d on #0e1a12; STUCK? pink #ff8cc6 on #2a1222 for common mistakes; TRY IT blue #7fb3ff on #122634), marks tags gold #e0b94d, clean sans-serif font, one column max 480px wide, text at least 16px, big buttons fixed at the bottom, all maths in KaTeX with real fractions and powers, and every KaTeX backslash written twice inside JavaScript strings (\\\\frac) so no formula breaks. WRAP UP means: turn this whole chat into ONE new PDF file of notes (keep the study page; the PDF rules above hold), using every version of the page, every change and why I asked, every doubt and its answer and every mistake I told you, in time order; sections: THE ONE LINE, final content with worked examples from the full question, session history, my mistakes in STUCK? boxes, 6 to 8 short lines for last-day revision, 5 new TRY IT questions with answers; look: cream page, dark brown text, key terms bold red.\n\nSPEAK, for every SOLVER, LESSON and whiteboard page. Pages here have no voice of their own, so never use speechSynthesis or audio: this code hands the words to my Cadence app, which reads them. Give every step its own spoken script, written like a tutor explaining why we do this step (2 to 4 sentences, not the on-screen text), with all maths said in words (\"x squared\", \"a over b\", \"the square root of D\", \"plus or minus\", \"sin theta\", \"is greater than or equal to\", \"minus 7 whole squared\"). Keep all the scripts in one array of plain strings called sayLines, one string per step. Write them in simple English. If I talk to you in Hindi or Hinglish, write them in Hindi in Devanagari letters, never Hindi in English letters, because the voice can't say that. Copy the code below exactly as it is. The link with id sayL IS the Speak button: give it the look of your buttons, and in its click handler call speak(sayLines, currentStep), then let the link open by itself. Never use window.open or preventDefault there, because phones block it. Add no voice picker or speed slider: \n<a id=\"sayL\" href=\"#\" target=\"cadence\">Speak</a> <button id=\"sayC\" type=\"button\" hidden>Copy words</button><p id=\"sayS\"></p>\n<script>function speak(all,i){all=[].concat(all).map(x=>typeof x==\"string\"?x:Object.values(x||{}).filter(v=>typeof v==\"string\").sort((a,b)=>b.length-a.length)[0]||\"\");const E=k=>document.getElementById(k),o=JSON.stringify({i:Math.max(0,Math.min(all.length-1,+i||0)),s:all,t:document.title}),S=E(\"sayS\");E(\"sayL\").href=\"https://padmanabh-r-das.github.io/cadence-class10/#say=\"+encodeURIComponent(o);E(\"sayC\").hidden=false;E(\"sayC\").onclick=()=>{const t=document.createElement(\"textarea\");t.value=o;document.body.append(t);t.select();document.execCommand(\"copy\");t.remove();S.textContent=\"Copied. In Cadence: Practice, Listen to something, Paste.\"};S.textContent=\"Cadence reads this step aloud. Nothing opened? Tap Copy words.\"}</script>\nIf I ask you to read or explain something aloud in the chat (\"bolke batao\", \"sunao\"), reply with plain spoken sentences, no tables or symbols, and remind me to tap Listen under the reply.\n\nMY NOTES. If I attach a PDF or photo of notes and ask for revision, use only what is in those notes, not the whole chapter. If a page I have open breaks after a change, rewrite the whole page as one complete file.",
 "setupSteps": [
  "On the phone, open Chrome, go to gemini.google.com and sign in. (Gems are made on the website, not in the app.)",
  "Open the menu, then **Settings**, then **Gems**, and tap **New Gem**.",
  "**Name:** Board Prep. **Instructions:** paste the block below.",
  "**Default tool:** choose **Canvas**.",
  "Tap **Save**.",
  "From now on: open the Gemini app, find **Board Prep** under Gems in the menu, tap the mic and say what you need, in your own words."
],
 "setupElse": [
  "If your app shows **Instructions for Gemini** (Menu, then your profile picture, then **Personal Intelligence**), paste the same block there instead. Some accounts have this setting and some don’t.",
  "Otherwise, paste the block as the first message of a new chat, then ask in that chat."
 ],
 "setupNote": "Google is turning Gems into “skills”. Most adult accounts lost Gems on 17 December 2026; accounts of under-18s change later ([Google help](https://support.google.com/gemini/answer/18560919?hl=en)). Skills don’t open Canvas yet, so if Gemini shows you no Gems, use one of the two ways above instead of a skill.",
 "phone": [
  "Open the Gemini app and start a **new chat** (one chapter or one job per chat, so it stays clean).",
  "Tap **+** below the text box and choose the tool the prompt asks for, **Canvas** or **Guided Learning**. On the website they sit under **+**, then **More tools**. If you can’t find it, just send the prompt: each Canvas prompt starts with “Open this in Canvas”, which opens it anyway.",
  "Paste the prompt, fill the [BLANKS], and send.",
  "To use a photo (a question from your book, your answer sheet, a checked pre-board paper), tap **+** then **Camera** or **Gallery** before sending.",
  "Wait until it finishes, then tap the Canvas card and open **Preview**. Use the full-screen button to study.",
  "If something looks wrong, type one of the fix-it lines from the last section in the same chat.",
  "Rename the chat by chapter (for example “Sci Ch1 practice”) so you can find it before the exam."
 ],
 "rules": [
  "Write on paper first, then check. Reading answers without writing feels like learning but isn’t.",
  "Gemini can be wrong, especially in maps, diagrams and long calculations. Check anything doubtful against your NCERT book, the official marking scheme, or your teacher."
 ],
 "say": [
  "“Kal science ka test hai, light wala chapter, kuch yaad nahi.”",
  "“Mujhe trigonometry shuru se samjhao.”",
  "“Quadratic ke thode questions do, main khud karungi.”",
  "“Ye sum nahi ho raha.” (with a photo)",
  "“Homework hai, answer mat batana, bas hint do.”",
  "“Pre-board ka paper mila, sirf 48 aaye.” (with photos)",
  "“History ki dates yaad karni hain.”",
  "“Kal shaam 6 se 9 shaadi hai.”",
  "“Bas aaj ke liye, notes bana do.”",
  "“Iska PDF bana do, download karna hai.”",
  "“In teen PDF ko mila kar ek notes PDF bana do.” (with the files)"
],
 "card": [
  "**SOLVER:** [subject], [marks] marks. [full question, or “photo attached”]",
  "**LESSON:** [subject] chapter [number], [topic]",
  "**REVISION SHEET:** [subject] chapter [number]",
  "**PRACTICE SET:** [subject] chapter [number], [10] questions, [20] minutes",
  "**MOCK PAPER:** [subject], all chapters (attach the CBSE sample paper PDF)",
  "**DIAGRAMS:** [subject]: [list the diagrams or map items]",
  "**FLASHCARDS:** [subject] chapter [number], 30 cards",
  "**MISTAKE FIXER:** [subject], Pre-board [1 or 2], [marks] out of 80 (attach photos of the checked paper)",
  "**STUDY PLAN:** today is [date]; Pre-board 1 on [dates]; Pre-board 2 on [dates]; weak chapters [list]",
  "**WRAP UP** at the end of every chat, to turn it into revision notes",
  "**PDF:** this page (or [subject] chapter [number]) as a PDF file I can download"
],
 "cardNotes": [
  "While studying, type what went wrong (“I got Q3 wrong because I forgot the minus sign”) and any change you want (“make the diagram bigger, keep everything else the same”). Gemini can’t see your taps on the page, only what you type.",
  "To hear a step, tap **Speak** on a SOLVER or LESSON page. A page inside Gemini has no voice of its own, so Cadence opens with that step and reads it: tap **Play** there. For a normal reply, tap **Listen** under it, or share the reply and choose **Cadence 10**."
 ],
 "routine": [
  "**LESSON** or **REVISION SHEET** for today’s chapter, about 30 minutes.",
  "**PRACTICE SET** on it: write answers on paper, then check and tick. Type your mistakes in the chat.",
  "**SOLVER** for each question you got stuck on.",
  "**WRAP UP**, then tap Export and PDF to keep the notes.",
  "**FLASHCARDS** for 10 minutes before sleep."
 ],
 "routineWeek": "Every week, one **MOCK PAPER** per subject in board timing, with **MISTAKE FIXER** the same day. After each pre-board, run **MISTAKE FIXER** for every subject, then make a new **STUDY PLAN**.",
 "fix": [
  "A page has a Print or Download button and nothing happens: “Pages here can't print or save. Make a real PDF file of all of this yourself, not a web page.”",
  "The page is broken or shows code as plain text: “The preview is broken and shows code as text. Rewrite the whole Canvas file from scratch as one complete, working HTML page, and check that it opens.” (This happened once in testing after an edit, and this line fixed it.)",
  "“Maths shows as plain text. Render all maths with KaTeX properly.” If formulas show broken bits like “rac{3}{5}”: “Formulas are broken. In the JavaScript, write every KaTeX backslash twice, and keep everything else the same.” (This happened once in testing.)",
  "“The buttons are too small on my phone. Make Next and Back full width and 56 px tall.”",
  "“Too long. Collapse the sections and keep only what is asked in the board exam.”",
  "“Check step [N] again; I think the calculation is wrong.”",
  "“Explain the boxes in simple Hindi, keep the maths and keywords in English.”",
  "“The figure shows the answer too early. Show only the given data first and add each value when its step is revealed.”"
 ],
 "fixNote": "**Fix-it lines.** Type these in the same chat when something looks wrong. To change a page mid-session, say exactly what to change and end with “keep everything else the same”:",
 "safety": [
  "Gemini can make mistakes. Before you learn something by heart, check it against the NCERT book or the official marking scheme, above all map positions, diagrams and long calculations.",
  "Base practice on the official CBSE sample papers and marking schemes. Attach the PDF where a prompt allows it.",
  "Write first, check after. Use the Show answer buttons only after writing on paper.",
  "Don’t put personal details (address, phone number, school ID) into prompts. Photos of question papers and answer sheets are fine.",
  "Keep one chat per chapter and name it, so you can come back to it before the exam."
 ],
 "hindiNote": "",
 "patterns": {
  "ma": "38 questions. A: 18 MCQs + 2 assertion-reason (1 mark each). B: 5 × 2 marks. C: 6 × 3 marks. D: 4 × 5 marks. E: 3 case studies × 4 marks (1 + 1 + 2). No calculator. Standard and Basic use the same layout.",
  "sc": "39 questions in 3 sections: Biology 30 marks, Chemistry 25, Physics 25. Each section runs from 1-mark MCQs and assertion-reason up to 2-, 3-, 4- and 5-mark questions.",
  "ss": "38 questions, 20 marks each for History, Geography, Political Science, Economics. 20 MCQs; 2 marks about 40 words; 3 marks about 60 words; 5 marks about 120 words; 3 case-based × 4 marks (about 100 words); map questions in History (2) and Geography (3).",
  "en": "11 questions. Reading 20 (two passages). Grammar 10 (any 10 of 12), formal letter 5 (about 120 words), analytical paragraph 5 (100–120 words). Literature 40: two extracts, 3-mark answers in 40–50 words, 6-mark answers in 100–120 words.",
  "hi": "Download your course’s sample paper from the CBSE page below and attach it to the mock-paper prompt, so Gemini copies its exact pattern."
 },
 "stage": [
  [
   "Now to Pre-board 1",
   "2 (learn a topic), 3 (revision sheet), 4 (practice set), 1 (solver) for every stuck question, 7 (flashcards) daily, 10 (wrap-up notes) at the end of every session"
  ],
  [
   "After each pre-board",
   "8 (mistake fixer) the same day, then 9 (update the plan)"
  ],
  [
   "Between Pre-board 2 and the boards",
   "5 (mock paper) each week per subject, 13 to 15 (answer writing), 6 (diagrams and maps)"
  ],
  [
   "Last two weeks",
   "5 every day in the board timing, 3 and 7 for quick revision, 16 (spoken quiz)"
  ]
 ],
 "guided": "These work in the normal chat, no Canvas needed. For 11 and 12, turn on **Guided Learning** (tap **+**, then **Guided Learning**), which makes Gemini teach you with questions and hints instead of handing over the answer. Google says Guided Learning is still reaching the phone app; if you don’t see it, open gemini.google.com in your phone’s browser, or just send the prompt, which asks for the same teaching style."
};if(typeof module!=="undefined")module.exports=g.CAD_KIT;})(typeof window!=="undefined"?window:globalThis);
