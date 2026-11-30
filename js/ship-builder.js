/* Earth Exports ship builder — click-together preview. Preview branch only. */
(function (global) {
  "use strict";

  var STORAGE = "ee-ship-builder-v1";

  var HULLS = [
    { id: "freighter", label: "Freighter", note: "Long cargo hull" },
    { id: "courier", label: "Courier", note: "Short rounded hull" },
    { id: "barge", label: "Survey barge", note: "Wide, low deck" },
    { id: "runner", label: "Runner", note: "Tapered wedge hull" }
  ];
  var WINGS = [
    { id: "none", label: "None", note: "Clean hull" },
    { id: "stubs", label: "Stub fins", note: "Small rear fins" },
    { id: "blades", label: "High blades", note: "Tall vertical fins" },
    { id: "vanes", label: "Wide vanes", note: "Long side wings" }
  ];
  var ENGINES = [
    { id: "twin", label: "Twin bells", note: "Two rear cones" },
    { id: "torch", label: "Single torch", note: "One large cone" },
    { id: "triple", label: "Triple cluster", note: "Three small bells" },
    { id: "boxed", label: "Boxed nozzles", note: "Square outlets" }
  ];
  var COCKPITS = [
    { id: "bubble", label: "Canopy bubble", note: "Round top canopy" },
    { id: "band", label: "Cut-in windows", note: "Flat window band" },
    { id: "tower", label: "Tower", note: "Raised cabin box" },
    { id: "nose", label: "Nose cone", note: "Pointed front glass" }
  ];
  var COLORS = [
    { id: "teal", label: "Peacock teal", hull: "#00A896", shade: "#028090", line: "#E0E6ED" },
    { id: "deep", label: "Teal deep", hull: "#028090", shade: "#0B0E14", line: "#1BC4B0" },
    { id: "orange", label: "Hazard orange", hull: "#F77F00", shade: "#8A4500", line: "#E0E6ED" },
    { id: "offwhite", label: "Off-white", hull: "#E0E6ED", shade: "#8B95A5", line: "#1C2331" },
    { id: "slate", label: "Sub-deck gray", hull: "#1C2331", shade: "#0B0E14", line: "#00A896" },
    { id: "helion", label: "Helion violet", hull: "#7B5CFF", shade: "#3A2A88", line: "#E0E6ED" },
    { id: "amber", label: "Amber", hull: "#FFB000", shade: "#8A5A00", line: "#0B0E14" },
    { id: "phosphor", label: "Phosphor blue", hull: "#5BBEFF", shade: "#1A5A88", line: "#0B0E14" }
  ];

  var DEFAULTS = { hull: "freighter", wings: "stubs", engines: "twin", cockpit: "bubble", color: "teal" };

  function colorBy(id) {
    for (var i = 0; i < COLORS.length; i++) if (COLORS[i].id === id) return COLORS[i];
    return COLORS[0];
  }
  function loadState() {
    var s = Object.assign({}, DEFAULTS);
    try {
      var raw = localStorage.getItem(STORAGE);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p === "object") {
          ["hull", "wings", "engines", "cockpit", "color"].forEach(function (k) {
            if (typeof p[k] === "string") s[k] = p[k];
          });
        }
      }
    } catch (e) {}
    return s;
  }
  function saveState(state) {
    try { localStorage.setItem(STORAGE, JSON.stringify(state)); } catch (e) {}
  }

  function hullBox(kind) {
    /* Simple printable silhouettes, side-on with a slight top face. */
    if (kind === "courier") return { x: 260, y: 200, w: 420, h: 110, r: 36, taper: 0 };
    if (kind === "barge") return { x: 200, y: 230, w: 560, h: 86, r: 10, taper: 0 };
    if (kind === "runner") return { x: 230, y: 205, w: 500, h: 96, r: 6, taper: 1 };
    return { x: 180, y: 198, w: 600, h: 118, r: 16, taper: 0 }; /* freighter */
  }

  function drawShip(state) {
    var c = colorBy(state.color);
    var b = hullBox(state.hull);
    var x = b.x, y = b.y, w = b.w, h = b.h;
    var nose = x + w;
    var tail = x;
    var midY = y + h * 0.45;
    var deckY = y + 8;
    var parts = [];

    function poly(pts, fill, stroke, sw) {
      parts.push('<polygon points="' + pts + '" fill="' + fill + '" stroke="' + (stroke || c.line) + '" stroke-width="' + (sw || 2) + '" stroke-linejoin="round"/>');
    }
    function ellipse(cx, cy, rx, ry, fill, stroke, sw) {
      parts.push('<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" stroke="' + (stroke || c.line) + '" stroke-width="' + (sw || 2) + '"/>');
    }
    function rect(rx, ry, rw, rh, fill, stroke, sw, rr) {
      parts.push('<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" rx="' + (rr || 0) + '" fill="' + fill + '" stroke="' + (stroke || c.line) + '" stroke-width="' + (sw || 2) + '"/>');
    }

    /* Wings first (behind hull) */
    if (state.wings === "stubs") {
      poly((tail + 40) + "," + (y + h - 6) + " " + (tail + 110) + "," + (y + h + 2) + " " + (tail + 70) + "," + (y + h + 54) + " " + (tail + 18) + "," + (y + h + 40), c.shade, c.line, 2);
      poly((tail + 50) + "," + (y + 8) + " " + (tail + 120) + "," + (y + 4) + " " + (tail + 86) + "," + (y - 36) + " " + (tail + 28) + "," + (y - 18), c.hull, c.line, 2);
    } else if (state.wings === "blades") {
      poly((tail + 80) + "," + y + " " + (tail + 130) + "," + y + " " + (tail + 118) + "," + (y - 110) + " " + (tail + 92) + "," + (y - 110), c.hull, c.line, 2);
      poly((tail + 150) + "," + y + " " + (tail + 190) + "," + y + " " + (tail + 178) + "," + (y - 72) + " " + (tail + 156) + "," + (y - 72), c.shade, c.line, 2);
      poly((tail + 70) + "," + (y + h - 4) + " " + (tail + 160) + "," + (y + h) + " " + (tail + 130) + "," + (y + h + 48) + " " + (tail + 40) + "," + (y + h + 28), c.shade, c.line, 2);
    } else if (state.wings === "vanes") {
      poly((x + 90) + "," + (y + h * 0.55) + " " + (x + w * 0.62) + "," + (y + h * 0.45) + " " + (x + w * 0.58) + "," + (y + h + 70) + " " + (x + 40) + "," + (y + h + 56), c.shade, c.line, 2);
      poly((x + 110) + "," + (y + 20) + " " + (x + w * 0.66) + "," + (y + 10) + " " + (x + w * 0.62) + "," + (y - 64) + " " + (x + 70) + "," + (y - 40), c.hull, c.line, 2);
    }

    /* Engines at the tail */
    var ey = midY;
    function bell(cx, cy, r) {
      poly((cx) + "," + (cy - r) + " " + (cx + 16) + "," + (cy - r * 0.7) + " " + (cx + 16) + "," + (cy + r * 0.7) + " " + (cx) + "," + (cy + r), "#1C2331", c.line, 2);
      ellipse(cx - 2, cy, 8, r, "#0B0E14", "#F77F00", 2);
      ellipse(cx - 10, cy, 14, r * 0.55, "#FFB000", "none", 0);
      parts.push('<ellipse cx="' + (cx - 28) + '" cy="' + cy + '" rx="22" ry="' + (r * 0.35) + '" fill="#F77F00" opacity=".55"/>');
    }
    function boxNoz(cx, cy, s) {
      rect(cx, cy - s / 2, s, s, "#1C2331", c.line, 2, 3);
      rect(cx - 10, cy - s / 3, 12, s * 0.66, "#FFB000", "#F77F00", 1, 2);
    }
    if (state.engines === "twin") {
      bell(tail - 8, ey - 28, 22);
      bell(tail - 8, ey + 32, 22);
    } else if (state.engines === "torch") {
      bell(tail - 16, ey + 6, 36);
    } else if (state.engines === "triple") {
      bell(tail - 4, ey - 34, 16);
      bell(tail - 18, ey + 4, 18);
      bell(tail - 4, ey + 40, 16);
    } else {
      boxNoz(tail - 18, ey - 28, 28);
      boxNoz(tail - 18, ey + 8, 28);
      boxNoz(tail - 18, ey + 44, 28);
    }

    /* Hull body + slight top face */
    var noseDrop = state.hull === "runner" ? 28 : (state.hull === "courier" ? 8 : 0);
    var body = [
      [x, y + (state.hull === "barge" ? 10 : 16)],
      [x + 18, y],
      [nose - (state.hull === "runner" ? 90 : 28), y + (state.hull === "runner" ? 10 : 0)],
      [nose, y + 28 + noseDrop],
      [nose, y + h - 16],
      [nose - 24, y + h],
      [x + 22, y + h],
      [x, y + h - 18]
    ];
    poly(body.map(function (p) { return p.join(","); }).join(" "), c.hull, c.line, 2.4);
    /* top bevel */
    poly(
      (x + 18) + "," + y + " " +
      (nose - (state.hull === "runner" ? 90 : 28)) + "," + (y + (state.hull === "runner" ? 10 : 0)) + " " +
      (nose - (state.hull === "runner" ? 70 : 10)) + "," + (y - 18) + " " +
      (x + 36) + "," + (y - 16),
      c.shade, c.line, 2
    );
    /* cargo ribs on freighter / barge */
    if (state.hull === "freighter" || state.hull === "barge") {
      for (var i = 0; i < 5; i++) {
        var rx = x + 80 + i * (state.hull === "barge" ? 80 : 70);
        parts.push('<line x1="' + rx + '" y1="' + (y + 14) + '" x2="' + rx + '" y2="' + (y + h - 14) + '" stroke="' + c.line + '" stroke-width="1.5" opacity=".35"/>');
      }
    }
    /* teal / orange house stripe */
    parts.push('<rect x="' + (x + 36) + '" y="' + (y + h * 0.58) + '" width="' + (w * 0.42) + '" height="7" fill="#00A896" opacity=".9"/>');
    parts.push('<rect x="' + (x + 36 + w * 0.42) + '" y="' + (y + h * 0.58) + '" width="28" height="7" fill="#F77F00"/>');

    /* Cockpit */
    var cx = nose - 48;
    var cy = y + 22;
    if (state.cockpit === "bubble") {
      ellipse(cx, cy - 8, 36, 28, "rgba(91,190,255,.55)", "#E0E6ED", 2);
      ellipse(cx - 8, cy - 16, 14, 8, "rgba(224,230,237,.35)", "none", 0);
    } else if (state.cockpit === "band") {
      rect(cx - 70, y + 16, 96, 28, "rgba(91,190,255,.45)", "#E0E6ED", 2, 6);
      parts.push('<line x1="' + (cx - 38) + '" y1="' + (y + 16) + '" x2="' + (cx - 38) + '" y2="' + (y + 44) + '" stroke="#E0E6ED" stroke-width="1.5" opacity=".6"/>');
      parts.push('<line x1="' + (cx - 6) + '" y1="' + (y + 16) + '" x2="' + (cx - 6) + '" y2="' + (y + 44) + '" stroke="#E0E6ED" stroke-width="1.5" opacity=".6"/>');
    } else if (state.cockpit === "tower") {
      rect(cx - 48, y - 44, 70, 52, c.hull, c.line, 2, 6);
      rect(cx - 40, y - 36, 54, 24, "rgba(91,190,255,.5)", "#E0E6ED", 2, 4);
    } else {
      poly((nose - 8) + "," + (y + 22) + " " + (nose + 54) + "," + (y + 44) + " " + (nose - 8) + "," + (y + 64) + " " + (nose - 40) + "," + (y + 48), "rgba(91,190,255,.5)", "#E0E6ED", 2);
    }

    /* Landing skids — simple printable feet */
    poly((x + 70) + "," + (y + h) + " " + (x + 100) + "," + (y + h) + " " + (x + 88) + "," + (y + h + 22) + " " + (x + 52) + "," + (y + h + 22), "#1C2331", c.line, 2);
    poly((nose - 120) + "," + (y + h) + " " + (nose - 90) + "," + (y + h) + " " + (nose - 96) + "," + (y + h + 22) + " " + (nose - 132) + "," + (y + h + 22), "#1C2331", c.line, 2);

    return parts.join("");
  }

  function svgWrap(inner) {
    return '<svg viewBox="0 0 1000 480" role="img" aria-label="Preview of the click-together ship">' +
      '<defs><linearGradient id="ee-ship-sky" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#0B0E14"/><stop offset="1" stop-color="#1C2331"/>' +
      '</linearGradient></defs>' +
      '<rect width="1000" height="480" fill="url(#ee-ship-sky)"/>' +
      '<circle cx="140" cy="80" r="1.6" fill="#E0E6ED" opacity=".7"/>' +
      '<circle cx="300" cy="50" r="1.2" fill="#E0E6ED" opacity=".5"/>' +
      '<circle cx="820" cy="90" r="1.4" fill="#E0E6ED" opacity=".6"/>' +
      '<circle cx="900" cy="40" r="1.1" fill="#5BBEFF" opacity=".7"/>' +
      '<ellipse cx="500" cy="430" rx="280" ry="14" fill="#00A896" opacity=".12"/>' +
      inner + "</svg>";
  }

  function optionButtons(list, key, state) {
    return list.map(function (item) {
      var on = state[key] === item.id;
      return '<button type="button" class="sb-opt" data-key="' + key + '" data-id="' + item.id + '" aria-pressed="' + (on ? "true" : "false") + '">' +
        '<span class="sb-opt-label">' + item.label + "</span>" +
        (item.note ? '<span class="sb-opt-note">' + item.note + "</span>" : "") +
        "</button>";
    }).join("");
  }
  function colorButtons(state) {
    return COLORS.map(function (col) {
      var on = state.color === col.id;
      return '<button type="button" class="sb-color" data-key="color" data-id="' + col.id + '" aria-pressed="' + (on ? "true" : "false") + '" aria-label="' + col.label + '" title="' + col.label + '" style="--swatch:' + col.hull + '"></button>';
    }).join("");
  }

  function labelOf(list, id) {
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].label;
    return id;
  }

  function mount(root, opts) {
    opts = opts || {};
    var compact = !!opts.compact;
    var state = loadState();
    var stage = root.querySelector("[data-ship-stage]") || root;
    var controls = root.querySelector("[data-ship-controls]");
    var status = root.querySelector("[data-ship-status]");

    function paint() {
      stage.innerHTML = svgWrap(drawShip(state));
      if (status) {
        status.textContent = labelOf(HULLS, state.hull) + " · " + labelOf(WINGS, state.wings) + " · " +
          labelOf(ENGINES, state.engines) + " · " + labelOf(COCKPITS, state.cockpit) + " · " + colorBy(state.color).label;
      }
      if (controls) {
        controls.querySelectorAll(".sb-opt, .sb-color").forEach(function (btn) {
          var on = state[btn.getAttribute("data-key")] === btn.getAttribute("data-id");
          btn.setAttribute("aria-pressed", on ? "true" : "false");
        });
      }
      saveState(state);
      root.dispatchEvent(new CustomEvent("ee-ship-change", { bubbles: true, detail: Object.assign({}, state) }));
    }

    if (controls && !controls.getAttribute("data-ready")) {
      controls.setAttribute("data-ready", "1");
      if (!compact) {
        controls.innerHTML =
          '<fieldset><legend>Hull</legend><div class="sb-opts">' + optionButtons(HULLS, "hull", state) + "</div></fieldset>" +
          '<fieldset><legend>Wings / fins</legend><div class="sb-opts">' + optionButtons(WINGS, "wings", state) + "</div></fieldset>" +
          '<fieldset><legend>Engines</legend><div class="sb-opts">' + optionButtons(ENGINES, "engines", state) + "</div></fieldset>" +
          '<fieldset><legend>Cockpit</legend><div class="sb-opts">' + optionButtons(COCKPITS, "cockpit", state) + "</div></fieldset>" +
          '<fieldset><legend>Color</legend><div class="sb-colors">' + colorButtons(state) + "</div></fieldset>" +
          '<div class="sb-actions">' +
            '<button type="button" class="btn btn-primary" data-act="randomize">Randomize</button>' +
            '<button type="button" class="btn btn-secondary" data-act="reset">Reset</button>' +
          "</div>";
      }
      controls.addEventListener("click", function (ev) {
        var btn = ev.target.closest("[data-key][data-id], [data-act]");
        if (!btn || !controls.contains(btn)) return;
        var act = btn.getAttribute("data-act");
        if (act === "randomize") {
          state.hull = HULLS[Math.floor(Math.random() * HULLS.length)].id;
          state.wings = WINGS[Math.floor(Math.random() * WINGS.length)].id;
          state.engines = ENGINES[Math.floor(Math.random() * ENGINES.length)].id;
          state.cockpit = COCKPITS[Math.floor(Math.random() * COCKPITS.length)].id;
          state.color = COLORS[Math.floor(Math.random() * COLORS.length)].id;
          paint();
          return;
        }
        if (act === "reset") {
          state = Object.assign({}, DEFAULTS);
          paint();
          return;
        }
        var key = btn.getAttribute("data-key");
        var id = btn.getAttribute("data-id");
        if (key && id) {
          state[key] = id;
          paint();
        }
      });
    }

    paint();
    return {
      getState: function () { return Object.assign({}, state); },
      setState: function (next) { state = Object.assign(state, next || {}); paint(); },
      randomize: function () {
        var r = controls && controls.querySelector('[data-act="randomize"]');
        if (r) r.click();
        else {
          state.hull = HULLS[Math.floor(Math.random() * HULLS.length)].id;
          state.wings = WINGS[Math.floor(Math.random() * WINGS.length)].id;
          state.engines = ENGINES[Math.floor(Math.random() * ENGINES.length)].id;
          state.cockpit = COCKPITS[Math.floor(Math.random() * COCKPITS.length)].id;
          state.color = COLORS[Math.floor(Math.random() * COLORS.length)].id;
          paint();
        }
      },
      reset: function () { state = Object.assign({}, DEFAULTS); paint(); }
    };
  }

  function bootPage() {
    var root = document.getElementById("ship-builder");
    if (root) mount(root);
  }

  function bootHero() {
    var dock = document.getElementById("hero-craft-dock");
    var toggle = document.getElementById("hero-craft-toggle");
    if (!dock) return;
    var stage = dock.querySelector("[data-ship-stage]");
    if (!stage) {
      stage = document.createElement("div");
      stage.className = "ee-ship-stage";
      stage.setAttribute("data-ship-stage", "");
      dock.appendChild(stage);
    }
    var api = mount(dock, { compact: true });

    function setMode(mode) {
      var m = mode === "builder" ? "builder" : "saucer";
      document.documentElement.setAttribute("data-hero-craft", m);
      if (m === "builder") {
        document.documentElement.setAttribute("data-side", "ufo");
        var tag = document.getElementById("side-tag");
        if (tag) tag.textContent = "· From Space";
      }
      if (toggle) {
        toggle.querySelectorAll("[data-hero-mode]").forEach(function (btn) {
          btn.setAttribute("aria-pressed", btn.getAttribute("data-hero-mode") === m ? "true" : "false");
        });
      }
    }
    if (toggle) {
      toggle.addEventListener("click", function (ev) {
        var btn = ev.target.closest("[data-hero-mode]");
        if (!btn) return;
        setMode(btn.getAttribute("data-hero-mode"));
      });
    }
    setMode(document.documentElement.getAttribute("data-hero-craft") || "saucer");
    return api;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { bootPage(); bootHero(); });
  } else {
    bootPage();
    bootHero();
  }

  global.EEShipBuilder = { mount: mount, defaults: DEFAULTS, colors: COLORS };
})(window);
