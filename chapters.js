// ALBA film stages: three plain sections (video + text), no scroll scrubbing. A thin line on the inline-end edge with
// 3 dots marks the stage on screen; a dot jumps to its stage; the line fills as the stages pass.
// Videos are run by vplay.js; the site's motion switch (motionchange) starts or stops them.
(function () {
  const I = window.I18N, html = document.documentElement;
  const root = document.getElementById("film");
  const lis = Array.prototype.slice.call(root.querySelectorAll(".seq > li"));
  const dotsOl = root.querySelector(".dots ol"), railFill = document.getElementById("railFill");
  dotsOl.innerHTML = lis.map((li, i) => `<li><button type="button" data-k="${i + 1}" aria-label="${I.t("stageN", { n: i + 1, t: I.t("s" + (i + 1)) }).replace(/"/g, "&quot;")}"></button></li>`).join("");
  const dotBtns = Array.prototype.slice.call(dotsOl.querySelectorAll("button"));
  dotBtns.forEach((b, i) => { b.parentNode.style.top = `calc(12px + (100% - 24px) * ${((i + 0.5) / lis.length).toFixed(4)})`; });
  dotsOl.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const li = lis[+b.dataset.k - 1];
    window.scrollTo({ top: li.getBoundingClientRect().top + window.scrollY, behavior: html.dataset.motion === "off" ? "auto" : "smooth" });
  });
  let cur = 0;
  function onScroll() {
    const r = root.getBoundingClientRect(), vh = window.innerHeight;
    railFill.style.height = (Math.max(0, Math.min(1, (vh * 0.5 - r.top) / Math.max(1, r.height))) * 100).toFixed(2) + "%";
    let k = 1;
    lis.forEach((li, i) => { if (li.getBoundingClientRect().top <= vh * 0.5) k = i + 1; });
    if (k !== cur) { cur = k; dotBtns.forEach((b, i) => (i + 1 === k ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"))); }
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  document.addEventListener("motionchange", () => { if (window.VPlay) window.VPlay.sync(); });
})();
