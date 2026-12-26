// What a student changes by hand (own.js), and what the kit may never tell an AI again.
// Run: node tests/own.test.js
const fs = require("fs"), path = require("path"), P = require("../plan.js"), O = require("../own.js"), K = require("../kit.js"), A = require("../ai.js"), root = path.join(__dirname, "..");
let bad = 0; const ok = (n, c, x) => { if (!c) { bad++; console.log("FAIL", n, x === undefined ? "" : JSON.stringify(x)); } };
const mk = (o) => ({ v: 1, brain: 2, made: "2026-12-20", subs: [{ id: "ma", lvl: "weak", variant: "Standard" }, { id: "sc", lvl: "ok" }, { id: "ss", lvl: "ok" }, { id: "en", lvl: "ok" }, { id: "hi", lvl: "ok", variant: "B" }], lvl: {}, notDone: {}, rec: {}, pb1: { st: "over" }, pb2: { st: "unknown" }, school: { on: false }, tui: [], breaks: [], wake: "06:00", sleep: "22:30", minSchool: 120, minHoliday: 300, focus: 45, stress: [], best: "day", rest: [], busyOn: [], extra: [], res: [], mist: [], mocks: [], skip: {}, done: {}, wait: {}, pl: {}, more: {}, later: {}, notYet: {}, flow: [], held: [], ...o });
const t = "2026-12-28", mins = (d) => d.items.filter((i) => i.tool !== "PAPER").reduce((n, i) => n + i.min, 0);
{ // her own task comes along until it is done, for two weeks, and never once it was done
  const S = mk({ extra: [{ id: "a", d: "2026-12-26", min: 30, t: "homework" }, { id: "b", d: "2026-12-26", min: 30, t: "done one" }, { id: "c", d: "2026-12-01", min: 30, t: "long ago" }, { id: "e", d: "2027-01-02", min: 30, t: "later" }], done: { "2026-12-26": { "x.b": { min: 30 } } } });
  ok("one comes along", O.carry(S, t, P) === 1); ok("to today", S.extra[0].d === t); ok("done stays", S.extra[1].d === "2026-12-26"); ok("old stays", S.extra[2].d === "2026-12-01"); ok("later stays", S.extra[3].d === "2027-01-02"); ok("not twice", O.carry(S, t, P) === 0); ok("ends after two weeks", (O.carry(S, "2027-01-20", P), S.extra[0].d === t)); }
{ // her own task takes its time out of the day, and a day before a paper keeps some of its own
  const a = P.build(mk(), t).days[0], b = P.build(mk({ extra: [{ id: "a", d: t, min: 90, t: "project" }] }), t).days[0]; ok("the day has the task", b.items.some((i) => i.id === "x.a")); ok("and is not longer than before", mins(b) <= mins(a) + 20, [mins(a), mins(b)]);
  const c = P.build(mk({ extra: [{ id: "a", d: "2027-02-16", min: 240, t: "project" }] }), "2027-02-16").days[0]; ok("something for the paper stays", c.items.some((i) => i.sub === "ma"), c.items.map((i) => i.id)); }
{ // busy hours stay empty, a rest day too
  const S = mk({ busyOn: [{ d: t, a: "09:00", b: "13:00", n: "Wedding" }], rest: [P.add(t, 1)] }), r = P.build(S, t); r.days[0].items.filter((i) => i.at).forEach((i) => ok("nothing in the busy time", P.M(i.at) >= 780 || P.M(i.at) + i.min <= 540, i.at)); ok("rest is rest", r.days[1].items.length === 0, r.days[1].items.map((i) => i.id)); }
{ // a task that waits does not come back before its day, and never waits past its paper
  const S = mk(), it = P.build(S, t).days[0].items.find((i) => i.steps), to = P.add(t, 3); O.wait(S, it, to); const D = P.build(S, t).days, k = JSON.stringify(it.steps[0]); D.filter((d) => d.d < to).forEach((d) => ok("it waits", !d.items.some((i) => (i.steps || []).some((x) => JSON.stringify(x) === k)), d.d));
  ok("not past the paper", O.latest(S, { sub: "ma" }, t, P) < P.exams(S, t).find((e) => e.sub === "ma").d); }
ok("end before start", O.badTime(P, t, "20:00", "17:00", t)); ok("yesterday", O.badTime(P, "2026-12-27", "17:00", "20:00", t)); ok("good time", O.badTime(P, t, "17:00", "20:00", t) === "");
// A page inside Gemini can't print, save or open a window on a phone. No prompt may ask for it, and "PDF" always means a file
const S = mk(), says = { setup: K.setup, gem: A.msg.gem(S), set: A.btn.set(S, "ma1"), mock: A.btn.mock(S, "ma"), fixer: A.btn.fixer(S, "ma"), ...Object.fromEntries(K.tools.map((x) => [x.id, x.prompt])) };
for (const [n, p] of Object.entries(says)) { ok(n + " opens no window", !/window\.open\(/.test(p) && !/window\.print\(/.test(p)); ok(n + " asks for no print button", !/(?:Add a|, a) Print button/i.test(p)); }
ok("the Gem knows PDF", /= PDF\. This beats every other job/.test(K.setup) && K.tools.some((x) => x.id === "PDF")); ["setup", "SOLVER", "LESSON"].forEach((n) => ok(n + " has a real Speak link", says[n].includes('<a id="sayL" href="#"') && says[n].includes("encodeURIComponent(o)")));
ok("the Gem's block is not too long", (K.setup + A.msg.gem(S)).length < 20000, (K.setup + A.msg.gem(S)).length);
console.log(bad ? bad + " problems" : "all good"); process.exit(bad ? 1 : 0);
