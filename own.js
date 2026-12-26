// What the student changes by hand, without any AI: a task of her own, a busy evening, a rest day, a task on another day, and
// the questions she still has to ask somebody. app.js gives the helpers once (CAD_OWN.make) and draws what comes back.
// Stored in S.extra, S.busyOn, S.rest, S.skip (as the AI's commands do) and S.doubts: [{ id, d, ch, sub, t, ok }].
(function (g) {
  "use strict";
  // ── rules, without a screen: tests/own.test.js reads them
  const same = (a, b) => String(a).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim() === String(b).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  /** Tasks of her own from the last days that were never ticked. They used to be gone the next morning. She decides what becomes of
   *  them: nothing is pulled into today by itself, and a task for a paper that is over is not asked about */
  function open(S, today, P) {
    const did = (id) => Object.values(S.done || {}).some((d) => d && d["x." + id]), papers = [1, 2].flatMap((n) => { const p = S["pb" + n] || {}; return Object.entries(p.d || {}); }).concat((S.subs || []).filter((x) => x.board || x.date).map((x) => [x.id, x.board || x.date]));
    return (S.extra || []).filter((x) => P.okD(x.d) && x.d < today && P.gap(x.d, today) <= 3 && !x.drop && !did(x.id) && !papers.some(([id, d]) => id === x.sub && d && d >= x.d && d < today));
  }
  /** What arrived twice is kept once: the same marks on the same day, the same task on the same day. Returns how many went */
  function mend(S) {
    let n = 0; const seen = new Set(), did = (id) => Object.values(S.done || {}).some((d) => d && d["x." + id]);
    (S.extra || []).forEach((x) => { if (x.first) { x.d = x.first; if (S.day) { S.day.items = (S.day.items || []).filter((i) => i.id !== "x." + x.id || x.d === S.day.d); S.day.sig = ""; } n++; } delete x.first; }); // one version of 26 December moved old tasks into today
    const R = (S.res || []).filter((r) => { const k = JSON.stringify([r.d, r.sub, r.ch || "", r.test, +r.got, +r.of]); if (seen.has(k)) return false; seen.add(k); return true; }); if (R.length !== (S.res || []).length) { n += S.res.length - R.length; S.res = R; }
    const E = []; (S.extra || []).forEach((x) => { const y = E.find((z) => z.d === x.d && z.sub === x.sub && same(z.t, x.t)); if (!y || did(x.id) || did(y.id)) E.push(x); else { y.min = Math.max(+y.min || 0, +x.min || 0); n++; } }); if (E.length !== (S.extra || []).length) S.extra = E; return n;
  }
  /** Until when a task may wait: the evening before the next paper of its subject */
  const latest = (S, it, today, P) => { const e = P.exams(S, today).filter((x) => x.d > today && (!it.sub || x.sub === it.sub)).map((x) => x.d).sort()[0]; return e ? P.add(e, -1) : P.add(today, 21); };
  /** Puts a task off until a day. Her own task moves; one of the plan is planned again from that day on */
  function wait(S, it, d) {
    if (/^x\./.test(it.id)) { const x = (S.extra || []).find((y) => "x." + y.id === it.id); if (x) { x.d = d; x.at = ""; } }
    else { S.skip = S.skip || {}; (it.steps || []).forEach(([a, k]) => { S.skip[a ? a + "." + k : it.id] = d; }); if (it.mock || !it.steps) S.skip[it.id] = d; }
  }
  /** What is wrong with a time that is said to be busy, or "" */
  const badTime = (P, d, a, b, today) => !P.okD(d) || d < today ? "Choose a day from today on." : !/^\d\d:\d\d$/.test(a) || !/^\d\d:\d\d$/.test(b) ? "Set when it starts and when it ends." : P.M(b) <= P.M(a) ? "It has to end after it starts. Past midnight? Put 23:59." : "";
  const tidy = (t, n) => String(t || "").replace(/[<>\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);

  function make(A) {
    const { h, bt, s, xs, card, more, pick, input, clock, sheet, close, toast, P, day, dur, t12 } = A, S = () => A.S(), T = () => A.today(), uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const again = (say, prev) => { if (S().day) S().day.sig = ""; A.fresh(); A.save(); close(); A.draw(); toast(say, prev && "Undo", prev && (() => A.back(prev))); }, snap = () => JSON.stringify(S());
    const near = (d) => d === T() ? "today" : d === P.add(T(), 1) ? "tomorrow" : day(d);
    const days = (val, f, end) => { const t = T(), L = [t, P.add(t, 1), P.add(t, 2)], z = L.includes(val) || !val ? "" : val; return h("div", { class: "col" }, pick(L.filter((d) => !end || d <= end).map((d, i) => [d, ["Today", "Tomorrow", day(d)][i]]), val, (v) => f(v || val), { label: "Which day" }), input("Another day", z, (v) => { if (P.okD(v)) f(v); }, { type: "date", min: t, max: end || P.add(t, 120) })); };
    const error = (x) => x && h("p", { class: "err", role: "alert" }, x);

    /** Homework, a project, anything the plan can't know */
    function addTask(o) {
      let t = (o || {}).t || "", d = T(), sb = (o || {}).sub || "", m = 30, at = "", er = ""; sheet((re) => [h("h2", null, "Add your own task"), s("Homework, a project, a practical file. The rest of the day makes room for it."), input("What is it?", t, (v) => { t = v; }, { maxlength: 120, placeholder: "Maths homework, exercise 8.1" }),
        h("p", { class: "nm" }, "Subject"), pick(P.subjects(S()).map((x) => [x.id, x.short || x.name]), sb, (v) => { sb = v; re(); }), h("p", { class: "nm" }, "How long?"), pick([[15, "15 min"], [30, "30 min"], [45, "45 min"], [60, "1 hour"], [90, "1½ hours"]], m, (v) => { m = v || m; re(); }), h("p", { class: "nm" }, "Which day?"), days(d, (v) => { d = v; re(); }),
        more("At a fixed time", clock("Starts at", at, (v) => { at = v; re(); }, 15), at && bt("No fixed time", () => { at = ""; re(); }, "t")), error(er), bt("Add it", () => { t = tidy(t, 120); if (A.junk(t) || t.length < 3) { er = "Say in a few words what it is."; return re(); } if (!P.okD(d) || d < T()) { er = "Choose a day from today on."; return re(); } const p = snap(); (S().extra = S().extra || []).push({ id: "t" + uid(), d, min: m, sub: sb, t, ...(at ? { at } : {}) }); again("Added for " + near(d) + ".", p); }, "p")]);
    }
    /** A wedding, guests, a doctor: the plan of that day is made around it */
    function busy() {
      let d = T(), a = "17:00", b = "20:00", w = "", er = ""; sheet((re) => { const L = (S().busyOn || []).filter((x) => x.d >= T()).sort((x, y) => (x.d + x.a < y.d + y.a ? -1 : 1)), R = (S().rest || []).filter((x) => x >= T()).sort();
        return [h("h2", null, "When are you busy?"), s("Nothing is planned in that time. What doesn't fit moves by itself."), days(d, (v) => { d = v; re(); }), h("div", { class: "g2" }, clock("From", a, (v) => { a = v; re(); }), clock("To", b, (v) => { b = v; re(); })), input("What is it? (optional)", w, (v) => { w = v; }, { maxlength: 40, placeholder: "Wedding" }), error(er),
          bt("Keep this time free", () => { er = badTime(P, d, a, b, T()); if (er) return re(); const p = snap(); (S().busyOn = S().busyOn || []).push({ d, a, b, n: tidy(w, 40) || "Busy" }); again(day(d) + ", " + t12(a) + " to " + t12(b) + " stays free.", p); }, "p"), R.includes(d) ? null : bt("The whole day: no study " + (d === T() || d === P.add(T(), 1) ? near(d) : "on " + day(d)), () => { const p = snap(); S().rest = [...new Set([...(S().rest || []), d])]; again("Rest day on " + day(d) + ". The work moves by itself.", p); }, "g"),
          (L.length > 0 || R.length > 0) && h("h3", null, "Already kept free"), L.map((x) => h("div", { class: "mv" }, h("span", null, h("span", { class: "nm" }, x.n || "Busy"), h("span", { class: "tm" }, day(x.d) + ", " + t12(x.a) + " to " + t12(x.b))), bt("Remove", () => { S().busyOn = S().busyOn.filter((y) => y !== x); S().day.sig = ""; A.fresh(); A.save(); A.draw(); re(); }, "t", { "aria-label": "Remove " + (x.n || "Busy") + ", " + day(x.d) }))),
          R.map((x) => h("div", { class: "mv" }, h("span", null, h("span", { class: "nm" }, "Rest day"), h("span", { class: "tm" }, day(x))), bt("Remove", () => { S().rest = S().rest.filter((y) => y !== x); S().day.sig = ""; A.fresh(); A.save(); A.draw(); re(); }, "t", { "aria-label": "Remove the rest day on " + day(x) })))]; });
    }
    /** Another day for one task */
    function move(it) {
      const t = T(), end = latest(S(), it, t, P), one = P.add(t, 1), sun = P.add(t, (7 - P.dow(t)) % 7 || 7), L = [...new Set([one, P.add(t, 2), P.add(t, 3), sun])].filter((d) => d <= end).sort();
      const go = (d) => { const p = snap(); wait(S(), it, d); S().day.items = S().day.items.filter((x) => x.id !== it.id); A.fresh(); A.save(); close(); A.draw(); toast(/^x\./.test(it.id) ? "Moved to " + near(d) + "." : "It waits until " + near(d) + ".", "Undo", () => A.back(p)); };
      if (!L.length) return toast("Its paper is tomorrow, so it can't wait."); sheet(() => [h("h2", null, "Not today"), s(h("b", null, A.title(it)), ". When should it come back?"), h("div", { class: "pk v" }, L.map((d) => bt(d === one ? "Tomorrow" : d === sun ? day(d) + ", with more time" : day(d), () => go(d)))), input("Another day", "", (v) => { if (P.okD(v) && v > t && v <= end) go(v); }, { type: "date", min: one, max: end }), it.sub && xs("It can wait until " + day(end) + " at the latest.")]);
    }
    const said = (x) => { const c = x.ch && A.chOf(x.ch); return (c ? c.S.name + ", " + c.name : x.sub ? (A.sub(x.sub) || { name: "" }).name : "") || "Any subject"; };
    /** A question that is still open: written down in ten seconds, asked later */
    function addDoubt(it) {
      const c = it && it.ch ? A.chOf(it.ch) : null; let t = "", sb = c ? c.sub : it && it.sub || "", ch = c ? c.id : "", er = "";
      sheet((re) => { const x = sb && A.sub(sb); return [h("h2", null, "Write down a doubt"), s("Then go on with your work. It waits here until you have asked it."), input("What is not clear?", t, (v) => { t = v; }, { rows: 3, maxlength: 300, placeholder: "Why is the image virtual here?" }), h("p", { class: "nm" }, "Subject"), pick(P.subjects(S()).map((y) => [y.id, y.short || y.name]), sb, (v) => { sb = v; ch = ""; re(); }), x && h("label", { class: "f" }, "Chapter (optional)", h("select", { class: "in", onchange: (e) => { ch = e.target.value; } }, h("option", { value: "" }, "Choose"), x.ch.map((y) => h("option", { value: y.id, ...(y.id === ch ? { selected: true } : {}) }, y.name)))), error(er),
        bt("Keep it", () => { t = tidy(t, 300); if (t.length < 4 || A.junk(t)) { er = "Write the question in a few words."; return re(); } (S().doubts = S().doubts || []).push({ id: "d" + uid(), d: T(), ch, sub: sb, t }); S().doubts = S().doubts.filter((y) => !y.ok || P.gap(y.ok, T()) <= 60).slice(-200); A.save(); close(); A.draw(); toast("Kept. Find it on Today and in Practice."); }, "p")]; });
    }
    const line = (x) => "DOUBT: " + (x.ch || x.sub ? said(x) + ". " : "") + x.t + " Teach me this in small steps, one question at a time.";
    /** The open questions. Asked in class, or sent to the AI with one tap */
    function doubts(short) {
      const L = (S().doubts || []).filter((x) => !x.ok); if (short && !L.length) return null; const show = short ? L.slice(-3).reverse() : L.slice().reverse();
      return card(h("div", { class: "row sp" }, h("h2", null, "My doubts" + (L.length ? " (" + L.length + ")" : "")), bt("Add", () => addDoubt(), "t", { "aria-label": "Write down a doubt" })), !L.length && s("Stuck, but no time now? Write it down here. Ask your teacher, or " + A.aiName() + ", later."),
        show.map((x) => h("div", { class: "mv dbt" }, h("span", null, h("span", { class: "nm" }, x.t), h("span", { class: "tm" }, said(x) + ", " + day(x.d))), h("div", { class: "row wrap" }, bt("Ask " + A.aiName(), () => A.ask(line(x), x), "t"), bt("It's clear now", () => { const p = snap(); x.ok = T(); A.save(); A.draw(); toast("Good. One less.", "Undo", () => A.back(p)); }, "t", { "aria-label": "It's clear now: " + x.t })))), short && L.length > 3 && bt("See all " + L.length, () => A.go("prac"), "t"));
    }
    /** The card for what stayed open: today, tomorrow, or away with it */
    function left() {
      const L = open(S(), T(), P); if (!L.length) return null; const to = (x, d) => () => { const p = snap(); if (d) { x.d = d; x.at = ""; } else x.drop = 1; again(d ? "Moved to " + near(d) + "." : "Dropped.", p); };
      return card(h("p", { class: "nm" }, L.length === 1 ? "One task of yours is still open" : L.length + " tasks of yours are still open"), L.map((x) => h("div", { class: "mv dbt" }, h("span", null, h("span", { class: "nm" }, x.t), h("span", { class: "tm" }, "for " + day(x.d) + ", " + dur(+x.min || 30))), h("div", { class: "row wrap" }, bt("Today", to(x, T()), "t", { "aria-label": "Today: " + x.t }), bt("Tomorrow", to(x, P.add(T(), 1)), "t", { "aria-label": "Tomorrow: " + x.t }), bt("I did it", () => A.did(x), "t", { "aria-label": "I did it: " + x.t }), bt("Drop it", to(x, ""), "t", { "aria-label": "Drop it: " + x.t })))));
    }
    return { left, addTask, busy, move, addDoubt, doubts, line };
  }
  g.CAD_OWN = { open, mend, same, latest, wait, badTime, tidy, make };
  if (typeof module === "object") module.exports = g.CAD_OWN;
})(typeof window === "object" ? window : globalThis);
