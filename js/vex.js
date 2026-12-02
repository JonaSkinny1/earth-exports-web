/* Earth Exports · Helion vault (optional in-world fiction).
   Click the Helion vault chip in the footer to open a code panel.
   Change the CODE constant below to set the accepted entry code.
   A correct code plays the existing Vex transmission reveal; a wrong
   code is denied in-world. Esc or Close dismisses. Unlocked state is
   stored in localStorage under STORAGE_KEY. Kid-safe. Photosensitivity:
   no flashes; the only repeating motion in the reveal is a slow scanline
   drift and <=2.5 position shifts per second. Reduced motion: calm card. */
(function () {
  "use strict";
  var CODE = "RINGHEART";
  var STORAGE_KEY = "ee-helion-vault";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var ov = null, timers = [], lastFocus = null, runs = 0;
  var api = window.__eeVex = {
    active: false,
    phase: "idle",
    runs: 0,
    trigger: function () { openPanel(); },
    dismiss: function () { closeAll(true); }
  };

  function norm(s) {
    return String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function prefersCalm() { return reduce.matches; }
  function isUnlocked() {
    try { return localStorage.getItem(STORAGE_KEY) === "unlocked"; } catch (e) { return false; }
  }
  function setUnlocked() {
    try { localStorage.setItem(STORAGE_KEY, "unlocked"); } catch (e) {}
  }
  function focusables(root) {
    return Array.prototype.slice.call(root.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )).filter(function (el) {
      return el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement;
    });
  }
  function trap(e) {
    if (!ov || e.key !== "Tab") return;
    var list = focusables(ov);
    if (!list.length) { e.preventDefault(); return; }
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function labelCrystal() {
    document.querySelectorAll(".helion-crystal").forEach(function (btn) {
      btn.setAttribute("aria-label", "Open the Helion vault");
      btn.setAttribute("title", "Helion vault");
      btn.setAttribute("aria-haspopup", "dialog");
    });
  }

  function removeOv() {
    var el = ov; ov = null;
    if (!el) return;
    el.classList.remove("in");
    el.classList.add("out");
    setTimeout(function () { if (el && el.parentNode) el.remove(); }, prefersCalm() ? 0 : 280);
  }

  function closeAll(early) {
    clearTimers();
    document.documentElement.classList.remove("vex-glitch", "vex-on", "hv-open");
    document.removeEventListener("keydown", onKey, true);
    removeOv();
    api.active = false;
    api.phase = "idle";
    if (early) api.early = true;
    if (lastFocus && document.contains(lastFocus) && lastFocus.focus) {
      lastFocus.focus({ preventScroll: true });
    }
    lastFocus = null;
  }

  function onKey(e) {
    if (!api.active) return;
    if (e.key === "Escape") { e.preventDefault(); closeAll(true); return; }
    trap(e);
  }

  function openPanel() {
    if (api.active && api.phase === "panel") {
      var input = ov && ov.querySelector("#hv-code");
      if (input) input.focus();
      return;
    }
    if (api.active) return;
    lastFocus = document.activeElement;
    api.active = true;
    api.phase = "panel";
    document.documentElement.classList.add("hv-open");
    ov = isUnlocked() ? buildUnlocked() : buildKeypad();
    document.body.appendChild(ov);
    document.addEventListener("keydown", onKey, true);
    requestAnimationFrame(function () { ov.classList.add("in"); });
    var focusFirst = ov.querySelector("#hv-code, .hv-replay, .hv-close");
    if (focusFirst) focusFirst.focus({ preventScroll: true });
  }

  function panelShell(inner, label) {
    var el = document.createElement("div");
    el.className = "hv-ov";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "hv-title");
    el.innerHTML =
      '<div class="hv-backdrop" data-hv-close="1"></div>' +
      '<div class="hv-panel">' +
        '<p class="hv-kicker">Cosmic Voyager · cargo bay</p>' +
        '<h2 id="hv-title">Helion vault</h2>' +
        inner +
        '<button type="button" class="hv-close">Close <kbd>Esc</kbd></button>' +
      '</div>';
    el.addEventListener("click", function (e) {
      if (e.target && e.target.getAttribute("data-hv-close")) closeAll(true);
    });
    el.querySelector(".hv-close").addEventListener("click", function () { closeAll(true); });
    return el;
  }

  function buildKeypad() {
    var el = panelShell(
      '<p class="hv-lead">Entry is by Manifest check only. The crystals are not for sale.</p>' +
      '<form class="hv-form" action="#" method="post">' +
        '<label class="hv-label" for="hv-code">Entry code</label>' +
        '<div class="hv-row">' +
          '<input id="hv-code" name="code" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="32" required="">' +
          '<button class="hv-submit" type="submit">Present code</button>' +
        '</div>' +
      '</form>' +
      '<p class="hv-msg" role="status" aria-live="assertive"></p>'
    );
    var form = el.querySelector(".hv-form");
    var input = el.querySelector("#hv-code");
    var msg = el.querySelector(".hv-msg");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = norm(input.value);
      if (!value) {
        msg.textContent = "No code presented. The vault stays locked.";
        msg.className = "hv-msg is-denied";
        input.focus();
        return;
      }
      if (value === norm(CODE)) {
        msg.textContent = "Channel opening…";
        msg.className = "hv-msg is-ok";
        setUnlocked();
        at(450, startReveal);
      } else {
        msg.textContent = "Access denied. The Manifest check held. The vault stays locked.";
        msg.className = "hv-msg is-denied";
        input.select();
        input.focus();
      }
    });
    return el;
  }

  function buildUnlocked() {
    var el = panelShell(
      '<p class="hv-lead">This device already presented the code. The vault itself stays locked.</p>' +
      '<p class="hv-msg" role="status">Manifest check already logged on this device.</p>' +
      '<button type="button" class="hv-replay">Replay the last channel</button>'
    );
    el.querySelector(".hv-replay").addEventListener("click", function () { startReveal(); });
    return el;
  }

  function buildReveal(calm) {
    var el = document.createElement("div");
    el.className = "vex-ov" + (calm ? " vex-calm" : "");
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-label", "Incoming transmission");
    el.innerHTML =
      '<div class="vex-scan" aria-hidden="true"></div>' +
      '<div class="vex-bar" aria-hidden="true"><span class="vex-dot"></span><span class="vex-bar-t">Signal intrusion · unregistered hull</span></div>' +
      '<div class="vex-card">' +
        '<div class="vex-head"><span class="vex-ch">CH-7 · incoming</span><span class="vex-q">video degraded</span></div>' +
        '<div class="vex-body">' +
          '<svg class="vex-face" viewBox="0 0 120 120" aria-hidden="true" focusable="false">' +
            '<rect x="6" y="6" width="108" height="108" rx="10" class="vf-bg"/>' +
            '<path class="vf-blob" d="M60 16 C82 16 96 32 96 52 C96 66 104 74 102 86 C100 98 86 104 74 100 C67 98 64 103 57 103 C46 103 42 96 31 98 C20 100 15 90 18 79 C21 70 21 64 21 54 C21 31 36 16 60 16 Z"/>' +
            '<path class="vf-shine" d="M35 41 C40 30 50 25 60 25"/>' +
            '<ellipse class="vf-spot" cx="47" cy="57" rx="6.5" ry="8"/><ellipse class="vf-spot" cx="73" cy="57" rx="6.5" ry="8"/>' +
          '</svg>' +
          '<div class="vex-text">' +
            '<p class="vex-who">VEX <span>· Mimic collector, not cleared</span></p>' +
            '<p class="vex-line" aria-hidden="true"></p>' +
            '<p class="vex-sub">He wants the Helion crystals. The Manifest says no.</p>' +
          '</div>' +
        '</div>' +
        '<p class="vex-cut" aria-hidden="true">Transmission cut by the bridge</p>' +
      '</div>' +
      '<div class="vex-ok" aria-hidden="true"><span class="vex-ok-dot"></span>Systems nominal · Helion vault still locked</div>' +
      '<button type="button" class="vex-close">Close <kbd>Esc</kbd></button>' +
      '<p class="sr-only vex-live" aria-live="assertive"></p>';
    el.querySelector(".vex-close").addEventListener("click", function () { closeAll(true); });
    return el;
  }

  function typeLine(el, text, ms) {
    var i = 0, step = Math.max(40, Math.floor(ms / text.length));
    (function tick() { el.textContent = text.slice(0, ++i); if (i < text.length) at(step, tick); })();
  }

  function startReveal() {
    clearTimers();
    if (ov) { ov.remove(); ov = null; }
    document.documentElement.classList.remove("hv-open");
    document.documentElement.classList.add("vex-on");
    var calm = prefersCalm();
    api.active = true;
    lastFocus = lastFocus || document.activeElement;
    ov = buildReveal(calm);
    document.body.appendChild(ov);
    var live = ov.querySelector(".vex-live"), line = ov.querySelector(".vex-line");
    ov.querySelector(".vex-close").focus({ preventScroll: true });
    requestAnimationFrame(function () { ov.classList.add("in"); });
    live.textContent = "Incoming transmission from Vex: Where's my crystals? The bridge cuts the channel.";
    function phase(p) { api.phase = p; if (ov) ov.setAttribute("data-phase", p); }
    if (calm) {
      phase("vex"); line.textContent = "“Where’s my crystals?”";
      at(3600, function () { phase("cut"); });
      at(4800, function () { phase("recover"); });
      at(6200, function () { closeAll(false); });
      return;
    }
    phase("glitch");
    document.documentElement.classList.add("vex-glitch");
    at(1000, function () {
      document.documentElement.classList.remove("vex-glitch");
      phase("vex");
      typeLine(line, "“Where’s my crystals?”", 900);
    });
    at(3900, function () { phase("cut"); });
    at(5000, function () { phase("recover"); });
    at(6600, function () { closeAll(false); });
    if (window.__eeFeed && window.__eeFeed.push && !api.logged) {
      api.logged = true;
      window.__eeFeed.push(["CUSTOMS", "Unregistered hull hailed the lounge asking about crystals. Channel cut. Helion vault still locked."]);
    }
  }

  document.addEventListener("click", function (e) {
    var gem = e.target.closest && e.target.closest(".helion-crystal");
    if (!gem) return;
    e.preventDefault();
    gem.classList.remove("hc-ping"); void gem.offsetWidth; gem.classList.add("hc-ping");
    openPanel();
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", labelCrystal);
  } else {
    labelCrystal();
  }
})();
