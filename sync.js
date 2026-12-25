// Keeps one plan the same on every device. Optional: without signing in, nothing here loads and nothing leaves the device.
// Accounts are for invited families only (a private link or code), because the students are under 18.
// The device always works on its own copy. A change is merged with what the account holds, item by item, and written on top
// of exactly that version, so two devices never overwrite each other's work.
(() => {
  const now = () => Date.now(), LK = "cadence10-account";
  const el = (t, a, ...k) => { const e = document.createElement(t); for (const [n, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (n.startsWith("on")) e.addEventListener(n.slice(2), v); else e.setAttribute(n, v === true ? "" : v); } e.append(...k.flat().filter((x) => x != null && x !== false)); return e; };
  // ── three-way merge: what changed here since the last sync, and what changed there, are both kept
  const canon = (x) => Array.isArray(x) ? "[" + x.map(canon).join(",") + "]" : x && typeof x === "object" ? "{" + Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + canon(x[k])).join(",") + "}" : JSON.stringify(x) || "null";
  const eq = (a, b) => a === b || a !== undefined && b !== undefined && canon(a) === canon(b), obj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
  const idOf = (x) => obj(x) ? x.id != null ? "i" + x.id : x.k != null ? "k" + x.k : null : Array.isArray(x) && typeof x[0] === "string" ? "a" + x[0] : typeof x === "string" ? "s" + x : null;
  const keyed = (a) => { const m = new Map(); for (const x of a) { const k = idOf(x) || (obj(x) ? "j" + canon(x) : null); if (k == null || typeof x === "string" && m.has(k)) return null; let q = k; while (m.has(q)) q += "'"; m.set(q, x); } return m; };
  function merge(b, l, r, mine) { // mine: this device's change is the newer one
    if (eq(l, r)) return l; if (eq(l, b)) return r; if (eq(r, b)) return l; if (l === undefined) return r; if (r === undefined) return l;
    if (obj(l) && obj(r)) { const o = {}, B = obj(b) ? b : {}; for (const k of new Set([...Object.keys(r), ...Object.keys(l)])) { const v = merge(B[k], l[k], r[k], mine); if (v !== undefined) o[k] = v; } return o; }
    if (Array.isArray(l) && Array.isArray(r)) { const L = keyed(l), R = keyed(r), B = keyed(Array.isArray(b) ? b : []); if (L && R && B) { const out = []; for (const [k, v] of R) { if (L.has(k)) out.push(Array.isArray(v) || typeof v === "string" ? eq(v, L.get(k)) || eq(L.get(k), B.get(k)) ? v : eq(v, B.get(k)) || mine ? L.get(k) : v : merge(B.get(k), L.get(k), v, mine)); else if (!B.has(k) || !eq(B.get(k), v)) out.push(v); } for (const [k, v] of L) if (!R.has(k) && (!B.has(k) || !eq(B.get(k), v))) out.push(v); return out; } return mine ? l : r; }
    if (typeof l === "string" && typeof r === "string" && /^[{[]/.test(l) && /^[{[]/.test(r)) { try { let pb; try { pb = JSON.parse(b); } catch (e) {} return JSON.stringify(merge(pb, JSON.parse(l), JSON.parse(r), mine)); } catch (e) {} }
    return mine ? l : r;
  }
  // ── what this device remembers about the account. It is never part of the plan or of a backup file
  let cfg, st = { on: false }, acc = null, stop = null, base = null, busy = null, again = false, note = "", bar = null, open = null, tm = 0, last = "";
  const keep = () => { try { localStorage.setItem(LK, JSON.stringify({ on: st.on, email: st.email, at: st.at, code: st.code })); } catch (e) {} };
  const db = () => new Promise((ok, no) => { const q = indexedDB.open("cadence-sync", 1); q.onupgradeneeded = () => q.result.createObjectStore("kv"); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
  const kv = async (m, f) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction("kv", m), q = f(t.objectStore("kv")); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); } finally { d.close(); } };
  const setBase = (b) => { b = b && JSON.parse(JSON.stringify(b)); base = b; kv("readwrite", (s) => b ? s.put(b, "account-base") : s.delete("account-base")).catch(() => {}); };
  const load = () => acc ? Promise.resolve(acc) : import(cfg.lib || "./account.js").then((m) => (acc = m));
  const say = (e) => ({ "auth/network-request-failed": "No internet. Your plan is safe on this device.", "auth/invalid-credential": "Google's answer had run out. Tap the button once more.", "permission-denied": "This account isn't invited yet. Open the family link again, or type the family code." })[e && e.code] || (e && e.plain) || "That didn't work" + (e && e.code ? " (" + e.code + ")" : "") + ". Nothing was lost. Try again.";

  // ── one round: what is here, what the account has, and what both had last time, become one plan
  const text = (d) => canon(d), parse = (r) => { try { const d = JSON.parse(r.data); return obj(d) && obj(d.plan) ? d : null; } catch (e) { return null; } };
  function join(b, here, there, atThere) { if (!b) return there; const out = merge(b, here, there, (cfg.changedAt() || 0) > (atThere || 0)); // both devices made a plan for today: the one already in the account stays, ticks are kept apart from it
    const day = (p) => { try { return JSON.parse(String(p.plan.day).slice(1)).d; } catch (e) { return ""; } }; if (out && out.plan && !eq(here.plan.day, b.plan && b.plan.day) && !eq(there.plan.day, b.plan && b.plan.day) && day(here) === day(there)) out.plan.day = there.plan.day; return out; }
  const adopt = (d, here) => { if (!eq(d, here)) { cfg.write(d); if (cfg.done) cfg.done(); } last = canon(cfg.read()); };
  function round() {
    if (busy) { again = true; return busy; } if (!st.on || !acc) return Promise.resolve();
    return busy = (async () => {
      const here = cfg.read(); let made = null, there = null;
      const r = await acc.commit((cur) => { there = cur && parse(cur); if (cur && !there) throw { plain: "The plan in your account can't be read. Nothing was changed." }; if (!there) { made = here; return cfg.has(here) ? text(here) : null; } made = cfg.has(here) ? join(base && base.data, here, there, cur.at && cur.at.toMillis ? cur.at.toMillis() : 0) : there; return eq(made, there) ? null : text(made); }, st.code);
      if (made && (there || r)) { const later = cfg.read(), fin = eq(later, here) ? made : merge(here, later, made, true); setBase({ rev: r ? r.rev : 0, data: made }); adopt(fin, later); if (!eq(fin, made)) again = true; }
      st.at = now(); note = ""; keep();
    })().catch((e) => { note = e && (e.code === "unavailable" || e.code === "failed-precondition" || !navigator.onLine) ? "" : say(e); if (e && e.code === "permission-denied" && !base) { st = { on: false }; keep(); if (stop) { stop(); stop = null; } acc.leave().catch(() => {}); } throw e; }) // the code was wrong: never look signed in when nothing is being kept
    .finally(() => { busy = null; draw(); if (again) { again = false; setTimeout(() => round().catch(() => {}), 400); } });
  }
  const push = (ms) => { clearTimeout(tm); tm = setTimeout(() => { if (st.on && acc && canon(cfg.read()) !== last) round().catch(() => {}); }, ms); };
  function listen() { if (stop) stop(); stop = acc.watch((r) => { if (!r) return; if (!base || r.rev !== base.rev) round().catch(() => {}); }, () => {}); }
  async function start() { await load(); let first = true; acc.onUser((u) => { if (!u) { if (stop) { stop(); stop = null; } if (first && st.on) { note = "Sign in again to keep your devices the same."; st.out = true; draw(); } first = false; return; } first = false; if (!st.on || mine) return; st.out = false; st.email = u.email; listen(); round().catch(() => {}); }); }

  // ── Google's page. The app itself goes there and Google sends it straight back with a signed note in the address. No second
  // window: on a phone, the page behind such a window is often closed before the answer arrives, and she is asked again and again
  const GK = "cadence10-google", CID = "459053019442-4ko6o690j034gvth739a7p5f39qqbdm8.apps.googleusercontent.com";
  const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join(""), dice = () => hex(crypto.getRandomValues(new Uint8Array(20)));
  const inApp = () => /; wv\)|FBAN|FBAV|Instagram|Line\/|WhatsApp|Snapchat/i.test(navigator.userAgent); // Google refuses to sign in inside these
  async function go(why) {
    if (!navigator.onLine) throw { code: "auth/network-request-failed" };
    if (inApp()) throw { plain: "You are inside another app's own browser, and Google doesn't sign in there. Open this page in Chrome (or Safari on an iPhone) and tap again.", link: true };
    const raw = dice(), state = dice(), nonce = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw)));
    localStorage.setItem(GK, JSON.stringify({ raw, state, why, at: now() }));
    const q = { client_id: CID, redirect_uri: location.origin + location.pathname.replace(/index\.html$/, ""), response_type: "id_token", scope: "openid email profile", state, nonce, ...(why === "erase" && st.email ? { login_hint: st.email } : { prompt: "select_account" }) };
    location.assign("https://accounts.google.com/o/oauth2/v2/auth?" + new URLSearchParams(q)); return new Promise(() => {});
  }
  let note1 = null; // what Google sent back, taken out of the address bar at once
  function back(hash) { const q = new URLSearchParams(String(hash || "").replace(/^#/, "")); if (!q.get("state") || !(q.get("id_token") || q.get("error"))) return false; note1 = { state: q.get("state"), token: q.get("id_token"), error: q.get("error") }; return true; }
  function arrive() {
    const n = note1; note1 = null; let k = null; try { k = JSON.parse(localStorage.getItem(GK)); localStorage.removeItem(GK); } catch (e) {}
    if (!k || k.state !== n.state || now() - k.at > 18e5) return panel(st.on && !st.out ? "" : "That sign-in was started somewhere else or too long ago. Tap the button once more.");
    if (!n.token) return panel(n.error === "access_denied" ? "You came back without signing in. Nothing was changed." : "Google answered “" + n.error + "”. Nothing was changed. Try again.");
    const user = () => acc.enter(n.token, k.raw);
    if (k.why === "erase") return panel("", async () => { mine = true; try { await load(); const u = await user(); if (u.email !== st.email) { st.out = true; note = "Sign in again to keep your devices the same."; await acc.leave(); draw(); throw { plain: "That is another Google account. Nothing was deleted." }; } await acc.erase(); off(true); } catch (e) { if (st.on && !st.out) try { listen(); } catch (x) {} throw e; } finally { mine = false; } }, "Deleted. The plan on this device stays.");
    panel("", () => signIn(user), () => cfg.has(cfg.read()) ? "Done. Your plan is in your account." : "Done. You are signed in. Your plan goes to your account as soon as it is made.");
  }

  // Google's sign-in is still on this device, though the app had lost its own note of it: then she is not asked again
  const known = () => new Promise((ok) => { try { const q = indexedDB.open("firebaseLocalStorageDb"); q.onupgradeneeded = () => q.transaction.abort(); q.onerror = () => ok(false); q.onsuccess = () => { const d = q.result; try { const g = d.transaction("firebaseLocalStorage").objectStore("firebaseLocalStorage").getAllKeys(); g.onsuccess = () => { d.close(); ok(g.result.some((k) => String(k).startsWith("firebase:authUser:"))); }; g.onerror = () => { d.close(); ok(false); }; } catch (e) { d.close(); ok(false); } }; } catch (e) { ok(false); } });

  // ── signing in. A device and an account that both hold a plan: she chooses once, and the other one is kept aside
  let mine = false; // true while this runs: the watcher in start() waits, so that nothing is merged before she has chosen
  async function signIn(user) { mine = true; try { return await enter(user); } finally { mine = false; } }
  async function enter(user) {
    await load(); const u = await user(); if (!u) throw { plain: "Tap the button to sign in." }; const other = st.email && st.email !== u.email; if (other) setBase(null); let cur = null; cur = await acc.read(); const there = cur && parse(cur), here = cfg.read();
    if (!cur && !st.code) { await acc.leave(); throw { code: "permission-denied" }; }
    if (there && cfg.has(here) && !(base && base.data) && !eq(there, here)) { const c = await choose(cur, there, here); if (!c) { await acc.leave(); throw { plain: "Sign-in stopped. Nothing was changed." }; } await kv("readwrite", (s) => s.put({ at: now(), data: c === "there" ? here : there }, "account-before")).catch(() => {}); if (c === "there") { adopt(there, here); setBase({ rev: cur.rev, data: there }); } else setBase({ rev: cur.rev, data: there }); if (c === "here") { Object.assign(st, { on: true, email: u.email }); keep(); await acc.commit(() => text(cfg.read()), st.code); } }
    Object.assign(st, { on: true, out: false, email: u.email }); keep(); await round(); listen(); return u;
  }
  function off(quiet) { st = { on: false, code: st.code }; if (stop) { stop(); stop = null; } setBase(null); keep(); if (acc) acc.leave().catch(() => {}); note = ""; draw(); if (!quiet && cfg.after) cfg.after(); }

  // ── screens
  const css = ".gs{--a:var(--fi);--on:var(--of);--bg:var(--s1);--b2:var(--s2);--ln:var(--b);--t:var(--t1);font:17px/1.5 Mukta,system-ui,sans-serif;color:var(--t1)}.gs.o{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}.gs .c{box-sizing:border-box;width:100%;max-width:520px;max-height:92dvh;overflow:auto;background:var(--bg);border:1px solid var(--ln);border-radius:20px 20px 0 0;padding:20px 18px calc(20px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:12px;outline:0}@media (min-width:640px){.gs.o{align-items:center}.gs .c{border-radius:20px}}.gs h2{margin:0;font:700 25px/1.2 Fraunces,Georgia,serif}.gs p{margin:0;color:var(--t2)}.gs .m{color:var(--ac);font-weight:600}.gs .n{color:var(--t);border-left:3px solid var(--a);padding-left:12px}.gs button{font:600 17px/1.3 Mukta,system-ui,sans-serif;min-height:50px;padding:8px 16px;border-radius:12px;border:1px solid var(--ln);background:var(--b2);color:var(--t);cursor:pointer;text-align:center}.gs button.p{background:var(--a);border-color:var(--a);color:var(--on)}.gs button:disabled{opacity:.6}.gs a{color:var(--blue)}.gs :focus-visible{outline:2px solid var(--a);outline-offset:2px}.gs.b{position:relative;z-index:60;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;background:var(--b2);border-bottom:1px solid var(--ln);padding:calc(6px + env(safe-area-inset-top,0px)) 14px 6px;font-size:14px}.gs.b span{color:var(--t2)}.gs.b button{min-height:44px;padding:0 14px;font-size:14px}";
  function sheet(fn, esc) { const before = document.activeElement, card = el("div", { class: "c", role: "dialog", "aria-modal": "true", tabindex: "-1" }), box = el("div", { class: "gs o", onclick: (e) => { if (e.target === box && esc) esc(); } }, card), key = (e) => { if (e.key === "Escape" && esc) { e.stopPropagation(); esc(); } }, o = { re: () => { card.replaceChildren(...[fn(o)].flat(9).filter(Boolean)); }, close: () => { box.remove(); removeEventListener("keydown", key, true); open = null; document.body.style.overflow = ""; if (before && before.isConnected) before.focus(); } }; if (open) open.close(); open = o; addEventListener("keydown", key, true); document.body.append(box); document.body.style.overflow = "hidden"; o.re(); card.focus(); return o; }
  const B = (t, f, c, d) => el("button", { type: "button", class: c || "", onclick: f, disabled: !!d }, t), when = (t) => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const count = (d) => { const n = Object.keys((d.plan || {}).done || {}).filter((k) => Object.keys(d.plan.done[k]).length).length; return n + (n === 1 ? " day" : " days") + " of study"; };
  const choose = (cur, there, here) => new Promise((ok) => { const end = (v) => { s.close(); ok(v); }; const s = sheet(() => [el("h2", null, "Which plan do you want to keep?"), el("p", null, "Your account already holds a plan, and this device has a different one. The other one is put aside, not deleted."), B("The plan in my account, with " + count(there), () => end("there"), "p"), B("The plan on this device, with " + count(here), () => end("here")), B("Cancel", () => end(null))], () => end(null)); });
  function panel(msg0, job, done0) {
    let msg = msg0 || "", work = false, link = false, code = st.code || ""; const run = (f, done) => async () => { work = true; msg = ""; s.re(); try { await f(); work = false; msg = (typeof done === "function" ? done() : done) || ""; if (cfg.after) cfg.after(); } catch (e) { work = false; msg = say(e); link = !!(e && e.link); } if (open === s) s.re(); else if (msg) panel(msg); };
    const s = sheet(() => !st.on || st.out ? [el("h2", null, "Keep your plan safe, and the same everywhere"), el("p", null, "Sign in with Google once. Your plan, ticks and marks are then on every phone and laptop where you sign in, and they come back if this device is lost."), !st.code && el("p", { class: "n" }, "Accounts are for invited families. Open the family link you were given, or type its code here."), !st.code && el("input", { class: "in", "aria-label": "Family code", placeholder: "Family code", value: code, autocomplete: "off", oninput: (e) => { code = e.target.value.trim().toLowerCase(); } }), msg && el("p", { class: "m", role: "status" }, msg), link && B("Copy the address for Chrome", () => { navigator.clipboard.writeText(location.origin + location.pathname + (st.code ? "#family=" + st.code : "")).then(() => { msg = "Copied. Paste it in Chrome's address bar."; s.re(); }, () => {}); }), B(job ? "Signing you in…" : work ? "Opening Google…" : st.out ? "Sign in again" : "Sign in with Google", run(async () => { if (code) { st.code = code; keep(); } if (!st.code && !st.on) throw { plain: "Type the family code first." }; await go("in"); }), "p", work), B("Not now", () => s.close(), "", !!job), el("p", null, el("a", { href: cfg.privacy, target: "_blank", rel: "noopener" }, "What is stored, and who can see it"))]
      : [el("h2", null, "Your account"), el("p", null, "Signed in as " + st.email + ". " + (st.at ? "Last synced " + when(st.at) + "." : "")), el("p", null, "Everything you do is saved here first and reaches your other devices by itself. Without internet it waits."), msg && el("p", { class: "m", role: "status" }, msg), B("Close", () => s.close(), "p"), B("Sign out on this device", () => { off(); s.close(); }, "", work), el("p", null, "Signing out keeps the plan on this device and in your account. Before deleting, Google asks who you are."), B(job ? "One moment…" : work ? "Opening Google…" : "Delete my account and the copy in it", run(() => go("erase")), "", work)], () => { if (!work) s.close(); });
    s.wake = () => { if (work && !job) { work = false; s.re(); } }; // back from Google's page with the back button
    if (job) { const f = run(job, done0); f().finally(() => { job = null; if (open === s) s.re(); }); }
  }
  // a thin line at the top, only when something needs her
  function draw() { if (!cfg) return; const t = note; if (!t) { if (bar) bar.remove(); bar = null; return; } if (bar && bar.dataset.k === t && bar.isConnected) return; if (bar) bar.remove(); bar = el("div", { class: "gs b", "data-k": t, role: "status" }, el("span", null, t), B(st.out || !st.on ? "Sign in" : "Try again", () => st.out || !st.on ? panel() : round().catch(() => {}), "p")); document.body.prepend(bar); }
  const recall = () => { try { const o = JSON.parse(localStorage.getItem(LK)); if (o) st = { on: !!o.on, email: o.email, at: o.at, code: o.code }; } catch (e) {} };
  window.CADSYNC = { look: recall, merge, panel: () => panel(), off: () => { if (st.on) off(true); }, changed: () => push(1500), back, test: (email) => signIn(() => acc.testSignIn(email)), get invited() { return !!st.code || st.on; }, get state() { return { on: st.on && !st.out, email: st.email, at: st.at }; },
    join(code) { code = String(code || "").trim().toLowerCase(); if (!/^[a-z0-9-]{8,40}$/.test(code)) return false; if (!st.on) { st.code = code; keep(); } return true; }, // the link may be opened every day: it never touches a sign-in that is there
    init(c) { cfg = c; document.head.append(el("style", null, css)); last = ""; const first = st.on || st.code ? kv("readonly", (s) => s.get("account-base")).catch(() => null).then((b) => { base = b || null; }) : Promise.resolve(); first.then(async () => { if (note1) arrive(); else if (!st.on && st.code && await known()) await load().then(() => signIn(acc.current)).then(() => cfg.after && cfg.after(), () => {}); if (st.on) start().catch(() => {}); }).catch(() => {});
      addEventListener("pageshow", (e) => { if (e.persisted && open && open.wake) open.wake(); });
      addEventListener("online", () => { if (st.on) { if (!acc) start().catch(() => {}); else round().catch(() => {}); } }); document.addEventListener("visibilitychange", () => { if (!st.on || !acc) return; if (document.visibilityState === "hidden") { clearTimeout(tm); if (canon(cfg.read()) !== last) round().catch(() => {}); } else push(200); }); } };
  recall(); // before the first screen is drawn, so that it knows whether she is signed in
})();
