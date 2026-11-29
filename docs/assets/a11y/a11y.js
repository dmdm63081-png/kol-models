/*
  KOL's accessibility menu, as ion's (ion.co.il): a round button with the international accessibility symbol in the
  bottom-left corner opens a panel: bigger and smaller text, high contrast, grayscale, highlighted links, a readable
  font, stopping animations and films, a big cursor, text spacing and a focus highlight, plus reset and the
  accessibility statement. Each choice is a button that says whether it's on (aria-pressed). The choices stay in this
  browser and are applied before the page is drawn (this file loads in <head>). Esc or a click outside closes the
  panel and focus goes back to its button; it's never modal, so the page stays usable with it open.
*/
(function () {
  var KEY = "kol:a11y";
  var SWITCHES = ["contrast", "gray", "links", "font", "still", "cursor", "spacing", "focus"];
  var NONE = { text: 0, contrast: false, gray: false, links: false, font: false, still: false, cursor: false, spacing: false, focus: false };
  var SIZE = { "-1": 90, "0": 100, "1": 112, "2": 125, "3": 150 };
  var W = {
    title: "תפריט נגישות", close: "סגירה", bigger: "הגדלת טקסט", smaller: "הקטנת טקסט", size: "גודל הטקסט: {n}%",
    contrast: "ניגודיות גבוהה", gray: "גווני אפור", links: "הדגשת קישורים", font: "גופן קריא", still: "עצירת אנימציות",
    cursor: "סמן גדול", spacing: "ריווח טקסט", focus: "הדגשת מיקוד", reset: "איפוס הכול", statement: "הצהרת נגישות",
  };
  var root = document.documentElement;

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!raw || typeof raw !== "object") return Object.assign({}, NONE);
      var p = Object.assign({}, NONE);
      SWITCHES.forEach(function (k) { p[k] = raw[k] === true; });
      p.text = [-1, 0, 1, 2, 3].indexOf(Number(raw.text)) >= 0 ? Number(raw.text) : 0;
      return p;
    } catch (e) { return Object.assign({}, NONE); }
  }
  function apply(p, save) {
    [-1, 1, 2, 3].forEach(function (s) { root.classList.toggle("kol-a11y-text" + (s < 0 ? "-s" : s), p.text === s); });
    SWITCHES.forEach(function (k) { root.classList.toggle("kol-a11y-" + k, p[k]); });
    stillFilms(p.still);
    if (save) {
      try {
        if (p.text !== 0 || SWITCHES.some(function (k) { return p[k]; })) localStorage.setItem(KEY, JSON.stringify(p));
        else localStorage.removeItem(KEY);
      } catch (e) { /* private browsing: the choices last for this page */ }
    }
    document.dispatchEvent(new CustomEvent("kol:a11y", { detail: p }));
  }
  // "Stop animations" also stops the films that play by themselves (WCAG 2.2.2), and lets them play again when it's off.
  function stillFilms(on) {
    document.querySelectorAll("video[data-film]").forEach(function (v) {
      if (on) { if (!v.paused) v.dataset.wasPlaying = "1"; v.pause(); }
      else if (v.dataset.wasPlaying || v.dataset.wantsPlay) { delete v.dataset.wasPlaying; var q = v.play(); if (q && q.catch) q.catch(function () {}); }
    });
  }
  window.kolA11y = { load: load, still: function () { return root.classList.contains("kol-a11y-still") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); } };

  // Before the first paint: the classes only (the films are handled once the page is there).
  var prefs = load();
  [-1, 1, 2, 3].forEach(function (s) { root.classList.toggle("kol-a11y-text" + (s < 0 ? "-s" : s), prefs.text === s); });
  SWITCHES.forEach(function (k) { root.classList.toggle("kol-a11y-" + k, prefs[k]); });

  var ICON = {
    a11y: '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="13.5" stroke="currentColor" stroke-width="2.2"/><circle cx="16" cy="8.9" r="2.3" fill="currentColor"/><path d="M8.6 12.4c2.4.7 4.9 1 7.4 1s5-.3 7.4-1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M16 13.4v5.2m0 0-3.4 6.4m3.4-6.4 3.4 6.4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    bigger: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="1.8"/><path d="m15.5 15.5 4.5 4.5M8 10.5h5M10.5 8v5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    smaller: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" stroke="currentColor" stroke-width="1.8"/><path d="m15.5 15.5 4.5 4.5M8 10.5h5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    contrast: '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="12" stroke="currentColor" stroke-width="2"/><path d="M16 4a12 12 0 0 1 0 24Z" fill="currentColor"/></svg>',
    gray: '<svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M16 4c4.5 5.4 9 10.6 9 15.3A9 9 0 0 1 7 19.3C7 14.6 11.5 9.4 16 4Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16 28.3a9 9 0 0 1-9-9c0-2 .8-4.1 2.1-6.3H16Z" fill="currentColor"/></svg>',
    links: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    font: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m3 18 5-12 5 12M4.7 14h6.6M15 13.5a2.8 2.8 0 1 1 0 4.5 2.8 2.8 0 0 1 0-4.5Zm5.5-1.5V18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    still: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>',
    cursor: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 3v15l4.5-4.2L12.6 21l3-1.4-3-6.7H18Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    spacing: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    focus: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="8" y="8" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.8"/></svg>',
    reset: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6M4 4v4.6h4.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  function build() {
    var statement = document.documentElement.getAttribute("data-a11y-statement") || "accessibility.html";
    var tab = document.createElement("button");
    tab.type = "button";
    tab.className = "a11y-tab";
    tab.setAttribute("aria-label", W.title);
    tab.title = W.title;
    tab.setAttribute("aria-haspopup", "dialog");
    tab.setAttribute("aria-expanded", "false");
    tab.setAttribute("aria-controls", "a11y-panel");
    tab.innerHTML = ICON.a11y;

    var panel = document.createElement("div");
    panel.id = "a11y-panel";
    panel.className = "a11y-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "false");
    panel.setAttribute("aria-labelledby", "a11y-title");
    panel.setAttribute("dir", "rtl");
    panel.setAttribute("lang", "he");
    panel.hidden = true;
    var items = SWITCHES.map(function (k) { return '<button type="button" class="a11y-item" data-k="' + k + '" aria-pressed="false">' + ICON[k] + W[k] + "</button>"; }).join("");
    panel.innerHTML =
      '<div class="a11y-head"><h2 class="a11y-title" id="a11y-title">' + ICON.a11y + W.title + '</h2>' +
      '<button type="button" class="a11y-close" aria-label="' + W.close + '" title="' + W.close + '">' + ICON.x + "</button></div>" +
      '<div class="a11y-grid">' +
      '<button type="button" class="a11y-item" data-step="1">' + ICON.bigger + W.bigger + "</button>" +
      '<button type="button" class="a11y-item" data-step="-1">' + ICON.smaller + W.smaller + "</button>" +
      '<span class="a11y-size" aria-live="polite"></span>' + items + "</div>" +
      '<div class="a11y-foot"><button type="button" class="a11y-reset">' + ICON.reset + W.reset + "</button>" +
      '<a class="a11y-link" href="' + statement + '">' + W.statement + "</a></div>";
    document.body.appendChild(tab);
    document.body.appendChild(panel);

    function draw() {
      panel.querySelector(".a11y-size").textContent = W.size.replace("{n}", SIZE[String(prefs.text)]);
      panel.querySelector('[data-step="1"]').disabled = prefs.text >= 3;
      panel.querySelector('[data-step="-1"]').disabled = prefs.text <= -1;
      panel.querySelectorAll("[data-k]").forEach(function (b) { b.setAttribute("aria-pressed", String(prefs[b.dataset.k])); });
    }
    function set(next) { prefs = next; apply(prefs, true); draw(); }
    function open() {
      panel.hidden = false;
      tab.setAttribute("aria-expanded", "true");
      draw();
      panel.querySelector("button").focus();
    }
    function close(back) {
      if (panel.hidden) return;
      panel.hidden = true;
      tab.setAttribute("aria-expanded", "false");
      if (back) tab.focus();
    }
    tab.addEventListener("click", function () { if (panel.hidden) open(); else close(true); });
    panel.querySelector(".a11y-close").addEventListener("click", function () { close(true); });
    panel.querySelector(".a11y-reset").addEventListener("click", function () { set(Object.assign({}, NONE)); });
    panel.querySelectorAll("[data-step]").forEach(function (b) {
      b.addEventListener("click", function () { var t = Math.max(-1, Math.min(3, prefs.text + Number(b.dataset.step))); set(Object.assign({}, prefs, { text: t })); });
    });
    panel.querySelectorAll("[data-k]").forEach(function (b) {
      b.addEventListener("click", function () { var n = Object.assign({}, prefs); n[b.dataset.k] = !n[b.dataset.k]; set(n); });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(true); });
    document.addEventListener("pointerdown", function (e) { if (!panel.hidden && !panel.contains(e.target) && !tab.contains(e.target)) close(false); });
    apply(prefs, false);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
})();
