/* Star Mall — one trading post per Alien Index species. */
(function () {
  "use strict";

  var CANISTER_HREF = {
    "Lab quarantine": "sector-02.html#relic-lab-quarantine",
    "Alien recover": "sector-02.html#relic-alien-recover",
    "Wayfinder Lantern": "sector-02.html#relic-wayfinder-lantern",
    "Cargo": "sector-02.html#relic-cargo",
    "Salvage worn": "sector-02.html#relic-salvage-worn"
  };

  /* Short original flavor lines, drawn only from existing species file facts. */
  var FLAVOR = {
    "brine-court": "They keep the brine sealed so the ocean can travel without leaving home.",
    "plume-kin": "The ice is cut while the cracks are open. Wait, and the window closes.",
    "haze-wick": "Warm colors are welcome. Warm cargo is not.",
    "glass-lung": "They never touch the ground, and they pack light enough to stay that way.",
    "red-ledger": "The price is written once. Dust storms do not change the book.",
    "cinder-mote": "If it cannot take the heat, it does not leave the dock.",
    "wellhold": "In the belt, a clean bucket of water is the deal.",
    "cold-wake": "The nitrogen ice is valuable only while it stays cold. They find that funny.",
    "ganymede-yard": "Built on Earth and sent out first, they still walk the road they made.",
    "charon-scale": "Cross the edge, pay the toll, and the weigh-stone sets the measure.",
    "ash-court": "If the count is short, the deal waits. The slips are the cargo.",
    "keel-scale": "The wax comes after the paperwork, and the paperwork comes twice.",
    "bright-holt": "The bargain is slow and the payment is late, but it arrives in full.",
    "reed-tally": "They count in threes. A leftover odd piece will not leave with you.",
    "lamp-drift": "A jar of living light, sold as a display — and one free answer per visit.",
    "waxwright-hive": "Come back again and the price climbs. Loyalty has a cost, and a yield.",
    "pip-moss": "The seedlings look small now. Give them time, and they are the payment.",
    "plain-coat": "They take a copy, leave a receipt and a mint, and the face is already gone.",
    "scrap-wake": "Someone else's spoiled crate is the start of their next piece.",
    "split-kin": "Two different goods, never a pair of the same. That is the bill.",
    "quiet-margin": "No spoken bargain. A secret in, a route tip out.",
    "echo-fold": "The post looks like whoever traded here last, and so do the terms.",
    "tumble-fair": "They do not keep a home world. They ride through, and one crate is always a mystery."
  };

  var grid = document.getElementById("mall-grid");
  var countEl = document.getElementById("mall-count");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".mall-tabs [role='tab']"));
  if (!grid) return;

  var species = [];
  var zone = "all";

  function zoneOf(s) {
    var z = s.zones || [];
    return z.indexOf("beyond") >= 0 ? "beyond" : "sol";
  }

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function artFor(s) {
    var slug = s.cardSlug || s.id;
    return {
      src: "images/thumbs/cards/" + slug + "-ee.webp?v=20261130-mall",
      full: "images/cards/" + slug + "-ee.webp"
    };
  }

  function postHTML(s) {
    var art = artFor(s);
    var z = zoneOf(s);
    var lane = z === "beyond" ? "Beyond Sol" : "Sol";
    var indexUrl = s.indexUrl || ("alien-index.html#" + s.id);
    var canHref = CANISTER_HREF[s.canister] || "sector-02.html#canisters";
    var flavor = FLAVOR[s.id] || "";
    var sells = s.valuableCargo || "";
    var buys = s.buys || "";
    var trade = s.trade || "";
    return (
      '<article class="mall-post" id="post-' + esc(s.id) + '" data-zone="' + z + '">' +
        /* Alias anchor so links by card name (e.g. #post-slagbacks) land on the same post. */
        ((s.cardSlug && s.cardSlug !== s.id) ? '<span class="mp-alias" id="post-' + esc(s.cardSlug) + '" aria-hidden="true"></span>' : '') +
        '<figure class="mp-art">' +
          '<img alt="' + esc(s.name) + ' — Earth file art" src="' + esc(art.src) + '" width="750" height="525" loading="lazy" decoding="async"/>' +
        "</figure>" +
        '<div class="mp-body">' +
          '<p class="mp-kicker">' + lane + " trading post</p>" +
          "<h2>" + esc(s.name) + "</h2>" +
          (s.homeworld ? '<p class="mp-home">' + esc(s.homeworld) + "</p>" : "") +
          '<div class="mp-trade">' +
            "<div><span class=\"mp-k\">Sells</span>" + esc(sells) + "</div>" +
            "<div><span class=\"mp-k\">Buys</span>" + esc(buys) + "</div>" +
            (trade ? "<div><span class=\"mp-k\">On the post</span>" + esc(trade) + "</div>" : "") +
          "</div>" +
          (flavor ? '<p class="mp-flavor">' + esc(flavor) + "</p>" : "") +
          '<div class="mp-links">' +
            '<a href="' + esc(indexUrl) + '">Alien Index</a>' +
            '<a href="cards-and-games.html">Cards &amp; Games</a>' +
            (s.canister ? '<a href="' + esc(canHref) + '">' + esc(s.canister) + "</a>" : "") +
            '<a href="star-map.html">Star Map</a>' +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function render() {
    var list = species.filter(function (s) {
      if (zone === "all") return true;
      return zoneOf(s) === zone;
    });
    /* Keep file order (Sol first, Starwake last in Sol numbering, then Beyond). */
    grid.innerHTML = list.map(postHTML).join("");
    if (countEl) {
      var label = zone === "sol" ? "Sol" : zone === "beyond" ? "Beyond Sol" : "All lanes";
      countEl.textContent = list.length + " trading posts · " + label;
    }
  }

  /* Posts are rendered by JS after load, so the browser's own #hash jump finds nothing.
     After rendering, scroll to the matching post (e.g. star-mall.html#post-slagbacks). */
  function scrollToHash() {
    var h = location.hash || "";
    if (h.length < 2) return;
    var id;
    try { id = decodeURIComponent(h.slice(1)); } catch (e) { id = h.slice(1); }
    var target = document.getElementById(id);
    if (!target || !grid.contains(target)) return;
    var go = function () { target.scrollIntoView({ block: "start", behavior: "auto" }); };
    go();
    /* Re-align once images above the post have their size, in case layout shifts. */
    if (document.readyState !== "complete") window.addEventListener("load", function () { setTimeout(go, 50); }, { once: true });
  }

  window.addEventListener("hashchange", scrollToHash);

  function selectTab(next) {
    zone = next;
    tabs.forEach(function (t) {
      var on = t.getAttribute("data-zone") === zone;
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    render();
  }

  tabs.forEach(function (t) {
    t.addEventListener("click", function () { selectTab(t.getAttribute("data-zone")); });
  });

  fetch("data/species.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      species = (data && data.species) || [];
      /* Sol (including Starwake), then Beyond Sol, in file order. */
      var sol = species.filter(function (s) { return zoneOf(s) === "sol"; });
      var beyond = species.filter(function (s) { return zoneOf(s) === "beyond"; });
      species = sol.concat(beyond);
      render();
      scrollToHash();
    })
    .catch(function () {
      grid.innerHTML = "<p>The concourse list could not load. Try the <a href='alien-index.html'>Alien Index</a>.</p>";
    });
})();
