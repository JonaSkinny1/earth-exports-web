/* Earth Exports · Species Greeting (preview-home-revamp)
   Browser-local only: remembers which species a visitor looked at in localStorage on
   this device. No accounts, no cookies, nothing is sent anywhere. */
(function () {
  "use strict";

  var KEY = "ee-species-views-v1";
  var HIDE_KEY = "ee-species-greeting-hidden";
  var page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  var isHome = page === "" || page === "index.html";
  var isMall = page === "star-mall.html";

  var species = [];
  var byKey = {};

  function slugify(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } }
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) { /* private mode */ } }

  function readViews() {
    try {
      var v = JSON.parse(lsGet(KEY) || "{}");
      return v && typeof v === "object" ? v : {};
    } catch (e) { return {}; }
  }

  function resolve(key) {
    if (!key) return null;
    var k = slugify(key);
    return byKey[k] || null;
  }

  function record(key) {
    var s = resolve(key);
    if (!s) return;
    var views = readViews();
    var slug = s.cardSlug;
    var cur = views[slug] && typeof views[slug] === "object" ? views[slug] : { n: 0, t: 0 };
    cur.n = (cur.n || 0) + 1;
    cur.t = Date.now();
    views[slug] = cur;
    lsSet(KEY, JSON.stringify(views));
  }

  function topSpecies() {
    var views = readViews();
    var best = null;
    Object.keys(views).forEach(function (slug) {
      var s = resolve(slug);
      var v = views[slug];
      if (!s || !v || !v.n) return;
      if (!best || v.n > best.n || (v.n === best.n && (v.t || 0) > best.t)) {
        best = { s: s, n: v.n, t: v.t || 0 };
      }
    });
    return best;
  }

  function portrait(s) {
    return "images/id-heads/" + s.cardSlug + ".webp" + (s.cardSlug === "slagbacks" ? "?v=20261217-8legs" : "");
  }

  /* "The Hushed" / "The Kindled" already carry "The", so never print "The The ...". */
  function withThe(name) {
    name = String(name || "");
    return /^the\s/i.test(name) ? name : "The " + name;
  }
  function bareName(name) {
    return String(name || "").replace(/^the\s+/i, "");
  }

  function place(s) {
    if (s.bodyLabel && !/^no homeworld/i.test(s.bodyLabel)) return s.bodyLabel;
    if (s.mapLabel && !/^no homeworld/i.test(s.mapLabel)) return s.mapLabel;
    return "";
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function button(cls, label, onClick) {
    var b = el("button", cls, label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function link(cls, href, label) {
    var a = el("a", cls, label);
    a.href = href;
    return a;
  }

  /* ---------- Greeting banner ---------- */
  function renderGreeting() {
    var slot = document.querySelector("[data-greeting-slot]");
    if (!slot) return;
    slot.innerHTML = "";

    var params = new URLSearchParams(location.search);
    var preview = params.get("preview_species");
    var previewFirst = preview && /^(first|none|new)$/i.test(preview);
    var forced = preview && !previewFirst ? resolve(preview) : null;

    if (!forced && !previewFirst && ssGet(HIDE_KEY) === "1") return;

    var top = forced ? { s: forced, n: 0 } : (previewFirst ? null : topSpecies());

    /* Homepage: the hero owns the first screen. No first-visit onboarding box here;
       only returning visitors (or ?preview_species=...) get the trader greeting, below the hero. */
    if (isHome && !top) return;

    var box = el("aside", "sg");
    box.setAttribute("aria-label", "Outpost trader greeting");

    var pic = el("div", "sg-portrait");
    var img = document.createElement("img");
    img.decoding = "async";
    img.width = 92; img.height = 92;
    pic.appendChild(img);

    var body = el("div", "sg-body");
    var kicker = el("p", "sg-kicker");
    var title = el("p", "sg-title");
    var line = el("p", "sg-line");
    var actions = el("div", "sg-actions");

    if (top) {
      var s = top.s;
      box.classList.add("sg-returning");
      box.setAttribute("data-species", s.cardSlug);
      img.src = portrait(s);
      img.alt = s.name + " portrait";
      var where = place(s);
      kicker.textContent = "Outpost trader greeting · " + s.name + (where ? " of " + where : "");
      title.textContent = "Welcome back to the Trade Desk.";
      line.appendChild(document.createTextNode(withThe(s.name) + " trader kept your post warm. From their post: "));
      var em = el("em", null, "“" + (s.trade || s.mapLore || "") + "”");
      line.appendChild(em);
      actions.appendChild(link("sg-btn sg-primary", "star-mall.html#post-" + s.id, "Visit the " + bareName(s.name) + " post"));
      actions.appendChild(link("sg-btn", s.indexUrl || ("alien-index.html#" + s.id), "Alien Index entry"));
      actions.appendChild(button("sg-link", "Reset my greeting", function () {
        lsDel(KEY);
        ssDel(HIDE_KEY);
        if (preview) {
          params.delete("preview_species");
          var q = params.toString();
          history.replaceState(null, "", location.pathname + (q ? "?" + q : "") + location.hash);
        }
        renderGreeting();
      }));
    } else {
      box.classList.add("sg-first");
      pic.classList.add("sg-seal");
      img.src = "assets/logos/ee-web-seal.svg";
      img.alt = "";
      kicker.textContent = "Ohio Outpost // Sol-3 · Trade Desk";
      title.textContent = "Welcome, traveler. The Trade Desk is glad you docked.";
      line.textContent = "Browse the species and their trading posts. Next time you visit, the trader you’ve looked at most will be here to greet you.";
      var picks = el("div", "sg-picks");
      ["ventkin", "slagbacks", "red-watchers", "mimics"].forEach(function (slug) {
        var s = resolve(slug);
        if (!s) return;
        var a = link("sg-pick", s.indexUrl || ("alien-index.html#" + s.id));
        a.setAttribute("data-species", s.cardSlug);
        var pi = document.createElement("img");
        pi.src = portrait(s); pi.alt = ""; pi.loading = "lazy"; pi.width = 30; pi.height = 30; pi.decoding = "async";
        a.appendChild(pi);
        a.appendChild(document.createTextNode(s.name));
        picks.appendChild(a);
      });
      body.appendChild(kicker); body.appendChild(title); body.appendChild(line); body.appendChild(picks);
      actions.appendChild(link("sg-btn", "alien-index.html", "Meet all 23 alien neighbors and trading partners"));
    }

    if (top) { body.appendChild(kicker); body.appendChild(title); body.appendChild(line); }
    body.appendChild(actions);

    var close = button("sg-close", "×", function () {
      ssSet(HIDE_KEY, "1");
      slot.innerHTML = "";
    });
    close.setAttribute("aria-label", "Dismiss greeting");
    close.title = "Dismiss";

    box.appendChild(pic);
    box.appendChild(body);
    box.appendChild(close);
    slot.appendChild(box);
  }

  /* ---------- Tracking ---------- */
  var counted = {};
  function countOnce(key) {
    var s = resolve(key);
    if (!s || counted[s.cardSlug]) return;
    counted[s.cardSlug] = true;
    record(s.cardSlug);
  }

  function idFromHash() {
    var h = decodeURIComponent((location.hash || "").slice(1));
    if (!h) return null;
    if (h.indexOf("post-") === 0) h = h.slice(5);
    return resolve(h) ? h : null;
  }

  function closestSpecies(node) {
    if (!node || !node.closest) return null;
    var hit = node.closest("[data-species], article.ix-card[id], article.mall-post[id], .map-pin[data-id], .species-pick[data-id], a[href*='alien-index.html#']");
    if (!hit) return null;
    var key = hit.getAttribute("data-species") || hit.getAttribute("data-id");
    if (!key && hit.id) key = hit.id.indexOf("post-") === 0 ? hit.id.slice(5) : hit.id;
    if (!key) {
      var href = hit.getAttribute("href") || "";
      key = href.split("#")[1] || "";
    }
    return resolve(key) ? key : null;
  }

  function setupTracking() {
    document.addEventListener("click", function (e) {
      var key = closestSpecies(e.target);
      if (key) record(key);
    }, true);

    var h = idFromHash();
    if (h && !isHome) countOnce(h);
    window.addEventListener("hashchange", function () {
      var k = idFromHash();
      if (k) record(k);
    });

    /* Alien Index: count a species card once per page view when it is read (mostly on screen). */
    if (page === "alien-index.html" && "IntersectionObserver" in window) {
      /* Only cards that stay mostly on screen for a moment count, so the smooth
         scroll jump to a #species link does not count every card it passes. */
      var timers = {};
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var id = en.target.id;
          if (en.isIntersecting && en.intersectionRatio >= 0.5) {
            if (!timers[id]) {
              timers[id] = setTimeout(function () {
                timers[id] = null;
                countOnce(id);
                io.unobserve(en.target);
              }, 1200);
            }
          } else if (timers[id]) {
            clearTimeout(timers[id]);
            timers[id] = null;
          }
        });
      }, { threshold: [0, 0.5] });
      document.querySelectorAll("article.ix-card[id]").forEach(function (c) {
        if (resolve(c.id)) io.observe(c);
      });
    }

    /* Star Map: a species dialog opening counts as a look. */
    if (page === "star-map.html") {
      var dlg = document.getElementById("species-dialog");
      if (dlg && "MutationObserver" in window) {
        var wasOpen = dlg.open;
        new MutationObserver(function () {
          if (dlg.open && !wasOpen) {
            var img = document.getElementById("sd-light");
            var src = img ? (img.getAttribute("src") || "") : "";
            var m = src.match(/\/([^\/]+)-(ee|cv)\.webp/);
            if (m) record(m[1]);
          }
          wasOpen = dlg.open;
        }).observe(dlg, { attributes: true, attributeFilter: ["open"] });
      }
    }

    /* Pocket Scanner: a found species file counts as a look. */
    if (page === "scanner.html") {
      var out = document.getElementById("scanner-out");
      if (out && "MutationObserver" in window) {
        new MutationObserver(function () {
          var h2 = out.querySelector("h2");
          if (h2 && resolve(h2.textContent)) record(h2.textContent);
        }).observe(out, { childList: true, subtree: true });
      }
    }
  }

  function start() {
    fetch("data/species.json", { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        species = (data && data.species) || [];
        species.forEach(function (s) {
          s.cardSlug = s.cardSlug || slugify(s.name);
          byKey[slugify(s.id)] = s;
          byKey[slugify(s.cardSlug)] = s;
          byKey[slugify(s.name)] = s;
          /* Allow short preview keys such as ?preview_species=hushed for "The Hushed". */
          var shortName = slugify(s.name).replace(/^the-/, "");
          if (shortName && !byKey[shortName]) byKey[shortName] = s;
        });
        setupTracking();
        if (isHome || isMall) renderGreeting();
      })
      .catch(function () { /* no species data: leave the page as it is */ });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();

  window.EESpeciesGreeting = { record: record, reset: function () { lsDel(KEY); ssDel(HIDE_KEY); }, read: readViews };
})();
