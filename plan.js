// The planner. Pure functions: the same answers and the same record always give the same plan.
(function (g) {
  const D = g.CAD_DATA || require("./data.js");
  const p2 = (n) => String(n).padStart(2, "0"), dt = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); }, ymd = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
  const add = (s, n) => { const d = dt(s); d.setDate(d.getDate() + n); return ymd(d); }, gap = (a, b) => Math.round((dt(b) - dt(a)) / 864e5), dow = (s) => dt(s).getDay();
  const okD = (s) => /^\d{4}-\d\d-\d\d$/.test(s || "") && ymd(dt(s)) === s;
  const M = (t) => { const [h, m] = String(t).split(":").map(Number); return h * 60 + (m || 0); }, HM = (m) => { m = ((m % 1440) + 1440) % 1440; return p2(Math.floor(m / 60)) + ":" + p2(m % 60); };
  const NEED = { weak: 3, ok: 2, strong: 1 };

  function subjects(S) { return subs0(S).map((o) => { o.ch.forEach((c) => { c.S = o; }); return o; }); }
  function subs0(S) {
    return S.subs.map((s) => {
      const b = D.SUB[s.id];
      if (b) return { ...b, ...s, id: s.id, name: b.name, ask: s.id === "hi" ? "Hindi Course " + (s.variant || "B") : s.id === "ma" ? "Maths " + (s.variant || "Standard") : b.ask, ch: (b.ch || b.chBy[s.variant || "B"]).map((c) => ({ ...c, sub: s.id })) };
      const names = (s.chapters || []).filter(Boolean), nm = s.name || (D.EXTRA[s.x] || ["Another subject"])[0];
      return { ...s, name: nm, short: nm, ask: nm, ic: "📘", kind: "facts", date: s.date, ch: (names.length ? names : ["Full syllabus"]).map((n, i) => ({ id: s.id + "c" + (i + 1), n: names.length ? i + 1 : "", name: n, w: 80 / Math.max(1, names.length), sub: s.id, whole: !names.length })) };
    });
  }
  const chapters = (S) => subjects(S).flatMap((s) => s.ch.map((c) => ({ ...c, S: s })));
  const levelOf = (S, c) => (S.lvl || {})[c.id] || ((S.subs.find((x) => x.id === c.sub) || {}).lvl === "weak" ? "ok" : (S.subs.find((x) => x.id === c.sub) || {}).lvl === "strong" ? "strong" : "ok");
  // how much a chapter asks for: its level, the subject's level, the distance to the target, and what worries her
  function need(S, c) {
    const s = S.subs.find((x) => x.id === c.sub) || {}, last = s.last != null && s.last !== "" ? +s.last / (+s.of || 80) * 100 : null, tg = +(s.target || S.target || 80);
    let n = NEED[levelOf(S, c)] + (s.lvl === "weak" ? .6 : s.lvl === "strong" ? -.3 : 0) + (last != null ? Math.max(0, Math.min(1, (tg - last) / 30)) : 0) + ((S.stress || []).includes("subject") && S.stressSub === c.sub ? .7 : 0);
    if ((S.stress || []).includes("maths") && c.sub === "ma") n += .3; if ((S.more || {})[c.sub]) n += .5 * S.more[c.sub]; return n;
  }

  // every paper still ahead, one row each
  function exams(S, today) {
    const out = [], sb = subjects(S).filter((s) => okD(s.board || s.date)).sort((a, b) => (a.board || a.date) < (b.board || b.date) ? -1 : 1);
    [1, 2].forEach((n) => {
      const p = S["pb" + n] || {}; if (p.st === "over" || p.st === "unknown" || !p.st) return;
      if (p.st === "dates") sb.forEach((s) => { const d = (p.d || {})[s.id]; if (okD(d)) out.push({ d, sub: s.id, kind: "pb" + n, label: "Pre-board " + n }); });
      if (p.st === "range" && okD(p.a) && okD(p.b)) { const days = []; for (let d = p.a; d <= p.b; d = add(d, 1)) if (dow(d) !== 0) days.push(d); if (days.length) sb.forEach((s, i) => out.push({ d: days[Math.min(days.length - 1, Math.round(i * (days.length - 1) / Math.max(1, sb.length - 1)))], sub: s.id, kind: "pb" + n, label: "Pre-board " + n, guess: true })); }
    });
    sb.forEach((s) => out.push({ d: s.board || s.date, sub: s.id, kind: "board", label: "Board exam" }));
    return out.filter((e) => e.d >= today).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  }
  // the lock: up to 4 days before a paper belong to that paper alone
  // once the boards have begun, every gap day belongs to the next paper
  const lockOf = (ex, d, begun) => { const e = ex.find((x) => x.d > d); if (!e) return null; const n = gap(d, e.d); return n <= 4 || begun && d >= begun && e.kind === "board" ? { ...e, n } : null; };

  function dayInfo(S, d, ex) {
    const w = dow(d), paper = ex.filter((e) => e.d === d), board = paper.some((e) => e.kind === "board"), brk = (S.breaks || []).some((b) => okD(b.a) && d >= b.a && d <= (b.b || b.a)), stop = okD(S.lastSchool) && d > S.lastSchool, rest = (S.rest || []).includes(d);
    const firstBoard = ex.find((e) => e.kind === "board"), after = firstBoard && d >= add(firstBoard.d, -3) || !firstBoard;
    const school = !brk && !stop && !after && S.school && S.school.on !== false && (S.school.days || []).includes(w);
    const wake = M(S.wake || "06:00"); let sleep = M(S.sleep || "22:30"); if (sleep <= wake) sleep += 1440;
    const busy = [];
    if (paper.length) busy.push([Math.min(M("08:00"), wake + 30), board ? M("14:30") : M(S.school && S.school.back || "14:00") + 30, board ? "Board paper, 10:30 am" : "Pre-board paper"]);
    else if (school) busy.push([M(S.school.leave || "07:30"), M(S.school.back || "14:00") + 30, "School"]);
    if (!board) (S.tui || []).forEach((t) => { if ((t.days || []).includes(w) && !brk0(S, d) && !(after && paper.length)) busy.push([M(t.a) - (+t.tr || 0), M(t.b) + (+t.tr || 0), t.n || "Coaching"]); });
    if (S._t && S._t.d === d) busy.push([wake, S._t.now, "Earlier today"]);
    (S.busyOn || []).filter((b) => b.d === d).forEach((b) => busy.push([M(b.a), M(b.b), b.n || "Busy"]));
    const lunch = M(S.lunch || "13:30"), dinner = M(S.dinner || "20:30");
    if (!busy.some((b) => lunch >= b[0] && lunch < b[1])) busy.push([lunch, lunch + 30, "Lunch"]); busy.push([dinner, dinner + 30, "Dinner"]);
    const fb = S._fb, lk = lockOf(ex, d, fb), half = w === 0 && !paper.length && !(lk && lk.kind === "board" && lk.n <= 2);
    if (half) busy.push([M("14:30"), Math.min(sleep, M("20:00")), "Rest"]);
    const free = []; let at = wake + 30; busy.sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { if (a > at) free.push([at, Math.min(a, sleep - 25)]); at = Math.max(at, b); }); if (at < sleep - 25) free.push([at, sleep - 25]);
    const wins = free.filter(([a, b]) => b - a >= 20), room = wins.reduce((n, [a, b]) => n + b - a, 0);
    const want = rest ? 0 : (school ? +S.minSchool || 120 : +S.minHoliday || 240) * ((S.stress || []).includes("time") ? .9 : 1);
    let cap = Math.min(Math.max(0, want - (S._t && S._t.d === d ? S._t.min : 0)), room * (S._t && S._t.d === d ? .9 : .8)); if (paper.length) cap = Math.min(cap, 100); if (half) cap = Math.min(cap, 270);
    return { d, w, school, paper, board, rest, half, brk, busy: busy.sort((a, b) => a[0] - b[0]), wins, cap: Math.round(cap / 5) * 5, wake, sleep, lock: lk };
  }
  const brk0 = () => false;

  // the steps of one chapter, in the order of the kit's daily routine: learn, practise on paper, then answers or figures
  function steps(S, c) {
    const L = levelOf(S, c), k = c.S.kind, un = (S.notDone || {})[c.id], pr = S.pref, foc = 0, out = [], T = (k2, tool, min, x) => out.push({ k: k2, tool, min, ...(x || {}) });
    if (c.whole) { T("a", "REVISION SHEET", 30); T("b", "PRACTICE SET", 40); T("c", "PRACTICE SET", 40); return out; }
    if (c.mapOnly) { T("m", "DIAGRAMS", 25); return out; }
    if (c.skill === "write") { T("w1", c.sub === "hi" ? "HINDI COACH" : "ENGLISH COACH", 30); if (L !== "strong") T("w2", c.sub === "hi" ? "HINDI COACH" : "ENGLISH COACH", 30); return out; }
    if (c.skill === "read") { T("p", "PRACTICE SET", 30); if (L !== "strong") T("p2", "PRACTICE SET", 30); return out; }
    if (c.skill === "gram") { if (L !== "strong") T("l", L === "weak" ? "LESSON" : "REVISION SHEET", 25); T("p", "PRACTICE SET", 25); return out; }
    if (c.lit) { T("r", L === "weak" ? "LESSON" : "REVISION SHEET", L === "weak" ? 25 : 20); if (L !== "strong") T("a", c.sub === "hi" ? "HINDI COACH" : "ENGLISH COACH", 20); return out; }
    if (L === "weak" || un) T("l", "LESSON", 35); else if (L === "ok") T("r", "REVISION SHEET", 30);
    T("p", "PRACTICE SET", k === "calc" ? 40 : 35);
    if (L === "weak") { if (k === "calc" || c.calc) T("n", "NCERT HELPER", 30); else T("w", pr === "listen" ? "VOICE QUIZ" : "ANSWER COACH", 25); }
    if ((c.dia && k !== "calc" || c.map) && L !== "strong") T("m", "DIAGRAMS", 20);
    return out;
  }
  const WHY = { weak: "a weak chapter, so it comes early", ok: "one full round before the exams", strong: "strong already: practice only" };

  function build(S, today, opt) {
    opt = opt || {}; const ex = exams(S, today); S = { ...S, _t: opt.now != null ? { d: today, now: opt.now, min: opt.min || 0 } : null, _fb: (subjects(S).map((s) => s.board || s.date).filter(okD).sort()[0]) }; const lastOf = {}; ex.forEach((e) => { lastOf[e.sub] = e.d; }); const CH = chapters(S), by = Object.fromEntries(CH.map((c) => [c.id, c])), rec = JSON.parse(JSON.stringify(S.rec || {})), R = (id) => (rec[id] = rec[id] || { s: {} });
    const end = ex.length ? ex[ex.length - 1].d : add(today, 60), days = [], mocks = (S.mocks || []).map((m) => ({ ...m })), skip = S.skip || {}, brdOf = Object.fromEntries(subjects(S).map((s) => [s.id, s.board || s.date])), live = (sub, d) => (lastOf[sub] || brdOf[sub] || "9999") > d;
    const first = (kind) => (ex.find((e) => e.kind === kind) || {}).d, firstBoard = first("board") || end, lastPre = ex.filter((e) => e.kind !== "board").map((e) => e.d).pop();
    const left = (c) => steps(S, c).filter((s) => !(R(c.id).s || {})[s.k]), r1done = (c) => !left(c).length;
    const fixes = (c) => (R(c.id).fix || []).filter((f) => !f.done);
    const score = (c) => need(S, c) * 10 + c.w * .8 + (levelOf(S, c) === "weak" ? 14 : 0) - ((S.notDone || {})[c.id] ? 16 : 0);
    const queue = CH.slice().sort((a, b) => score(b) - score(a));
    let lastSubs = [];
    if (!ex.length && S._fb) return { days: [], ex, undone: [], pb: null, board: null, phases: [] };
    for (let d = today; d <= end; d = add(d, 1)) {
      const I = dayInfo(S, d, ex), items = [], used = {}, used2 = {}; let cap = I.cap;
      const put = (c, st, x) => { items.push({ id: (x && x.id) || c.id + "." + st.k, ...(c ? { steps: [[c.id, st.k]] } : {}), ch: c && c.id, sub: c ? c.sub : x.sub, tool: st.tool, min: st.min, ...(x || {}) }); cap -= st.min + 5; if (c) { used[c.sub] = (used[c.sub] || 0) + st.min; used2[c.id] = 1; } };
      const mark = (c, k) => { const r = R(c.id); r.s = r.s || {}; r.s[k] = d; }, markFix = (c, f) => { const q = R(c.id).fix.find((x) => x.k === f.k); if (q) q.done = d; };
      const fits = (m) => cap >= m - 5, frozen = d === today && opt.fixed;
      const doChapter = (c, x) => { let n = 0; for (const st of left(c)) { if (!fits(st.min)) break; if ((skip[c.id + "." + st.k] || "") > d) continue; put(c, st, { why: x && x.why || WHY[levelOf(S, c)] }); mark(c, st.k); n++; } return n; };
      const doRev = (c, x) => { const min = c.lit ? 15 : 20, r = R(c.id); if (!fits(min) || (r.rv || "") > add(d, -4)) return 0; const n = (r.rn || 0) + 1, id = c.id + ".v" + n; if ((skip[id] || "") > d) return 0; put(c, { k: "v" + n, tool: c.skill === "write" ? (c.sub === "hi" ? "HINDI COACH" : "ENGLISH COACH") : c.skill || c.S.kind === "calc" && n % 2 === 0 ? "PRACTICE SET" : c.mapOnly ? "DIAGRAMS" : n % 2 ? "REVISION SHEET" : S.pref === "listen" ? "VOICE QUIZ" : "FLASHCARDS", min }, { why: x || "second look, so it stays" }); r.rv = d; r.rn = n; return 1; };
      const doFix = (c) => { let n = 0; for (const f of fixes(c)) { if (!fits(f.min) || (f.from || "") > d || (skip[c.id + "." + f.k] || "") > d) continue; put(c, f, { why: f.why || "you lost marks here" }); markFix(c, f); n++; } return n; };
      const doMock = (sub, why, id0) => { const s = CH.find((c) => c.sub === sub).S, full = cap >= 205 && I.wins.some(([a, b]) => b - a >= 180), half = !full && cap >= 90 && I.wins.some(([a, b]) => b - a >= 85); if (!full && !half) return 0; const id = "mock." + sub + "." + d; if (skip[id]) return 0;
        put(null, { tool: full ? "MOCK PAPER" : "HALF MOCK", min: full ? 180 : 80 }, { id, sub, mock: 1, why: why || "board timing, on paper" }); if (cap >= 25) put(null, { tool: "MISTAKE FIXER", min: 30 }, { id: "fixer." + sub + "." + d, sub, why: "the same day, while you remember" }); mocks.push({ sub, d }); return 1; };
      I.paper.forEach((e) => items.push({ id: "paper." + e.sub + "." + e.kind, sub: e.sub, exam: e.kind, tool: "PAPER", min: 180, label: e.label, guess: e.guess }));
      if (frozen) { opt.fixed.forEach((it) => { items.push(it); (it.steps || []).forEach(([id, k]) => { const c = by[id]; if (!c) return; if (/^v/.test(k)) { R(id).rv = d; R(id).rn = Math.max(R(id).rn || 0, +k.slice(1)); } else if (/^fix/.test(k)) markFix(c, { k }); else mark(c, k); }); if (it.mock) mocks.push({ sub: it.sub, d }); }); }
      else if (I.lock) {
        const L = I.lock, C = queue.filter((c) => c.sub === L.sub), lastMock = mocks.filter((m) => m.sub === L.sub).map((m) => m.d).pop(), brd = L.kind === "board";
        if (L.n >= 2 && L.n <= 3 && !I.paper.length && (!lastMock || gap(lastMock, d) >= 3)) doMock(L.sub, brd ? "a full paper at the real time, 2 to 3 days before" : "a timed paper before the pre-board");
        C.forEach((c) => doFix(c));
        C.forEach((c) => { if (!r1done(c) && L.n >= (brd ? 2 : 1)) doChapter(c, { why: "not finished yet, and the paper is in " + L.n + (L.n === 1 ? " day" : " days") }); });
        const s = C[0] && C[0].S; if (L.n === 1 && C.length) { const m = Math.min(25, cap); if (m >= 15) put(null, { tool: "FLASHCARDS", min: m }, { id: "last." + L.sub + "." + L.kind, sub: L.sub, why: "formulas, dates and keywords. Nothing new today, and sleep on time" }); }
        C.slice().sort((a, b) => ((R(a.id).rv || "") < (R(b.id).rv || "") ? -1 : (R(a.id).rv || "") > (R(b.id).rv || "") ? 1 : score(b) - score(a))).forEach((c) => { if (!used2[c.id]) { const r = R(c.id), keep = r.rv; if (r.rv && r.rv > add(d, -4) && r.rv !== d) r.rv = ""; if (!doRev(c, brd ? "last round before the board paper" : "revision before the pre-board") && keep) r.rv = r.rv || keep; } });
      } else if (!I.rest) {
        const Q = queue.filter((c) => live(c.sub, d)), r1 = Q.filter((c) => !r1done(c)), share = 1 - r1.length / CH.length, wk = d >= add(firstBoard, -14), wkMocks = mocks.filter((m) => gap(m.d, d) < 7 && gap(m.d, d) >= 0).length;
        const phaseA = first("pb1") && d < first("pb1"), limit = wk ? 7 : phaseA ? 1 : 3;
        if (!I.paper.length && (!I.school || wk) && share > .3 && wkMocks < limit) {
          const cand = subjects(S).filter((s) => (s.board || s.date) > d).map((s) => { const l = mocks.filter((m) => m.sub === s.id).map((m) => m.d).pop(), C = CH.filter((c) => c.sub === s.id), dn = C.filter(r1done).length / C.length; return { s, dn, v: (l ? Math.min(30, gap(l, d)) : 30) + 6 * (C.reduce((n, c) => n + need(S, c), 0) / C.length) + dn * 10, l }; }).filter((x) => x.dn >= .5 && (!x.l || gap(x.l, d) >= 5)).sort((a, b) => b.v - a.v)[0];
          if (cand) doMock(cand.s.id);
        }
        if ((S.stress || []).includes("maths") && by.ma1 && live("ma", d) && fits(20) && !lastSubs.includes("solver")) put(null, { tool: "SOLVER", min: 20 }, { id: "solver." + d, sub: "ma", why: "one worked question, step by step, every other day" });
        CH.forEach((c) => { if (live(c.sub, d) && fixes(c).length && (used[c.sub] || 0) < I.cap * .6) doFix(c); });
        const lim = Math.max(70, I.cap * .5), soon = ex[0];
        const pick = (list, f) => { for (const c of list) { if (cap < 15) break; if (used2[c.id] || (used[c.sub] || 0) + 20 > lim || (Object.keys(used).length >= 3 && !used[c.sub])) continue; if (lastSubs.filter((x) => x === c.sub).length && !used[c.sub] && list.some((o) => !used2[o.id] && !lastSubs.includes(o.sub) && !used[o.sub] && levelOf(S, o) === levelOf(S, c))) continue; f(c); } };
        const due = Q.filter((c) => r1done(c) && gap((R(c.id).rv || Object.values(R(c.id).s || {}).sort().pop() || today), d) >= (levelOf(S, c) === "weak" ? 6 : 10));
        if (due.length && share > .25 && cap > 60) pick(due.slice(0, 6).filter((_, i) => i < (r1.length ? 1 : 6)), (c) => doRev(c));
        pick(r1, (c) => doChapter(c)); for (const c of r1) { if (cap < 25) break; if (!used2[c.id]) doChapter(c); }
        if (cap >= 25) pick(due, (c) => doRev(c)); for (const c of due) { if (cap < 25) break; if (!used2[c.id]) doRev(c); }
        if (!items.length) Q.slice().sort((a, b) => (R(a.id).rv || "") < (R(b.id).rv || "") ? -1 : 1).forEach((c) => { if (cap > I.cap * .5 && r1done(c)) doRev(c); });
      }
      lastSubs = [...Object.keys(used), ...(items.some((x) => x.tool === "SOLVER") ? ["solver"] : [])];
      (S.extra || []).filter((x) => x.d === d && !frozen).forEach((x) => items.push({ id: "x." + x.id, sub: x.sub || "", tool: "TASK", min: +x.min || 30, label: x.t, why: "added by you or your AI", at: x.at }));
      if (!frozen) { bundle(S, items); times(S, I, items); }
      days.push({ ...I, items });
    }
    const undone = CH.filter((c) => !r1done(c)), fin = (dd) => { if (!dd) return null; const t = CH.filter((c) => { const st = steps(S, c); return st.every((s) => { const x = (R(c.id).s || {})[s.k]; return x && x < dd; }); }).length; return { d: dd, done: t, of: CH.length }; };
    return { days, ex, undone, pb: fin(first("pb1") || first("pb2")), board: fin(firstBoard), firstBoard: first("board"), phases: phases(ex, today) };
  }
  // short second looks of one subject become one sitting, so a day stays a short list
  function bundle(S, items) {
    const F = Math.max(45, +S.focus || 45), out = [];
    items.forEach((i) => { const v = i.steps && i.steps.length === 1 && /^v/.test(i.steps[0][1]), b = v && out.find((o) => o.bun && o.sub === i.sub && o.tool === i.tool && o.steps.length < 4 && o.min + i.min <= F + 5); if (b) { b.steps.push(i.steps[0]); b.min += i.min; b.id = "b." + b.steps.map((s) => s.join(".")).join("+"); } else out.push(v ? { ...i, bun: 1 } : i); });
    items.length = 0; items.push(...out);
  }
  // clock times: a mock starts at 10:30 like the real paper, the hardest work goes to her best hours
  function times(S, I, items) {
    const work = items.filter((i) => i.tool !== "PAPER"), wins = I.wins.map((w) => w.slice()), B = { early: [240, 540], day: [540, 960], eve: [960, 1170], night: [1170, 1500] }[S.best] || [960, 1170], br = +S.focus <= 30 ? 5 : 10;
    const take = (len, from, to, exact) => { for (const w of wins) { const a = Math.max(w[0], from); if (exact != null ? (w[0] <= exact && w[1] >= exact + len) : (Math.min(w[1], to) - a >= len)) { const t = exact != null ? exact : a, old = w[1]; w[1] = t; wins.push([t + len + br, old]); wins.sort((x, y) => x[0] - y[0]); return t; } } return null; };
    const span = (i) => i.min + (i.mock ? 0 : Math.max(0, Math.ceil(i.min / (+S.focus || 45)) - 1) * 5);
    const hard = (i) => i.mock ? 9 : i.tool === "TASK" && i.at ? 8 : /LESSON|NCERT|SOLVER/.test(i.tool) ? 5 : /PRACTICE/.test(i.tool) ? 4 : /FIXER/.test(i.tool) ? 1 : 2;
    let prev = null; const groups = []; work.forEach((i) => { if (prev && i.ch && prev[0].ch === i.ch) prev.push(i); else { prev = [i]; groups.push(prev); } });
    groups.sort((a, b) => Math.max(...b.map(hard)) - Math.max(...a.map(hard)));
    let mockEnd = 0;
    groups.forEach((gr) => { let from = 0; gr.forEach((i) => { const L = span(i); let t = null; if (i.mock) { t = take(L, 630, 630 + L, 630); if (t == null) t = take(L, 0, 1600); mockEnd = t == null ? 0 : t + L; } else if (i.tool === "TASK" && i.at) t = take(L, 0, 1600, M(i.at)); if (t == null && i.tool === "MISTAKE FIXER" && mockEnd) t = take(L, mockEnd, 1600); if (t == null) t = from ? take(L, from, 1600) : take(L, B[0], B[1]); if (t == null) t = take(L, from, 1600); if (t == null) t = take(L, 0, 1600); if (t == null) for (const q of [.8, .6, .45]) { const n = Math.max(15, Math.round(L * q / 5) * 5); t = take(n, 0, 1600); if (t != null) { i.min = Math.min(i.min, n); break; } } if (t != null) { i.at = HM(t); i.a = t; from = t + L; } else i.at = ""; }); });
    items.sort((x, y) => (x.tool === "PAPER" ? -1 : y.tool === "PAPER" ? 1 : (x.a == null ? 9999 : x.a) - (y.a == null ? 9999 : y.a))); items.forEach((i) => delete i.a);
  }
  function phases(ex, today) {
    const out = [], f = (k) => ex.filter((e) => e.kind === k).map((e) => e.d), p1 = f("pb1"), p2b = f("pb2"), b = f("board"), push = (id, name, a, z, goal) => { if (a <= z) out.push({ id, name, a, b: z, goal }); }; let at = today;
    if (p1.length) { push("a", "Until Pre-board 1", at, add(p1[0], -1), "Weak and high-mark chapters first, a full round each."); push("p1", "Pre-board 1", p1[0], p1[p1.length - 1], "Each gap day belongs to the next paper."); at = add(p1[p1.length - 1], 1); }
    if (p2b.length) { push("b", p1.length ? "Between the pre-boards" : "Until Pre-board 2", at, add(p2b[0], -1), "Fix what lost marks, then timed papers."); push("p2", "Pre-board 2", p2b[0], p2b[p2b.length - 1], "Each gap day belongs to the next paper."); at = add(p2b[p2b.length - 1], 1); }
    if (b.length) { const last = add(b[0], -14); if (at <= last) { push("c", out.length ? "Mock papers and weak chapters" : "Until the last two weeks", at, last, out.length ? "Finish the first round, with a mock paper on free days." : "A full round of the chapters, then mock papers on free days."); at = add(last, 1); } push("d", "The last two weeks", at, add(b[0], -1), "Sample papers, past papers and revision sheets. Nothing new."); push("e", "Board exams", b[0], b[b.length - 1], "The days before a paper belong to that paper alone."); }
    return out;
  }
  // when it can't all fit: how many chapters would, and the daily time that would cover everything
  function fit(S, today) {
    const r = build(S, today); if (!r.board && !r.pb) return { r }; const want = r.board || r.pb; if (want.done >= want.of) return { r, ok: true };
    for (let k = 1.25; k <= 3; k += .25) { const h = Math.round((+S.minHoliday || 240) * k / 15) * 15, s = Math.round((+S.minSchool || 120) * k / 15) * 15; if (h > 600) break; const t = build({ ...S, minSchool: s, minHoliday: h }, today), w = t.board || t.pb; if (w && w.done >= w.of) return { r, done: want.done, of: want.of, school: s, holiday: h }; }
    return { r, done: want.done, of: want.of };
  }
  g.CAD_PLAN = { build, fit, bundle, exams, subjects, chapters, steps, levelOf, need, dayInfo, lockOf, add, gap, dow, dt, ymd, okD, M, HM };
  if (typeof module !== "undefined") module.exports = g.CAD_PLAN;
})(typeof window !== "undefined" ? window : globalThis);
