(function () {
  var mount = document.getElementById("trade-run");
  if (!mount) return;

  var TZ = "America/New_York";
  var START_CREDITS = 8;
  var HOLD = 2;
  var TURNS = 4;
  var SECONDS = 60;
  var goodsData = null;
  var state = null;
  var timer = null;

  function todayStamp() {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    var g = {};
    parts.forEach(function (p) { g[p.type] = p.value; });
    return g.year + "-" + g.month + "-" + g.day;
  }
  function niceDate(iso) {
    var d = iso.split("-");
    return d[1] + "/" + d[2] + "/" + d[0] + " (New York time)";
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function pick(rng, arr, n) {
    var copy = arr.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = copy[i]; copy[i] = copy[j]; copy[j] = t;
    }
    return copy.slice(0, n);
  }

  function goodById(id) {
    return goodsData.goods.filter(function (g) { return g.id === id; })[0];
  }
  function dockById(id) {
    return goodsData.docks.filter(function (d) { return d.id === id; })[0];
  }

  function buildBoard(date) {
    var rng = mulberry32(hashStr("ee-trade-run-" + date));
    var home = dockById("earth");
    var others = goodsData.docks.filter(function (d) { return !d.isHome && (d.sells.length || d.buysSpoiled || d.id === "wellkeepers" || d.id === "lodestars" || d.id === "greenlings" || d.id === "red-watchers" || d.id === "veilborn"); });
    var route = [home].concat(pick(rng, others, TURNS - 1));
    return route;
  }

  function holdingHotCold() {
    var hasHot = false, hasCold = false;
    state.hold.forEach(function (h) {
      var g = goodById(h.id);
      if (!g) return;
      if (g.tags.indexOf("HOT") !== -1) hasHot = true;
      if (g.tags.indexOf("COLD") !== -1) hasCold = true;
    });
    return { hot: hasHot, cold: hasCold };
  }

  function refuseReason(dock, addingGood) {
    var carry = state.hold.map(function (h) { return h.id; });
    if (addingGood) carry = carry.concat([addingGood.id]);
    for (var i = 0; i < carry.length; i++) {
      var g = goodById(carry[i]);
      if (g && g.refuseWhileCarrying && g.refuseWhileCarrying.indexOf(dock.id) !== -1) {
        return dock.name + " refuse you while you carry " + g.name + ".";
      }
    }
    return "";
  }

  function dockWillBuy(dock, item) {
    var g = goodById(item.id);
    if (!g) return { ok: false, reason: "Unknown cargo." };
    if (item.spoiled) {
      if (dock.buysSpoiled) return { ok: true, price: Math.floor((currentValue(item) || g.value || 0) / 2), note: "Junkwrights pay half Value for spoiled cargo." };
      return { ok: false, reason: "Spoiled cargo is worth nothing here." };
    }
    var refused = refuseReason(dock, null);
    if (refused) return { ok: false, reason: refused };
    if (dock.buys === "WET") {
      var wetOk = g.tags.indexOf("WET") !== -1 || g.id === "creek-stones";
      if (!wetOk) return { ok: false, reason: "Ventkin buy only goods that can get wet (and Creek Stones)." };
    }
    if (dock.buys === "COLD" && g.tags.indexOf("COLD") === -1) {
      return { ok: false, reason: "Hazedrift only take cold cargo." };
    }
    return { ok: true, price: salePrice(dock, g, item), note: "" };
  }

  function currentValue(item) {
    var g = goodById(item.id);
    var v = g.value;
    if (g.keeps === "shrinks") v = Math.max(0, v - (item.turnsHeld || 0));
    return v;
  }

  function salePrice(dock, g, item) {
    var v = currentValue(item);
    (g.modifiers || []).forEach(function (m) {
      if (m.species !== dock.id) return;
      if (m.kind === "valueTimes") v = v * m.n;
      if (m.kind === "valuePlus") v = v + m.n;
    });
    return v;
  }

  function endTurnAging() {
    state.hold.forEach(function (item) {
      var g = goodById(item.id);
      item.turnsHeld = (item.turnsHeld || 0) + 1;
      if (g.keeps === "shrinks") {
        item.note = "Shrunk. Value now " + currentValue(item) + ".";
      }
      if (typeof g.keeps === "number" && item.turnsHeld >= g.keeps) {
        item.spoiled = true;
        item.note = "Spoiled after " + g.keeps + " turn" + (g.keeps === 1 ? "" : "s") + ".";
      }
    });
  }

  function canBuy(dock, g) {
    if (!g.buyable || g.cost == null) return { ok: false, reason: "Not for sale for ledger marks on this run." };
    if (state.hold.length >= HOLD) return { ok: false, reason: "Hold is full (2 crates)." };
    if (state.credits < g.cost) return { ok: false, reason: "Not enough ledger marks." };
    var hc = holdingHotCold();
    if (g.tags.indexOf("HOT") !== -1 && hc.cold) return { ok: false, reason: "Fire-and-frost rule: HOT and COLD can’t share a hold." };
    if (g.tags.indexOf("COLD") !== -1 && hc.hot) return { ok: false, reason: "Fire-and-frost rule: HOT and COLD can’t share a hold." };
    var refused = refuseReason(dock, g);
    if (refused) return { ok: false, reason: refused };
    // Buying itself: if they refuse while carrying this good, can still buy? Usually refuse is while carrying when trading. If we buy from them, we're receiving their good. Sulfur cake from slagbacks is fine. Veilborn selling glass floats is fine. If we already carry something they refuse, we can't trade at all.
    return { ok: true };
  }

  function start() {
    var date = todayStamp();
    state = {
      date: date,
      route: buildBoard(date),
      stop: 0,
      credits: START_CREDITS,
      hold: [],
      log: [],
      left: SECONDS,
      over: false,
      started: true
    };
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      if (state.over) return;
      state.left -= 1;
      if (state.left <= 0) {
        state.left = 0;
        finish("Time’s up.");
      } else render();
    }, 1000);
    render();
  }

  function finish(why) {
    if (state.over) return;
    state.over = true;
    if (timer) clearInterval(timer);
    // unsold cargo scores 0 unless we want to auto-sell? Task says score. Unsold stays unsold (0). Spoiled same.
    state.why = why || "Run complete.";
    render();
  }

  function nextDock() {
    if (state.stop >= state.route.length - 1) {
      finish("Last dock. That’s the run.");
      return;
    }
    endTurnAging();
    state.stop += 1;
    render();
  }

  function buy(g) {
    var dock = state.route[state.stop];
    var check = canBuy(dock, g);
    if (!check.ok) { state.flash = check.reason; render(); return; }
    state.credits -= g.cost;
    var item = { id: g.id, turnsHeld: 0, spoiled: false };
    state.hold.push(item);
    if ((g.modifiers || []).some(function (m) { return m.species === dock.id && m.kind === "bonusGood"; })) {
      // bonus good happens on sell, not buy
    }
    state.log.push("Bought " + g.name + " for " + g.cost + " at " + dock.name + ".");
    state.flash = "";
    render();
  }

  function sell(index) {
    var dock = state.route[state.stop];
    var item = state.hold[index];
    var offer = dockWillBuy(dock, item);
    if (!offer.ok) { state.flash = offer.reason; render(); return; }
    var g = goodById(item.id);
    state.credits += offer.price;
    state.hold.splice(index, 1);
    var extra = "";
    (g.modifiers || []).forEach(function (m) {
      if (m.species === dock.id && m.kind === "bonusGood") {
        if (state.hold.length < HOLD) {
          state.hold.push({ id: m.good, turnsHeld: 0, spoiled: false, bonus: true });
          extra = " They also handed you a " + goodById(m.good).name + ".";
        } else {
          extra = " They offered a " + goodById(m.good).name + ", but the hold was full.";
        }
      }
    });
    state.log.push("Sold " + g.name + " to " + dock.name + " for " + offer.price + "." + extra);
    state.flash = offer.note || "";
    render();
  }

  function shareText() {
    var s = state;
    var names = s.route.map(function (d) { return d.name; }).join(" → ");
    return "Earth Exports Daily Trade Run\n" + niceDate(s.date) + "\nScore: " + s.credits + " ledger marks (started with " + START_CREDITS + ")\nRoute: " + names + "\nPacked on Sol-3, bound for the stars.\nhttps://earthexportsshop.com/trade-run.html";
  }

  function render() {
    if (!state) {
      mount.innerHTML = '<p>Each Sol-3 day (New York time) has the same board for everyone. Buy at listed Cost, sell at listed Value, including official bonuses like brine jars doubling at dry worlds. A 2-crate hold. Fresh cargo can spoil. HOT and COLD cannot share a hold. You have 60 seconds.</p><p class="eg-fineprint">Prices are the Field Guide / cargo-card Cost and Value. This run does not invent discounts. Mystery-crate goods and barter-only Well Water are not for sale here. The shop’s Helion Crystal stays in the vault.</p><div class="eg-toolbar"><button class="btn" type="button" id="run-start">Start today’s run</button></div>';
      document.getElementById("run-start").addEventListener("click", start);
      return;
    }
    var dock = state.route[state.stop];
    var hud = '<div class="eg-run-hud" aria-live="polite"><span>Ledger marks <strong>' + state.credits + "</strong></span><span>Hold <strong>" + state.hold.length + "/" + HOLD + "</strong></span><span>Dock <strong>" + (state.stop + 1) + "/" + state.route.length + '</strong></span><span class="eg-timer' + (state.left <= 10 ? " warn" : "") + '">Time <strong>' + state.left + "s</strong></span></div>";

    if (state.over) {
      mount.innerHTML = hud + '<div class="eg-dock"><h2>Manifest check</h2><p>' + state.why + "</p><p>Final score: <strong>" + state.credits + " ledger marks</strong> from a start of " + START_CREDITS + ".</p><pre class='eg-share' id='share-box'></pre><div class='eg-toolbar'><button class='btn' type='button' id='run-copy'>Copy result</button><button class='btn btn-secondary' type='button' id='run-again'>Same board again</button></div></div>";
      document.getElementById("share-box").textContent = shareText();
      document.getElementById("run-copy").addEventListener("click", function () {
        var t = shareText();
        if (navigator.share) navigator.share({ title: "Daily Trade Run", text: t }).catch(function () { clip(t); });
        else clip(t);
      });
      document.getElementById("run-again").addEventListener("click", start);
      return;
    }

    var sellable = state.hold.map(function (item, i) {
      var g = goodById(item.id);
      var offer = dockWillBuy(dock, item);
      var tags = (g.tags || []).join(" · ");
      var st = "Cost " + (g.costLabel || g.cost) + " · Value " + currentValue(item) + " · Keeps " + labelKeeps(g);
      if (item.spoiled) st += " · SPOILED";
      var btn = offer.ok
        ? '<button class="btn" type="button" data-sell="' + i + '">Sell for ' + offer.price + "</button>"
        : '<span class="meta">' + offer.reason + "</span>";
      return '<div class="eg-good"><div><strong>' + g.name + "</strong><div class='meta'>" + st + (tags ? " · " + tags : "") + (item.note ? " · " + item.note : "") + "</div></div><div>" + btn + "</div></div>";
    }).join("");

    var forSale = (dock.sells || []).map(function (id) { return goodById(id); }).filter(Boolean).filter(function (g) { return g.buyable; }).map(function (g) {
      var check = canBuy(dock, g);
      var st = "Cost " + g.cost + " · Value " + g.value + " · Keeps " + labelKeeps(g);
      var tags = (g.tags || []).join(" · ");
      var btn = check.ok
        ? '<button class="btn" type="button" data-buy="' + g.id + '">Buy for ' + g.cost + "</button>"
        : '<span class="meta">' + check.reason + "</span>";
      return '<div class="eg-good"><div><strong>' + g.name + "</strong><div class='meta'>" + st + (tags ? " · " + tags : "") + "</div></div><div>" + btn + "</div></div>";
    }).join("") || "<p class='eg-fineprint'>This dock is not selling buyable cargo today. You can still sell if they’ll take what you have.</p>";

    var flash = state.flash ? "<p role='status'>" + state.flash + "</p>" : "";
    var nextLabel = state.stop >= state.route.length - 1 ? "Finish run" : "Cast off to next dock";

    mount.innerHTML = hud + flash + '<div class="eg-board"><section class="eg-dock"><p class="eg-quiz-progress">' + state.route.map(function (d, i) { return (i === state.stop ? "▸ " : "") + d.name; }).join(" · ") + "</p><h2>" + dock.name + '</h2><p class="world">' + dock.world + " · " + (dock.buysNote || "") + "</p><h3>Their stall</h3><div class='eg-goods'>" + forSale + "</div><h3>Your hold</h3><div class='eg-goods'>" + (sellable || "<p class='eg-fineprint'>Hold is empty.</p>") + "</div><div class='eg-toolbar'><button class='btn btn-secondary' type='button' id='run-next'>" + nextLabel + "</button></div></section></div>";

    mount.querySelectorAll("[data-buy]").forEach(function (b) {
      b.addEventListener("click", function () { buy(goodById(b.getAttribute("data-buy"))); });
    });
    mount.querySelectorAll("[data-sell]").forEach(function (b) {
      b.addEventListener("click", function () { sell(+b.getAttribute("data-sell")); });
    });
    document.getElementById("run-next").addEventListener("click", function () {
      if (state.stop >= state.route.length - 1) finish("Last dock. That’s the run.");
      else nextDock();
    });
  }

  function labelKeeps(g) {
    if (g.keeps === "forever") return "Forever";
    if (g.keeps === "shrinks") return "Shrinks (−1 Value / turn)";
    if (typeof g.keeps === "number") return g.keeps + " turn" + (g.keeps === 1 ? "" : "s");
    return "—";
  }

  function clip(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t);
    else window.prompt("Copy this result", t);
  }

  fetch("data/goods.json")
    .then(function (r) { return r.json(); })
    .then(function (d) { goodsData = d; render(); })
    .catch(function () { mount.innerHTML = "<p>Goods data could not be loaded.</p>"; });
})();
