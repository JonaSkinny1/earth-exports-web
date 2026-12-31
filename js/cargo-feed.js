/* Earth Exports · last transmissions from Cosmic Voyager (IN-WORLD FICTION).
   The ship is missing. Feeds are not live. No interior views, no invented explanation. */
(function () {
  "use strict";
  var ENTRIES = [
    ["SIGNAL LOST", "Cosmic Voyager CV-OH-01. Last known position unknown.", "ship-cams.html"],
    ["LAST HAIL", "A traveler asked whether our ship still came home.", "ship-cams.html"],
    ["MANIFEST", "A manifest line named a destination none of us recognized.", "ship-cams.html"],
    ["BEACON", "The Hushed would not discuss the unmapped beacon past Kepler-47.", "alien-index.html#quiet-margin"],
    ["MIMIC", "Vex the Mimic said he already knew where the Cosmic Voyager was headed.", "ship-cams.html"],
    ["NOTICE", "Ohio Outpost // Sol-3 is still open. The freighter is not on the dock.", "about.html"],
    ["FIELD GUIDE", "The Field Guide is coming soon. Nothing on the shop shelves is for sale yet.", "index.html#coming-soon"],
    ["OUTPOST", "Packed on Sol-3, bound for the stars. Earth Exports. Always there.", "index.html"]
  ];
  var TAGCLASS = { "SIGNAL LOST": "hz", "LAST HAIL": "hz", "MANIFEST": "tl", "BEACON": "hel", "MIMIC": "hel", "NOTICE": "tl", "FIELD GUIDE": "tl", "OUTPOST": "tl" };
  var feed = document.querySelector(".cargo-feed");
  if (!feed) return;
  var live = feed.querySelector(".cf-live");
  if (live) live.innerHTML = '<span class="cf-dot"></span>SIGNAL LOST';
  var label = feed.querySelector(".cf-label");
  if (label) label.innerHTML = 'Last transmissions <span class="cf-label-x">· in-world, not a live feed</span>';
  feed.setAttribute("aria-label", "Last transmissions from Cosmic Voyager. Story flavor, not a live camera or real orders.");
  var track = feed.querySelector(".cf-track");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  function item(e, clone) {
    var li = document.createElement("li"); li.className = "cf-item";
    var tag = document.createElement("span"); tag.className = "cf-tag " + (TAGCLASS[e[0]] || "tl"); tag.textContent = e[0];
    li.appendChild(tag);
    var body;
    if (e[2]) { body = document.createElement("a"); body.href = e[2]; body.tabIndex = -1; }
    else body = document.createElement("span");
    body.className = "cf-text"; body.textContent = e[1];
    li.appendChild(body);
    if (clone) li.setAttribute("aria-hidden", "true");
    return li;
  }

  var rotTimer = null, rotIdx = 0;
  var MARQUEE_SPEED = 32;
  function paused() { return feed.matches(":hover") || feed.matches(":focus-within"); }
  function setMarqueeDuration() {
    var half = track.scrollWidth / 2;
    track.style.setProperty("--cf-dur", Math.max(60, Math.round(half / MARQUEE_SPEED)) + "s");
  }
  function buildMarquee() {
    clearInterval(rotTimer); feed.classList.remove("cf-static");
    feed.classList.add("cf-running");
    track.textContent = "";
    ENTRIES.forEach(function (e) { track.appendChild(item(e, false)); });
    ENTRIES.forEach(function (e) { track.appendChild(item(e, true)); });
    setMarqueeDuration();
  }
  function buildStatic() {
    feed.classList.remove("cf-running");
    feed.classList.add("cf-static");
    track.textContent = "";
    track.appendChild(item(ENTRIES[0], false));
    rotIdx = 0;
    rotTimer = setInterval(function () {
      if (paused()) return;
      rotIdx = (rotIdx + 1) % ENTRIES.length;
      track.textContent = "";
      track.appendChild(item(ENTRIES[rotIdx], false));
    }, 6000);
  }
  function rebuild() { clearInterval(rotTimer); if (reduce.matches) buildStatic(); else buildMarquee(); }
  rebuild();
  window.addEventListener("resize", function () { if (!reduce.matches) setMarqueeDuration(); });
  if (reduce.addEventListener) reduce.addEventListener("change", rebuild);
  window.__eeFeed = { push: function () { /* last-transmission tape is fixed; ignore live inserts */ } };
})();
