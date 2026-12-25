// How any AI changes the plan: it writes a small block of plain commands under the word CADENCE. The student copies it,
// Cadence reads it, and nothing is saved until they have seen the changes and tapped Apply.
(function (g) {
  const P = g.CAD_PLAN || require("./plan.js"), D = g.CAD_DATA || require("./data.js");
  const REASON = { concept: "concept not clear", slip: "calculation slip", keyword: "missing keyword or step", diagram: "diagram or map", time: "ran out of time", skipped: "not attempted" };
  const TEST = { mock: "Mock paper", pb1: "Pre-board 1", pb2: "Pre-board 2", test: "School test", set: "Practice set" };
  const CARDS = { type: "What to type", count: "exam countdown", tonight: "Tonight" };
  const txt = (s) => { s = String(s || "").replace(/_/g, " "); try { s = decodeURIComponent(s.replace(/%(?![0-9a-f]{2})/gi, "%25")); } catch (e) {} return s.replace(/[<>\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 160); };
  const VERB = /^(result|lost|score|weak|okay|ok|strong|taught|nottaught|level|last|hours|rest|busy|task|date|target|more|less|wake|sleep|best|focus|pref|stress|name|card|uncard|hide|show|colou?r|note)\s*,/i;
  // the lines under a line that says only CADENCE, up to the first line that is not a command
  function block(s) {
    const out = []; let on = false; for (const l of s.replace(/\r/g, "").split("\n")) { const t = l.replace(/^[\s>*•`-]+|[\s`]+$/g, ""); if (/^cadence\s*:?$/i.test(t)) { on = true; continue; } if (!on || !t) continue; if (VERB.test(t)) { if (!/[A-Z]{2,}_|\||YYYY|,(GOT|SUBJECT|CHAPTER|WHY)\b/.test(t) && !out.includes(t)) out.push(t); } else on = false; } return out.slice(0, 60);
  }
  // finds the commands in that block, in a link, or in a whole reply pasted or shared into the app
  function find(s) {
    s = String(s || ""); const blk = block(s); if (blk.length) return blk; try { if (/(?:%23|[?#&])do(?:%2F|=)/i.test(s)) s = decodeURIComponent(s.replace(/%(?![0-9a-f]{2})/gi, "%25")); } catch (e) {}
    const all = [...s.matchAll(/#\s?\/?do\/([^\s"'<>`\])}]+)/gi), ...s.matchAll(/[?&]do=([^\s"'<>`\])}&#]+)/gi)].map((m) => m[1].replace(/&(sa|ved|usg|source|utm_)[^/]*$/i, "").replace(/[.*\\]+$/, "")); if (!all.length) return null;
    // the example inside our own message must never count as an answer
    const seen = new Set(), out = []; all.forEach((x) => x.split("/").forEach((c) => { const k = c.trim(); if (k && !seen.has(k) && !/\.\.\.|…/.test(k)) { seen.add(k); out.push(k); } })); return out.slice(0, 60);
  }
  const num = (x, a, b) => { const n = Number(String(x).replace(/[^\d.]/g, "")); return String(x).trim() !== "" && isFinite(n) && /\d/.test(x) && n >= a && n <= b ? n : null; }, hm = (x) => { const m = String(x || "").match(/^(\d{1,2})[:.]?(\d\d)$/); return m && +m[1] < 24 && +m[2] < 60 ? m[1].padStart(2, "0") + ":" + m[2] : null; };
  // turns commands into checked changes: {say, run} for the good ones, and the words it could not use
  function read(cmds, S, today) {
    const subs = P.subjects(S), CH = P.chapters(S), good = [], bad = [], last = P.add(today, 400);
    const sub = (x) => { x = txt(x).toLowerCase(); return subs.find((s) => s.id === x) || subs.find((s) => s.name.toLowerCase() === x || s.short.toLowerCase() === x) || ({ math: "ma", maths: "ma", mathematics: "ma", sst: "ss", eng: "en", hin: "hi", sci: "sc" }[x] && subs.find((s) => s.id === ({ math: "ma", maths: "ma", mathematics: "ma", sst: "ss", eng: "en", hin: "hi", sci: "sc" })[x])) || null; };
    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, " ").trim(), ch = (x) => { const k = String(x || "").trim().toLowerCase(), n = norm(txt(x)); return CH.find((c) => c.id === k) || (n.length > 2 && (CH.find((c) => norm(c.name) === n || c.name.split(/ \+ | – /).some((q) => norm(q) === n)) || CH.find((c) => norm(c.name).includes(n) || n.includes(norm(c.name)) && norm(c.name).length > 5))) || null; };
    const date = (x) => P.okD(x) && x >= today && x <= last ? x : null, nm = (c) => c.S.short + ", " + c.name;
    cmds.forEach((raw) => {
      const f = raw.split(",").map((x) => x.trim()), k = f[0].toLowerCase(), no = (w) => bad.push(txt(raw) + (w ? ": " + w : "")), ok = (say, run) => good.push({ say, run, k });
      if (k === "result") { const s = sub(f[1]), t = TEST[f[2]] ? f[2] : "test", of = num(f[4], 1, 100), got = num(f[3], 0, 100); if (!s) return no("which subject?"); if (got == null || of == null || got > of) return no("the marks don't add up"); return ok(s.name + ", " + TEST[t] + ": " + got + " out of " + of, (S) => result(S, s.id, t, got, of, today)); }
      if (k === "lost") { const c = ch(f[1]), n = num(f[2], 0, 80), why = REASON[f[3]] ? f[3] : "concept"; if (!c) return no("no such chapter"); return ok(nm(c) + ": " + (n ? n + (n === 1 ? " mark" : " marks") + " lost, " : "") + REASON[why] + (f[4] ? " (" + txt(f[4]) + ")" : "") + ". It gets extra time", (S) => lost(S, c, n || 0, why, txt(f.slice(4).join(", ")), today)); }
      if (k === "score") { const c = ch(f[1]), got = num(f[2], 0, 100), of = num(f[3], 1, 100); if (!c || got == null || of == null || got > of) return no("a chapter and two numbers are needed"); return ok(nm(c) + ": practice score " + got + " of " + of, (S) => score(S, c, got, of, today)); }
      if (k === "weak" || k === "okay" || k === "ok" || k === "strong") { const c = ch(f[1]); if (!c) return no("no such chapter"); const L = k === "okay" ? "ok" : k; return ok(nm(c) + " becomes " + (L === "ok" ? "okay" : L), (S) => { S.lvl[c.id] = L; }); }
      if (k === "taught" || k === "nottaught") { const c = ch(f[1]); if (!c) return no("no such chapter"); return ok(nm(c) + (k === "taught" ? " is finished at school" : " is not taught yet"), (S) => { if (k === "taught") delete S.notDone[c.id]; else S.notDone[c.id] = 1; }); }
      if (k === "level") { const s = sub(f[1]), L = f[2] === "okay" ? "ok" : f[2]; if (!s || !["weak", "ok", "strong"].includes(L)) return no(); return ok(s.name + " overall: " + (L === "ok" ? "okay" : L), (S) => { S.subs.find((x) => x.id === s.id).lvl = L; }); }
      if (k === "last") { const s = sub(f[1]), a = num(f[2], 0, 100), o = num(f[3], 1, 100); if (!s || a == null || o == null || a > o) return no(); return ok(s.name + ", last test: " + a + " of " + o, (S) => Object.assign(S.subs.find((x) => x.id === s.id), { last: a, of: o })); }
      if (k === "hours") { const a = num(f[1], 30, 480), z = num(f[2], 30, 720); if (a == null || z == null) return no("give minutes for a school day and a holiday"); return ok("Study time: " + dur(a) + " on school days, " + dur(z) + " on holidays", (S) => { S.minSchool = a; S.minHoliday = z; }); }
      if (k === "rest") { const d = date(f[1]); if (!d) return no("a date from today on is needed"); return ok("Rest day on " + day(d), (S) => { S.rest = [...new Set([...(S.rest || []), d])]; }); }
      if (k === "busy") { const d = date(f[1]), a = hm(f[2]), z = hm(f[3]); if (!d || !a || !z || z <= a) return no("needs a date, a start and an end"); return ok("Busy on " + day(d) + ", " + t12(a) + " to " + t12(z) + (f[4] ? ": " + txt(f[4]) : ""), (S) => { (S.busyOn = S.busyOn || []).push({ d, a, b: z, n: txt(f[4]) || "Busy" }); }); }
      if (k === "task") { const d = date(f[1]), m = num(f[2], 5, 240), s = sub(f[3]), t = txt((s ? f.slice(4) : f.slice(3)).join(", ")); if (!d || m == null || t.length < 3) return no("needs a date, minutes and words"); return ok("New task on " + day(d) + ", " + m + " min: " + t, (S) => { (S.extra = S.extra || []).push({ id: "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), d, min: m, sub: s ? s.id : "", t }); }); }
      if (k === "date") { const w = f[1], s = sub(f[2]), d = P.okD(f[3]) && f[3] <= last && f[3] >= P.add(today, -60) ? f[3] : null; if (!s || !d || !["pb1", "pb2", "board"].includes(w)) return no("needs pb1, pb2 or board, a subject and a date"); return ok(s.name + ", " + (w === "board" ? "board exam" : TEST[w]) + " on " + day(d), (S) => { if (w === "board") S.subs.find((x) => x.id === s.id).board = d; else { const p = S[w] && S[w].st === "dates" ? S[w] : { st: "dates", d: {} }; p.d = { ...p.d, [s.id]: d }; S[w] = p; } }); }
      if (k === "target") { const s = f.length > 2 ? sub(f[1]) : null, n = num(f[f.length - 1], 33, 100); if (n == null || f.length > 2 && !s) return no(); return ok("Target: " + n + "%" + (s ? " in " + s.name : " overall"), (S) => { if (s) S.subs.find((x) => x.id === s.id).target = n; else S.target = n; }); }
      if (k === "more" || k === "less") { const s = sub(f[1]); if (!s) return no(); return ok((k === "more" ? "More" : "Less") + " time for " + s.name, (S) => { S.more = S.more || {}; S.more[s.id] = Math.max(-2, Math.min(3, (S.more[s.id] || 0) + (k === "more" ? 1 : -1))); }); }
      if (k === "wake" || k === "sleep") { const t = hm(f[1]); if (!t) return no(); return ok((k === "wake" ? "Wake up at " : "Sleep at ") + t12(t), (S) => { S[k] = t; }); }
      if (k === "best") { if (!["early", "day", "eve", "night"].includes(f[1])) return no(); return ok("Best study time: " + { early: "early morning", day: "daytime", eve: "evening", night: "night" }[f[1]], (S) => { S.best = f[1]; }); }
      if (k === "focus") { const n = num(f[1], 15, 90); if (n == null) return no(); return ok("Focus: " + n + " minutes at a time", (S) => { S.focus = n; }); }
      if (k === "pref") { if (!["read", "write", "listen"].includes(f[1])) return no(); return ok("Learns best by " + { read: "reading", write: "writing", listen: "listening" }[f[1]], (S) => { S.pref = f[1]; }); }
      if (k === "stress") { if (!["time", "phone", "memory", "maths", "fear"].includes(f[1])) return no(); return ok("Plan around: " + { time: "not enough time", phone: "the phone", memory: "memorising", maths: "maths steps", fear: "exam fear" }[f[1]], (S) => { S.stress = [...new Set([...(S.stress || []), f[1]])]; }); }
      if (k === "name") { const t = txt(f[1]).slice(0, 24); if (t.length < 2) return no(); return ok("Name: " + t, (S) => { S.name = t; }); }
      if (k === "card") { const t = txt(f[1]).slice(0, 40), b = txt(f.slice(2).join(", ")); if (t.length < 2) return no(); return ok("New card on Today: " + t + (b ? " – " + b : ""), (S) => { S.cards = (S.cards || []).filter((c) => c.t !== t).concat({ t, b }).slice(-6); }); }
      if (k === "uncard") { const t = txt(f[1]); return ok("Remove the card: " + t, (S) => { S.cards = (S.cards || []).filter((c) => c.t !== t); }); }
      if (k === "hide" || k === "show") { if (!CARDS[f[1]]) return no(); return ok((k === "hide" ? "Hide " : "Show ") + CARDS[f[1]] + " on Today", (S) => { S.hide = S.hide || {}; if (k === "hide") S.hide[f[1]] = 1; else delete S.hide[f[1]]; }); }
      if (k === "color" || k === "colour") { if (!["amber", "blue", "green", "purple", "pink"].includes(f[1])) return no(); return ok("App colour: " + f[1], (S) => { S.color = f[1]; }); }
      if (k === "note") { const t = txt(f.slice(1).join(", ")); if (t.length < 2) return no(); return ok("Note: " + t, (S) => { (S.notes = S.notes || []).push({ d: today, t }); }); }
      no("not a command Cadence knows");
    });
    return { good, bad };
  }
  const dur = (m) => m < 60 ? m + " min" : (m % 60 ? Math.floor(m / 60) + " h " + m % 60 + " min" : m / 60 + " h"), day = (d) => P.dt(d).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }), t12 = (t) => { const [a, b] = t.split(":").map(Number); return (a % 12 || 12) + (b ? ":" + String(b).padStart(2, "0") : "") + (a < 12 ? " am" : " pm"); };
  // what a result does to the plan
  const addFix = (S, c, tool, min, why, today) => { const r = (S.rec[c.id] = S.rec[c.id] || { s: {} }); r.fix = r.fix || []; if (r.fix.some((x) => !x.done && x.tool === tool)) return; r.fix.push({ k: "fix" + (r.fix.length + 1), tool, min, why, from: P.add(today, 1) }); };
  function lost(S, c, n, why, t, today) {
    S.mist.push({ d: today, sub: c.sub, ch: c.id, n, why, t }); if (why === "concept" || why === "skipped" || n >= 4) S.lvl[c.id] = "weak";
    const w = "you lost marks here: " + REASON[why], coach = c.sub === "hi" ? "HINDI COACH" : c.sub === "en" ? "ENGLISH COACH" : "ANSWER COACH";
    if (why === "concept" || why === "skipped") { addFix(S, c, c.lit || c.skill ? "REVISION SHEET" : "LESSON", 25, w, today); addFix(S, c, c.skill === "write" ? coach : "PRACTICE SET", 25, w, today); }
    else if (why === "keyword") addFix(S, c, coach, 20, w, today); else if (why === "diagram") addFix(S, c, "DIAGRAMS", 20, w, today); else addFix(S, c, "PRACTICE SET", 20, w, today);
  }
  // a test of one chapter: under 60% it is learnt again, up to 80% it gets one more round, above that it is exam-ready
  function score(S, c, got, of, today) {
    const p = got / of, r = (S.rec[c.id] = S.rec[c.id] || { s: {} }); r.s = r.s || {}; r.score = { d: today, got, of }; r.tries = (r.tries || 0) + 1; S.res.push({ d: today, sub: c.sub, ch: c.id, test: "set", got, of });
    if (p < .6) { S.lvl[c.id] = "weak"; delete r.s.P; delete r.s.T; if (p < .4) delete r.s.L; r.ready = ""; r.hold = P.add(today, 1); }
    else if (p < .8) { delete r.s.T; r.ready = ""; r.hold = P.add(today, 3); addFix(S, c, "PRACTICE SET", 25, "your test gave " + got + " of " + of, today); if (P.levelOf(S, c) === "strong") S.lvl[c.id] = "ok"; }
    else { r.ready = today; r.s.P = r.s.P || today; r.s.T = today; if (p >= .9) S.lvl[c.id] = "strong"; else if (P.levelOf(S, c) === "weak") S.lvl[c.id] = "ok"; }
  }
  function result(S, id, t, got, of, today) {
    S.res.push({ d: today, sub: id, test: t, got, of }); const s = S.subs.find((x) => x.id === id), pc = got / of * 100, tg = +(s.target || S.target || 80); if (t !== "set") Object.assign(s, { last: got, of });
    S.more = S.more || {}; if (t !== "set") S.more[id] = pc < tg - 25 ? 2 : pc < tg - 10 ? 1 : 0; if (t === "mock" && !S.mocks.some((m) => m.sub === id && m.d === today)) S.mocks.push({ sub: id, d: today });
  }
  const codes = (S, only) => P.subjects(S).filter((s) => !only || only.includes(s.id)).map((s) => s.name + " (" + s.id + "): " + s.ch.map((c) => c.id + " " + c.name).join("; ")).join("\n");
  const RES = "result,SUBJECT,mock|pb1|pb2|test,MARKS,OUT_OF\nlost,CHAPTER,MARKS_LOST,concept|slip|keyword|diagram|time|skipped,few words\nscore,CHAPTER,GOT,OUT_OF (a practice set)\nweak,CHAPTER / okay,CHAPTER / strong,CHAPTER";
  const ALL = RES + "\nhours,MINUTES_SCHOOL_DAY,MINUTES_HOLIDAY\nrest,YYYY-MM-DD\nbusy,YYYY-MM-DD,HH:MM,HH:MM,what\nmore,SUBJECT / less,SUBJECT\ndate,pb1|pb2|board,SUBJECT,YYYY-MM-DD\ntarget,PERCENT or target,SUBJECT,PERCENT\nlast,SUBJECT,MARKS,OUT_OF\nlevel,SUBJECT,weak|okay|strong\ntaught,CHAPTER / nottaught,CHAPTER\nwake,HH:MM / sleep,HH:MM\nbest,early|day|eve|night\nfocus,MINUTES\npref,read|write|listen\nstress,time|phone|memory|maths|fear\ncolor,amber|blue|green|purple|pink\nnote,text";
  // Tested in Gemini on 22 Dec 2026: replies that carry a long personal link come back empty, so no message asks for a link.
  // A copied block works in the chat and on Canvas pages.
  const WHY = "concept, slip, keyword, diagram, time or skipped";
  const COPY = " Fill in my real marks from this page and update the box whenever they change. Make the copy work inside Canvas: select the text box and use document.execCommand('copy') if the clipboard is blocked.";
  const BOX = "show a small text box and one big button, Send to Cadence, that calls window.open(\"https://padmanabh-r-das.github.io/cadence-class10/#do/\" + encodeURI(the lines after the first, joined with /), \"_blank\"). Under it put a small Copy for Cadence button that copies the box. The box has one item per line: first the word CADENCE, then ";
  const btn = {
    set: (S, code) => "COPY FOR CADENCE. Cadence is my study planner. Under the final score card " + BOX + "score," + code + ",GOT,OUT_OF." + COPY,
    mock: (S, id) => "COPY FOR CADENCE. Cadence is my study planner. On the final score card, for each chapter where I lost marks, let me tap why: " + WHY + ". Nothing is chosen until I tap; write concept if I don't. Under it " + BOX + "result," + (id || "SUBJECT") + ",mock,GOT,OUT_OF and then, for each of those chapters, lost,CHAPTER,MARKS_LOST,WHY." + COPY + " Chapter codes: " + codes(S, id ? [id] : null),
    fixer: (S, id) => "COPY FOR CADENCE. Cadence is my study planner. Under the table of lost marks " + BOX + "result," + (id || "SUBJECT") + ",TEST,GOT,OUT_OF and then, for each chapter in the table, lost,CHAPTER,MARKS_LOST,WHY. TEST is mock, pb1, pb2 or test. WHY is " + WHY + "." + COPY + " Chapter codes: " + codes(S, id ? [id] : null),
  };
  const RULE = "Then end with one code block that I will copy into Cadence. Its first line is the word CADENCE and every next line is one command from the list below, with commas between the parts. No links, and nothing else in the block.";
  const NAMES = "SUBJECT is a subject name, like Maths or SST. CHAPTER is the full NCERT chapter name.";
  // the message for one job, with the student's own data packed in
  const msg = {
    result: (S, id, label) => "Update my study planner, Cadence, with my result" + (label ? " for: " + label : "") + ".\nUse only what I told you or attached in this chat. If you don't know my marks, ask me first and wait. Never guess.\n" + RULE + "\n\nCOMMANDS\n" + RES + "\n\n" + NAMES,
    plan: (S, state, wish) => "You are helping me run my study planner, an app called Cadence. I'm a CBSE Class 10 student. Use my plan below and anything you already know about me from our chats. Tell me in 3 to 5 short lines what you would change and why. " + RULE + " Change only what is needed. Never invent marks or dates. Don't write study tasks: Cadence makes them itself from my levels, marks and dates, so correct those instead.\n\nWHAT I WANT: " + (wish || "Look at my plan and suggest the few changes that would help my marks most.") + "\n\nMY PLAN\n" + state + "\n\nCOMMANDS\n" + ALL + "\n\n" + NAMES,
    // kept short on purpose: it has to fit inside a link that a phone's AI app opens
    setup: () => "Help me set up Cadence, my study planner for the CBSE Class 10 boards. Use what you already know about me from our chats. If you know little, ask me up to 5 short questions first and wait for my answers. Never guess.\n\nThen give me one code block to copy. Its first line is the word CADENCE. Each next line is one command from this list. Use only the ones you are sure of:\nname,FIRST_NAME\nlevel,SUBJECT,weak|okay|strong\nlast,SUBJECT,MARKS,OUT_OF (last test)\nweak,CHAPTER\nstrong,CHAPTER\nnottaught,CHAPTER\ntarget,PERCENT_NUMBER\nhours,MINUTES_SCHOOL_DAY,MINUTES_HOLIDAY\nwake,HH:MM_24H\nsleep,HH:MM_24H\nbest,early|day|eve|night\nstress,time|phone|memory|maths|fear\n\nSUBJECT is Maths, Science, SST, English or Hindi. CHAPTER is the full NCERT chapter name.",
    gem: (S) => "CADENCE. Cadence is the app that holds my day-by-day study plan. I copy a small block from you into it, and it shows me the changes before saving.\nWhen I tell you something that changes my plan (a busy evening, a rest day, marks, a chapter that is weak or finished, an exam date), or when I type CADENCE, end your reply with one code block. Its first line is the word CADENCE and every next line is one command from the list below, with commas between the parts. No links, and nothing else in the block. Use only what I told you or what we did in the chat. Never invent marks or dates; ask if one is missing.\nOn every PRACTICE SET, MOCK PAPER and MISTAKE FIXER page, under the score card, " + BOX + "for a PRACTICE SET score,CHAPTER,GOT,OUT_OF; for a MOCK PAPER or MISTAKE FIXER result,SUBJECT,TEST,GOT,OUT_OF and then, for each chapter where I lost marks, lost,CHAPTER,MARKS_LOST,WHY. Let me tap WHY for each chapter; nothing is chosen until I tap, and write concept if I don't." + COPY + "\nCOMMANDS\n" + ALL + "\nCHAPTER CODES\n" + codes(S),
  };
  g.CAD_AI = { find, read, msg, btn, REASON, TEST, dur, day, t12, lost, score, result };
  if (typeof module !== "undefined") module.exports = g.CAD_AI;
})(typeof window !== "undefined" ? window : globalThis);
