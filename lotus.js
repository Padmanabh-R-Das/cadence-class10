// The lotus: everything round and everything drawn. Her day as a wheel of petals, the clock it turns into, the small flowers, the sky, the sounds.
// It knows nothing of the plan: app.js hands it plain lists. No files, no libraries.
(function (g) {
  "use strict";
  const rad = (d) => d * Math.PI / 180, F = (n) => +(+n).toFixed(2);
  // 0 degrees is straight up and it runs clockwise, like a clock
  const at = (c, r, deg) => [F(c + r * Math.sin(rad(deg))), F(c - r * Math.cos(rad(deg)))];
  const arc = (c, r, a, b) => { if (b - a >= 359.9) b = a + 359.9; const [x, y] = at(c, r, a), [u, v] = at(c, r, b); return `M${x} ${y}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${u} ${v}`; };
  /** One petal, pointing up from the middle: half as wide as w0 where it begins (r0), as w at its belly (r1), a point at r2 */
  const petal = (w0, r0, w, r1, r2) => { const p = (x, y) => F(x) + " " + F(-y), a = r1 - r0, b = r2 - r1; return `M${p(-w0, r0)}C${p(-w0 - (w - w0) * .62, r0 + a * .3)} ${p(-w, r1 - a * .4)} ${p(-w, r1)}C${p(-w, r1 + b * .46)} ${p(-w * .2, r2 - b * .3)} ${p(0, r2)}C${p(w * .2, r2 - b * .3)} ${p(w, r1 + b * .46)} ${p(w, r1)}C${p(w, r1 - a * .4)} ${p(w0 + (w - w0) * .62, r0 + a * .3)} ${p(w0, r0)}Q${p(0, r0 - Math.min(3, w0 * .2))} ${p(-w0, r0)}Z`; };
  const svg = (box, body, o) => `<svg viewBox="${box}" ${o || ""}>${body}</svg>`;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const put = (e, html) => { e.innerHTML = html; return e; };

  // ── the mark: the C of the big Cadence, seven days of the week, each block grown into a petal. Today is lit
  const MARK = petal(25, 78, 51, 142, 222);
  const mark = (o) => { o = o || {}; const id = o.id || "m", k = o.scale || 1; let x = ""; for (let i = 1; i < 8; i++) x += `<path d="${MARK}" transform="rotate(${90 - i * 45})" fill="url(#${id}${i === 1 ? "s" : "p"})"/>`; const G = (n, a, b, c) => `<linearGradient id="${id}${n}" gradientUnits="userSpaceOnUse" x1="0" y1="-76" x2="0" y2="-222"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
    return `<defs><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15565c"/><stop offset="1" stop-color="#0a2f38"/></linearGradient>${G("p", "#ec9db1", "#fadcdf", "#fff8f1")}${G("s", "#f0912b", "#ffbf4a", "#ffe39a")}</defs>${o.bare ? "" : `<rect width="512" height="512" rx="${o.rx == null ? 112 : o.rx}" fill="url(#${id}b)"/>`}<g transform="translate(${256 + 9 * k} 256) scale(${k})">${x}</g>`; };
  const logo = (o) => svg("0 0 512 512", mark(o), 'aria-hidden="true"');

  // ── small flowers: they are never decoration, each one is a count
  /** n petals round a heart. list: [colour, how far open 0 to 1] for each */
  function flower(list, o) {
    o = o || {}; const n = Math.max(1, list.length), wide = Math.min(15, 34 * Math.sin(Math.PI / Math.max(3, n)) * .98); let x = "";
    list.forEach(([c, f], i) => { const w = wide * (.42 + .58 * f), a = i * 360 / n + (o.turn || 0); x += `<path d="${petal(w * .42, 15, w, 29, 46)}" transform="translate(50 50) rotate(${F(a)})" fill="${f ? c : "var(--s1)"}" fill-opacity="${f ? .45 + .55 * f : 1}" stroke="${c}" stroke-width="${f ? 1.4 : 2.2}"/>`; });
    return svg("0 0 100 100", x + (o.heart === false ? "" : `<circle cx="50" cy="50" r="${o.heartR || 9}" fill="${o.lit === false ? "var(--s3)" : "var(--gold)"}"/>`) + (o.body || ""), `width="${o.size || 46}" height="${o.size || 46}" aria-hidden="true" class="fl"`);
  }
  /** A chapter as a flower: 0 not taught, 1 taught, 2 practised, 3 exam-ready */
  function bud(k, size) {
    const c = "var(--k)", s = size || 34, P = (a, w, r2, fill, op) => `<path d="${petal(w * .4, 0, w, r2 * .45, r2)}" transform="translate(50 86) rotate(${a})" fill="${fill}" fill-opacity="${op}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`;
    const b = k === 0 ? P(0, 18, 70, "none", 1) : k === 1 ? P(-24, 14, 60, c, .22) + P(24, 14, 60, c, .22) + P(0, 18, 76, "var(--s1)", 1) + P(0, 18, 76, c, .3) : k === 2 ? P(-40, 14, 58, c, .3) + P(40, 14, 58, c, .3) + P(-20, 15, 68, "var(--s1)", 1) + P(20, 15, 68, "var(--s1)", 1) + P(-20, 15, 68, c, .5) + P(20, 15, 68, c, .5) + P(0, 16, 74, "var(--s1)", 1) + P(0, 16, 74, c, .75) : P(-64, 15, 56, c, .5) + P(64, 15, 56, c, .5) + P(-34, 16, 70, c, .8) + P(34, 16, 70, c, .8) + P(0, 17, 78, c, 1) + '<circle cx="50" cy="80" r="11" fill="var(--gold)"/>';
    return svg("0 0 100 100", b, `width="${s}" height="${s}" aria-hidden="true" class="bud"`);
  }
  /** Shares of a whole round a ring. list: [colour, share] */
  function ring(list, o) { o = o || {}; const all = list.reduce((n, x) => n + x[1], 0) || 1, r = 38, w = o.w || 12; let a = 0, x = `<circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--s3)" stroke-width="${w}"/>`; const on = list.filter((q) => q[1] > 0), gap = on.length > 1 ? 1.6 : 0; on.forEach(([c, n]) => { const z = a + n / all * 360; x += `<path d="${arc(50, r, a + gap, Math.max(a + gap + .6, z - gap))}" fill="none" stroke="${c}" stroke-width="${w}"/>`; a = z; }); return svg("0 0 100 100", x, `width="${o.size || 46}" height="${o.size || 46}" aria-hidden="true" class="fl"`); }

  // ── the sky: rose and apricot at both ends of the day, jasmine by day, peacock blue-green at night. It follows the hour
  // The light look stays bright at every hour and the dark look stays dark, so that words on it are always easy to read
  const SKY = {
    light: [[0, "#cbd9e6", "#dfe0ee", "#f2e4ea", "#f9ece6"], [5, "#d2d6ee", "#f1d8e0", "#fbdfd0", "#ffeacd"], [7, "#d9e6f0", "#f7e4e2", "#fee9d6", "#fff2dd"], [11, "#d2e9ec", "#e9f2ef", "#fbf4ec", "#fff6e6"], [15, "#d6e9ea", "#f0eee6", "#fdecdc", "#ffeed4"], [18, "#dfd2e8", "#f6d3d9", "#fdd8c3", "#ffe2b7"], [20, "#d1d4e8", "#e7d7e4", "#f5dddd", "#f9e6d9"], [24, "#cbd9e6", "#dfe0ee", "#f2e4ea", "#f9ece6"]],
    dark: [[0, "#04141a", "#07222a", "#0b3138", "#124048"], [5, "#0a1a26", "#1b2b3e", "#453247", "#7d4c4c"], [7, "#0a222b", "#133841", "#304a54", "#6b5650"], [11, "#08262d", "#0d3a42", "#155057", "#256160"], [15, "#08242b", "#10373f", "#274951", "#5e5650"], [18, "#0b1a26", "#21283e", "#53324c", "#8d4c49"], [20, "#06161e", "#0f252e", "#2a2d42", "#523648"], [24, "#04141a", "#07222a", "#0b3138", "#124048"]] };
  const mix = (a, b, f) => "#" + [1, 3, 5].map((i) => { const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16); return Math.round(x + (y - x) * f).toString(16).padStart(2, "0"); }).join("");
  function skyAt(m, dark) { const h = ((m / 60) % 24 + 24) % 24, S = SKY[dark ? "dark" : "light"], i = Math.max(1, S.findIndex((s) => s[0] > h)), a = S[i - 1], b = S[i], f = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3, 4].map((k) => mix(a[k], b[k], f)); }
  const paint = (el, m, dark) => skyAt(m, dark).forEach((c, i) => el.style.setProperty("--k" + i, c));

  // ── the sounds: a drop for each step of the wheel, a rounder one for a petal, two soft notes when the time is over. Off with one tap
  const SK = "cadence10-sound", get = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  let ac = null, last = 0;
  const note = (hz, end, vol, len, wait) => { const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime + (wait || 0); o.type = "sine"; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(end, t + len); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + .004); v.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + len + .02); };
  const sound = {
    get on() { return get(SK) !== "0"; }, flip() { set(SK, sound.on ? "0" : "1"); if (sound.on) sound.tick(true); },
    ready() { if (!sound.on || !(g.navigator.userActivation && g.navigator.userActivation.hasBeenActive)) return false; try { ac = ac || new AudioContext(); if (ac.state === "suspended") ac.resume(); return true; } catch (e) { return false; } },
    tick(big) { try { if (sound.on && g.navigator.vibrate && g.navigator.userActivation.hasBeenActive) g.navigator.vibrate(big ? 9 : 3); } catch (e) {} if (!sound.ready()) return; const t = ac.currentTime; if (t - last < .03) return; last = t; try { if (big) note(620, 430, .11, .07); else note(1250, 900, .035, .03); } catch (e) {} },
    chime() { if (!sound.ready()) return; try { note(523.25, 522, .1, 1); note(659.25, 658, .1, 1.1, .24); } catch (e) {} } };

  // ── the wheel. One turn is twelve hours, like a clock. Each task is a petal at its hour, and the one that is next stands at the top
  const DEG = .5; // degrees for each minute
  /** Where the petals stand, in minutes of the day. Tasks without an hour stand in their order after the last one that has one, or after now */
  function seats(list, now, sep) {
    let end = now; const L = list.map((x) => { const y = { ...x }; if (y.a != null) { y.c = y.a + y.min / 2; y.timed = true; end = Math.max(end, y.a + y.min); } return y; });
    L.filter((x) => x.a == null && x.lead && !x.done).forEach((x) => { const f = Math.min(...L.filter((y) => y.a != null && !y.done).map((y) => y.a), now + 180); x.c = f - 70; }); // a paper without a known hour stands before the rest
    L.filter((x) => x.a == null && x.c == null).forEach((x) => { x.timed = false; if (x.done) x.c = null; else { x.c = end + 12 + Math.min(60, x.min) / 2; end = x.c + Math.min(60, x.min) / 2; } });
    // finished ones without an hour stand before everything that is still to come
    let first = Math.min(...L.filter((x) => x.c != null).map((x) => x.c), now); L.filter((x) => x.c == null).reverse().forEach((x) => { x.c = first - 30; first = x.c; });
    L.sort((x, y) => x.c - y.c); const s = sep / DEG; // no petal stands on another: too near ones move a little apart, the coloured line on the rim keeps the exact time
    for (let r = 0; r < 12; r++) { let moved = false; for (let i = 1; i < L.length; i++) { const d = s - (L[i].c - L[i - 1].c); if (d > .01) { L[i - 1].c -= d / 2; L[i].c += d / 2; moved = true; } } if (!moved) break; }
    for (let i = 1; i < L.length; i++) if (L[i].c - L[i - 1].c < s) L[i].c = L[i - 1].c + s;
    return L;
  }
  function Wheel(o) {
    const D = document, mk = (c, p) => { const e = D.createElement("div"); e.className = c; if (p) p.append(e); return e; };
    const el = mk("wheel"), turnEl = mk("turn", el), back = mk("back", turnEl), kids = new Map(), bead = mk("bead", turnEl);
    const grip = o.grip || el; grip.tabIndex = 0; grip.setAttribute("role", "slider"); grip.setAttribute("aria-label", "Your day. Turn it with the arrow keys"); // the keys hold the petal at the top: focusing the whole wheel would make the page jump
    put(bead, svg("-30 -30 60 60", '<circle r="15" class="b1"/><circle r="9" class="b2"/>', 'width="60" height="60" aria-hidden="true"'));
    let L = [], B = [], dim = { R: 320, H: 76, W: 64 }, m = 0, want = 0, raf = 0, tm = 0, top = -1, home = "", now = 0, follow = true, held = false, drawn = "", started = false, quarter = 0, rest = 0;
    const idx = (id) => L.findIndex((x) => x.id === id), near = (x) => { let b = -1, d = 1e9; L.forEach((y, i) => { const e = Math.abs(y.c - x); if (e < d) { d = e; b = i; } }); return b; };
    function ground() { // the pale petals, one for every half hour, and the heart of the flower with the hours on it
      const { R, H } = dim, k = R + "|" + H; if (k === drawn) return; drawn = k; const c = R + H + 6, w = R * Math.sin(rad(7.5)); let x = `<defs><radialGradient id="wp" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R + H}"><stop offset="${F(R / (R + H))}" stop-color="var(--p0)"/><stop offset="1" stop-color="var(--p1)"/></radialGradient><radialGradient id="wq" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${R}"><stop offset=".72" stop-color="var(--pod)"/><stop offset="1" stop-color="var(--pod2)"/></radialGradient></defs><g transform="translate(${c} ${c})">`;
      const A = petal(w * .8, R - 16, w * 1.04, R + H * .3, R + H), Z = petal(w * .8, R - 16, w * 1.1, R + H * .24, R + H * .8);
      for (let i = 0; i < 24; i++) x += `<path d="${A}" transform="rotate(${i * 15 + 7.5})" fill="url(#wp)" stroke="var(--pl)" stroke-width="1.2" opacity=".72"/>`;
      for (let i = 0; i < 24; i++) x += `<g transform="rotate(${i * 15})"><path d="${Z}" fill="url(#wp)" stroke="var(--pl)" stroke-width="1.3"/><path d="M0 ${-R - H * .1}V${F(-R - H * .52)}" stroke="var(--pl)" stroke-width="1.2" stroke-linecap="round"/></g>`;
      x += `<circle r="${R}" fill="url(#wq)" stroke="var(--pl)" stroke-width="1.4"/><circle r="${R - 10}" fill="none" stroke="var(--s3)" stroke-width="9"/>`;
      for (let i = 0; i < 48; i++) { const h = i % 4 === 0, a = i * 7.5, [q, r] = at(0, R - 20, a), [u, v] = at(0, R - 26, a); x += h ? `<text transform="rotate(${a})" x="0" y="${-(R - 37)}" text-anchor="middle" class="hr">${i / 4 || 12}</text>` : `<path d="M${q} ${r}L${u} ${v}" stroke="var(--s4)" stroke-width="1.6" stroke-linecap="round"/>`; }
      back.style.cssText = `width:${c * 2}px;height:${c * 2}px;left:${-c}px;top:${-c}px`; put(back, svg(`0 0 ${c * 2} ${c * 2}`, x + "</g>", `width="${c * 2}" height="${c * 2}" fill="none"`)); el.style.setProperty("--R", R + "px");
    }
    function face(y, i) { // one task: a bud, or an open flower when it is finished
      const { R, H, W } = dim, side = petal(W * .16, 0, W * .32, H * .38, H * .82), mid = petal(W * .24, 0, W * .47, H * .38, H), a = Math.min(150, y.min) * DEG / 2, e = kids.get(y.id) || mk("tpet", turnEl), key = [R, H, y.min, y.timed, y.short, y.sub].join();
      if (e.dataset.k !== key) { e.dataset.k = key; put(e, '<div class="tin">' + svg(`${-W} ${-H - 8} ${W * 2} ${H + 16}`, `<defs><linearGradient id="g${i}" x1="0" y1="1" x2="0" y2="0"><stop offset=".45" stop-color="var(--c)"/><stop offset="1" stop-color="var(--l)"/></linearGradient></defs><path class="sd l" d="${side}"/><path class="sd r" d="${side}"/><path class="mi" d="${mid}" fill="url(#g${i})"/><path class="seam" d="M0 ${F(-H * .88)}V${F(-H * .5)}M${F(-W * .13)} ${F(-H * .74)}Q${F(-W * .21)} ${F(-H * .62)} ${F(-W * .2)} ${F(-H * .5)}M${F(W * .13)} ${F(-H * .74)}Q${F(W * .21)} ${F(-H * .62)} ${F(W * .2)} ${F(-H * .5)}"/><g class="st">${[-32, -16, 0, 16, 32].map((d) => { const [u, v] = at(0, H * .6, d); return `<path d="M0 ${F(-H * .5)}L${u} ${F(v - H * .06)}"/><circle cx="${u}" cy="${F(v - H * .06)}" r="2.6"/>`; }).join("")}</g><text y="${F(-H * .24)}" text-anchor="middle"></text>`, `width="${W * 2}" height="${H + 16}" style="left:${-W}px;top:${-H - 8}px" overflow="visible"`) + "</div>" + (y.timed ? svg("0 0 1 1", `<path d="${arc(0, R - 10, -a + .3, a - .3)}" transform="translate(0 ${R})" class="ln"/>`, 'width="1" height="1" style="left:0;top:0" overflow="visible"') : "")); e.querySelector("text").textContent = y.short; }
      const gap = Math.min(i ? y.c - L[i - 1].c : 99, i < L.length - 1 ? L[i + 1].c - y.c : 99) * DEG, room = rad(gap) * (R + H * .6) - W * .62; // an open flower keeps out of its neighbour's way
      e.style.setProperty("--sp", F(Math.max(22, Math.min(47, room / H * 57 + 6))) + "deg");
      e.className = "tpet" + (y.cls || "") + (y.done ? " open" : "") + (y.shown ? " shown" : "") + (y.timed ? "" : " free"); e.dataset.p = y.id; e.style.transform = `rotate(${F(y.c * DEG)}deg) translateY(${-R}px)`; kids.set(y.id, e); return e;
    }
    function lay() {
      ground(); const { R, H, W } = dim; L = seats(o.items(), now, (W + 5) / (R + H * .42) * 180 / Math.PI); const ids = new Set(L.map((x) => x.id)); for (const [k, e] of kids) if (!ids.has(k)) { e.remove(); kids.delete(k); } L.forEach(face);
      B.forEach((e) => e.remove()); B = o.busy().map(([a, b]) => { const e = mk("busy", turnEl); put(e, svg("0 0 1 1", `<path d="${arc(0, R - 10, .3, (b - a) * DEG - .3)}" class="bz"/>`, 'width="1" height="1" overflow="visible"')); e.dataset.c = (a + b) / 2; e.style.transform = `rotate(${a * DEG}deg)`; turnEl.insertBefore(e, back.nextSibling); return e; });
      bead.style.transform = `rotate(${now * DEG}deg) translateY(${-(R - 10)}px)`; turnEl.append(bead);
    }
    const goal = () => { const h = idx(home); return h >= 0 ? L[h].c : L.length ? L[L.length - 1].c : now; };
    function show() {
      turnEl.style.transform = `rotate(${F(-m * DEG)}deg)`; const n = near(m);
      L.forEach((y, i) => { const e = kids.get(y.id); e.classList.toggle("up", i === n); e.classList.toggle("far", Math.abs(y.c - m) > 318); }); B.forEach((e) => e.classList.toggle("far", Math.abs(e.dataset.c - m) > 300)); bead.classList.toggle("far", Math.abs(now - m) > 300);
      const q = Math.round(m / 15); if (n !== top) { if (started && top >= 0 && (held || !follow)) sound.tick(true); top = n; quarter = q; if (o.turned) o.turned(L[n] || null, L[n] && L[n].id === home); } else if (q !== quarter) { quarter = q; if (started && (held || !follow)) sound.tick(false); }
      grip.setAttribute("aria-valuemin", 0); grip.setAttribute("aria-valuemax", Math.max(0, L.length - 1)); grip.setAttribute("aria-valuenow", Math.max(0, n)); grip.setAttribute("aria-valuetext", o.say(L[n] || null));
    }
    function run(t) { raf = 0; const dt = Math.min(64, t - tm || 16); tm = t; const d = want - m; m = Math.abs(d) < .25 || calm() ? want : m + d * (1 - Math.exp(-dt / 62)); show(); if (m !== want) raf = requestAnimationFrame(run); else { el.classList.remove("going"); if (!held && o.rested) o.rested(L[top] || null, m); } }
    const go = () => { if (!raf) { tm = performance.now(); el.classList.add("going"); raf = requestAnimationFrame(run); } };
    const bounds = (x) => { if (!L.length) return want; const a = L[0].c - 14, b = L[L.length - 1].c + 14; return x < a ? a - (a - x) * .25 : x > b ? b + (x - b) * .25 : x; };
    const goTo = (i) => { i = Math.max(0, Math.min(L.length - 1, i)); if (!L[i]) return; follow = L[i].id === home; want = L[i].c; go(); };
    const step = (n) => goTo((held ? near(want) : idx((L[near(want)] || {}).id)) + n);
    // the hands: finger, mouse, its wheel over the rim, the keys
    function hands(stage) {
      let id = -1, x0 = 0, lx = 0, la = 0, moved = 0, v = 0, t0 = 0, m0 = 0, rim = false, took = false, sum = 0;
      const mid = () => { const r = turnEl.getBoundingClientRect(), b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, r]; }, polar = (e) => { const [cx, cy] = mid(), dx = e.clientX - cx, dy = cy - e.clientY; return [Math.hypot(dx, dy), Math.atan2(dx, dy) * 180 / Math.PI]; };
      stage.addEventListener("pointerdown", (e) => { if (e.button || !e.isPrimary || !o.live() || e.target.closest("input,textarea,select")) return; const [r, a] = polar(e); rim = r > dim.R * .84; id = e.pointerId; x0 = lx = e.clientX; la = a; moved = v = 0; took = false; t0 = e.timeStamp; m0 = want; });
      stage.addEventListener("pointermove", (e) => {
        if (e.pointerId !== id) return; const a = polar(e)[1]; let d = rim && e.pointerType === "mouse" ? a - la : (e.clientX - lx) / dim.R * 57.3; if (d > 180) d -= 360; if (d < -180) d += 360; la = a; lx = e.clientX; moved += d; if (!took && Math.abs(moved) < 1.2) return;
        if (!took) { took = held = true; stage.classList.add("held"); try { stage.setPointerCapture(id); } catch (x) {} if (o.taken) o.taken(); }
        v = .7 * v + .3 * (-d / DEG / Math.max(1, e.timeStamp - t0)); t0 = e.timeStamp; follow = false; want = bounds(want - d / DEG); if (!calm()) m = want; go(); });
      const up = (e) => {
        if (e.pointerId !== id) return; id = -1; stage.classList.remove("held");
        if (took) { held = false; if (e.timeStamp - t0 > 90) v = 0; let n = near(want + v * 130); const from = near(m0); if (n === from && Math.abs(want - m0) > 9) n = from + (want > m0 ? 1 : -1); goTo(n); return; }
        if (e.type === "pointercancel" || e.target.closest("button,a")) return; const [r, a] = polar(e); if (r < dim.R - 4 || r > dim.R + dim.H * 1.3) return; const k = near(m + a / DEG); if (k < 0 || Math.abs(L[k].c - (m + a / DEG)) * DEG > dim.W * .62 / dim.R * 57.3) return; if (k === top && Math.abs(L[k].c - m) < 1) o.open(L[k].id); else goTo(k);
      };
      stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up); stage.addEventListener("click", (e) => { if (took) { took = false; e.preventDefault(); e.stopPropagation(); } }, true);
      stage.addEventListener("wheel", (e) => { if (e.ctrlKey || !o.live()) return; const side = Math.abs(e.deltaX) > Math.abs(e.deltaY), r = polar(e)[0]; if (!side && !(r > dim.R - 40 && r < dim.R + dim.H * 1.3)) return; e.preventDefault(); if (e.timeStamp - rest > 320) sum = 0; rest = e.timeStamp; sum += (side ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1); if (Math.abs(sum) >= 60) { if (o.taken) o.taken(); step(sum > 0 ? 1 : -1); sum = 0; } }, { passive: false });
      grip.addEventListener("keydown", (e) => { const n = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (n) { e.preventDefault(); step(n); } else if (e.key === "Home") { e.preventDefault(); goTo(idx(home)); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (L[top]) o.open(L[top].id); } });
    }
    return { el, hands, step, get top() { return L[top] || null; }, get home() { return follow; }, get list() { return L; }, get at() { return m; }, get dim() { return dim; },
      toHome() { const i = idx(home); if (i >= 0) goTo(i); }, to(id) { const i = idx(id); if (i >= 0) goTo(i); }, clear() { follow = true; top = -1; started = false; },
      /** Draw it anew after anything changed. It stays where she turned it, or turns to the next one */
      set(x) { dim = x.dim; now = x.now; const was = L[top] && L[top].id, moved = home !== x.home; home = x.home; lay(); if (!started || moved || follow || idx(was) < 0) { follow = true; want = goal(); if (!started) m = want; } else want = L[idx(was)].c; started = true; top = -1; show(); if (m !== want) go(); else if (o.rested) o.rested(L[top] || null, m); } };
  }

  // ── the clock of the hour: the ring is the time, each petal is one step
  /** secs: gone by, whole: planned, steps: 0 open, 1 ticked, 2 shown */
  function Face(small) {
    const D = document, el = D.createElement("div"), c = 350; el.className = "face"; let key = "", n0 = 0;
    const NS = "http://www.w3.org/2000/svg", q = (s) => el.querySelector(s);
    function build(n, cls) {
      const w = Math.min(84, 214 * Math.sin(Math.PI / Math.max(2, n)) * .92), P = petal(w * .3, 143, w, 208, 290), r = small ? 316 : 311; let x = `<defs><radialGradient id="cp" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="290"><stop offset=".48" stop-color="var(--p0)"/><stop offset="1" stop-color="var(--p1)"/></radialGradient></defs><g transform="translate(350 350)">`;
      if (!small) { for (let i = 0; i < 60; i++) { const h = i % 5 === 0, [a, b] = at(0, 340, i * 6), [u, v] = at(0, h ? 326 : 333, i * 6); x += `<path d="M${a} ${b}L${u} ${v}" stroke="${h ? "var(--t3)" : "var(--s4)"}" stroke-width="${h ? 3.4 : 2}" stroke-linecap="round"/>`; }
        for (let i = 0; i < 16; i++) x += `<path d="${petal(18, 138, 46, 206, i % 2 ? 278 : 288)}" transform="rotate(${i * 22.5})" fill="url(#cp)" stroke="var(--pl)" stroke-width="1.6"/>`; }
      x += `<circle r="${r}" class="r0" stroke-width="${small ? 48 : 15}"/><circle r="${r}" class="r1" stroke-width="${small ? 48 : 15}" transform="rotate(-90)"/><path class="r2" stroke-width="${small ? 48 : 15}" d=""/>`;
      for (let i = 0; i < n; i++) { const a = i * 360 / n, [u, v] = at(0, 212, a); x += `<g class="sp" data-n="${i}"><g transform="rotate(${F(a)})"><path class="ptl" d="${P}"/><g class="ve"><path d="M0 -168V-246M${F(-w * .22)} -172Q${F(-w * .5)} -206 ${F(-w * .34)} -238M${F(w * .22)} -172Q${F(w * .5)} -206 ${F(w * .34)} -238"/></g><g class="stm">${[-9, -4.5, 0, 4.5, 9].map((d) => { const [y, z] = at(0, 262 - Math.abs(d), d); return `<circle cx="${y}" cy="${z}" r="4.6"/>`; }).join("")}</g></g>${small ? "" : `<text x="${u}" y="${F(v + 11)}" text-anchor="middle">${i + 1}</text>`}</g>`; }
      x += `<circle r="${small ? 0 : 142}" class="hz"/><circle r="8" class="dot"/></g>`; put(el, svg("0 0 700 700", x, 'aria-hidden="true" fill="none"')); el.className = "face" + (small ? " sm" : "") + (cls || ""); }
    return { el, set(s) { const n = Math.max(1, s.steps.length), k = n + "|" + (s.cls || ""); if (k !== key) { key = k; build(n, s.cls); } n0 = n; const r = small ? 316 : 311, len = 2 * Math.PI * r, p = Math.max(0, Math.min(1, s.secs / s.whole)), over = Math.max(0, s.secs - s.whole), R1 = q(".r1"), R2 = q(".r2"), dt = q(".dot");
      R1.setAttribute("stroke-dasharray", F(p * len) + " " + F(len)); R2.setAttribute("d", over > 0 ? arc(0, r, 0, Math.max(1.5, (over % 3600) / 10)) : ""); const [x, y] = at(0, r, over ? (over % 3600) / 10 : p * 360); dt.setAttribute("cx", x); dt.setAttribute("cy", y); dt.style.display = small ? "none" : "";
      el.querySelectorAll(".sp").forEach((e, i) => { const v = s.steps[i] || 0; e.setAttribute("class", "sp v" + v); }); } };
  }

  // ── the first look around: a few short cards, each beside the thing it explains. Shown once, skipped with one tap, found again in Settings
  const TK = "cadence10-seen", seen = () => get(TK) === "1";
  function tour(stops, end) {
    const D = document, el = D.createElement("div"), spot = D.createElement("i"), card = D.createElement("div"); let i = 0; el.className = "tour"; spot.className = "spot"; card.className = "tcard"; card.tabIndex = -1; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.append(spot, card);
    const stop = () => { set(TK, "1"); el.remove(); removeEventListener("resize", place); removeEventListener("scroll", place); removeEventListener("keydown", key, true); if (end) end(); }, key = (e) => { if (e.key === "Escape") { e.stopPropagation(); stop(); } if (e.key === "Tab") { const b = [...card.querySelectorAll("button")], k = b.indexOf(D.activeElement); e.preventDefault(); b[(k + (e.shiftKey ? b.length - 1 : 1)) % b.length].focus(); } };
    const spotOf = () => stops[i].at.map((s) => D.querySelector(s)).find((e) => e && e.offsetWidth !== 0);
    function place() { const t = spotOf(); if (!t) return next(); const r = t.getBoundingClientRect(), W = D.documentElement.clientWidth, H = innerHeight, cut = stops[i].cut, a = Math.max(6, r.top - 8), z = Math.min(H - 6, (cut ? r.top + Math.min(cut, r.height) : r.bottom) + 8), x = Math.max(4, r.left - 8), w = Math.min(W - 8 - x + 4, r.width + 16), cw = card.offsetWidth, ch = card.offsetHeight, below = z + 14 + ch < H - 8, above = a - 14 - ch > 8;
      spot.style.cssText = `left:${x}px;top:${a}px;width:${w}px;height:${z - a}px`; card.style.left = Math.min(W - cw - 12, Math.max(12, r.left + r.width / 2 - cw / 2)) + "px"; card.style.top = (below ? z + 14 : above ? a - 14 - ch : H - ch - 12) + "px"; }
    function next(n) { i += n == null ? 1 : n; if (i >= stops.length) return stop(); const t = spotOf(); if (!t) return next(1); const s = stops[i], h = D.createElement("h2"), p = D.createElement("p"), row = D.createElement("div"), dots = D.createElement("span"); h.textContent = s.t; p.textContent = s.s; row.className = "row sp"; dots.className = "dots"; dots.setAttribute("aria-label", i + 1 + " of " + stops.length); stops.forEach((_, k) => { const d = D.createElement("i"); if (k === i) d.className = "on"; dots.append(d); });
      const b = (t, c, f) => { const e = D.createElement("button"); e.type = "button"; e.className = "bt " + c; e.textContent = t; e.addEventListener("click", f); return e; }, end1 = i === stops.length - 1, acts = D.createElement("span"); acts.className = "row"; if (!end1) acts.append(b("Skip", "t", stop)); const main = b(end1 ? "Begin" : "Next", "p", () => next()); acts.append(main); row.append(dots, acts); card.replaceChildren(h, p, row); el.setAttribute("aria-label", s.t);
      const r = t.getBoundingClientRect(); if (r.top < 60 || r.top > innerHeight * .6) scrollBy(0, r.top - innerHeight * (stops[i].low || .3)); place(); main.focus({ preventScroll: true }); }
    D.body.append(el); addEventListener("resize", place); addEventListener("scroll", place, { passive: true }); addEventListener("keydown", key, true); next(0); return stop;
  }

  g.CAD_LOTUS = { petal, arc, at, seats, mark, logo, flower, bud, ring, skyAt, paint, sound, Wheel, Face, tour, seen, calm, SKY };
  if (typeof module !== "undefined") module.exports = g.CAD_LOTUS;
})(typeof window !== "undefined" ? window : globalThis);
