// ALBA page behaviour: wording, header, motion switch, treatment cards + dialog, booking form.
(function () {
  const I = window.I18N, t = I.t, html = document.documentElement, $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  I.apply(); I.selects();
  document.title = t("title");
  document.querySelector('meta[name="description"]').content = t("desc");

  // ---------- header: transparent over the film, limestone after it; phone menu ----------
  const hdr = $("hdr"), film = $("film"), burger = $("burger"), nav = $("nav");
  function hdrState() { hdr.classList.toggle("solid", html.dataset.motion === "off" ? window.scrollY > 40 : film.getBoundingClientRect().bottom <= 72); }
  window.addEventListener("scroll", hdrState, { passive: true }); hdrState();
  function menu(open) { burger.setAttribute("aria-expanded", String(open)); nav.classList.toggle("open", open); hdr.classList.toggle("menu-open", open); burger.setAttribute("aria-label", t(open ? "close" : "menu")); }
  burger.onclick = () => menu(burger.getAttribute("aria-expanded") !== "true");
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) menu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { menu(false); burger.focus(); } });

  // ---------- motion switch (persisted; defaults to off under prefers-reduced-motion) ----------
  const mb = $("motionBtn");
  const seqCta = document.querySelector(".seq-cta");
  function motionUi() {
    mb.textContent = t(html.dataset.motion === "off" ? "motionOn" : "motionOff");
    // the text copy of the film is screen-reader only while the film runs: its link stays out of the tab order then
    if (html.dataset.motion === "off") seqCta.removeAttribute("tabindex"); else seqCta.tabIndex = -1;
  }
  mb.onclick = () => {
    html.dataset.motion = html.dataset.motion === "off" ? "on" : "off";
    try { localStorage.setItem("siteMotion", html.dataset.motion); } catch (e) {}
    motionUi(); hdrState(); document.dispatchEvent(new Event("motionchange"));
  };
  motionUi();

  // ---------- treatments ----------
  const money = new Intl.NumberFormat(I.locale, { style: "currency", currency: "ILS", maximumFractionDigits: 0 });
  let rows = window.TREATMENTS.slice();
  const L = (o) => (o && (o[I.lang] || o.en)) || "";
  const price = (r) => t("from", { p: money.format(r.price_from) }) + (r.slug === "crowns" ? " " + t("perTooth") : "");
  function renderCards() {
    // the first card (the check-up most people start with) is the featured one: wider, with one more line
    $("cards").innerHTML = rows.map((r, i) => `<li class="card${i === 0 ? " feat" : ""}">
        <h3>${esc(L(r.name))}</h3>
        <p class="card-line">${esc(L(r.line))}</p>${i === 0 ? `<p class="card-extra">${esc(t("cardExtra"))}</p><ul class="card-steps">${(((r.details && (r.details[I.lang] || r.details.en)) || []).map((x) => `<li>${esc(x)}</li>`).join(""))}</ul>` : ""}
        <p class="card-price"><bdi>${esc(price(r))}</bdi></p>
        <button class="card-more" type="button" data-slug="${esc(r.slug)}" aria-haspopup="dialog" aria-label="${esc(t("detailsAria", { n: L(r.name) }))}">${esc(t("details"))}</button>
      </li>`).join("");
    fillTreat();
  }
  function fillTreat() {
    const s = $("fTreat"), v = s.value;
    s.innerHTML = `<option value="">${esc(t("fTreatAny"))}</option>` + rows.map((r) => `<option value="${esc(r.slug)}">${esc(L(r.name))}</option>`).join("");
    if (v) s.value = v;
  }
  renderCards();

  // live rows from alba.treatments (public read of available rows); the data.js copy stays if the table is not there yet
  const DB = window.DB;
  fetch(`${DB.url}/rest/v1/treatments?select=*&available=eq.true&order=sort`, { headers: { apikey: DB.key, Authorization: "Bearer " + DB.key, "Accept-Profile": DB.schema } })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => { if (Array.isArray(d) && d.length) { rows = d; renderCards(); } })
    .catch(() => {});

  // ---------- olive line icons (one style, 1.5px stroke) ----------
  const TOOTH = "M8 3.5C5.5 3.5 3.5 5.3 3.5 8c0 2.6 1 4.2 1.6 6.6.6 2.4.9 6.4 2.5 6.4 1.5 0 1.7-3.7 2.6-5.5.5-.9 1.1-1.3 1.8-1.3s1.3.4 1.8 1.3c.9 1.8 1.1 5.5 2.6 5.5 1.6 0 1.9-4 2.5-6.4.6-2.4 1.6-4 1.6-6.6 0-2.7-2-4.5-4.5-4.5-1.7 0-2.6.9-4 .9s-2.3-.9-4-.9z";
  const tooth = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="${TOOTH}"/>`;
  const ICONS = {
    checkup: tooth(2, 2, 1.05) + `<circle cx="26.5" cy="9.5" r="3"/><path d="M24.4 11.6L19 17"/>`,
    aligners: `<path d="M5 9c0 10 5 16.5 11 16.5S27 19 27 9"/><path d="M9.5 9c0 7 2.9 12 6.5 12s6.5-5 6.5-12"/><path d="M6.6 16.2l3.9-1.6M9.6 21.4l3-2.6M16 25.5v-4.5M22.4 21.4l-3-2.6M25.4 16.2l-3.9-1.6"/>`,
    whitening: tooth(1, 6, 1.05) + `<path d="M26 2.5v3.5M26 10v3.5M20.5 8h3.5M28 8h3.5"/>`,
    fillings: tooth(4, 3, 1.0) + `<circle cx="16" cy="10.5" r="2.4"/>`,
    crowns: `<path d="M7 22.5L5.5 10l5.5 5 5-8 5 8 5.5-5L25 22.5z"/><path d="M7 27h18"/>`,
    children: tooth(0.5, 3, 1.0) + tooth(18, 12, 0.6),
  };
  const icon = (slug) => `<svg class="ico" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke">${(ICONS[slug] || ICONS.checkup).replace(/<(path|circle)/g, '<$1 vector-effect="non-scaling-stroke"')}</g></svg>`;

  // ---------- the dialog: aria-modal, focus trap, Esc, focus back to the card's button ----------
  const dlg = $("dlg");
  let opener = null, current = null;
  function openDlg(slug, btn) {
    const r = rows.find((x) => x.slug === slug); if (!r) return;
    current = r; opener = btn;
    $("dlgTitle").textContent = L(r.name);
    $("dlgLine").textContent = L(r.line);
    const steps = (r.details && (r.details[I.lang] || r.details.en)) || [];
    $("dlgSteps").innerHTML = steps.map((s) => `<li>${esc(s)}</li>`).join("");
    $("dlgVisits").textContent = L(r.visits);
    $("dlgPrice").innerHTML = `<bdi>${esc(price(r))}</bdi>`;
    const m = $("dlgMedia");
    m.className = "dlg-media" + (r.image ? " photo" : " icon");
    m.innerHTML = r.image
      ? `<img src="img/${esc(r.image)}-1920.webp" srcset="img/${esc(r.image)}-1920.webp 1920w, img/${esc(r.image)}-3840.webp 3840w" sizes="(max-width: 760px) 100vw, 480px" alt="${esc(r.slug === "aligners" ? t("alnAlt") : "")}" width="3840" height="2160" decoding="async" />`
      : icon(r.slug);
    dlg.showModal();
    html.classList.add("dlg-open");
    $("dlgClose").focus();
  }
  function focusables() { return [...dlg.querySelectorAll("button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])")].filter((el) => !el.disabled && el.offsetParent !== null); }
  dlg.addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const f = focusables(); if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  let afterClose = null;
  dlg.addEventListener("close", () => {
    html.classList.remove("dlg-open");
    const fn = afterClose; afterClose = null;
    if (fn) fn(); else if (opener) opener.focus();
  });
  $("dlgClose").onclick = () => dlg.close();
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // a click on the backdrop
  $("cards").addEventListener("click", (e) => { const b = e.target.closest(".card-more"); if (b) openDlg(b.dataset.slug, b); });
  $("dlgBook").onclick = () => {
    const slug = current && current.slug;
    afterClose = () => {
      $("fTreat").value = slug || "";
      $("book").scrollIntoView({ behavior: html.dataset.motion === "off" ? "auto" : "smooth", block: "start" });
      $("fTreat").focus({ preventScroll: true });
    };
    dlg.close();
  };

  // ---------- booking form → alba.appointments (anon insert only) ----------
  $("consentLabel").innerHTML = esc(t("fConsent")).replace("{privacy}", `<a href="privacy.html">${esc(t("privacyLink"))}</a>`);
  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  $("fDay").min = today.toISOString().slice(0, 10);
  const form = $("form"), st = $("fStatus");
  function fieldErr(input, errId, msg) { input.setAttribute("aria-invalid", msg ? "true" : "false"); $(errId).textContent = msg || ""; return !msg; }
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    st.textContent = ""; st.className = "status";
    const nameV = $("fName").value.trim(), email = $("fEmail").value.trim();
    const ok = [
      fieldErr($("fName"), "eName", nameV ? "" : t("fReq")),
      fieldErr($("fEmail"), "eEmail", !email ? t("fReq") : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? "" : t("fBadEmail")),
      fieldErr($("fConsent"), "eConsent", $("fConsent").checked ? "" : t("fNeedConsent")),
    ];
    if (ok.includes(false)) { form.querySelector('[aria-invalid="true"]').focus(); return; }
    const btn = $("fSend"); btn.disabled = true; btn.textContent = t("fSending");
    try {
      const r = await fetch(`${DB.url}/rest/v1/appointments`, {
        method: "POST",
        headers: { apikey: DB.key, Authorization: "Bearer " + DB.key, "Content-Profile": DB.schema, "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({
          name: nameV, email, treatment: $("fTreat").value || null, preferred_day: $("fDay").value || null,
          time_of_day: (form.querySelector('input[name="time"]:checked') || {}).value || null,
          note: $("fNote").value.trim() || null, consent: true, lang: I.lang,
        }),
      });
      if (!r.ok) throw new Error(r.status);
      form.reset(); st.textContent = t("fOk"); st.classList.add("ok");
    } catch (err) {
      st.textContent = t("fErr"); st.classList.add("bad");
    } finally { btn.disabled = false; btn.textContent = t("fSend"); }
  });
})();
