// ALBA scroll film: a calm arrival. A pinned canvas scrubbed by scroll, one rAF loop, a 4K still at each of the three holds.
// Timeline: hold 1 (street door), clip k1 (the door opens, into reception), hold 2, clip k2 (down the corridor), hold 3 (treatment room).
(function () {
  const F = window.FILM, I = window.I18N, html = document.documentElement;
  const root = document.getElementById("film"), stage = document.getElementById("stage");
  const cv = document.getElementById("frames"), ctx = cv.getContext("2d", { alpha: false });
  const stills = [...root.querySelectorAll(".still")], texts = [...root.querySelectorAll(".stxt")];
  const holdCta = document.getElementById("holdCta");
  const N = F.frames, CL = ["k1", "k2"];
  const portrait = matchMedia("(max-aspect-ratio: 1/1)");
  let kind = portrait.matches ? "m" : "d";
  // frames live in sprite atlases: 8 frames per webp (4 x 2), 16 requests per clip
  const PER = 8, COLS = 4, NA = Math.ceil(N / PER), FW = { d: 1920, m: 608 }, FH = 1080;
  const store = { d: { k1: [], k2: [] }, m: { k1: [], k2: [] } };
  const pad = (n) => String(n).padStart(3, "0");
  const url = (k, c, a) => `film/${k}/${c}_a${String(a).padStart(2, "0")}.webp`;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ss = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

  // ---------- loading: k1 first (drives the 0-100 loader), then the stills and k2 in idle time; after window.load ----------
  const ldN = document.getElementById("ldN"), ldBar = document.getElementById("ldBar"), loader = document.getElementById("loader");
  let queue = [], active = 0, gen = 0, k1Done = 0, p2kind = "", started = false;
  function load(k, c, a, tries = 0) {
    return new Promise((res) => {
      const im = new Image(); im.decoding = "async"; im.src = url(k, c, a) + (tries ? "?r=" + tries : "");
      const ok = () => { store[k][c][a] = im; res(true); };
      const fail = () => (tries < 6 ? setTimeout(() => load(k, c, a, tries + 1).then(res), 800 * (tries + 1)) : res(false)); // a transient 503 gets retried
      im.decode ? im.decode().then(ok, () => (im.complete && im.naturalWidth ? ok() : fail())) : ((im.onload = ok), (im.onerror = fail));
    });
  }
  function pump() {
    const g = gen;
    while (active < 4 && queue.length) {
      const q = queue.splice(nextIdx(), 1)[0];
      if (store[q.k][q.c][q.a]) continue;
      active++;
      load(q.k, q.c, q.a).then(() => {
        active--; if (g !== gen) return;
        if (q.c === "k1" && q.k === kind) { k1Done++; progress(); }
        lastKey = ""; pump();
      });
    }
  }
  // pick the atlas the playhead needs next: the frames just ahead of it in the scroll direction first, so a visitor who
  // scrolls before the download ends never waits on a frozen frame (the next clip's atlases are queued from the start)
  let dir = 1;
  function need() {
    if (sy < 0) return 0;
    const cur = locate(sy);
    if (cur.hold) return cur.hold === 1 ? 0 : cur.hold === 2 ? NA - 0.5 : 2 * NA - 1;
    return (cur.clip - 1) * NA + ((ss(cur.p) * (N - 1)) / PER);
  }
  function nextIdx() {
    const g0 = need();
    let bi = 0, bs = 1e9;
    queue.forEach((q, i) => {
      if (q.k !== kind) return;
      const d = ((q.c === "k1" ? 0 : NA) + q.a - g0) * dir;
      const sc = d >= -1 ? d : 40 - d;
      if (sc < bs) { bs = sc; bi = i; }
    });
    return bi;
  }
  function progress() {
    const p = Math.min(100, Math.round((k1Done / NA) * 100));
    ldN.textContent = pad(p); ldBar.style.width = p + "%";
    if (p >= 100 && p2kind !== kind) {
      p2kind = kind; loader.classList.add("done");
      (window.requestIdleCallback || ((fn) => setTimeout(fn, 200)))(() => phase2(), { timeout: 1200 });
    }
  }
  function phase1() {
    if (!started) return;
    gen++; queue = []; k1Done = 0;
    // the hold frames first (1 and the last), then every atlas in order
    const order = [0, NA - 1, ...Array.from({ length: NA }, (_, i) => i).filter((i) => i && i !== NA - 1)];
    for (const a of order) { if (store[kind].k1[a]) k1Done++; else queue.push({ k: kind, c: "k1", a }); }
    for (let a = 0; a < NA; a++) if (!store[kind].k2[a]) queue.push({ k: kind, c: "k2", a });
    progress(); pump();
  }
  function phase2() {
    loadStills(); loopSrc(true);
    pump();
  }

  // ---------- the 4K stills (d1 is in the HTML for LCP; d2 and d3 are set once k1 has loaded) ----------
  let stillsSet = false;
  function loadStills() {
    stillsSet = true;
    stills.forEach((p, i) => {
      if (i === 0) return;
      const n = i + 1, im = p.querySelector("img");
      im.srcset = kind === "m" ? `img/d${n}-m720.webp 720w, img/d${n}-m1215.webp 1215w` : `img/d${n}-1920.webp 1920w, img/d${n}-3840.webp 3840w`;
      im.src = kind === "m" ? `img/d${n}-m1215.webp` : `img/d${n}-1920.webp`;
    });
    placeBox();
  }

  // ---------- living loops: each hold plays a seamless muted loop over its still (the still stays as poster / fallback) ----------
  // h1 is a AI video loop of the street-door still; h2/h3 are eased ping-pongs over the last ~2 s of the clip that arrives there,
  // so they open on exactly the frame the scrub stopped on and the crossfade has no jump.
  const loops = stills.map((p, i) => {
    const v = document.createElement("video");
    v.className = "loop"; v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("aria-hidden", "true"); v.preload = i === 0 ? "auto" : "none";
    v.addEventListener("playing", () => v.classList.add("live"));
    v.addEventListener("pause", () => v.classList.remove("live"));
    p.appendChild(v);
    return v;
  });
  function loopSrc(all) {
    loops.forEach((v, i) => {
      // hold 1 (the hero) plays the whole film as one continuous video: street door → reception → corridor → treatment room, looping back
      const src = i === 0 ? `film/loop/hero-${kind}.mp4?v=1` : `film/loop/h${i + 1}-${kind}.mp4`;
      if (i === 0) { v.dataset.hero = "1"; v.poster = `film/loop/hero-${kind}.jpg`; }
      if (v.dataset.src !== src) { v.dataset.src = src; v.classList.remove("live"); v.src = src; }
      if (all) v.preload = "auto";
    });
  }
  let liveK = 0;
  function playLoop(k) {
    if (k === liveK) return;
    liveK = k;
    loops.forEach((v, i) => {
      if (i + 1 === k) { try { v.currentTime = 0; } catch (e) {} const pr = v.play(); if (pr) pr.catch(() => {}); }
      else if (!v.paused) v.pause();
    });
  }

  // ---------- the picture box: 16:9 cover (desktop) or 9:16 cover (phone); stills and frames share it ----------
  let vw = 0, vh = 0, dpr = 1, box = { x: 0, y: 0, w: 1, h: 1 }, lastKey = "";
  function placeBox() {
    const ar = kind === "m" ? 9 / 16 : 16 / 9;
    const w = Math.max(vw, vh * ar), h = w / ar;
    box = { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
    stills.forEach((p) => {
      Object.assign(p.style, { left: box.x + "px", top: box.y + "px", width: box.w + "px", height: box.h + "px", right: "auto", bottom: "auto" }); // right: auto, or RTL ignores left
      p.querySelector("img").sizes = Math.round(box.w) + "px";
      p.querySelectorAll("source").forEach((s) => (s.sizes = Math.round(box.w) + "px"));
    });
  }
  function size() {
    vw = stage.clientWidth; vh = stage.clientHeight;
    dpr = Math.min(window.devicePixelRatio || 1, kind === "m" ? 3 : 2);
    cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#F4EFE7"; ctx.fillRect(0, 0, cv.width, cv.height);
    lastKey = ""; placeBox(); layout();
  }
  // the frame itself if its atlas is in, else the nearest frame whose atlas is (or the other clip's touching frame)
  function nearest(c, f) {
    const A = store[kind][c], at = (x) => A[((x - 1) / PER) | 0];
    for (let d = 0; d < N; d++) { if (f - d >= 1 && at(f - d)) return [c, f - d]; if (f + d <= N && at(f + d)) return [c, f + d]; }
    if (c === "k2" && store[kind].k1[NA - 1]) return ["k1", N];
    return null;
  }
  function draw(c, f) {
    const hit = nearest(c, f); if (!hit) return;
    const [cc, ff] = hit, key = kind + cc + ff + "_" + vw + "x" + vh;
    if (key === lastKey) return;
    lastKey = key;
    const im = store[kind][cc][((ff - 1) / PER) | 0], j = (ff - 1) % PER, fw = FW[kind];
    ctx.drawImage(im, (j % COLS) * fw, ((j / COLS) | 0) * FH, fw, FH, box.x * dpr, box.y * dpr, box.w * dpr, box.h * dpr);
  }

  // ---------- timeline ----------
  let total = 1, holdPx = 1, clipPx = 1, top0 = 0;
  function layout() {
    top0 = root.getBoundingClientRect().top + window.scrollY;
    total = Math.max(1, root.offsetHeight - vh);
    holdPx = F.hold[kind] * vh; clipPx = Math.max(1, (total - 3 * holdPx) / 2);
    placeDots();
  }
  const holdStart = (k) => (k - 1) * (holdPx + clipPx);
  function locate(y) {
    let r = clamp(y, 0, total);
    for (let k = 1; k <= 3; k++) {
      if (r < holdPx || k === 3) return { hold: k, clip: 0, p: 0 };
      r -= holdPx;
      if (r < clipPx) return { hold: 0, clip: k, p: r / clipPx };
      r -= clipPx;
    }
  }

  // ---------- stage indicator: a thin line on the inline-end edge with 3 dots that jump to each hold ----------
  const dotsOl = root.querySelector(".dots ol"), railFill = document.getElementById("railFill");
  dotsOl.innerHTML = [1, 2, 3].map((k) => `<li><button type="button" data-k="${k}" aria-label="${I.t("stageN", { n: k, t: I.t("s" + k) }).replace(/"/g, "&quot;")}"></button></li>`).join("");
  const dotBtns = [...dotsOl.querySelectorAll("button")];
  function placeDots() {
    const h = dotsOl.clientHeight - 24;
    dotBtns.forEach((b, i) => { b.parentNode.style.top = 12 + ((holdStart(i + 1) + holdPx / 2) / total) * h + "px"; });
  }
  dotsOl.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    window.scrollTo({ top: top0 + holdStart(+b.dataset.k) + holdPx / 2, behavior: "smooth" });
  });

  // ---------- one rAF loop ----------
  let sy = -1, shownHold = -1, running = false;
  function setHold(k) {
    if (k === shownHold) return;
    shownHold = k; stage.classList.toggle("moving", k === 0);
    stills.forEach((p, i) => p.classList.toggle("on", i + 1 === k));
    playLoop(k);
    texts.forEach((x, i) => x.classList.toggle("on", i + 1 === k));
    holdCta.classList.toggle("on", k === 1);
    dotBtns.forEach((b, i) => (i + 1 === k ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
  }
  function render(y) {
    const cur = locate(y);
    let c, f;
    if (cur.hold) { c = cur.hold === 3 ? "k2" : "k1"; f = cur.hold === 1 ? 1 : N; setHold(cur.hold); }
    else { c = CL[cur.clip - 1]; f = 1 + Math.round(ss(cur.p) * (N - 1)); setHold(0); }
    draw(c, f);
    railFill.style.height = (clamp(y / total) * 100).toFixed(2) + "%";
  }
  // the playhead glides: time-based easing toward the scroll target, so a wheel notch becomes a short glide, never a jump
  let lt = 0;
  function frame(now) {
    if (!running) return;
    const target = window.scrollY - top0, dt = Math.min(64, lt ? now - lt : 16); lt = now;
    if (sy < 0) sy = target;
    if (Math.abs(target - sy) > 2) dir = target > sy ? 1 : -1;
    sy += (target - sy) * (1 - Math.exp(-dt / 110));
    if (Math.abs(target - sy) < 0.5) sy = target;
    render(sy);
    requestAnimationFrame(frame);
  }
  function start() { if (running || html.dataset.motion === "off") return; running = true; sy = -1; requestAnimationFrame(frame); }
  function stop() { running = false; lt = 0; loops.forEach((v) => v.pause()); liveK = 0; shownHold = -1; }
  new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? start() : stop())), { rootMargin: "200px 0px" }).observe(root);

  function init() {
    if (html.dataset.motion === "off") return;
    size(); loopSrc(false); phase1();
    shownHold = -1; render(window.scrollY - top0);
  }
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      if (html.dataset.motion === "off") return;
      const k = portrait.matches ? "m" : "d";
      if (k !== kind) { kind = k; lastKey = ""; liveK = 0; loopSrc(stillsSet); if (stillsSet) loadStills(); phase1(); }
      size(); shownHold = -1; render(window.scrollY - top0);
    }, 120);
  });
  // frames only after window.load, so the hero still (LCP) and the page come first
  function go() { started = true; if (html.dataset.motion !== "off") { layout(); phase1(); } }
  if (document.readyState === "complete") go(); else window.addEventListener("load", go);
  document.addEventListener("motionchange", () => { if (html.dataset.motion === "off") stop(); else { init(); start(); } });
  // test hook (read-only): where each hold and clip sits, for screenshots
  window.ALBA_FILM = { holds: () => [1, 2, 3].map((k) => ({ k, s: top0 + holdStart(k), len: holdPx })), clipPx: () => clipPx, ready: () => p2kind === kind && store[kind].k2.filter(Boolean).length === NA,
    segs: () => [1, 2, 3].map((k) => ({ t: "hold", k, s: top0 + holdStart(k), len: holdPx })),
    loops: () => loops.map((v) => ({ t: +v.currentTime.toFixed(2), paused: v.paused, live: v.classList.contains("live") })) };
  init();
})();
