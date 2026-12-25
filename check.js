// Three quick questions after a task: the part that measures work shown, not time.
// Questions live in q/<subject>.json, one list per chapter. Everything here is pure: it gets the plan and the questions, and gives back data.
// S.q keeps one short text per question she has met: times asked | times right | last day | right that day (1 or 0) | first day it was right
(function (g) {
  const FILES = { ma: "ma", sc: "sc", ss: "ss", en: "en", hb: "hi", it: "it" }, fileOf = (ch) => FILES[String(ch).slice(0, 2)] || "";
  const bank = {}, on = {}; // what is loaded, and what is being loaded
  function load(name) { return bank[name] ? Promise.resolve(bank[name]) : on[name] || (on[name] = fetch("q/" + name + ".json").then((r) => { if (!r.ok) throw new Error("no questions"); return r.json(); }).then((j) => (bank[name] = j)).catch(() => { delete on[name]; return null; })); }
  const of = (ch) => (bank[fileOf(ch)] || {})[ch] || [];
  const need = (chs) => [...new Set(chs.map(fileOf).filter(Boolean))], ready = (chs) => Promise.all(need(chs).map(load));

  const seen = (S, id) => { const x = ((S.q || {})[id] || "").split("|"); return { n: +x[0] || 0, r: +x[1] || 0, d: x[2] || "", ok: x[3] === "1", first: x[4] || "" }; };
  function put(S, q, right, day) { const x = seen(S, q.i); S.q = S.q || {}; S.q[q.i] = [x.n + 1, x.r + (right ? 1 : 0), day, right ? 1 : 0, x.first || (right ? day : "")].join("|"); }
  const hash = (t) => { let n = 2166136261; for (const c of String(t)) n = Math.imul(n ^ c.codePointAt(0), 16777619) >>> 0; return n; };
  const gap = (a, b) => a && b ? Math.round((Date.parse(b) - Date.parse(a)) / 864e5) : 999;

  // Where one topic of a chapter stands: not asked yet, wrong last time, right, or sure (right on two different days)
  function topic(S, ch, k) {
    const L = of(ch).filter((q) => q.k === k).map((q) => seen(S, q.i)).filter((x) => x.n); if (!L.length) return "";
    const last = L.reduce((a, b) => (b.d > a.d || b.d === a.d && !b.ok ? b : a)); if (!last.ok) return "no";
    const days = new Set(L.filter((x) => x.ok).flatMap((x) => [x.d, x.first])); return days.size > 1 ? "sure" : "yes";
  }
  function chapter(S, ch) { const ks = [...new Set(of(ch).map((q) => q.k))].sort((a, b) => a - b), st = ks.map((k) => [k, topic(S, ch, k)]); return { topics: st, all: ks.length, asked: st.filter((x) => x[1]).length, sure: st.filter((x) => x[1] === "sure").length, yes: st.filter((x) => x[1] === "yes" || x[1] === "sure").length, no: st.filter((x) => x[1] === "no").map((x) => x[0]) }; }

  // Which questions: topics that went wrong come first, then topics never asked, then the longest ago. Levels follow the kind of work
  const LEVELS = { C: [1, 1, 2], L: [1, 2, 1], Q: [1, 1, 2], O: [2, 2, 3], P: [2, 1, 3], X: [2, 2, 3], V: [1, 2, 3], R: [1, 2, 3], Y: [2, 2, 3], T: [2, 3, 2] };
  function pick(S, chs, o) {
    o = o || {}; const day = o.day || "", n = o.n || 3, lv = LEVELS[o.stage] || LEVELS.V, bad = S.qbad || {}, out = [], ts = {}, cs = {};
    const pool = chs.flatMap((ch) => of(ch).map((q) => ({ ...q, ch }))).filter((q) => !bad[q.i] && !(o.min && q.l < o.min) && !(o.not || []).includes(q.i));
    const base = (q) => { const x = seen(S, q.i), t = topic(S, q.ch, q.k); let s = t === "no" ? 0 : t === "" ? 3 : t === "yes" ? 6 : 9; if (x.n) s += x.ok ? 8 - Math.min(6, gap(x.d, day) / 5) : gap(x.d, day) < 1 ? 4 : -1; if ((o.focus || []).includes(q.k)) s -= 4; return s + (hash(q.i + day) % 100) / 60; };
    const B = new Map(pool.map((q) => [q.i, base(q)]));
    while (out.length < n) {
      const want = lv[out.length % lv.length]; let best = null, bs = 1e9;
      for (const q of pool) { if (out.includes(q)) continue; const s = B.get(q.i) + Math.abs(q.l - want) * 2.2 + (ts[q.ch + q.k] || 0) * 5 + (cs[q.ch] || 0) * (chs.length > 1 ? 6 : 0); if (s < bs) { bs = s; best = q; } }
      if (!best) break; out.push(best); ts[best.ch + best.k] = (ts[best.ch + best.k] || 0) + 1; cs[best.ch] = (cs[best.ch] || 0) + 1;
    }
    return out.map((q) => ({ ...q, order: order(q, seen(S, q.i).n) }));
  }
  // the four options in another order each time she meets the question
  const order = (q, n) => q.t !== "mcq" ? null : [0, 1, 2, 3].map((j) => [hash(q.i + n + "o" + j), j]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

  // ── marking, as a kind and exact teacher would: units, spaces, fractions and signs written in any usual way
  function number(t) {
    t = String(t).trim().replace(/[−–]/g, "-").replace(/(\d),(?=\d{2,3}(\D|$))/g, "$1").replace(/(\d),(\d)/g, "$1.$2").replace(/^(rs\.?|₹|x ?=|y ?=|n ?=|=)\s*/i, "").trim();
    let m = t.match(/^(-?)\s*(\d+)\s+(\d+)\s*\/\s*(\d+)/); if (m && +m[4]) return (m[1] ? -1 : 1) * (+m[2] + m[3] / m[4]);
    m = t.match(/^(-?\d*\.?\d+)\s*\/\s*(-?\d*\.?\d+)/); if (m && +m[2]) return m[1] / m[2];
    m = t.match(/^[-+]?\d*\.?\d+(?:\s*[x×*]\s*10\s*\^?\s*([-+]?\d+)|e([-+]?\d+))?/i); if (!m) return null;
    const p = parseFloat(t), e = m[1] || m[2]; return isFinite(p) ? (m[1] ? p * Math.pow(10, +m[1]) : e ? Number(m[0]) : p) : null;
  }
  const plain = (t) => String(t).normalize("NFC").toLowerCase().replace(/\u093c/g, "").replace(/ँ/g, "ं").replace(/^(the|a|an) /, "").replace(/[\s.,;:'"’‘“”()\-_/।]/g, "");
  function near(a, b) { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i + 2) === b.slice(i + 2) && a[i] === b[i + 1] && a[i + 1] === b[i]; }
  /** true, false, or null when it can't be read (then she is asked again, not marked wrong) */
  function mark(q, a) {
    if (q.t === "mcq") return a === q.a;
    if (q.t === "num") { const v = number(a); return v == null ? null : Math.abs(v - q.a) <= Math.max(q.tol || 0, Math.abs(q.a) * 0.002, Math.abs(q.a * 100 - Math.round(q.a * 100)) > 1e-6 && Math.abs(q.a) > 0.1 ? 0.0051 : 1e-9); }
    const x = plain(a); if (!x) return null; return q.a.some((w) => { const y = plain(w); return x === y || y.length > 5 && near(x, y); });
  }
  const answer = (q) => q.t === "mcq" ? q.o[q.a] : q.t === "num" ? String(q.a).replace("-", "−") + (q.u ? (/^[°%]/.test(q.u) ? "" : " ") + q.u : "") : q.a[0];

  // {a/b} is a stacked fraction, ^{n} a power, _{n} an index, `x` a word of code: turned into parts that any page can draw
  function parts(t) {
    const out = [], s = String(t); let i = 0, w = ""; const end = (a) => { let d = 0; for (let j = a; j < s.length; j++) { if (s[j] === "{") d++; if (s[j] === "}" && !--d) return j; } return -1; }, flush = () => { if (w) out.push(w); w = ""; };
    while (i < s.length) {
      const c = s[i], b = c === "{" ? i : (c === "^" || c === "_") && s[i + 1] === "{" ? i + 1 : -1, e = b >= 0 ? end(b) : -1;
      if (e > 0) { const x = s.slice(b + 1, e); let d = 0, cut = -1; if (c === "{") for (let j = 0; j < x.length; j++) { if ("{(".includes(x[j])) d++; else if ("})".includes(x[j])) d--; else if (x[j] === "/" && !d) { cut = j; break; } }
        if (c !== "{") { flush(); out.push({ [c === "^" ? "sup" : "sub"]: parts(x) }); i = e + 1; continue; } if (cut > 0) { const no = (y) => /^\([^()]*\)$/.test(y) ? y.slice(1, -1) : y; flush(); out.push({ up: parts(no(x.slice(0, cut).trim())), down: parts(no(x.slice(cut + 1).trim())) }); i = e + 1; continue; } }
      if (c === "`") { const z = s.indexOf("`", i + 1); if (z > i) { flush(); out.push({ code: s.slice(i + 1, z) }); i = z + 1; continue; } }
      w += c; i++;
    }
    flush(); return out;
  }

  // What three answers say together. y: on its own. p: partly. n: not yet. Answers given faster than anyone can read are not counted
  function verdict(list) { const n = list.length, r = list.filter((x) => x.ok).length, t = list.map((x) => x.ms || 9e3).sort((a, b) => a - b)[Math.floor(n / 2)]; return { r, n, fast: n > 1 && t < 2500 && r < n, v: r === n ? "y" : r >= n * 2 / 3 - 1e-9 ? "y" : r > 0 ? "p" : "n" }; }

  const X = { load, ready, of, fileOf, seen, put, topic, chapter, pick, number, mark, answer, parts, verdict, bank };
  g.CADCHECK = X; if (typeof module !== "undefined") module.exports = X;
})(typeof window !== "undefined" ? window : globalThis);
