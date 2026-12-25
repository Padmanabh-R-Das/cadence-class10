// Reading aloud. A page inside the Gemini phone app often has no voice of its own, so it hands its words to Cadence,
// which runs in the phone's browser and does have one. Nothing is sent anywhere: the words travel inside the link.
(function (g) {
  const synth = () => g.speechSynthesis && g.SpeechSynthesisUtterance ? g.speechSynthesis : null;
  const clean = (t) => String(t || "").replace(/```[\s\S]*?```/g, " ").replace(/[*_#`>|~]+/g, " ").replace(/https?:\/\/\S+/g, " ").replace(/[ \t]+/g, " ").trim();
  // {i, s:[one script per step], t} from a link, or plain text cut into short parts
  function parse(x) {
    x = String(x || ""); let o = null; try { o = JSON.parse(x); } catch (e) {}
    if (o && !Array.isArray(o) && Array.isArray(o.s)) { const s = o.s.map((x) => typeof x === "string" ? x : Object.values(x || {}).filter((v) => typeof v === "string").sort((a, b) => b.length - a.length)[0] || "").map(clean).filter(Boolean).slice(0, 80).map((t) => t.slice(0, 3000)); return s.length ? { s, i: Math.max(0, Math.min(s.length - 1, +o.i || 0)), t: clean(o.t).slice(0, 80), steps: true } : null; }
    const s = []; clean(x).slice(0, 30000).split(/\n+/).map((l) => l.trim()).filter((l) => /[\p{L}\p{N}]/u.test(l)).forEach((l) => { const c = s[s.length - 1]; if (c && c.length + l.length < 260) s[s.length - 1] = c + (/[.!?।:;,]$/.test(c) ? " " : ". ") + l; else s.push(l); });
    return s.length ? { s, i: 0, t: "", steps: false } : null;
  }
  // short pieces: long ones are cut off by some phones
  const pieces = (t) => (t.match(/[^.!?।]+[.!?।]*\s*/g) || [t]).flatMap((p) => p.length < 200 ? [p] : p.match(/.{1,180}(?:[\s,;]|$)/g) || [p]).map((p) => p.trim()).filter((p) => /[\p{L}\p{N}]/u.test(p));
  const hindi = (t) => (t.match(/[\u0900-\u097f]/g) || []).length > t.length * .25;
  const RANK = [/natural|neural/i, /^(?!Microsoft).*en[-_]IN/i, /Google UK English Female/i, /^Google/i, /en[-_]IN/i];
  const voices = (hi) => { const S = synth(); return S ? S.getVoices().filter((v) => hi ? /^hi/i.test(v.lang) : /^en/i.test(v.lang)) : []; };
  const best = (hi, name) => { const V = voices(hi); return V.find((v) => v.name === name) || RANK.map((r) => V.find((v) => r.test(v.name + " " + v.lang))).find(Boolean) || V[0] || null; };
  // one reader at a time. on(state) is called with ready, starting, speaking, paused, done or novoice
  function reader(doc, on, opt) {
    let i = doc.i, k = 0, run = 0, st = "ready", lock = null, watch = 0;
    const S = synth(), tell = (x) => { st = x; on(x); }, hold = async (y) => { try { if (y && !lock && g.navigator.wakeLock) lock = await g.navigator.wakeLock.request("screen"); else if (!y && lock) { const l = lock; lock = null; await l.release(); } } catch (e) {} };
    const halt = () => { run++; clearTimeout(watch); if (S) S.cancel(); };
    function go() {
      halt(); if (!S) return tell("novoice"); const me = run, P = pieces(doc.s[i]); if (k >= P.length) k = 0; const hi = hindi(doc.s[i]), v = best(hi, opt.voice); let heard = false;
      const next = () => { if (me !== run) return; if (k >= P.length) { k = 0; if (opt.all && i < doc.s.length - 1) { i++; tell("speaking"); return void setTimeout(() => me === run && go(), 350); } hold(false); return tell("done"); }
        const u = new g.SpeechSynthesisUtterance(P[k]); if (v) u.voice = v; u.lang = v ? v.lang.replace("_", "-") : hi ? "hi-IN" : "en-IN"; u.rate = opt.rate; u.onstart = () => { if (me !== run) return; heard = true; if (st !== "speaking") tell("speaking"); };
        u.onend = () => { if (me !== run) return; heard = true; k++; setTimeout(next, 90); }; u.onerror = (e) => { if (me !== run || e.error === "canceled" || e.error === "interrupted") return; hold(false); tell(e.error === "not-allowed" ? "ready" : "novoice"); }; go.u = u; S.speak(u); };
      tell("starting"); hold(true); watch = setTimeout(() => { if (me === run && !heard) { halt(); hold(false); tell("novoice"); } }, 6000); setTimeout(next, 30);
    }
    return { get i() { return i; }, get state() { return st; }, play: go, pause() { halt(); hold(false); tell("paused"); }, to(n) { const was = st === "speaking" || st === "starting"; i = Math.max(0, Math.min(doc.s.length - 1, n)); k = 0; if (was) go(); else { halt(); tell("ready"); } }, again() { if (st === "speaking" || st === "starting") go(); }, stop() { halt(); hold(false); st = "ready"; } };
  }
  const link = (base, o) => base + "#say=" + encodeURIComponent(JSON.stringify(o));
  g.CAD_SPEAK = { parse, pieces, hindi, voices, best, reader, link, has: () => !!synth() };
  if (typeof module !== "undefined") module.exports = g.CAD_SPEAK;
})(typeof window !== "undefined" ? window : globalThis);
