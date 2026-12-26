// The planner. Pure functions: the same answers and the same record always give the same plan.
//
// How it thinks
// 1. A chapter is finished in at most three sittings on different days: Learn (only if weak or not taught), Practise,
//    Test yourself. A strong chapter goes straight to the test. What she says and scores afterwards moves the chapter.
// 2. Each subject gets a share of the week by the work it still has, by how far it is from the target, and by its paper.
// 3. Up to 4 days before a board paper (3 before a pre-board) belong to that paper alone. Nothing new on the last day.
// 4. Only real dates lock a day. Without the pre-board date sheet nothing is guessed.
// 5. What was learnt comes back after 3, 8 and 18 days, a few minutes each. What lost marks comes back first.
// 6. The day is sized to what she really finishes and to how long her work really takes, not to what she hoped for.
// 7. After two or more days away, the first day back is short.
// 8. Her classes lead. A chapter her coaching hasn't taught yet is never a task. The day after a class comes a short
//    round of what was taught, and when the class has finished a chapter, practice of it comes before anything older.
(function (g) {
  const D = g.CAD_DATA || require("./data.js"), X = g.CAD_DETAIL || require("./detail.js");
  const p2 = (n) => String(n).padStart(2, "0"), dt = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); }, ymd = (d) => d.getFullYear() + "-" + p2(d.getMonth() + 1) + "-" + p2(d.getDate());
  const NO = {}, no = (s) => NO[s] || (NO[s] = Math.floor((+dt(s) - dt(s).getTimezoneOffset() * 6e4) / 864e5)), AD = {}; // day numbers, kept: a plan asks for the same days thousands of times
  const add = (s, n) => { const k = s + n; if (AD[k]) return AD[k]; const d = dt(s); d.setDate(d.getDate() + n); return (AD[k] = ymd(d)); }, gap = (a, b) => no(b) - no(a), dow = (s) => dt(s).getDay();
  const okD = (s) => /^\d{4}-\d\d-\d\d$/.test(s || "") && ymd(dt(s)) === s;
  const M = (t) => { const [h, m] = String(t).split(":").map(Number); return h * 60 + (m || 0); }, HM = (m) => { m = ((m % 1440) + 1440) % 1440; return p2(Math.floor(m / 60)) + ":" + p2(m % 60); };
  const NEED = { weak: 3, ok: 2, strong: 1 };

  function subjects(S) { return subs0(S).map((o) => { o.ch.forEach((c) => { c.S = o; }); return o; }); }
  function subs0(S) {
    return S.subs.map((s) => {
      const b = D.SUB[s.id];
      if (b) return { ...b, ...s, id: s.id, name: b.name, ask: s.id === "hi" ? "Hindi Course " + (s.variant || "B") : s.id === "ma" ? "Maths " + (s.variant || "Standard") : b.ask, ch: (b.ch || b.chBy[s.variant || "B"]).map((c) => ({ ...c, sub: s.id })) };
      const names = (s.chapters || []).filter(Boolean), X0 = D.EXTRA[s.x] || ["Another subject"], nm = s.name || X0[0];
      if (!names.length && X0[3]) return { ...s, name: nm, short: s.x === "it" ? "IT" : nm, ask: nm + (X0[2] ? " (code " + X0[2] + ")" : ""), ic: "📘", kind: "facts", date: s.date, ch: X0[3].map((c) => ({ ...c, sub: s.id })) };
      return { ...s, name: nm, short: nm, ask: nm, ic: "📘", kind: "facts", date: s.date, ch: (names.length ? names : ["Full syllabus"]).map((n, i) => ({ id: s.id + "c" + (i + 1), n: names.length ? i + 1 : "", name: n, w: 80 / Math.max(1, names.length), sub: s.id, whole: !names.length })) };
    });
  }
  const chapters = (S) => subjects(S).flatMap((s) => s.ch.map((c) => ({ ...c, S: s })));
  // a chapter's level: her own mark, else what the subject says. A weak subject with no chapter marked is weak throughout
  const levelOf = (S, c) => {
    if ((S.lvl || {})[c.id]) return S.lvl[c.id]; const s = S.subs.find((x) => x.id === c.sub) || {}, pc = s.last != null && s.last !== "" ? +s.last / (+s.of || 80) : null, low = s.lvl === "weak" || pc != null && pc < .5;
    if (low) return Object.keys(S.lvl || {}).some((id) => S.lvl[id] === "weak" && id.startsWith(c.id.replace(/\d+$/, "").slice(0, 2))) ? "ok" : "weak";
    return s.lvl === "strong" ? "strong" : "ok";
  };
  // how much a chapter asks for: its level, the subject's level, the distance to the target, and what worries her
  function need(S, c) {
    const s = S.subs.find((x) => x.id === c.sub) || {}, last = s.last != null && s.last !== "" ? +s.last / (+s.of || 80) * 100 : null, tg = +(s.target || S.target || 80);
    let n = NEED[levelOf(S, c)] + (s.lvl === "weak" ? .6 : s.lvl === "strong" ? -.3 : 0) + (last != null ? Math.max(0, Math.min(1, (tg - last) / 30)) : 0) + ((S.stress || []).includes("subject") && S.stressSub === c.sub ? .7 : 0);
    if ((S.stress || []).includes("maths") && c.sub === "ma") n += .3; if ((S.more || {})[c.sub]) n += .5 * S.more[c.sub]; return n;
  }

  // every paper still ahead that has a real date, one row each
  function exams(S, today) {
    const out = [], sb = subjects(S).filter((s) => okD(s.board || s.date));
    [1, 2].forEach((n) => { const p = S["pb" + n] || {}; if (p.st === "dates") sb.forEach((s) => { const d = (p.d || {})[s.id]; if (okD(d)) out.push({ d, sub: s.id, kind: "pb" + n, label: "Pre-board " + n }); }); });
    sb.forEach((s) => out.push({ d: s.board || s.date, sub: s.id, kind: "board", label: "Board exam" }));
    return out.filter((e) => e.d >= today).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
  }
  // pre-boards whose days are known but not which paper is on which day
  const windows = (S, today) => [1, 2].filter((n) => (S["pb" + n] || {}).st === "range" && okD(S["pb" + n].a) && okD(S["pb" + n].b) && S["pb" + n].b >= today).map((n) => ({ kind: "pb" + n, label: "Pre-board " + n, a: S["pb" + n].a, b: S["pb" + n].b }));
  // the lock: the days before a paper belong to that paper alone. Once the boards have begun, every gap day does
  const lockOf = (ex, d, begun) => { const e = ex.find((x) => x.d > d); if (!e) return null; const n = gap(d, e.d), chain = e.kind !== "board" && ex.some((x) => x.d > e.d && x.kind === e.kind && gap(e.d, x.d) <= 2); return n <= (e.kind === "board" ? 4 : chain ? 1 : 3) || begun && d >= begun && e.kind === "board" ? { ...e, n } : null; };
  // the days just before a chain of pre-board papers, one after another: a round of every subject that is about to be written
  const chainOf = (ex, d) => { const e = ex.find((x) => x.d > d); if (!e || e.kind === "board" || gap(d, e.d) > 4) return null; const L = [e]; ex.forEach((x) => { const z = L[L.length - 1]; if (x.d > z.d && x.kind === e.kind && gap(z.d, x.d) <= 2) L.push(x); }); return L.length > 1 ? L : null; };

  // how much of the planned time she really finishes, from the last 7 days she used the app
  function pace(S, today) {
    const L = Object.keys(S.pl || {}).filter((d) => d < today && gap(d, today) <= 7 && S.pl[d] > 0 && Object.keys((S.done || {})[d] || {}).length); const T = Object.keys(S.done || {}).filter((d) => d < today && gap(d, today) <= 14).flatMap((d) => Object.values(S.done[d])).filter((x) => x.real >= 5 && x.min >= 10).slice(-12); // tasks done with the clock running tell how long her work really takes
    const slow = T.length < 4 ? 1 : Math.min(1.5, T.reduce((n, x) => n + Math.min(x.real, x.min * 2.5), 0) / T.reduce((n, x) => n + x.min, 0)), cut = slow > 1.12 && !S.full ? 1 / slow : 1; if (L.length < 3) return { r: cut, n: L.length, slow };
    const did = L.reduce((n, d) => n + Object.values(S.done[d]).reduce((m, x) => m + (+x.min || 0), 0), 0), had = L.reduce((n, d) => n + S.pl[d], 0), raw = did / had; return { r: Math.min(cut, S.full ? 1 : raw >= .75 ? 1 : Math.max(.5, raw + .12)), slow, raw, n: L.length, did: Math.round(did / L.length / 5) * 5, had: Math.round(had / L.length / 5) * 5 };
  }

  // whole days in a row, just before today, on which nothing was done
  function away(S, today) { const a = Object.keys(S.done || {}).filter((d) => d < today && Object.keys(S.done[d]).length).sort().pop() || S.made; return okD(a) && a < today ? gap(a, today) - 1 : 0; }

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
    const free = []; let at = Math.max(wake + 40, S.best === "early" ? 300 : 360); sleep = Math.min(sleep, 1375); busy.sort((a, b) => a[0] - b[0]).forEach(([a, b]) => { if (a > at) free.push([at, Math.min(a, sleep - 25)]); at = Math.max(at, b); }); if (at < sleep - 25) free.push([at, sleep - 25]);
    const wins = free.filter(([a, b]) => b - a >= 20), room = wins.reduce((n, [a, b]) => n + b - a, 0);
    const tuiMin = busy.filter((b) => (S.tui || []).some((t) => (t.n || "Coaching") === b[2])).reduce((n, b) => n + b[1] - b[0], 0), load = tuiMin + (school ? (M(S.school.back || "14:00") - M(S.school.leave || "07:30")) * .75 : 0); // hours in class count: a person has about ten and a half good hours in a day
    const want = rest ? 0 : (school ? +S.minSchool || 120 : +S.minHoliday || 240) * ((S.stress || []).includes("time") ? .9 : 1) * (S._pace || 1);
    let cap = Math.min(Math.max(0, Math.min(want, Math.max(75, 640 - load)) - (S._t && S._t.d === d ? S._t.min : 0)), room * (S._t && S._t.d === d ? .9 : .8)); if (paper.length) cap = Math.min(cap, 100); if (half) cap = Math.min(cap, 270);
    return { d, w, coached: tuiMin, school, paper, board, rest, half, brk, busy: busy.sort((a, b) => a[0] - b[0]), wins, cap: Math.round(cap / 5) * 5, wake, sleep, lock: lk };
  }
  const brk0 = () => false;

  // the sittings of one chapter, in order. L learn, P practise, T test; w writing, M map; q and v are added by the plan
  function steps(S, c) {
    const L = levelOf(S, c), k = c.S.kind, un = (S.notDone || {})[c.id], out = [], T = (k2, stage, tool, min) => out.push({ k: k2, stage, tool, min }), coach = c.sub === "hi" ? "HINDI COACH" : "ENGLISH COACH", learn = L === "weak" || un, small = c.w <= 2 && !c.lit;
    if (c.whole) { T("a", "L", "REVISION SHEET", 40); T("b", "P", "PRACTICE SET", 45); T("c", "T", "PRACTICE SET", 40); return out; }
    if (c.mapOnly) { T("M", "M", "DIAGRAMS", 25); return out; }
    if (c.skill === "write") { T("w1", "W", coach, 35); if (L !== "strong") T("w2", "W", coach, 35); return out; }
    if (c.skill === "read") { T("P", "P", "PRACTICE SET", 30); if (L !== "strong") T("P2", "P", "PRACTICE SET", 30); return out; }
    if (c.lit) { if (learn) T("L", "L", "LESSON", 25); T("P", "P", coach, 20); return out; }
    if (learn) T("L", "L", "LESSON", c.skill === "gram" ? 30 : small ? 25 : (k === "facts" ? 40 : 45) + (un ? 10 : 0));
    if (L !== "strong" || un) T("P", "P", "PRACTICE SET", c.skill === "gram" ? 35 : small ? 30 : k === "calc" ? 60 : k === "facts" ? 45 : 50);
    T("T", "T", "PRACTICE SET", small ? 15 : k === "calc" ? 35 : c.skill === "gram" || k === "facts" ? 20 : 25);
    return out;
  }
  // records made by the first version: a chapter she studied then stays studied now
  function upgrade(S) {
    if (S.brain === 2) return S; const by = Object.fromEntries(chapters(S).map((c) => [c.id, c]));
    Object.entries(S.rec || {}).forEach(([id, r]) => { const c = by[id], s = (r.s = r.s || {}); if (!c || c.whole || c.skill === "write") return; if ((s.l || s.r) && !s.L) s.L = s.l || s.r; if ((s.p || c.lit && s.a) && !s.P) s.P = s.p || s.a; if (s.p2 && !s.P2) s.P2 = s.p2; if (c.mapOnly && s.m && !s.M) s.M = s.m; if (r.score && r.score.of && !s.T && r.score.got / r.score.of >= .6) { s.T = r.score.d; r.ready = r.score.got / r.score.of >= .8 ? r.score.d : ""; } });
    S.brain = 2; return S;
  }
  // where a chapter stands today: not taught yet, taught, practised (or called strong, and still to be proved), exam-ready
  function state(S, c) { const r = (S.rec || {})[c.id] || {}, s = r.s || {}, st = steps(S, c), left = st.filter((x) => !s[x.k]); if (r.ready || !left.length && !st.some((x) => x.stage === "T")) return "ready"; if (s.P || s.b || s.T || s.w1 || !left.length) return "practised"; if (levelOf(S, c) === "strong" && !(S.notDone || {})[c.id]) return "practised"; return s.L || s.a || r.q || r.rv || !(S.notDone || {})[c.id] ? "started" : "new"; } // the short rounds after a class don't make a chapter "taught"

  // ── her classes. A teacher's planner is an order of lectures, not a calendar: dates slip and chapters change places. So
  // each class keeps a queue of the lectures still to come (S.flow) and a record of what was really held (S.held).
  // Days are worked out from the queue and the weekly timetable, and move by themselves when a class is missed or added
  const stream = (c) => c.sub === "sc" && c.part ? "sc." + c.part : c.sub;
  function classes(S, today) {
    const by = Object.fromEntries(chapters(S).map((c) => [c.id, c])), held = (S.held || []).filter((l) => l.ch && by[l.ch] && okD(l.d)), next = [], last = {}, end = {}, ask = {}, inQ = {};
    (S.flow || []).forEach((f) => { let d = held.concat((S.held || []).filter((l) => l.no)).some((l) => l.k === f.k && l.d >= today) ? add(today, 1) : today; const D7 = f.days && f.days.length ? f.days : [1, 2, 3, 4, 5, 6];
      f.q.filter((x) => by[x.ch]).forEach((x) => { let n = 0; while (n++ < 150 && (!D7.includes(dow(d)) || okD(x.d) && d < x.d)) d = add(d, 1); next.push({ k: f.k, d, ch: x.ch, t: x.t || "" }); inQ[x.ch] = d; d = add(d, 1); }); });
    held.forEach((l) => { if (!last[l.ch] || l.d > last[l.ch].d) last[l.ch] = l; });
    Object.keys(by).forEach((id) => { const l = last[id]; if (inQ[id]) end[id] = inQ[id]; else if (l) { end[id] = l.u ? add(l.d, 4) : l.d; if (l.u) ask[id] = l.d; } }); // nobody confirmed the last class: after four days it counts
    return { held, next: next.sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0)), last, end, ask, inQ };
  }
  // class days that have gone by since she last looked are taken as held, unconfirmed; chapters the class is through with count as taught. Returns those
  function settle(S, today) {
    const from = S.flowAt && gap(S.flowAt, today) <= 21 ? S.flowAt : add(today, -1); S.held = S.held || [];
    (S.flow || []).forEach((f) => { for (let d = from; d < today; d = add(d, 1)) { const x = f.q[0]; if (!x) break; if (!(f.days || []).includes(dow(d)) || okD(x.d) && x.d > d || S.held.some((l) => l.k === f.k && l.d === d)) continue; f.q.shift(); S.held.push({ id: f.k + "." + d, k: f.k, d, ch: x.ch, t: x.t || "", u: 1 }); } });
    S.flowAt = today; S.held = S.held.filter((l) => gap(l.d, today) <= 60);
    const { end, inQ, ask } = classes(S, today), out = []; Object.keys(S.notDone || {}).forEach((id) => { if (!inQ[id] && end[id] && end[id] <= today && !(ask[id] && end[id] >= today)) { delete S.notDone[id]; const q = (S.rec[id] = S.rec[id] || { s: {} }), l = (S.held.filter((x) => x.ch === id).pop() || {}).d || today; q.s = q.s || {}; if (!q.s.L) q.s.L = l; q.cl = l; if (ask[id]) out.push(id); } }); return out;
  }
  // she says what a class really did. what: "yes" as expected, "no" there was no class, or { ch, t, end } something else
  function classWas(S, k, d, what) {
    const f = (S.flow || []).find((x) => x.k === k); if (!f) return; S.held = S.held || []; const i = S.held.findIndex((l) => l.k === k && l.d === d), was = i >= 0 ? S.held[i] : null;
    if (what === "yes") { if (was) delete was.u; else { const x = f.q.shift(); if (x) S.held.push({ id: k + "." + d, k, d, ch: x.ch, t: x.t || "" }); } return; }
    if (was) { S.held.splice(i, 1); if (!was.no) f.q.unshift({ ch: was.ch, t: was.t }); }
    if (what === "no") { S.held.push({ id: k + "." + d, k, d, no: 1 }); return; }
    const j = f.q.findIndex((x) => x.ch === what.ch), x = j >= 0 ? f.q.splice(j, 1)[0] : null; S.held.push({ id: k + "." + d, k, d, ch: what.ch, t: what.t || (x && x.t) || "" });
    const rest = f.q.filter((y) => y.ch === what.ch); f.q = [...(what.end ? [] : rest.length ? rest : [{ ch: what.ch, t: "" }]), ...f.q.filter((y) => y.ch !== what.ch)]; // the teacher goes on with it, the others wait in their old order
    if (!what.end) (S.notDone = S.notDone || {})[what.ch] = 1; delete (S.notYet || {})[what.ch];
  }

  // what was offered on a day and left: a thing that is left again and again must step aside, not fill every day
  const keys = (i) => i.mock ? ["mock." + i.sub] : (i.steps || []).map(([c, k]) => c + "." + k);
  function leave(S, day) {
    if (!day || !day.items) return; const W = (S.wait = S.wait || {}), dn = (S.done || {})[day.d] || {}; day.items.forEach((i) => { if (i.tool === "PAPER") return; keys(i).forEach((k) => { if (dn[i.id]) delete W[k]; else W[k] = { n: ((W[k] || {}).n || 0) + 1, d: day.d }; }); });
    Object.keys(W).forEach((k) => { if (gap(W[k].d, day.d) > 21) delete W[k]; });
  }

  function build(S, today, opt) {
    opt = opt || {}; const W = S.wait || {}, waits = (k, n, d, days) => W[k] && W[k].n >= n && gap(W[k].d, d) <= days; const ex = exams(S, today), wins = windows(S, today), subs = subjects(S), PC = pace(S, today), AW = away(S, today);
    S = { ...S, _t: opt.now != null ? { d: today, now: opt.now, min: opt.min || 0 } : null, _pace: PC.r, _fb: subs.map((s) => s.board || s.date).filter(okD).sort()[0] };
    const CH = chapters(S), by = Object.fromEntries(CH.map((c) => [c.id, c])), rec = JSON.parse(JSON.stringify(S.rec || {})), R = (id) => { const r = (rec[id] = rec[id] || {}); r.s = r.s || {}; return r; };
    const mocks = (S.mocks || []).map((m) => ({ ...m })), skip = S.skip || {}, ST = Object.fromEntries(CH.map((c) => [c.id, steps(S, c)])), LV = Object.fromEntries(CH.map((c) => [c.id, levelOf(S, c)]));
    const lastOf = {}; subs.forEach((s) => { if (okD(s.board || s.date)) lastOf[s.id] = s.board || s.date; }); // a subject whose last paper is over never comes back
    const wait0 = S.later || {}, live = (sub, d) => (lastOf[sub] || "9999") > d, main = (sub, d) => live(sub, d) && !((wait0[sub] || "") > d), first = (kind) => (ex.find((e) => e.kind === kind) || {}).d, firstBoard = first("board"), end = ex.length ? ex[ex.length - 1].d : add(today, 60);
    if (!ex.length && S._fb) return { days: [], ex, wins, undone: [], pb: null, board: null, phases: [], pace: PC, away: AW };
    const left = (c) => ST[c.id].filter((s) => !R(c.id).s[s.k]), core = (c) => left(c).filter((s) => s.stage !== "T"), touched = (c) => { const r = R(c.id); return [r.rv, r.q, ...Object.values(r.s)].filter(Boolean).sort().pop() || ""; }, fixes = (c) => (R(c.id).fix || []).filter((f) => !f.done);
    const coach = S.teach ? S.teach === "coach" : S.tuiOn === "yes", over = S.school && (S.school.on === false || okD(S.lastSchool) && S.lastSchool < today); // school is over: without coaching nobody else will teach what is left
    const CL = classes(S, today), LEC = CL.held.concat(CL.next), un0 = S.notDone || {}, FL = (S.flow || []).length > 0, NY = S.notYet || {}; let DAY = today; // the day that is being planned
    // not taught yet on that day. With coaching it stays closed until the class has done it; only in the last weeks before the paper it is opened anyway
    const nt = (c, d) => { if (!un0[c.id]) return false; const e = CL.end[c.id]; if (e) return d <= e; if (FL && !NY[c.id]) return false; /* no class teaches it, she studies it herself */ return coach || NY[c.id] ? d < [add(lastOf[c.sub] || end, -24), add(S._fb || end, -22)].sort()[0] : !over && d < add(today, 10); };
    const fresh0 = (c) => { const e = un0[c.id] ? CL.end[c.id] : R(c.id).cl; return e && e < DAY && gap(e, DAY) <= 12 && !R(c.id).s.P ? e : ""; }; // the class has just finished it
    const retry = (c) => R(c.id).tries && !R(c.id).ready && !R(c.id).s.P; // tested, not passed, waiting for another round: breadth comes before a third try
    const pct = (sub) => { const s = S.subs.find((x) => x.id === sub) || {}; return s.last != null && s.last !== "" ? +s.last / (+s.of || 80) : null; };
    const value = (c) => (fresh0(c) ? 100 : 1) * c.w * (un0[c.id] && !CL.end[c.id] ? (coach && !FL ? .22 : 1.2) : ({ weak: 1.25, ok: 1, strong: pct(c.sub) != null && pct(c.sub) < .75 ? .7 : .5 })[LV[c.id]]) * (retry(c) ? (R(c.id).tries > 1 ? .25 : .5) : left(c).length < ST[c.id].length && left(c).length ? 2.4 : 1); /* what is begun is finished before something new is opened */
    const unitOf = (c) => { const u = X.unit(c.id); return u ? u.name + " is " + u.marks + (u.marks === 1 ? " mark" : "") + " of the " + u.of + (u.marks === 1 ? "" : " marks") : ""; };
    const pull = Object.fromEntries(subs.map((s) => { const me = S.subs.find((x) => x.id === s.id) || {}, pc = me.last != null && me.last !== "" ? +me.last / (+me.of || 80) * 100 : null, tg = +(me.target || S.target || 80); return [s.id, Math.max(.5, (s.id === "ma" ? 1.15 : s.x ? .45 : 1) * (me.lvl === "weak" ? 1.25 : me.lvl === "strong" ? .9 : 1) * (pc == null ? 1 : 1 + Math.max(0, Math.min(.4, (tg - pc) / 100))) * ((S.stress || []).includes("subject") && S.stressSub === s.id ? 1.25 : 1) * (1 + .2 * ((S.more || {})[s.id] || 0)))]; }));
    const sName = (id) => (subs.find((s) => s.id === id) || { name: "" }).name, credit = Object.fromEntries(subs.map((s) => [s.id, 0])), days = [], seen = {}; // seen: chapters already revised for the paper that is next

    for (let d = today; d <= end; d = add(d, 1)) {
      const I = dayInfo(S, d, ex), items = [], used = {}, blocks = {}, now = {}; if (d === today && AW >= 2 && S.fullOn !== today && !I.lock && !I.paper.length && I.cap > 75) { I.cap = Math.max(75, Math.round(I.cap * .12) * 5); I.soft = 1; } { const own = (S.extra || []).filter((x) => x.d === d && !((S.done || {})[d] || {})["x." + x.id]).reduce((n, x) => n + (+x.min || 30), 0); if (own) I.cap = Math.max(Math.min(I.cap, I.lock || I.paper.length ? 45 : 0), I.cap - own); } /* her own tasks take their time out of the day */ /* the first day back is short: starting again matters more than catching up */ DAY = d; CH.forEach((c) => { const e = CL.end[c.id]; if (un0[c.id] && e && e < d && !R(c.id).s.L) R(c.id).s.L = e; }); let cap = I.cap, n0 = 0;
      const blocked = (id) => (skip[id] || "") > d;
      // one task. steps are [chapter, step]; the day pays its minutes and a short pause
      const put = (o) => { items.push({ ...o }); cap -= o.min + 5; if (items.length >= 8) cap = Math.min(cap, 0); /* a day has at most eight tasks */ if (o.sub) { used[o.sub] = (used[o.sub] || 0) + o.min; if (!/[VX]/.test(o.stage)) blocks[o.sub] = (blocks[o.sub] || 0) + 1; if (o.sub in credit) credit[o.sub] -= o.min; } (o.steps || []).forEach(([id]) => { now[id] = 1; }); };
      const mark = (id, k) => { const r = R(id); if (/^v/.test(k)) { r.rv = d; r.rn = Math.max(r.rn || 0, +k.slice(1)); } else if (k === "q") r.q = d; else if (/^fix/.test(k)) { const f = (r.fix || []).find((x) => x.k === k); if (f) f.done = d; } else r.s[k] = d; };
      const chapter = (c, s, why) => { const pair = c.lit && s.k === "P" ? CH.find((o) => o !== c && o.lit && o.part === c.part && !now[o.id] && !nt(o, d) && left(o)[0] && left(o)[0].k === "P" && cap >= s.min * 2 && !blocked(o.id + ".P")) : null, both = pair ? [c, pair] : [c]; put({ id: both.map((o) => o.id + "." + s.k).join("+"), steps: both.map((o) => [o.id, s.k]), ch: pair ? undefined : c.id, sub: c.sub, stage: s.stage, tool: s.tool, min: Math.round(s.min * both.length * (waits(c.id + "." + s.k, 3, d, 14) ? .6 : 1) / 5) * 5, why: waits(c.id + "." + s.k, 3, d, 14) ? why + ". It has waited, so it is shorter now" : why }); both.forEach((o) => mark(o.id, s.k)); };
      const again = (list, stage, tool, each, why) => { const st = list.map((c) => [c.id, "v" + ((R(c.id).rn || 0) + 1)]); put({ id: "b." + st.map((s) => s.join(".")).join("+"), steps: st, ch: list.length === 1 ? list[0].id : undefined, sub: list[0].sub, stage, tool, min: Math.max(15, Math.round(each * list.length / 5) * 5), why }); st.forEach(([id, k]) => mark(id, k)); };
      const qMin = (l) => Math.max(15, Math.round(l.reduce((n, o) => n + (o.lit ? 11 : LV[o.id] === "strong" ? 14 : o.w <= 2 ? 18 : 28), 0) / 5) * 5);
      const quick = (list, why) => { const l = list.slice(); while (l.length > 1 && qMin(l) > cap + 5) l.pop(); put({ id: l.map((o) => o.id + ".q").join("+"), steps: l.map((o) => [o.id, "q"]), ch: l.length === 1 ? l[0].id : undefined, sub: l[0].sub, stage: "Q", tool: "REVISION SHEET", min: Math.min(qMin(l), Math.max(15, cap)), why }); l.forEach((o) => mark(o.id, "q")); return l; };
      const packs = (list, room) => { const out = []; list.forEach((c) => { const z = out[out.length - 1], big = c.lit ? 4 : c.w <= 2 || room < list.length ? 2 : 1; if (z && z.length < big && !!z[0].lit === !!c.lit) z.push(c); else out.push([c]); }); return out; }; // so that everything still fits into the days that are left
      const fixOne = (c) => { const f = fixes(c).find((x) => (x.from || "") <= d && !blocked(c.id + "." + x.k) && cap >= x.min - 5); if (!f) return 0; put({ id: c.id + "." + f.k, steps: [[c.id, f.k]], ch: c.id, sub: c.sub, stage: f.o ? "O" : "X", topic: f.t || "", tool: f.tool, min: f.min, why: f.why || "you lost marks here" }); mark(c.id, f.k); return 1; };
      const paper = (sub, why) => { const id = "mock." + sub + "." + d; if (blocked(id) || waits("mock." + sub, 2, d, 6)) return 0; const full = !waits("mock." + sub, 2, d, 21) && cap >= 200 && I.wins.some(([a, b]) => b - a >= 180), half = !full && cap >= 105 && I.wins.some(([a, b]) => b - a >= 85); if (!full && !half) return 0; put({ id, sub, stage: full ? "F" : "H", tool: full ? "MOCK PAPER" : "HALF MOCK", min: full ? 180 : 80, mock: 1, why }); put({ id: "fixer." + sub + "." + d, sub, stage: "K", tool: "MISTAKE FIXER", min: full ? Math.min(40, Math.max(20, cap)) : 20, why: "on the same day, while you still remember what you were thinking" }); mocks.push({ sub, d }); return 1; };
      const mixed = (sub, list, min, why) => put({ id: "mix." + sub + "." + d + (n0++ ? "b" : ""), sub, stage: "Z", tool: "PRACTICE SET", min, focus: list.map((c) => c.id), why });

      I.paper.forEach((e) => items.push({ id: "paper." + e.sub + "." + e.kind, sub: e.sub, exam: e.kind, stage: "", tool: "PAPER", min: 180, label: e.label }));
      // revise chapters of one paper that have not had a look in this round: practised ones, or a quick round of the biggest untouched one
      const lately = (S1, sub) => CH.forEach((c) => { const v = R(c.id).rv; if (c.sub === sub && v && v < d && gap(v, d) <= 5 && !S1[c.id]) S1[c.id] = v; }); // a round goes on where it stopped, it doesn't begin again each morning
      const round = (e, seen, limit, most) => { const key = e.sub + e.kind, S1 = (seen[key] = seen[key] || {}); lately(S1, e.sub); const C = CH.filter((c) => c.sub === e.sub && !S1[c.id] && !now[c.id] && !nt(c, d)), each = e.sub === "en" || e.sub === "hi" ? 12 : 20, sz = each < 15 ? 4 : 2, can = C.filter((c) => touched(c) || LV[c.id] === "strong").sort((a, b) => (LV[b.id] === "weak") - (LV[a.id] === "weak") || b.w - a.w), raw = C.filter((c) => !can.includes(c)).sort((a, b) => b.w - a.w); let n = 0, used0 = 0;
        while (n < most && cap >= 25 && used0 + 20 <= limit) { const m0 = cap; if (can.length) { const g2 = can.splice(0, Math.min(sz, Math.max(1, Math.floor(Math.min(cap, limit - used0) / each)))); again(g2, "R", "REVISION SHEET", each, "the " + sName(e.sub) + " pre-board is on " + dt(e.d).toLocaleDateString("en-IN", { day: "numeric", month: "short" })); g2.forEach((c) => { S1[c.id] = d; }); } else if (raw.length) { const c = raw.shift(); quick([c], "no round yet, and the " + sName(e.sub) + " pre-board is on " + dt(e.d).toLocaleDateString("en-IN", { day: "numeric", month: "short" })); S1[c.id] = d; } else break; n++; used0 += m0 - cap; } return n; };
      if (d === today && opt.fixed) { opt.fixed.forEach((it) => { items.push(it); (it.steps || []).forEach(([id, k]) => by[id] && mark(id, k)); if (it.sub in credit) credit[it.sub] -= it.min; if (it.mock) mocks.push({ sub: it.sub, d }); }); }
      else if (I.lock) {
        // ── the days before a paper: that subject only
        const L = I.lock, brd = L.kind === "board", key = L.sub + L.kind, S1 = (seen[key] = seen[key] || {}), C = CH.filter((c) => c.sub === L.sub && !(!brd && nt(c, d))); if (L.n > 1) lately(S1, L.sub); const nm = (C[0] || { S: {} }).S.name, inD = L.n === 1 ? "tomorrow" : "in " + L.n + " days", lastM = mocks.filter((m) => m.sub === L.sub).map((m) => m.d).sort().pop();
        const fresh = C.filter((c) => !R(c.id).s.P && !R(c.id).s.T && !R(c.id).q && !R(c.id).rv && !(LV[c.id] === "strong")).sort((a, b) => b.w - a.w), old = C.filter((c) => !fresh.includes(c)).sort((a, b) => (LV[b.id] === "weak") - (LV[a.id] === "weak") || (touched(a) < touched(b) ? -1 : touched(a) > touched(b) ? 1 : b.w - a.w)), each = C[0] && C[0].lit || L.sub === "en" || L.sub === "hi" ? 12 : 20;
        if (L.n === 1) {
          cap = Math.min(cap, I.paper.length ? 100 : brd ? 240 : 200); const m = Math.min(45, cap); if (m >= 20) put({ id: "last." + key, sub: L.sub, stage: "E", tool: "REVISION SHEET", min: m, why: "the paper is tomorrow. Nothing new today" });
          const F = C.flatMap((c) => (S.mist || []).filter((x) => x.ch === c.id)); if (F.length && cap >= 25) put({ id: "err." + key, sub: L.sub, stage: "Y", tool: "MISTAKE FIXER", min: 25, why: "these already cost you marks once" });
          const rest = old.filter((c) => S1[c.id] !== d).slice(0, 8); for (let i = 0; i < rest.length && cap >= each * 2; i += 2) { const g2 = rest.slice(i, i + 2); again(g2, "R", "REVISION SHEET", each, "one last look before " + (brd ? "the board paper" : "the pre-board")); g2.forEach((c) => { S1[c.id] = d; }); }
          if (!items.some((x) => /[RY]/.test(x.stage)) && cap >= 35) mixed(L.sub, old.slice(0, 2), 35, "keeps your hand moving, with question types you already know");
          if (!brd && I.cap >= 200) { cap = I.cap - items.reduce((n, x) => n + (x.tool === "PAPER" ? 0 : x.min + 5), 0) - 20; const e2 = ex.find((x) => x.d > ex.find((y) => y.d > d).d); if (e2 && gap(d, e2.d) <= 3) round(e2, seen, Math.min(cap, 130), 3); }
        } else {
          if (!I.paper.length && (!lastM || gap(lastM, d) >= 3) && L.n <= (brd ? 3 : 2) + (I.school ? 0 : 1)) paper(L.sub, brd ? "one full paper at the real time before the real one" : "timing practice before the pre-board");
          C.forEach((c) => { if (cap >= 40) fixOne(c); });
          for (const g2 of packs(fresh.filter((c) => !S1[c.id]), (L.n - 1) * 5)) { if (cap < 25 || items.length > 7) break; quick(g2, nm + " is " + inD + " and " + (g2.length > 1 ? "these have" : "this chapter has") + " had no round yet").forEach((c) => { S1[c.id] = d; }); }
          const rest = old.filter((c) => !S1[c.id]), sz = each < 15 ? 5 : rest.length > (L.n - 1) * 8 ? 3 : 2; for (let i = 0; i < rest.length && cap >= each + 10 && items.length < 8; i += sz) { const g2 = rest.slice(i, i + Math.min(sz, Math.floor((cap + 5) / each))); if (!g2.length) break; again(g2, "R", "REVISION SHEET", each, "a round of the whole syllabus before " + (brd ? "the board paper" : "the pre-board")); g2.forEach((c) => { S1[c.id] = d; }); }
          if (cap >= 45 && items.length < 8) { const w = C.slice().sort((a, b) => (LV[b.id] === "weak") - (LV[a.id] === "weak") || b.w - a.w).slice(0, 3); mixed(L.sub, w, Math.min(60, cap), "every chapter has had its round, so now questions from your weakest ones"); }
        }
      } else if (!I.rest) {
        // ── a normal day
        const win = wins.find((w) => d >= add(w.a, -1) && d <= w.b), Q = CH.filter((c) => live(c.sub, d)), todo = Q.filter((c) => left(c).length && !nt(c, d));
        if (win && cap >= 40) put({ id: "next." + d, sub: "", stage: "N", tool: "TASK", min: Math.min(I.school ? 75 : 120, Math.round(cap * .6 / 5) * 5), why: win.label + " runs " + (win.a > d ? "from tomorrow" : "now") + ", and Cadence doesn't know which paper is next" });
        const work = {}; todo.forEach((c) => { work[c.sub] = (work[c.sub] || 0) + left(c).reduce((n, s) => n + s.min, 0); });
        const tot = subs.filter((s) => main(s.id, d)).reduce((n, s) => n + (work[s.id] || 60) * pull[s.id], 0) || 1; subs.forEach((s) => { if (main(s.id, d)) credit[s.id] = Math.max(-150, Math.min(240, credit[s.id] + cap * (work[s.id] || 60) * pull[s.id] / tot)); else credit[s.id] = -999; });
        // yesterday's classes, while they are still in the ear: before anything else
        const cl = {}; LEC.filter((l) => gap(l.d, d) >= 1 && gap(l.d, d) <= 2 && live(by[l.ch].sub, d) && !R(l.ch).s["c" + l.d.slice(5).replace("-", "")]).reverse().forEach((l) => { if (!cl[l.ch]) cl[l.ch] = l; });
        Object.values(cl).slice(0, 4).forEach((l) => { const c = by[l.ch], m = c.S.kind === "calc" ? 35 : 25, k = "c" + l.d.slice(5).replace("-", ""); if (cap < 20 || blocked(c.id + "." + k)) return; put({ id: c.id + "." + k, steps: [[c.id, k]], ch: c.id, sub: c.sub, stage: "C", tool: c.S.kind === "calc" ? "NCERT HELPER" : "REVISION SHEET", min: Math.min(m, Math.max(20, cap)), topic: l.t || "", why: (l.u ? "by the planner your class did this " : "your class did this ") + (gap(l.d, d) === 1 && d === today ? "yesterday" : "on " + dt(l.d).toLocaleDateString("en-IN", { day: "numeric", month: "short" })) }); mark(c.id, k); });
        // a chapter the class has just finished is practised within a few days, whatever else is waiting
        CH.filter((c) => !now[c.id] && !nt(c, d) && fresh0(c) && live(c.sub, d) && (left(c)[0] || {}).stage === "P").sort((a, b) => (fresh0(a) < fresh0(b) ? -1 : 1)).slice(0, 2).forEach((c) => { const p0 = left(c)[0], prev = Object.values(R(c.id).s).filter(Boolean).sort().pop() || ""; if (cap >= p0.min && !blocked(c.id + "." + p0.k) && !waits(c.id + "." + p0.k, 3, d, 2) && !((R(c.id).hold || "") > d) && (!prev || gap(prev, d) >= 1)) chapter(c, p0, "your class finished it on " + dt(fresh0(c)).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + ", so practise it while it is fresh"); });
        // a full paper on a free day, once half of the subject has been practised
        const wk = mocks.filter((m) => gap(m.d, d) < 7 && gap(m.d, d) >= 0).length, near = firstBoard ? gap(d, firstBoard) : 99, soonPb = ex.some((e) => e.kind !== "board" && gap(d, e.d) <= 16) || wins.some((w) => gap(d, w.a) <= 16 && w.b >= d);
        if (!I.paper.length && !I.school && !win && !soonPb && wk < (near <= 24 ? 2 : 1)) { const k = subs.filter((s) => main(s.id, d)).map((s) => { const C = CH.filter((c) => c.sub === s.id), l = mocks.filter((m) => m.sub === s.id).map((m) => m.d).sort().pop(), w = C.reduce((n, c) => n + c.w, 0), known = (c) => R(c.id).s.P || R(c.id).s.T || LV[c.id] === "strong" && !(S.notDone || {})[c.id], dn = C.filter(known).reduce((n, c) => n + c.w, 0) / w; return { s, dn, l, v: (l ? Math.min(28, gap(l, d)) : 21) * pull[s.id] - gap(d, lastOf[s.id] || end) * .25 }; }).filter((x) => x.dn >= .75 && (!x.l || gap(x.l, d) >= 6)).sort((a, b) => b.v - a.v)[0]; if (k) paper(k.s.id, "most of the subject is practised, so now it has to hold for three hours"); }
        // the last days before a chain of pre-boards: subjects without a free day of their own get their round now
        const chain = chainOf(ex, d); if (chain) { const own = (i) => i ? gap(chain[i - 1].d, chain[i].d) - 1 : 0, half0 = I.cap * .6, was = cap; chain.map((e, i) => [e, own(i)]).sort((a, b) => a[1] - b[1] || pull[b[0].sub] - pull[a[0].sub]).forEach(([e]) => { if (was - cap < half0) round(e, seen, half0 - (was - cap), 1); }); }
        // what lost marks comes first, then what is about to be forgotten
        let fx = 0; Q.filter((c) => fixes(c).length).sort((a, b) => value(b) - value(a)).forEach((c) => { if (fx < (I.cap >= 220 ? 2 : 1) && cap >= 30) fx += fixOne(c); });
        const due = Q.filter((c) => !now[c.id] && !nt(c, d) && (R(c.id).s.P || R(c.id).s.T || R(c.id).s.b || R(c.id).s.w1) && gap(touched(c), d) >= (LV[c.id] === "weak" ? [3, 7, 14, 20] : [4, 9, 18, 24])[Math.min(3, R(c.id).rn || 0)] && !(left(c)[0] && left(c)[0].stage === "T")).sort((a, b) => gap(touched(b), d) * Math.sqrt(b.w) - gap(touched(a), d) * Math.sqrt(a.w));
        const recall = () => { const a = due.find((c) => !now[c.id] && c.skill !== "write"); if (!a || cap < 15) return; const l = [a, ...due.filter((c) => c !== a && !now[c.id] && c.sub === a.sub && c.skill !== "write")].slice(0, a.lit ? 4 : 3); again(l, "V", l[0].S.kind === "calc" ? "PRACTICE SET" : S.pref === "listen" ? "VOICE QUIZ" : "FLASHCARDS", a.lit ? 5 : 7, "you did " + (l.length > 1 ? "these" : "this") + " " + gap(touched(a), d) + " days ago. A few minutes now, or it fades"); };
        if (I.cap >= 75) recall();
        // three weeks before a subject's paper nothing may stay unopened: a quick round is worth more than a perfect one too late
        const cold = CH.filter((c) => !touched(c) && !now[c.id] && live(c.sub, d) && !nt(c, d) && c.skill !== "write"), calm = (c) => LV[c.id] === "strong" ? 1 : 0;
        if (firstBoard && near <= 26 && !chain && cold.length) { const per = {}; cold.sort((a, b) => calm(a) - calm(b) || b.w - a.w).forEach((c) => (per[c.sub] = per[c.sub] || []).push(c)); const lists = Object.values(per).map((l) => packs(l, l.length - 1 || 1)), days1 = near > 5 ? Math.max(1, Math.floor((near - 4) * .55)) : Math.max(1, gap(d, end) - 6), need = Math.ceil(lists.reduce((n, l) => n + l.length, 0) / days1 / (PC.raw ? Math.max(.5, Math.min(1, PC.raw)) : 1)); /* what she usually leaves undone is counted in */ for (let i = 0; i < need && cap >= 25; i++) { const l = lists.sort((a, b) => b.length / Math.max(1, gap(d, lastOf[b[0] && b[0][0].sub] || end)) - a.length / Math.max(1, gap(d, lastOf[a[0] && a[0][0].sub] || end)))[0]; if (!l || !l.length) break; quick(l.shift(), "it has not been opened yet, and the boards are near"); } }
        // main work: the subject that is owed most time, then its most valuable chapter
        const next = (sub) => { const C = todo.filter((c) => c.sub === sub && !now[c.id] && left(c).length && !(chain && left(c)[0].stage === "L")).sort((a, b) => value(b) - value(a)); const pre = (c) => { const a = X.of(c.id).after; return a && by[a] && core(by[a]).length && !nt(by[a], d); };
          const ok = (c) => { const s = left(c)[0], prev = Object.values(R(c.id).s).filter(Boolean).sort().pop() || "", wait = s.stage === "T" ? 2 : 1; return cap >= s.min - 5 && !(c.w <= 2 && !c.lit && C.some((o) => o.w > 2 && left(o).length === ST[o.id].length)) && !blocked(c.id + "." + s.k) && !waits(c.id + "." + s.k, 3, d, 2) && (!prev || gap(prev, d) >= wait) && !((R(c.id).hold || "") > d); };
          return C.find((c) => left(c)[0].stage === "T" && ok(c) && gap(Object.values(R(c.id).s).filter(Boolean).sort().pop() || d, d) >= 4) || C.find((c) => ok(c) && !pre(c)); };
        const whyOf = (c, s) => { const r = R(c.id), u = unitOf(c); if (s.stage === "L") return (un0[c.id] ? "not taught yet, and " : (S.lvl || {})[c.id] === "weak" ? "you marked it weak, and " : "weak now, and ") + (u || "it is in the paper"); if (s.stage === "P") return fresh0(c) ? "your class finished it on " + dt(fresh0(c)).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + ", so practise it while it is fresh" : r.s.L ? "you learnt it on " + dt(r.s.L).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + ", so today your own hand does it" : u || "it needs one full round before the exams"; if (s.stage === "T") return r.s.P ? "you practised it on " + dt(r.s.P).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) + ". Today shows whether it stayed" : "you marked it strong, so today proves it"; return u || "it is in every paper"; };
        const maxB = I.school ? 1 : 2, maxS = I.cap >= 270 ? 4 : 3, maxN = (I.cap >= 270 ? 6 : 4) + items.filter((x) => x.stage === "V").length; // a day she can see at one glance
        for (let pass = 0; pass < 4; pass++) for (let g2 = 0; g2 < 12 && cap >= 20 && items.length < maxN + (cap > I.cap * .5 ? 2 : 0); g2++) {
          const o = subs.filter((s) => main(s.id, d) && (work[s.id] || 0) > 0 && (blocks[s.id] || 0) < maxB + pass && (used[s.id] != null || Object.keys(used).filter(Boolean).length < maxS + pass)).sort((a, b) => credit[b.id] - credit[a.id]).map((s) => next(s.id)).find(Boolean);
          if (!o) break; chapter(o, left(o)[0], whyOf(o, left(o)[0]));
        }
        // everything has had its round: questions from the weakest chapters, then recall
        const closing = near <= 9, soonest = (x) => gap(d, lastOf[x.id] || end); let mixes = 0; // in the last days before the boards: longer blocks, and the papers that come first
        for (const s of subs.filter((x) => main(x.id, d) && !blocks[x.id]).sort((a, b) => closing ? soonest(a) - soonest(b) || credit[b.id] - credit[a.id] : credit[b.id] - credit[a.id])) { if (cap < 40 || mixes >= 3) break; const C = CH.filter((c) => c.sub === s.id && !now[c.id] && !nt(c, d) && (R(c.id).s.P || R(c.id).s.T)); if (C.length < 3) continue; const w = C.sort((a, b) => (LV[b.id] === "weak") - (LV[a.id] === "weak") || !!R(a.id).ready - !!R(b.id).ready || (touched(a) < touched(b) ? -1 : 1)).slice(0, 3); mixes++; mixed(s.id, w, Math.min(cap, I.cap >= 270 && !Object.keys(blocks).length ? 75 : 45), "chapters you know, mixed together, the way the paper asks them"); }
        if (cap >= 20) recall();
      }
      (S.extra || []).filter((x) => x.d === d && !(d === today && opt.fixed)).forEach((x) => items.push({ id: "x." + x.id, sub: x.sub || "", stage: "", tool: "TASK", min: +x.min || 30, label: x.t, why: "you added it", at: x.at }));
      if (!(d === today && opt.fixed)) times(S, I, items);
      days.push({ ...I, items });
    }
    const undone = CH.filter((c) => core(c).length), fin = (dd) => { if (!dd) return null; const ok = CH.filter((c) => ST[c.id].filter((s) => s.stage !== "T").every((s) => R(c.id).s[s.k] && R(c.id).s[s.k] < dd)); return { d: dd, done: ok.length, of: CH.length }; };
    const roundBy = CH.every((c) => !core(c).length) ? CH.flatMap((c) => ST[c.id].filter((s) => s.stage !== "T").map((s) => R(c.id).s[s.k])).filter(Boolean).sort().pop() : "";
    return { days, ex, wins, undone, pb: fin(first("pb1") || (wins[0] || {}).a || first("pb2")), board: fin(firstBoard), firstBoard, roundBy, phases: phases(ex, wins, today), pace: PC, away: AW };
  }

  // clock times: a full paper starts at 10:30 like the real one, the main work gets her best hours, recall the small gaps
  function times(S, I, items) {
    const wins = I.wins.map((w) => w.slice()), F = Math.max(25, +S.focus || 45), br = 10, w0 = Math.max(I.wake + 40, S.best === "early" ? 300 : 360);
    const zones = { early: [[w0, 540], [960, 1230], [540, 825], [870, 960], [1255, 1335]], day: [[540, 825], [870, 1020], [1020, 1230], [w0, 540], [1255, 1335]], eve: [[960, 1230], [540, 825], [870, 960], [1255, 1335], [w0, 540]], night: [[1140, 1230], [1255, 1420], [960, 1140], [540, 825], [870, 960], [w0, 540]] }[S.best] || [[960, 1230], [540, 825], [870, 960], [1255, 1335], [w0, 540]], any = [[0, 1700]];
    const take = (len, zs) => { for (const [from, to] of zs) for (const w of wins) { const a = Math.max(w[0], from); if (Math.min(w[1], to) - a >= len) { const old = w[1]; w[1] = a; wins.push([a + len + br, old]); wins.sort((x, y) => x[0] - y[0]); return a; } } return null; };
    const span = (i) => i.min + (i.mock ? 0 : Math.max(0, Math.ceil(i.min / F) - 1) * 5), rank = (i) => i.mock ? 0 : i.stage === "K" ? 1 : i.at ? 2 : i.stage === "C" ? 3 : /[VEY]/.test(i.stage) ? 9 : 4;
    const work = items.filter((i) => i.tool !== "PAPER").map((i, n) => [i, n]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map((x) => x[0]); let after = 0;
    work.forEach((i) => {
      const len = span(i); let t = null; if (i.mock) { t = take(len, [[630, 630 + len], ...any]); after = t == null ? 0 : t + len; } else if (i.stage === "K") t = take(len, [[after, 1700]]); else if (i.at) t = take(len, [[M(i.at), M(i.at) + len], ...any]); else if (i.stage === "V") t = take(len, [...zones.slice().reverse(), ...any]); else t = take(len, zones); if (t == null) t = take(len, any);
      if (t == null) for (const q of [.85, .7, .55]) { const n = Math.max(15, Math.round(i.min * q / 5) * 5); t = take(n, any); if (t != null) { i.min = Math.min(i.min, n); break; } }
      i.at = t == null ? "" : HM(t); i._a = t == null ? 9999 : t;
    });
    items.sort((x, y) => (x.tool === "PAPER" ? -1 : y.tool === "PAPER" ? 1 : x._a - y._a)); items.forEach((i) => delete i._a);
  }
  function phases(ex, wins, today) {
    const out = [], f = (k) => { const w = wins.find((x) => x.kind === k); return w ? [w.a, w.b] : ex.filter((e) => e.kind === k).map((e) => e.d); }, p1 = f("pb1"), p2b = f("pb2"), b = f("board"), push = (id, name, a, z, goal) => { if (a <= z) out.push({ id, name, a, b: z, goal }); }; let at = today;
    if (p1.length) { push("a", "Until Pre-board 1", at, add(p1[0], -1), "The chapters that carry most marks first, weak ones before the rest."); push("p1", "Pre-board 1", p1[0], p1[p1.length - 1], "Each gap day belongs to the next paper."); at = add(p1[p1.length - 1], 1); }
    if (p2b.length) { push("b", p1.length ? "Between the pre-boards" : "Until Pre-board 2", at, add(p2b[0], -1), "Repair what lost marks, and finish the first round of every chapter."); push("p2", "Pre-board 2", p2b[0], p2b[p2b.length - 1], "Each gap day belongs to the next paper."); at = add(p2b[p2b.length - 1], 1); }
    if (b.length) { const last = add(b[0], -14); if (at <= last) { push("c", out.length ? "Finish the round, start full papers" : "The first round", at, last, "Each chapter is learnt, practised and tested, the biggest and weakest first. A full paper on free days."); at = add(last, 1); } push("d", "The last two weeks", at, add(b[0], -1), "Full papers, your own mistakes and quick revision. Maths and Science first."); push("e", "Board exams", b[0], b[b.length - 1], "The days before a paper belong to that paper alone."); }
    return out;
  }
  // when it can't all fit: how many chapters would, and the daily time that would cover everything
  function fit(S, today) {
    const r = build(S, today); if (!r.board && !r.pb) return { r }; const want = r.board || r.pb; if (want.done >= want.of) return { r, ok: true };
    for (let k = 1.25; k <= 2.5; k += .25) { const h = Math.round((+S.minHoliday || 240) * k / 15) * 15, s = Math.round((+S.minSchool || 120) * k / 15) * 15; if (h > 600) break; const t = build({ ...S, minSchool: s, minHoliday: h, full: 1 }, today), w = t.board || t.pb; if (w && w.done >= w.of) return { r, done: want.done, of: want.of, school: s, holiday: h }; }
    return { r, done: want.done, of: want.of };
  }
  g.CAD_PLAN = { keys, stream, classWas, build, leave, classes, settle, fit, exams, windows, subjects, chapters, steps, upgrade, state, levelOf, need, pace, dayInfo, lockOf, add, gap, dow, dt, ymd, okD, M, HM };
  if (typeof module !== "undefined") module.exports = g.CAD_PLAN;
})(typeof window !== "undefined" ? window : globalThis);
