// The day as a lotus: the wheel with the task that is next, the clock it turns into, the small clock, and the bar above every page.
// app.js hands over its helpers once (CAD_DAY.make) and calls draw() after every change. The drawing itself is in lotus.js.
// The petals of the clock are the steps of stepsOf(it): half open when ticked in S.ticks, fully open once her answers have shown them.
(function (g) {
  "use strict";
  const L = g.CAD_LOTUS, IC = { sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/>', moon: '<path d="M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z"/>', on: '<path d="M4 9.5v5h3.4L12 18.4V5.6L7.400 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>', off: '<path d="M4 9.5v5h3.400L12 18.400V5.600L7.400 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', prev: '<path d="M14.500 6l-6 6 6 6"/>', next: '<path d="M9.500 6l6 6-6 6"/>', grow: '<path d="M9 4H4v5M15 20h5v-5M4 4l6 6M20 20l-6-6"/>', top: '<rect x="3.500" y="5" width="17" height="14" rx="2"/><path d="M12 12h6v4.500h-6z"/>' };
  const ico = (n, z) => { const e = document.createElement("span"); e.className = "ic"; e.setAttribute("aria-hidden", "true"); e.innerHTML = `<svg viewBox="0 0 24 24" width="${z || 24}" height="${z || 24}" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`; return e; };
  const digits = (sec) => { sec = Math.max(0, Math.floor(sec)); const m = Math.floor(sec / 60), s = String(sec % 60).padStart(2, "0"); return m >= 90 ? Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0") + ":" + s : m + ":" + s; };
  const up = (x) => x ? x[0].toUpperCase() + x.slice(1) : "";

  function make(A) {
    const { h, bt, P, C3 } = A, S = () => A.S(), $ = (q, r) => (r || document).querySelector(q);
    let big = true, first = true, ctx = null, shownId = "", boxKey = "", box = null, pip = null, wasOn = false, tagT = 0;
    const face = L.Face(), mface = L.Face(true), sky = h("div", { class: "sky", "aria-hidden": "true" }), bar = h("header", { class: "bar" }), stage = h("section", { class: "stage nb", "aria-label": "Now" }), mini = h("div", { class: "mini", role: "group", "aria-label": "The clock that is running", hidden: true });
    const peak = h("div", { class: "peak" }), wheel = L.Wheel({ grip: peak, items, busy, live: () => !stage.classList.contains("on"), say: (y) => y ? when(y.it) + ". " + A.title(y.it) : "Nothing is planned", open: (id) => { const y = wheel.list.find((x) => x.id === id); if (y) A.itemSheet(y.it); }, turned: () => { if (ctx) middle(); stage.classList.add("moving"); }, taken: () => tagsOff(), rested: () => { stage.classList.remove("moving"); light(); tags(); clearNumbers(); } });
    const deep = h("div", { class: "deep" }, h("div", { class: "disc" }, wheel.el)), glow = h("div", { class: "glow", "aria-hidden": "true" }), tagBox = h("div", { class: "tags" }), centre = h("div", { class: "centre" }), hour = h("div", { class: "hour", hidden: true });
    stage.append(deep, glow, peak, h("i", { class: "hoop", "aria-hidden": "true" }), tagBox, centre, hour); wheel.hands(stage);
    const root = h("div", { id: "day" }, sky, bar, stage), mount = () => { if (!root.isConnected) { document.body.insertBefore(root, $("#app")); document.body.append(mini); } };

    // ── what stands where
    const done = (i) => !!A.dn()[i.id], sec = () => (Date.now() - S().run.at) / 1e3;
    /** The task whose clock runs, if it is still on today's list */
    const running = () => { const s = S(), r = s.run; return r && r.d === A.today() && s.day && s.day.items.find((i) => i.id === r.id && !done(i)) || null; };
    /** What is next: the running one, a paper, or the first one that is still open */
    const cur = (open) => running() || open.find((i) => i.tool === "PAPER") || open[0];
    const startOf = (i) => { if (i.at) { const m = P.M(i.at); return m < 180 ? m + 1440 : m; } return i.tool === "PAPER" && i.exam === "board" ? 630 : null; };
    const short = (i) => { const b = A.ctx(i).sb, n = b ? b.short || b.name : "Task"; return n.length <= 8 ? n : /\s/.test(n) ? n.split(/\s+/).map((x) => x[0]).join("").slice(0, 4).toUpperCase() : n.slice(0, 6) + "."; };
    const cls = (i) => A.sc((A.ctx(i).sb || {}).id);
    function items() { return S().day.items.map((i) => ({ id: i.id, it: i, a: startOf(i), min: i.min, short: short(i), cls: cls(i), sub: i.sub, done: done(i), lead: i.tool === "PAPER", shown: !!(A.dn()[i.id] || {}).q })); }
    function busy() { const d = ctx && ctx.r.days[0]; return d ? (d.busy || []).filter((b) => b[1] > b[0] && !/^(Lunch|Dinner|Rest|Earlier today)$|paper/i.test(b[2])) : []; }
    function when(i) {
      const a = startOf(i), n = A.mins(), t = i.at ? A.t12(i.at) : ""; if (done(i)) return "Done" + (A.dn()[i.id].q ? ", " + A.dn()[i.id].q[0] + " of " + A.dn()[i.id].q[1] + " right" : ""); if (running() === i) return "Running now"; if (i.tool === "PAPER") return i.exam === "board" ? "Today, 10:30 am to 1:30 pm" : "Your paper is today";
      const isCur = ctx && ctx.cur === i; if (a == null) return isCur ? "Next" : "After this"; if (n >= a && n < a + i.min) return "Now"; if (n >= a + i.min) return "Still open, it was for " + t; return (isCur ? "Next, at " : "At ") + t;
    }

    // ── the middle of the wheel: one task, how long, why, its first steps, and what comes after
    function middle() {
      const { cur, open, r } = ctx, y = wheel.top, i = y ? y.it : null, here = !i || i === cur || !cur; shownId = i ? i.id : "";
      const I = r.days[0], its = S().day.items, turner = (txt) => h("div", { class: "turner" }, h("button", { type: "button", class: "ib q", "aria-label": "The one before", disabled: !i || wheel.list[0] === y, onclick: () => { tagsOff(); wheel.step(-1); } }, ico("prev")), h("p", { class: "when", "aria-live": "polite" }, txt), h("button", { type: "button", class: "ib q", "aria-label": "The one after", disabled: !i || wheel.list[wheel.list.length - 1] === y, onclick: () => { tagsOff(); wheel.step(1); } }, ico("next")));
      const hot = $("#app .card.hot h2"), ask = hot && /^What did your classes/.test(hot.textContent) && h("button", { type: "button", class: "wait", onclick: () => { const e = $("#app .card.hot"); if (e) scrollBy({ top: e.getBoundingClientRect().top - 70, behavior: L.calm() ? "auto" : "smooth" }); } }, h("i", { class: "k2" }), "Your classes: one question waits below");
      const put = (...k) => { centre.className = "centre" + (i ? cls(i) : ""); centre.replaceChildren(...k.concat(ask).flat(9).filter(Boolean)); glow.className = "glow" + (i ? cls(i) : ""); glow.hidden = !i || done(i); };
      if (!cur && !(i && !wheel.home)) { // nothing is left to do
        const n = its.filter(done), m = n.reduce((a, x) => a + x.min, 0), nx = r.days[1] && r.days[1].items[0]; const [t, w] = !r.ex.length ? ["The last paper is over.", "Rest now. Your record stays here."] : I && I.rest ? ["Rest day", "Nothing is planned. Closed books today are part of the plan."] : its.length ? ["That's everything for today.", "Everything planned for today is done. Stop here with a clear head."] : ["Nothing more fits today.", "Your plan starts again tomorrow" + (nx && nx.at ? " at " + A.t12(nx.at) : "") + "."];
        return put(n.length > 0 ? turner(n.length + (n.length === 1 ? " task" : " tasks") + ", " + A.dur(m)) : h("p", { class: "when solo" }, A.day(A.today())), h("h2", { class: "l" }, t), h("p", { class: "wy" }, w), nx && its.length > 0 && !(I && I.rest) && r.ex.length > 0 && h("p", { class: "aft" }, h("span", null, "Tomorrow starts with "), h("b", null, A.title(nx)), nx.at ? h("span", null, " at " + A.t12(nx.at)) : "")); }
      const t = A.title(i), fit = t.length > 52 ? "s" : t.length > 27 ? "m" : "l", c = A.ctx(i), rn = running(), k = open.indexOf(i), nx = here ? open.find((x) => x !== i && wheel.list.findIndex((z) => z.id === x.id) > wheel.list.indexOf(y)) || open.find((x) => x !== i) : null, st = i.tool === "PAPER" ? [] : A.stepsOf(i).list, tk = A.ticks(i), fin = done(i), top = A.topics(i);
      const sit = i.tool === "PAPER" ? "" : A.sit(i.min).replace(" · ", ", ");
      put(turner(when(i)), h("h2", { class: fit }, h("button", { type: "button", "aria-label": "Open: " + t, onclick: () => A.itemSheet(i) }, t)), h("p", { class: "of" }, [c.sb && !t.startsWith(c.sb.name) ? h("b", null, c.sb.name) : "", sit ? h("span", { class: "long" }, sit) : ""].filter(Boolean)), top && h("p", { class: "tpc" }, A.brief(top)), i.why && !fin && h("p", { class: "wy" }, up(i.why) + "."),
        st.length > 0 && !fin && h("ol", { class: "psteps" }, st.slice(0, st.length < 5 ? 4 : 3).map((x, n) => h("li", { class: tk[x.id] ? "on" : "" }, h("i", null, tk[x.id] ? "✓" : n + 1), h("span", null, x.t))), st.length > 4 && h("li", { class: "mr" }, h("i", null, "+"), h("button", { type: "button", onclick: () => A.itemSheet(i) }, st.length - 3 + " more steps"))),
        h("div", { class: "row go" }, fin ? [bt("More", () => A.itemSheet(i), "w2"), cur && bt("Back to the next one", home, "w1")] : i.tool === "PAPER" ? [bt("Done", () => A.tick(i), "w1"), bt("More", () => A.itemSheet(i), "w2")] : rn === i ? [bt("Open the clock", () => { big = true; draw(ctx); scrollTo(0, 0); }, "w1"), bt("More", () => A.itemSheet(i), "w2")]
          : [bt(here ? "Start" : "Start this one", () => start(i), "w1"), bt("Done", () => A.tick(i), "w2"), here ? bt("More", () => A.itemSheet(i), "w2") : bt("Back", home, "w2", { "aria-label": "Back to the next one" })]),
        !fin && A.askAI(i, "w2 g"),
        here && nx ? h("button", { type: "button", class: "aft" + cls(nx), onclick: () => { tagsOff(); wheel.to(nx.id); } }, h("i", { class: "dotc" }), h("span", null, "After this: ", h("b", null, A.title(nx)), (nx.at ? ", " + A.t12(nx.at) : "") + (nx.tool === "PAPER" ? "" : ", " + A.dur(nx.min)))) : here && k >= 0 && h("p", { class: "aft" }, "This is the last one for today."));
    }
    const home = () => { tagsOff(); wheel.toHome(); };
    function start(i) { L.sound.ready(); S().run = { id: i.id, d: A.today(), at: Date.now(), min: i.min }; big = true; A.save(); A.draw(); scrollTo(0, 0); }
    const tagsOff = () => { clearTimeout(tagT); tagBox.classList.remove("vis"); };
    // on a wide screen the next names stand beside their petals
    function tags() {
      tagsOff(); const W = document.documentElement.clientWidth; tagBox.replaceChildren(); if (!ctx || W < 1100 || stage.classList.contains("on")) return; const { R, H } = wheel.dim, rim = H * 1.28 + 16, top = wheel.top; let ly = -99;
      wheel.list.forEach((y) => { const d = (y.c - wheel.at) / 2; if (y === top || y.done || d < 9 || d > 66) return; const [x, z] = L.at(0, R + H + 16, d), X = W / 2 + x + 12, Y = rim + R + z - 26; if (X + 128 > W - 10 || Y - ly < 62 && ly > -99) return; ly = Y; tagBox.append(h("button", { type: "button", class: "tag" + cls(y.it), style: `left:${X}px;top:${Y}px;width:${Math.min(214, W - X - 14)}px`, onclick: () => { tagsOff(); wheel.to(y.id); } }, h("b", null, y.it.at ? A.t12(y.it.at) : "After this"), h("span", null, y.it.tool === "PAPER" ? "" : A.dur(y.it.min)), h("em", null, A.title(y.it)))); });
      tagT = setTimeout(() => tagBox.classList.add("vis"), 20);
    }

    // an hour that would stand against the words steps back
    function clearNumbers() { if (stage.classList.contains("on")) return; const W = [...centre.querySelectorAll(".when,h2 button,.of,.turner .ib")].map((e) => e.getBoundingClientRect()); wheel.el.querySelectorAll(".hr").forEach((e) => { const a = e.getBoundingClientRect(); e.classList.toggle("dim", W.some((b) => a.right > b.left - 26 && a.left < b.right + 26 && a.bottom > b.top - 2 && a.top < b.bottom + 2)); }); }

    // ── the clock
    const CAN = /[LPWXOCQVRY]/, canShow = (i) => CAN.test(i.stage || "") && A.canAsk(i).length > 0, got = () => { try { return S().run && S().run.got ? JSON.parse(S().run.got.slice(1)) : null; } catch (e) { return null; } };
    /** 0 open, 1 ticked, 2 shown: the more of the three answers were right, the more petals open fully */
    function petals(i) { const l = A.stepsOf(i).list, t = A.ticks(i), q = got(), n = q ? Math.round(q.filter((x) => x.ok).length / q.length * l.length) : 0; let k = 0; return l.map((x) => k++ < n ? 2 : t[x.id] ? 1 : 0); }
    const plannedS = () => S().run.min * 60;
    function clockIn(i) {
      const st = petals(i), n = st.length, tk = st.filter(Boolean).length, q = got(), lf = A.left(), over = lf <= 0, key = i.id + JSON.stringify([A.ticks(i), S().gem, S().gemId, S().ai]); if (key !== boxKey || !box) { boxKey = key; box = A.stepsBox(i, () => { boxKey = i.id + JSON.stringify([A.ticks(i), S().gem, S().gemId, S().ai]); beat(); }); }
      const at = S().run.at, sat = new Date(at); hour.hidden = false; hour.className = "hour" + cls(i);
      hour.replaceChildren(h("div", { class: "clock" }, face.el, h("div", { class: "mid" }, h("b", { class: "dg" + (over ? " over" : ""), "aria-hidden": "true" }), h("p", { class: "clk", role: "timer", "data-n": lf }, h("b", null, A.clkText(lf)), h("small", null, "Started " + A.t12(P.HM(sat.getHours() * 60 + sat.getMinutes())))))),
        h("div", { class: "under" }, h("h2", null, A.title(i)), h("p", { class: "s calmly" }, over ? "Finish the line you are on. A few minutes more are fine." : "Phone away, book open."), h("div", { class: "row go" }, bt("Done", () => A.tick(i), "w1"), over ? bt("10 more minutes", () => { S().run.min = Math.round((Date.now() - S().run.at) / 6e4) + 10; A.save(); A.draw(); }, "w2") : bt("Stop", () => stop(), "w2"), bt("More", () => A.itemSheet(i), "w2")), A.askAI(i, "w2 g")),
        h("section", { class: "panel stepsp", "aria-label": "Your steps" }, h("h2", null, "Your steps"), h("p", { class: "s" }, "Tick a step when it is done, and its petal opens halfway."), box),
        h("section", { class: "panel howp", "aria-label": "How this flower opens" }, h("h2", null, "How this flower opens"), h("p", { class: "ky" }, h("i", { class: "k1" }), h("span", null, h("b", null, "The ring is time. "), "It shows how long, and it never finishes a task.")), h("p", { class: "ky" }, h("i", { class: "k2" }), h("span", null, h("b", null, "Each petal is a step. "), h("span", { class: "cnt" }))), h("p", { class: "ky" }, h("i", { class: "k3" }), h("span", null, h("b", null, "Your answers open it fully. "), q ? q.filter((x) => x.ok).length + " of " + q.length + " were right." : canShow(i) ? "Three quick questions, any time in this hour or after Done." : /[TZFHK]/.test(i.stage || "") ? "Here it is your marks: put them in after Done." : "For this one, your own word counts.")),
          !q && canShow(i) && bt("Show it with three questions", () => show(i), "w2 g"), h("div", { class: "tools" }, bt("Back to my day", () => { big = false; A.draw(); scrollTo(0, 0); }), g.documentPictureInPicture && A.lap() && bt("Keep the clock on top", float), bt("I'm stuck on a question", () => A.stuck(i)), bt("I don't get an idea", () => A.idea(i)))));
      beat();
    }
    function stop() { const q = got(); S().run = null; if (q) A.mend(q); A.save(); A.draw(); }
    // three questions while the clock runs. Done then uses these answers and doesn't ask again
    function show(i) { A.quiz({ chs: A.canAsk(i), stage: i.stage, end: (l) => { const V = C3.verdict(l); if (V.fast) return A.unsay(l), [h("h2", null, "That was very quick"), h("p", { class: "s" }, "Faster than the questions can be read, so this doesn't count for or against you."), bt("Back to the clock", () => A.close(), "p")];
      if (S().run && S().run.id === i.id) { S().run.got = "#" + JSON.stringify(l.map((x) => ({ ok: x.ok, slip: x.slip, ms: x.ms, q: { i: x.q.i, ch: x.q.ch, k: x.q.k, t: x.q.t, a: x.q.a, u: x.q.u, ...(x.q.o ? { o: x.q.o } : {}) } }))); A.save(); A.draw(); }
      return [h("div", { class: "won" + cls(i) }, art(L.flower(l.map((x) => ["var(--k)", x.ok ? 1 : 0]), { size: 112 }))), h("h2", null, V.r === V.n ? "All three right" : V.r + " of " + V.n + " right"), h("p", { class: "s" }, V.r === V.n ? "The petals are open. Finish your steps, then tap Done." : "The petals that are still closed are not lost. After Done, what went wrong gets a short second round."), bt("Back to the clock", () => A.close(), "p")]; } }); }
    const art = (x) => { const e = h("span", { class: "art" }); e.innerHTML = x; return e; };

    // ── every second: only the numbers move
    function beat() {
      const i = running(); if (!i) return; const w = plannedS(), s = sec(), lf = w - s, st = petals(i), data = { secs: s, whole: w, steps: st, cls: cls(i) }, txt = lf > 0 ? digits(Math.ceil(lf)) : "+" + digits(-lf);
      if (stage.classList.contains("on")) { face.set(data); const e = $(".dg", hour); if (e) { e.textContent = txt; e.classList.toggle("over", lf <= 0); } const c = $(".cnt", hour), t = st.filter(Boolean).length, x = t === 0 ? "None is ticked yet." : t + " of " + st.length + (t === 1 ? " is" : " are") + " open."; if (c && c.textContent !== x) c.textContent = x; }
      if (!mini.hidden) { mface.set(data); const e = $("b", mini); if (e) e.textContent = lf > 0 ? A.clkText(Math.ceil(lf / 60)) : "Time is up"; }
      if (pip) { pip.face.set(data); pip.num.textContent = txt; pip.num.classList.toggle("over", lf <= 0); const l = A.stepsOf(i).list, t = A.ticks(i), nx = l.find((x) => !x.opt && !t[x.id]); if (pip.nx !== (nx ? nx.id : "-")) { pip.nx = nx ? nx.id : "-"; pip.step.replaceChildren(...(nx ? [h("i"), h("span", null, nx.t)] : [h("span", null, "Every step is done.")])); pip.step.disabled = !nx; pip.step.onclick = () => { A.setTick(i, nx.id); boxKey = ""; A.draw(); beat(); }; } }
    }
    setInterval(() => { if (S() && S().ready) beat(); }, 1000);

    // ── the small clock: in the corner while she looks at anything else, or in a window of its own that stays on top
    function corner(i) {
      const on = !!i && !(ctx && ctx.view === "today" && big) && !pip; mini.hidden = !on; document.body.classList.toggle("has-mini", on); if (!on) return; mini.className = "mini" + cls(i);
      mini.replaceChildren(h("button", { type: "button", class: "mopen", "aria-label": "Open the clock", onclick: () => { big = true; A.go("today"); } }, mface.el, h("span", null, h("b", null, A.clkText(A.left())), h("em", null, A.title(i)))), g.documentPictureInPicture && A.lap() ? h("button", { type: "button", class: "ib q", "aria-label": "Keep the clock on top of other windows", title: "Keep the clock on top of other windows", onclick: float }, ico("top")) : "", bt("Done", () => A.tick(i), "p")); beat();
    }
    async function float() {
      const api = g.documentPictureInPicture; if (!api) return; let w; try { w = await api.requestWindow({ width: 380, height: 196 }); } catch (e) { return A.toast("Your browser kept the window closed."); }
      const i = running(), d = w.document; if (!i) return w.close(); document.querySelectorAll('link[rel="stylesheet"]').forEach((x) => { const l = d.createElement("link"); l.rel = "stylesheet"; l.href = x.href; d.head.append(l); }); Object.assign(d.documentElement.dataset, document.documentElement.dataset); d.title = "Cadence"; d.body.className = "float" + cls(i);
      const f = L.Face(true), num = h("b", { class: "dg" }), step = h("button", { type: "button", class: "nxs" }), id = i.id; d.body.append(h("div", { class: "fl0" }, f.el, num), h("div", { class: "fl1" }, h("p", { class: "nm" }, A.title(i)), step, h("div", { class: "row" }, bt("Done", () => { g.focus(); const x = running(); if (x) A.tick(x); }, "p"), bt("Stop", () => stop())))); pip = { w, face: f, num, step, id, nx: "" };
      const tm = w.setInterval(beat, 1000); w.addEventListener("pagehide", () => { w.clearInterval(tm); pip = null; if (S().ready) A.draw(); }); big = false; A.draw(); beat();
    }

    // ── the bar above every page, the sky, and putting it all in its place
    const dark = () => document.documentElement.dataset.theme !== "light";
    function light() { const m = ctx && ctx.view === "today" && !stage.classList.contains("on") && !wheel.home ? wheel.at : A.mins(); L.paint(sky, m, dark()); const t = $("meta[name=theme-color]"); if (t) t.content = L.skyAt(m, dark())[0]; }
    function head(view, tabs) {
      const n = A.now(), z = n.getHours(), s = S(), name = s.name.trim(), hi = z < 4 ? "Late night" : z < 12 ? "Good morning" : z < 17 ? "Good afternoon" : "Good evening", o = ctx ? ctx.open.filter((i) => i.tool !== "PAPER") : [], mn = o.reduce((a, i) => a + i.min, 0);
      const flip = h("button", { type: "button", class: "look", role: "switch", "aria-checked": String(dark()), "aria-label": "Dark look", onclick: () => { s.theme = dark() ? "light" : "dark"; A.save(); A.look(); flip.setAttribute("aria-checked", String(dark())); light(); } }, ico("sun", 18), ico("moon", 18)), son = h("button", { type: "button", class: "ib q son", "aria-pressed": String(L.sound.on), "aria-label": "Sound of the wheel", title: "Sound of the wheel", onclick: () => { L.sound.flip(); son.setAttribute("aria-pressed", String(L.sound.on)); son.replaceChildren(ico(L.sound.on ? "on" : "off")); } }, ico(L.sound.on ? "on" : "off"));
      const keep = bar.contains(document.activeElement) ? document.activeElement.getAttribute("aria-label") || document.activeElement.textContent : "";
      bar.replaceChildren(art0(L.logo({ id: "lg" })), h("p", { class: "word sf" }, "Cadence"), h("div", { class: "who" }, h(view === "today" ? "h1" : "p", { class: "dte" }, h("span", { class: "wl" }, P.dt(A.today()).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })), h("span", { class: "ws", "aria-hidden": "true" }, A.day(A.today()))), h("p", { class: "hi" }, hi, name && h("span", null, ", " + name)), view === "today" && mn > 0 && h("p", { class: "lft" }, A.dur(mn) + " of study is left today, in " + o.length + (o.length === 1 ? " task." : " tasks."))),
        h("nav", { "aria-label": "Pages" }, h("div", null, tabs.map((x) => h("button", { type: "button", class: x[0] === view ? "on" : "", "aria-current": x[0] === view ? "page" : null, onclick: () => A.go(x[0]) }, A.ico(x[0]), x[2])))), h("span", { class: "gap" }), son, flip, h("button", { type: "button", class: "ib q", "aria-label": "Settings", onclick: A.settings }, A.ico("set")));
      if (keep) { const b = [...bar.querySelectorAll("button")].find((x) => (x.getAttribute("aria-label") || x.textContent) === keep); if (b) b.focus({ preventScroll: true }); }
    }
    const art0 = (x) => { const e = art(x); e.className = "mark"; return e; };
    function sizes() {
      const w = document.documentElement.clientWidth, H0 = innerHeight, phone = w < 760, R = Math.round(phone ? Math.max(268, Math.min(400, w * .84)) : Math.max(400, Math.min(540, w * .365))), H = phone ? (w < 350 ? 68 : 76) : H0 < 740 ? 86 : 100, W = phone ? 64 : 76, rim = Math.round(H * 1.28 + 16), three = w >= 1100, room = H0 - (phone ? 60 + 70 : w < 960 ? 64 + 74 : 72), D = Math.round(three ? Math.max(420, Math.min(660, room - 172, w - 700)) : Math.min(phone ? 376 : 470, w - 20, Math.max(290, room * .6)));
      stage.style.setProperty("--rim", rim + "px"); stage.style.setProperty("--D", D + "px"); stage.style.setProperty("--k", (D / (R * 2)).toFixed(3)); stage.style.setProperty("--ty", Math.round(D / 2 + 10 - (rim + R)) + "px"); deep.firstChild.style.cssText = `width:${R * 2}px;height:${R * 2}px;margin-left:${-R}px;top:${rim + 90}px`; deep.style.height = rim + 90 + R * 2 + H * 1.3 + "px"; return { R, H, W };
    }
    /** After every change. c: { r, cur, open, view, tabs } */
    function draw(c) {
      ctx = c; mount(); root.hidden = false; const i = running(), today = c.view === "today", on = today && !!i && big && !pip; head(c.view, c.tabs); stage.hidden = !today; document.body.classList.toggle("hour-on", on); if (!i) big = true;
      if (today) { const dim = sizes(); stage.classList.toggle("on", on); if (first) { stage.classList.add("still"); requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.remove("still"))); first = false; }
        wheel.set({ dim, now: A.mins(), home: c.cur ? c.cur.id : "" }); middle(); if (on) { clockIn(i); tagsOff(); tagBox.replaceChildren(); } else { clearNumbers(); if (!hour.hidden) { hour.hidden = true; hour.replaceChildren(); box = null; } tags(); } centre.inert = on; peak.tabIndex = on ? -1 : 0; if (wasOn !== on) wasOn = on; if (!on) guide(); }
      corner(i); if (pip && (!i || i.id !== pip.id)) pip.w.close(); light();
    }
    const hide = () => { mount(); root.hidden = false; bar.replaceChildren(); stage.hidden = true; mini.hidden = true; ctx = null; document.body.classList.remove("hour-on", "has-mini"); light(); };
    const STOPS = [{ at: [".peak"], t: "This petal is next", s: "Each coloured petal is one task, standing at its hour. One turn is 12 hours, like a clock. The task at the top is the one to do now." }, { at: [".hoop"], t: "Turn the flower", s: "Swipe it sideways, drag it, or use the arrows. A closed bud is still to do, an open flower is finished. The gold dot is the time now, grey lines are your classes." }, { at: [".centre .go"], t: "One thing at a time", s: "Start turns the flower into a clock. Its petals are then the steps of this task, and they open as you finish them.", low: .5 }, { at: [".count"], t: "The rest is below", s: "The ruler counts the days to your papers. Under it are today's list, your classes and how far you are.", low: .6 }];
    let touring = null; const guide = (again) => { if (touring || !again && (L.seen() || g.__noTour)) return; clearTimeout(guide.t); guide.t = setTimeout(() => { if (touring || document.querySelector(".ov,.gs.o") || !ctx || ctx.view !== "today" || stage.classList.contains("on") || !again && L.seen()) return; touring = L.tour(STOPS, () => { touring = null; scrollTo(0, 0); }); }, again ? 60 : 700); };
    let rz = 0; addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(() => { if (ctx && S() && S().ready) draw(ctx); }, 120); });
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", () => { if (ctx) clearNumbers(); });
    let mn = 0; setInterval(() => { const m = A.mins(); if (m === mn || !ctx || !S() || !S().ready || document.hidden) return; mn = m; if (ctx.view === "today" && !stage.classList.contains("on") && !stage.classList.contains("held") && !stage.classList.contains("moving")) wheel.set({ dim: wheel.dim, now: m, home: ctx.cur ? ctx.cur.id : "" }); light(); }, 5000);
    return { draw, hide, cur, running, guide: () => { big = false; A.go("today"); guide(true); }, got, sound: L.sound, light };
  }
  g.CAD_DAY = { make, digits };
  if (typeof module !== "undefined") module.exports = g.CAD_DAY;
})(typeof window !== "undefined" ? window : globalThis);
