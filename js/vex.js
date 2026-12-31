/* Earth Exports · Helion vault (optional in-world fiction).
   Click the Helion vault chip in the footer to open a code panel.
   The accepted code and the featured reward come from
   data/helion-vault.json, keyed by month (America/New_York, YYYY-MM).
   If the current month has no entry, the last issued month is used.
   Months marked proposal:true, if ever present, are never accepted at the door.
   A correct code plays the short Vex transmission, then opens the
   Vault archive. A wrong code is denied in-world. Esc or Close
   dismisses. Unlocked state is stored in localStorage (storageKey
   in the data file, default ee-helion-vault). The discount slot is
   shown only when discount.enabled is true. Kid-safe. Photosensitivity:
   no flashes; the only repeating motion in the reveal is a slow scanline
   drift and <=2.5 position shifts per second. Reduced motion: calm card. */
(function () {
  "use strict";
  var FALLBACK_CODE = "RINGHEART";
  var STORAGE_KEY = "ee-helion-vault";
  var cfg = null;
  var cfgReady = null;
  var acceptedCode = FALLBACK_CODE;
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

  function dataUrl() {
    var scripts = document.getElementsByTagName("script");
    var src = "";
    for (var i = 0; i < scripts.length; i++) {
      if (/vex\.js/.test(scripts[i].src || "")) { src = scripts[i].src; break; }
    }
    if (src) return src.replace(/js\/vex\.js(\?.*)?$/, "data/helion-vault.json");
    return "data/helion-vault.json";
  }

  function monthKey(d) {
    try {
      var parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/New_York", year: "numeric", month: "2-digit"
      }).formatToParts(d || new Date());
      var y = "", m = "";
      parts.forEach(function (p) {
        if (p.type === "year") y = p.value;
        if (p.type === "month") m = p.value;
      });
      if (y && m) return y + "-" + m;
    } catch (e) {}
    var x = d || new Date();
    return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0");
  }

  function pickMonth(data) {
    var months = (data && data.months) || {};
    var key = monthKey();
    var cur = months[key];
    if (cur && !cur.proposal) return { key: key, month: cur };
    var keys = Object.keys(months).filter(function (k) {
      return months[k] && !months[k].proposal;
    }).sort();
    var pick = "";
    keys.forEach(function (k) { if (k <= key) pick = k; });
    if (!pick && keys.length) pick = keys[keys.length - 1];
    if (pick) return { key: pick, month: months[pick] };
    return { key: "2026-12", month: { code: FALLBACK_CODE } };
  }

  function applyConfig(data) {
    cfg = data || cfg;
    if (data && data.storageKey) STORAGE_KEY = data.storageKey;
    var picked = pickMonth(cfg);
    acceptedCode = (picked.month && picked.month.code) || FALLBACK_CODE;
    api.month = picked.key;
    api.codeLoaded = true;
  }

  function loadConfig() {
    if (cfgReady) return cfgReady;
    cfgReady = fetch(dataUrl(), { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("vault-config");
      return r.json();
    }).then(function (data) {
      applyConfig(data);
      return data;
    }).catch(function () {
      applyConfig({ months: { "2026-12": { code: FALLBACK_CODE } } });
    });
    return cfgReady;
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
    if (api.phase === "archive" && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {
      var tabs = ov && ov.querySelectorAll(".va-tab");
      if (tabs && tabs.length && document.activeElement && document.activeElement.classList.contains("va-tab")) {
        e.preventDefault();
        var i = Array.prototype.indexOf.call(tabs, document.activeElement);
        if (e.key === "ArrowRight") i = (i + 1) % tabs.length;
        else i = (i - 1 + tabs.length) % tabs.length;
        selectTab(tabs[i].getAttribute("data-tab"), true);
      }
    }
    trap(e);
  }

  function openPanel() {
    if (api.active && (api.phase === "panel" || api.phase === "archive")) {
      var input = ov && ov.querySelector("#hv-code, .va-tab[aria-selected='true'], .hv-close");
      if (input) input.focus();
      return;
    }
    if (api.active) return;
    lastFocus = document.activeElement;
    api.active = true;
    api.phase = "panel";
    document.documentElement.classList.add("hv-open");
    document.addEventListener("keydown", onKey, true);
    function mount(el, phase) {
      ov = el;
      api.phase = phase;
      document.body.appendChild(ov);
      requestAnimationFrame(function () { ov.classList.add("in"); });
      var focusFirst = ov.querySelector("#hv-code, .va-tab[aria-selected='true'], .hv-close");
      if (focusFirst) focusFirst.focus({ preventScroll: true });
    }
    if (isUnlocked()) {
      loadConfig().then(function () {
        if (!api.active) return;
        mount(buildArchive(), "archive");
      });
    } else {
      mount(buildKeypad(), "panel");
    }
  }

  function panelShell(inner, title, extraClass) {
    var el = document.createElement("div");
    el.className = "hv-ov";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "hv-title");
    el.innerHTML =
      '<div class="hv-backdrop" data-hv-close="1"></div>' +
      '<div class="hv-panel' + (extraClass ? " " + extraClass : "") + '">' +
        '<p class="hv-kicker">Cosmic Voyager · cargo bay</p>' +
        '<h2 id="hv-title"></h2>' +
        inner +
        '<button type="button" class="hv-close">Close <kbd>Esc</kbd></button>' +
      '</div>';
    el.querySelector("#hv-title").textContent = title || "Helion vault";
    el.addEventListener("click", function (e) {
      if (e.target && e.target.getAttribute("data-hv-close")) closeAll(true);
    });
    el.querySelector(".hv-close").addEventListener("click", function () { closeAll(true); });
    return el;
  }

  function buildKeypad() {
    var el = panelShell(
      '<p class="hv-lead">Entry is by Manifest check only. The crystal is not for sale.</p>' +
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
      if (value === norm(acceptedCode)) {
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

  function redactNodes(str) {
    var frag = document.createDocumentFragment();
    String(str || "").split(/(\[\[[^\]]*\]\])/).forEach(function (part) {
      if (/^\[\[[^\]]*\]\]$/.test(part)) {
        var span = document.createElement("span");
        span.className = "va-redact";
        span.setAttribute("aria-label", "redacted");
        span.textContent = part.slice(2, -2) || "████████";
        frag.appendChild(span);
      } else if (part) {
        frag.appendChild(document.createTextNode(part));
      }
    });
    return frag;
  }

  function appendParagraphs(parent, lines) {
    (lines || []).forEach(function (line) {
      var p = document.createElement("p");
      p.appendChild(redactNodes(line));
      parent.appendChild(p);
    });
  }

  function fillDoc(article, entry) {
    if (entry.stamp) {
      var stamp = document.createElement("p");
      stamp.className = "va-stamp";
      stamp.textContent = entry.stamp;
      article.appendChild(stamp);
    }
    if (entry.title) {
      var h = document.createElement("h3");
      h.appendChild(redactNodes(entry.title));
      article.appendChild(h);
    }
    appendParagraphs(article, entry.body);
  }

  function discountBlock() {
    var d = cfg && cfg.discount;
    if (!d || !d.enabled || !d.code) return null;
    var ticket = document.createElement("aside");
    ticket.className = "va-discount";
    ticket.setAttribute("aria-label", "Shop code");
    var stamp = document.createElement("p");
    stamp.className = "va-stamp";
    stamp.textContent = "Shop code";
    ticket.appendChild(stamp);
    var code = document.createElement("p");
    code.className = "va-code";
    code.textContent = d.code;
    ticket.appendChild(code);
    if (d.label) {
      var lab = document.createElement("p");
      lab.textContent = d.label;
      ticket.appendChild(lab);
    }
    return ticket;
  }

  function selectTab(id, focusTab) {
    if (!ov) return;
    ov.querySelectorAll(".va-tab").forEach(function (tab) {
      var on = tab.getAttribute("data-tab") === id;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      if (on && focusTab) tab.focus();
    });
    ov.querySelectorAll(".va-panel-page").forEach(function (page) {
      var on = page.getAttribute("data-tab") === id;
      page.hidden = !on;
    });
  }

  function buildArchive() {
    var archive = (cfg && cfg.archive) || {};
    var mount = document.createElement("div");
    mount.className = "va-body";

    var lead = document.createElement("p");
    lead.className = "hv-lead";
    lead.textContent = archive.lead || "This device already presented the code. The vault itself stays locked.";
    mount.appendChild(lead);

    var intro = archive.intro || {
      stamp: "Channel log · CH-7",
      title: "Vex transmission",
      body: ["He asked after the Helion crystal. The Manifest says no. The vault stays locked."],
      replay: "Replay the transmission"
    };
    var introEl = document.createElement("article");
    introEl.className = "va-doc va-intro";
    fillDoc(introEl, intro);
    var replay = document.createElement("button");
    replay.type = "button";
    replay.className = "hv-replay";
    replay.textContent = intro.replay || "Replay the transmission";
    introEl.appendChild(replay);
    mount.appendChild(introEl);

    var ticket = discountBlock();
    if (ticket) mount.appendChild(ticket);

    var tabs = archive.tabs || [];
    if (tabs.length) {
      var list = document.createElement("div");
      list.className = "va-tabs";
      list.setAttribute("role", "tablist");
      list.setAttribute("aria-label", "Vault archive sections");
      tabs.forEach(function (tab, i) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "va-tab";
        btn.id = "va-tab-" + tab.id;
        btn.setAttribute("role", "tab");
        btn.setAttribute("data-tab", tab.id);
        btn.setAttribute("aria-controls", "va-page-" + tab.id);
        btn.setAttribute("aria-selected", i === 0 ? "true" : "false");
        btn.tabIndex = i === 0 ? 0 : -1;
        btn.textContent = tab.label;
        btn.addEventListener("click", function () { selectTab(tab.id, false); });
        list.appendChild(btn);
      });
      mount.appendChild(list);
      tabs.forEach(function (tab, i) {
        var page = document.createElement("div");
        page.className = "va-panel-page";
        page.id = "va-page-" + tab.id;
        page.setAttribute("role", "tabpanel");
        page.setAttribute("data-tab", tab.id);
        page.setAttribute("aria-labelledby", "va-tab-" + tab.id);
        if (i !== 0) page.hidden = true;
        (tab.entries || []).forEach(function (entry) {
          var doc = document.createElement("article");
          doc.className = "va-doc";
          fillDoc(doc, entry);
          page.appendChild(doc);
        });
        mount.appendChild(page);
      });
    }

    var holder = document.createElement("div");
    holder.appendChild(mount);
    var el = panelShell(holder.innerHTML, archive.title || "Vault archive", "va-shell");
    var replayBtn = el.querySelector(".hv-replay");
    if (replayBtn) replayBtn.addEventListener("click", function () { startReveal(); });
    el.querySelectorAll(".va-tab").forEach(function (btn) {
      btn.addEventListener("click", function () { selectTab(btn.getAttribute("data-tab"), false); });
    });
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
            '<p class="vex-sub">He wants the Helion crystal. The Manifest says no.</p>' +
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

  function openArchiveFromReveal() {
    clearTimers();
    document.documentElement.classList.remove("vex-glitch", "vex-on");
    if (ov) { ov.remove(); ov = null; }
    api.active = true;
    api.phase = "archive";
    document.documentElement.classList.add("hv-open");
    document.removeEventListener("keydown", onKey, true);
    document.addEventListener("keydown", onKey, true);
    loadConfig().then(function () {
      if (!api.active || api.phase !== "archive") return;
      ov = buildArchive();
      document.body.appendChild(ov);
      requestAnimationFrame(function () { ov.classList.add("in"); });
      var focusFirst = ov.querySelector(".va-tab[aria-selected='true'], .hv-close");
      if (focusFirst) focusFirst.focus({ preventScroll: true });
    });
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
    live.textContent = "Incoming transmission from Vex: Where's my crystal? The bridge cuts the channel.";
    function phase(p) { api.phase = p; if (ov) ov.setAttribute("data-phase", p); }
    if (calm) {
      phase("vex"); line.textContent = "“Where’s my crystal?”";
      at(3600, function () { phase("cut"); });
      at(4800, function () { phase("recover"); });
      at(6200, openArchiveFromReveal);
      return;
    }
    phase("glitch");
    document.documentElement.classList.add("vex-glitch");
    at(1000, function () {
      document.documentElement.classList.remove("vex-glitch");
      phase("vex");
      typeLine(line, "“Where’s my crystal?”", 900);
    });
    at(3900, function () { phase("cut"); });
    at(5000, function () { phase("recover"); });
    at(6600, openArchiveFromReveal);
    if (window.__eeFeed && window.__eeFeed.push && !api.logged) {
      api.logged = true;
      window.__eeFeed.push(["CUSTOMS", "Unregistered hull hailed the outpost asking about the Helion crystal. Channel cut. Helion vault still locked."]);
    }
  }

  document.addEventListener("click", function (e) {
    var gem = e.target.closest && e.target.closest(".helion-crystal");
    if (!gem) return;
    e.preventDefault();
    gem.classList.remove("hc-ping"); void gem.offsetWidth; gem.classList.add("hc-ping");
    openPanel();
  });

  function boot() {
    labelCrystal();
    loadConfig();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
