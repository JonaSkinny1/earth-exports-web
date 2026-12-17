/* Galactic Identification souvenir card maker.
   Name and uploaded photos stay in this browser only and are never sent anywhere.
   Species headshots are crops of current approved Earth file card illustrations.
   Fiction souvenir — not a real identification document. */
(function () {
  "use strict";

  var SPECIES = [
    { id: "human", name: "Human", slug: null, origin: "Earth" },
    { id: "ventkin", name: "Ventkin", slug: "ventkin", origin: "Europa" },
    { id: "icecutters", name: "Icecutters", slug: "icecutters", origin: "Enceladus" },
    { id: "hazedrift", name: "Hazedrift", slug: "hazedrift", origin: "Titan" },
    { id: "veilborn", name: "Veilborn", slug: "veilborn", origin: "Venus" },
    { id: "red-watchers", name: "Red Watchers", slug: "red-watchers", origin: "Mars" },
    { id: "slagbacks", name: "Slagbacks", slug: "slagbacks", origin: "Io" },
    { id: "wellkeepers", name: "Wellkeepers", slug: "wellkeepers", origin: "Ceres" },
    { id: "farfallen", name: "Farfallen", slug: "farfallen", origin: "Triton" },
    { id: "lodestars", name: "Lodestars", slug: "lodestars", origin: "Ganymede" },
    { id: "edgewardens", name: "Edgewardens", slug: "edgewardens", origin: "Charon" },
    { id: "greylight", name: "Greylight", slug: "greylight", origin: "TRAPPIST-1e" },
    { id: "bronzeridge", name: "Bronzeridge", slug: "bronzeridge", origin: "Kepler-452b" },
    { id: "ceti-highborn", name: "Ceti Highborn", slug: "ceti-highborn", origin: "Tau Ceti" },
    { id: "darkreed", name: "Darkreed", slug: "darkreed", origin: "Kepler-186f" },
    { id: "the-kindled", name: "The Kindled", slug: "the-kindled", origin: "55 Cancri e" },
    { id: "amberhive", name: "Amberhive", slug: "amberhive", origin: "Kepler-62f" },
    { id: "greenlings", name: "Greenlings", slug: "greenlings", origin: "Proxima Centauri b" },
    { id: "protocol-nine", name: "Protocol Nine", slug: "protocol-nine", origin: "Barnard's Star" },
    { id: "junkwrights", name: "Junkwrights", slug: "junkwrights", origin: "The dust ring around Fomalhaut" },
    { id: "bisola", name: "Bisola", slug: "bisola", origin: "Kepler-47" },
    { id: "the-hushed", name: "The Hushed", slug: "the-hushed", origin: "Epsilon Eridani" },
    { id: "mimics", name: "Mimics", slug: "mimics", origin: "Luyten's Star" },
    { id: "starwake-comet", name: "Starwake (Comet Culture)", slug: "starwake-comet", origin: "No listed homeworld" }
  ];

  var ORIGINS = [
    "Earth", "Europa", "Enceladus", "Titan", "Venus", "Mars", "Io", "Ceres",
    "Triton", "Ganymede", "Charon", "TRAPPIST-1e", "Kepler-452b", "Tau Ceti",
    "Kepler-186f", "55 Cancri e", "Kepler-62f", "Proxima Centauri b",
    "Barnard's Star", "The dust ring around Fomalhaut", "Kepler-47",
    "Epsilon Eridani", "Luyten's Star", "No listed homeworld", "Ohio Outpost // Sol-3"
  ];

  var ROLES = [
    "Smuggler", "Pirate", "Crew", "Merchant", "Driver",
    "Navigator", "Mechanic", "Courier", "Salvager", "Trader",
    "Medic", "Scout", "Captain", "Cargo Hauler",
    "Lane Pilot", "Hold Tender", "Dock Clerk", "Surveyor",
    "Quartermaster", "Beacon Keeper", "Pattern Runner", "Vent Diver",
    "Archivist", "Customs Clerk"
  ];

  var SHIPS = [
    "", "Earth Mule", "Frostrunner", "Kiln Barge", "Longwick Courier",
    "Lantern Skiff", "Salvage Tug", "Edgerunner", "Twin-Sun Hauler",
    "Cosmic Voyager"
  ];

  var THEMES = {
    teal: {
      label: "Sol Teal",
      bg: "#0B1C22",
      bg2: "#12333C",
      ink: "#E8F4F2",
      muted: "#9BB8B4",
      accent: "#2A9D8F",
      accent2: "#E26D1E",
      line: "#1E4A52",
      foil: "#C9E8E2"
    },
    amber: {
      label: "Dock Amber",
      bg: "#1C140A",
      bg2: "#2A1C0C",
      ink: "#F3E6C8",
      muted: "#C4A882",
      accent: "#E26D1E",
      accent2: "#F0C14B",
      line: "#5A3A16",
      foil: "#F0C14B"
    },
    violet: {
      label: "Helion Violet",
      bg: "#16101F",
      bg2: "#241833",
      ink: "#F0E8F8",
      muted: "#B5A3C9",
      accent: "#8B6CC4",
      accent2: "#D4A017",
      line: "#3A2A52",
      foil: "#D8C8F0"
    },
    copper: {
      label: "Copper Hull",
      bg: "#1A100C",
      bg2: "#2A1810",
      ink: "#F4E6D6",
      muted: "#C4A090",
      accent: "#C46A3A",
      accent2: "#2A9D8F",
      line: "#5A3020",
      foil: "#E8B090"
    },
    ice: {
      label: "Ice Blue",
      bg: "#0A141C",
      bg2: "#102030",
      ink: "#E4F0F8",
      muted: "#8AADC0",
      accent: "#5B8FA8",
      accent2: "#D4A017",
      line: "#1E3A4A",
      foil: "#C8E0F0"
    },
    ember: {
      label: "Kiln Ember",
      bg: "#1A0C0A",
      bg2: "#2A1210",
      ink: "#F8E8E0",
      muted: "#C89888",
      accent: "#C4452A",
      accent2: "#E26D1E",
      line: "#5A2018",
      foil: "#F0B090"
    },
    night: {
      label: "Night Ledger",
      bg: "#0B0E14",
      bg2: "#161B24",
      ink: "#E8ECF0",
      muted: "#8A93A0",
      accent: "#5B8FA8",
      accent2: "#E26D1E",
      line: "#2A3344",
      foil: "#C8D0D8"
    },
    bone: {
      label: "Bone Paper",
      bg: "#E8DCC4",
      bg2: "#F2E8D2",
      ink: "#2A2218",
      muted: "#6A5A44",
      accent: "#8B3A1A",
      accent2: "#1A5A4A",
      line: "#B8A888",
      foil: "#6A4A20"
    }
  };

  var CLEARANCE = {
    "Smuggler": "Hold inspected in fun only. This card opens no hatch and clears no cargo.",
    "Pirate": "No raid authority. A souvenir mark, nothing more.",
    "Crew": "Cleared, as a joke, to stand a watch on a souvenir lane.",
    "Merchant": "Cleared to bargain at the open stalls — in fiction, and for fun.",
    "Driver": "Cleared to sit the Earth Mule bench in this story only.",
    "Navigator": "Star map access: souvenir grade. Do not plot a real heading from this card.",
    "Mechanic": "Cleared to look, not to wrench, at any real drive.",
    "Courier": "Packet cleared for make-believe. No real mail is in this fold.",
    "Salvager": "Claim rights: none. A pretty tag for a pretty wreck in a story.",
    "Trader": "Booth rights on the stall floor of the imagination.",
    "Medic": "No license to treat. Keep the kit for the tale.",
    "Scout": "Recon notes welcome. This card grants no real range.",
    "Captain": "Command of a fictional helm. The real dock does not salute this card.",
    "Cargo Hauler": "Manifest rights: souvenir only. No crate will move for this mark.",
    "Lane Pilot": "Lane clearance is painted, not granted.",
    "Hold Tender": "The hold in this story is tidy. Real hatches stay shut.",
    "Dock Clerk": "Stamps for show. No real ledger will take this mark.",
    "Surveyor": "Charts sketched for fun. Distances stay with the official map.",
    "Quartermaster": "Stores counted in play. No real inventory moves.",
    "Beacon Keeper": "The lamp is a picture. No real beacon answers this card.",
    "Pattern Runner": "Patterns followed in stories, not in any live relay.",
    "Vent Diver": "The vent is a drawing. Keep your real lungs dry.",
    "Archivist": "This page may be copied into a scrapbook, not into a real file.",
    "Customs Clerk": "No real inspection power. Smile, stamp the souvenir, and move along."
  };
  var DEFAULT_CLEARANCE = "A fiction souvenir from the Ohio Outpost. Not a real identification document.";

  var ISSUER = "Earth Exports · Ohio Outpost // Sol-3 · EE-OH-0001";
  var layouts = { horizontal: [1050, 660], vertical: [660, 1000], badge: [740, 860] };

  var els = {};
  var speciesImg = null;
  var uploadImg = null;
  var noiseCanvas = null;
  var logoImg = null;
  var headCache = {};
  var state = {
    holder: "",
    flipped: false,
    speciesChangingOrigin: true
  };

  function $(id) { return document.getElementById(id); }

  function pad(n, w) {
    var s = String(n);
    while (s.length < w) s = "0" + s;
    return s;
  }

  function randHolder() {
    var n = Math.floor(Math.random() * 1000000);
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    var c = a.charAt(Math.floor(Math.random() * a.length));
    return "EE-H-" + c + pad(n, 6);
  }

  function tyStamp(d) {
    d = d || new Date();
    var start = new Date(d.getFullYear(), 0, 0);
    var day = Math.floor((d - start) / 86400000);
    return "TY " + d.getFullYear() + " · Day " + day;
  }

  function fillSelect(sel, items, withCustom) {
    sel.innerHTML = "";
    items.forEach(function (item) {
      var o = document.createElement("option");
      if (typeof item === "string") {
        o.value = item;
        o.textContent = item || "— none —";
      } else {
        o.value = item.id;
        o.textContent = item.name;
      }
      sel.appendChild(o);
    });
    if (withCustom) {
      var c = document.createElement("option");
      c.value = "__custom__";
      c.textContent = "Custom…";
      sel.appendChild(c);
    }
  }

  function speciesById(id) {
    for (var i = 0; i < SPECIES.length; i++) if (SPECIES[i].id === id) return SPECIES[i];
    return SPECIES[0];
  }

  function themeOf() { return THEMES[els.theme.value] || THEMES.teal; }

  function roleValue() {
    if (els.role.value === "__custom__") return (els.roleCustom.value || "Traveler").trim();
    return els.role.value;
  }

  function originValue() {
    if (els.origin.value === "__custom__") return (els.originCustom.value || "Unknown").trim();
    return els.origin.value;
  }

  function shipValue() {
    if (els.ship.value === "__custom__") return (els.shipCustom.value || "").trim();
    return els.ship.value;
  }

  function nameValue() {
    return (els.alias.value || "").trim() || "HOLD FOR MARK";
  }

  function handleValue() {
    var h = (els.handle.value || "").trim();
    return h || nameValue();
  }

  function homePortValue() {
    return (els.homeport.value || "").trim() || "Ohio Outpost // Sol-3";
  }

  function clearanceLine() {
    var r = roleValue();
    return CLEARANCE[r] || DEFAULT_CLEARANCE;
  }

  function hashStr(s) {
    var h = 2166136261;
    s = String(s || "");
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makeNoise(w, h) {
    if (!noiseCanvas) {
      noiseCanvas = document.createElement("canvas");
      noiseCanvas.width = 256;
      noiseCanvas.height = 256;
      var c = noiseCanvas.getContext("2d");
      var img = c.createImageData(256, 256);
      for (var i = 0; i < img.data.length; i += 4) {
        var v = 80 + Math.floor(Math.random() * 100);
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 40;
      }
      c.putImageData(img, 0, 0);
    }
    return noiseCanvas;
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawPhoto(ctx, img, x, y, w, h, r, zoom, panX, panY) {
    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.clip();
    ctx.fillStyle = "#141A22";
    ctx.fillRect(x, y, w, h);
    if (img && img.complete && img.naturalWidth) {
      var iw = img.naturalWidth, ih = img.naturalHeight;
      var scale = Math.max(w / iw, h / ih) * (zoom || 1);
      var dw = iw * scale, dh = ih * scale;
      var dx = x + (w - dw) / 2 + (panX || 0) / 100 * w * 0.4;
      var dy = y + (h - dh) / 2 + (panY || 0) / 100 * h * 0.4;
      ctx.drawImage(img, dx, dy, dw, dh);
    } else {
      ctx.strokeStyle = "rgba(255,255,255,0.15)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h * 0.42, Math.min(w, h) * 0.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h * 0.85, Math.min(w, h) * 0.28, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    }
    ctx.restore();
  }

  function activePhoto() {
    var src = photoSource();
    if (src === "upload") return uploadImg;
    if (src === "species") return speciesImg;
    return null;
  }

  function photoSource() {
    var r = document.querySelector('input[name="gid-photosrc"]:checked');
    return r ? r.value : "species";
  }

  function layoutSize() {
    return layouts[els.layout.value] || layouts.horizontal;
  }

  function setCanvasSize(cv, w, h) {
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }
  }

  function drawFront(cv) {
    var layout = els.layout.value;
    var size = layoutSize();
    var W = size[0], H = size[1];
    setCanvasSize(cv, W, H);
    var ctx = cv.getContext("2d");
    var t = themeOf();
    var style = els.style.value;
    paintCardGround(ctx, W, H, t, style);
    if (layout === "vertical") drawFrontVertical(ctx, W, H, t, style);
    else if (layout === "badge") drawFrontBadge(ctx, W, H, t, style);
    else drawFrontHorizontal(ctx, W, H, t, style);
    paintStyleOverlay(ctx, W, H, t, style);
    paintSouvenirMark(ctx, W, H, t, true);
  }

  function drawBack(cv) {
    var size = layoutSize();
    var W = size[0], H = size[1];
    setCanvasSize(cv, W, H);
    var ctx = cv.getContext("2d");
    var t = themeOf();
    var style = els.style.value;
    paintCardGround(ctx, W, H, t, style);
    drawBackCommon(ctx, W, H, t, style);
    paintStyleOverlay(ctx, W, H, t, style);
    paintSouvenirMark(ctx, W, H, t, false);
  }

  function paintCardGround(ctx, W, H, t, style) {
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, t.bg);
    g.addColorStop(1, t.bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (style === "retro" || (style !== "sleek" && t.bg[1] > "8")) {
      /* keep */
    }
    var pad = style === "badge" ? 18 : 16;
    ctx.save();
    ctx.strokeStyle = t.line;
    ctx.lineWidth = style === "retro" ? 6 : 2;
    roundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, style === "badge" ? 28 : 10);
    ctx.stroke();
    if (style === "retro") {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = t.accent;
      roundRect(ctx, pad + 8, pad + 8, W - pad * 2 - 16, H - pad * 2 - 16, 4);
      ctx.stroke();
    }
    if (style === "holographic") {
      var hg = ctx.createLinearGradient(pad, pad, W - pad, pad);
      hg.addColorStop(0, "#5B8FA8");
      hg.addColorStop(0.33, "#8B6CC4");
      hg.addColorStop(0.66, "#2A9D8F");
      hg.addColorStop(1, "#E26D1E");
      ctx.strokeStyle = hg;
      ctx.lineWidth = 4;
      roundRect(ctx, pad + 3, pad + 3, W - pad * 2 - 6, H - pad * 2 - 6, 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  function paintStyleOverlay(ctx, W, H, t, style) {
    if (style === "worn" || style === "holographic") {
      ctx.save();
      ctx.globalCompositeOperation = "overlay";
      ctx.globalAlpha = style === "worn" ? 0.28 : 0.16;
      var n = makeNoise();
      ctx.drawImage(n, 0, 0, W, H);
      ctx.restore();
    }
    if (style === "worn") {
      ctx.save();
      ctx.globalAlpha = 0.12;
      ctx.strokeStyle = t.muted;
      ctx.lineWidth = 1;
      for (var i = 0; i < 8; i++) {
        ctx.beginPath();
        var x1 = 30 + (hashStr(state.holder + i) % (W - 60));
        var y1 = 30 + (hashStr("y" + i + state.holder) % (H - 60));
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + 40 + (i * 7) % 80, y1 + ((i % 2) ? 8 : -6));
        ctx.stroke();
      }
      var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.7);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(0,0,0,0.28)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    if (style === "holographic") {
      ctx.save();
      var fg = ctx.createLinearGradient(0, 0, W, H);
      fg.addColorStop(0, "rgba(90,180,200,0.08)");
      fg.addColorStop(0.5, "rgba(180,120,220,0.10)");
      fg.addColorStop(1, "rgba(226,109,30,0.08)");
      ctx.fillStyle = fg;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  function paintSouvenirMark(ctx, W, H, t, isFront) {
    ctx.save();
    ctx.fillStyle = t.muted;
    ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    var pad = 28;
    ctx.fillText("SOUVENIR · NOT A REAL ID", pad, H - 20);
    ctx.textAlign = "right";
    ctx.fillText("Packed on Sol-3, bound for the stars.", W - pad, H - 20);
    ctx.restore();
  }

  function fieldLabel(ctx, t, x, y, label) {
    ctx.fillStyle = t.muted;
    ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(String(label).toUpperCase(), x, y);
  }

  function fieldValue(ctx, t, x, y, value, size) {
    ctx.fillStyle = t.ink;
    ctx.font = "600 " + (size || 26) + "px Outfit, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(String(value), x, y);
  }


  function drawStamp(ctx, t, cx, cy, r) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18);
    ctx.strokeStyle = t.foil;
    ctx.fillStyle = t.foil;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r - 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 10px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.fillText("OHIO OUTPOST", 0, -8);
    ctx.font = "600 9px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.fillText("SOUVENIR", 0, 8);
    ctx.restore();
  }

  function drawHeaderBand(ctx, W, t, style, y, compact) {
    ctx.save();
    ctx.fillStyle = t.accent;
    ctx.font = "600 12px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText("EARTH EXPORTS", 36, y);
    ctx.textAlign = "right";
    ctx.fillStyle = t.ink;
    ctx.fillText(compact ? "GALACTIC ID" : "GALACTIC IDENTIFICATION", W - 36, y);
    ctx.fillStyle = t.muted;
    ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText(ISSUER, 36, y + 20);
    ctx.restore();
  }


  function vaultUnlocked() {
    try { return localStorage.getItem("ee-helion-vault") === "unlocked"; } catch (e) { return false; }
  }
  function vaultBreakerOn() {
    return !!(els.vaultBreaker && els.vaultBreaker.checked && vaultUnlocked());
  }
  function drawVaultBreakerMark(ctx, t, cx, cy) {
    if (!vaultBreakerOn()) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.22);
    ctx.strokeStyle = t.foil;
    ctx.fillStyle = t.foil;
    ctx.globalAlpha = 0.78;
    ctx.lineWidth = 2;
    var w = 132, h = 38;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 11px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.fillText("VAULT BREAKER", 0, 1);
    ctx.restore();
  }

  function currentPhotoZoom() { return Number(els.zoom.value) || 1; }
  function currentPanX() { return Number(els.panx.value) || 0; }
  function currentPanY() { return Number(els.pany.value) || 0; }

  function drawFrontHorizontal(ctx, W, H, t, style) {
    drawHeaderBand(ctx, W, t, style, 48, false);
    var photo = activePhoto();
    var px = 36, py = 86, pw = 300, ph = 430;
    drawPhoto(ctx, photo, px, py, pw, ph, style === "retro" ? 4 : 8, currentPhotoZoom(), currentPanX(), currentPanY());
    ctx.strokeStyle = t.line;
    ctx.lineWidth = 1.5;
    roundRect(ctx, px, py, pw, ph, style === "retro" ? 4 : 8);
    ctx.stroke();

    var x = 360;
    fieldLabel(ctx, t, x, 120, "Name / alias");
    fieldValue(ctx, t, x, 156, nameValue(), 36);
    fieldLabel(ctx, t, x, 200, "Role");
    fieldValue(ctx, t, x, 236, roleValue(), 30);
    fieldLabel(ctx, t, x, 284, "Species");
    fieldValue(ctx, t, x, 318, speciesById(els.species.value).name, 24);
    fieldLabel(ctx, t, x, 360, "Origin");
    fieldValue(ctx, t, x, 394, fitText(ctx, originValue(), W - x - 40, 24), 24);
    var ship = shipValue();
    if (ship) {
      fieldLabel(ctx, t, x, 436, "Ship");
      fieldValue(ctx, t, x, 470, ship, 22);
    }
    fieldLabel(ctx, t, x, 520, "Holder no.");
    fieldValue(ctx, t, x, 550, state.holder, 22);
    fieldLabel(ctx, t, 720, 520, "Issued");
    fieldValue(ctx, t, 720, 550, state.issued, 20);
    drawStamp(ctx, t, W - 110, 300, 52);
    drawVaultBreakerMark(ctx, t, W - 110, 430);
  }

  function drawFrontVertical(ctx, W, H, t, style) {
    drawHeaderBand(ctx, W, t, style, 48, true);
    var photo = activePhoto();
    var pw = W - 80, ph = 420, px = 40, py = 82;
    drawPhoto(ctx, photo, px, py, pw, ph, style === "badge" ? 16 : 8, currentPhotoZoom(), currentPanX(), currentPanY());
    ctx.strokeStyle = t.line;
    ctx.lineWidth = 1.5;
    roundRect(ctx, px, py, pw, ph, 8);
    ctx.stroke();
    var x = 40, y = 540;
    fieldLabel(ctx, t, x, y, "Name / alias");
    fieldValue(ctx, t, x, y + 36, nameValue(), 34);
    fieldLabel(ctx, t, x, y + 80, "Role");
    fieldValue(ctx, t, x, y + 114, roleValue(), 26);
    fieldLabel(ctx, t, x, y + 158, "Species");
    fieldValue(ctx, t, x, y + 190, speciesById(els.species.value).name, 22);
    fieldLabel(ctx, t, x, y + 230, "Origin");
    fieldValue(ctx, t, x, y + 262, fitText(ctx, originValue(), W - 80, 22), 22);
    var ship = shipValue();
    if (ship) {
      fieldLabel(ctx, t, x, y + 302, "Ship");
      fieldValue(ctx, t, x, y + 334, ship, 20);
    }
    fieldLabel(ctx, t, x, y + 380, "Holder no.");
    fieldValue(ctx, t, x, y + 410, state.holder, 20);
    fieldLabel(ctx, t, 340, y + 380, "Issued");
    fieldValue(ctx, t, 340, y + 410, state.issued, 18);
    drawVaultBreakerMark(ctx, t, W - 90, H - 70);
  }

  function drawFrontBadge(ctx, W, H, t, style) {
    ctx.save();
    ctx.fillStyle = t.accent;
    ctx.font = "600 12px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText("EARTH EXPORTS", W / 2, 48);
    ctx.fillStyle = t.ink;
    ctx.font = "600 22px Outfit, system-ui, sans-serif";
    ctx.fillText("GALACTIC IDENTIFICATION", W / 2, 76);
    ctx.restore();

    var photo = activePhoto();
    var size = 340;
    var px = (W - size) / 2, py = 100;
    drawPhoto(ctx, photo, px, py, size, size, size / 2, currentPhotoZoom(), currentPanX(), currentPanY());
    ctx.strokeStyle = t.foil;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(W / 2, py + size / 2, size / 2 + 2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = t.ink;
    ctx.font = "600 36px Outfit, system-ui, sans-serif";
    ctx.fillText(fitText(ctx, nameValue(), W - 80, 36), W / 2, 500);
    ctx.fillStyle = t.accent;
    ctx.font = "22px Outfit, system-ui, sans-serif";
    ctx.fillText(roleValue(), W / 2, 540);
    ctx.fillStyle = t.muted;
    ctx.font = "16px Outfit, system-ui, sans-serif";
    ctx.fillText(speciesById(els.species.value).name + "  ·  " + fitText(ctx, originValue(), 280, 16), W / 2, 574);
    var ship = shipValue();
    if (ship) {
      ctx.fillText(ship, W / 2, 602);
    }
    ctx.font = "13px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.fillStyle = t.ink;
    ctx.fillText(state.holder, W / 2, 650);
    ctx.fillStyle = t.muted;
    ctx.fillText(state.issued, W / 2, 672);
    ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.fillText(ISSUER, W / 2, 710);
    drawVaultBreakerMark(ctx, t, W / 2, 800);
  }

  function fitText(ctx, text, max, size) {
    text = String(text || "");
    ctx.font = "600 " + size + "px Outfit, system-ui, sans-serif";
    if (ctx.measureText(text).width <= max) return text;
    while (text.length > 1 && ctx.measureText(text + "…").width > max) {
      text = text.slice(0, -1);
    }
    return text + "…";
  }

  function drawBackCommon(ctx, W, H, t, style) {
    var tall = els.layout.value === "vertical" || els.layout.value === "badge";
    drawHeaderBand(ctx, W, t, style, 48, !tall ? true : (els.layout.value !== "horizontal"));
    ctx.save();
    var x = 40, y = 100;
    var gap = tall ? 1 : 0.82;
    ctx.fillStyle = t.muted;
    ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.textAlign = "left";
    ctx.fillText("MARK / HANDLE", x, y);
    ctx.fillStyle = t.ink;
    ctx.font = "italic 34px Georgia, 'Times New Roman', serif";
    ctx.fillText(handleValue(), x, y + 42);

    ctx.fillStyle = t.muted;
    ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.fillText("SHIP", x, y + Math.round(96 * gap));
    ctx.fillStyle = t.ink;
    ctx.font = "600 24px Outfit, system-ui, sans-serif";
    ctx.fillText(shipValue() || "— unlisted —", x, y + Math.round(128 * gap));

    ctx.fillStyle = t.muted;
    ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.fillText("HOME PORT", x, y + Math.round(176 * gap));
    ctx.fillStyle = t.ink;
    ctx.font = "600 24px Outfit, system-ui, sans-serif";
    ctx.fillText(fitText(ctx, homePortValue(), W - 80, 24), x, y + Math.round(208 * gap));

    var boxY = y + Math.round(246 * gap);
    var boxH = tall ? 160 : 108;
    ctx.strokeStyle = t.line;
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, boxY, W - 80, boxH, 8);
    ctx.stroke();
    ctx.fillStyle = t.muted;
    ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.fillText("CLEARANCE  ·  FICTION ONLY", x + 16, boxY + 24);
    ctx.fillStyle = t.ink;
    ctx.font = "600 18px Outfit, system-ui, sans-serif";
    wrapText(ctx, clearanceLine(), x + 16, boxY + 52, W - 112, 24);

    var barH = tall ? 70 : 56;
    var barY = boxY + boxH + (tall ? 28 : 18);
    drawBarcode(ctx, t, x, barY, W - 80, barH, state.holder + ISSUER);

    ctx.fillStyle = t.muted;
    ctx.font = "12px 'IBM Plex Mono', ui-monospace, monospace";
    ctx.fillText("HOLDER  " + state.holder, x, barY + barH + 22);
    ctx.fillText("ISSUED  " + state.issued, x, barY + barH + 42);
    if (vaultBreakerOn()) {
      ctx.fillStyle = t.foil;
      ctx.font = "600 11px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.textAlign = "left";
      ctx.fillText("MARK  VAULT BREAKER", x, barY + barH + 62);
    }
    ctx.restore();
  }

  function wrapText(ctx, text, x, y, max, lh) {
    var words = String(text).split(/\s+/);
    var line = "";
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > max && line) {
        ctx.fillText(line, x, y);
        line = words[i];
        y += lh;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, y);
  }

  function drawBarcode(ctx, t, x, y, w, h, seed) {
    ctx.save();
    ctx.fillStyle = t.bg === "#E8DCC4" ? "rgba(42,34,24,0.08)" : "rgba(255,255,255,0.06)";
    ctx.fillRect(x, y, w, h);
    var n = 64;
    var bw = w / n;
    for (var i = 0; i < n; i++) {
      var v = hashStr(seed + ":" + i);
      var on = (v % 5) !== 0;
      var thick = 0.45 + (v % 3) * 0.2;
      if (on) {
        ctx.fillStyle = t.ink;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(x + i * bw, y + 8, Math.max(1.5, bw * thick), h - 16);
      }
    }
    ctx.restore();
  }

  function syncCustomFields() {
    toggle(els.roleCustom, els.roleCustomLab, els.role.value === "__custom__");
    toggle(els.originCustom, els.originCustomLab, els.origin.value === "__custom__");
    toggle(els.shipCustom, els.shipCustomLab, els.ship.value === "__custom__");
    var src = photoSource();
    var showUpload = src === "upload";
    var showZoom = src !== "none";
    toggle(els.upload, els.uploadLab, showUpload);
    els.zoomRow.classList.toggle("gid-hidden", !showZoom);
  }

  function toggle(input, lab, on) {
    if (input) input.classList.toggle("gid-hidden", !on);
    if (lab) lab.classList.toggle("gid-hidden", !on);
    if (input) input.disabled = !on;
  }

  function loadSpeciesHead(slug, cb) {
    if (!slug) {
      speciesImg = null;
      if (cb) cb();
      return;
    }
    if (headCache[slug] && headCache[slug].complete) {
      speciesImg = headCache[slug];
      if (cb) cb();
      return;
    }
    var img = new Image();
    img.onload = function () {
      headCache[slug] = img;
      speciesImg = img;
      if (cb) cb();
    };
    img.onerror = function () {
      speciesImg = null;
      if (cb) cb();
    };
    img.src = "images/id-heads/" + slug + ".webp" + (slug === "slagbacks" ? "?v=20261217-8legs" : "");
  }

  function render() {
    syncCustomFields();
    if (els.flip) els.flip.setAttribute("data-style", els.style.value);
    drawFront(els.front);
    drawBack(els.back);
    /* Keep the back face sized to the front so the 3D flip lines up. */
    els.back.style.width = "100%";
    els.back.style.height = "100%";
  }

  function scheduleRender() {
    if (scheduleRender.tid) cancelAnimationFrame(scheduleRender.tid);
    scheduleRender.tid = requestAnimationFrame(render);
  }

  function onSpeciesChange() {
    var sp = speciesById(els.species.value);
    if (sp.origin && els.origin.value !== "__custom__") {
      if (ORIGINS.indexOf(sp.origin) !== -1) els.origin.value = sp.origin;
    }
    if (photoSource() === "species") {
      loadSpeciesHead(sp.slug, scheduleRender);
    } else {
      scheduleRender();
    }
  }

  function onPhotoSource() {
    var sp = speciesById(els.species.value);
    if (photoSource() === "species") loadSpeciesHead(sp.slug, scheduleRender);
    else scheduleRender();
  }

  function onUpload(ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) {
      uploadImg = null;
      scheduleRender();
      return;
    }
    if (!file.type || file.type.indexOf("image/") !== 0) {
      setStatus("That file is not an image. Choose a picture from this device.");
      ev.target.value = "";
      return;
    }
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        uploadImg = img;
        /* Keep the data URL in memory only. It is not posted or stored on a server. */
        scheduleRender();
        setStatus("Photo loaded in this browser only. Nothing was uploaded.");
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function flipCard() {
    state.flipped = !state.flipped;
    els.flip.classList.toggle("is-back", state.flipped);
    els.flipBtn.textContent = state.flipped ? "Show front" : "Flip to back";
    els.flipBtn.setAttribute("aria-pressed", state.flipped ? "true" : "false");
  }

  function randomPick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randomize() {
    var role = randomPick(ROLES);
    els.role.value = role;
    var sp = randomPick(SPECIES.filter(function (s) { return s.slug; }));
    els.species.value = sp.id;
    els.origin.value = sp.origin;
    var themes = Object.keys(THEMES);
    els.theme.value = randomPick(themes);
    els.style.value = randomPick(["sleek", "worn", "holographic", "retro"]);
    els.layout.value = randomPick(["horizontal", "vertical", "badge"]);
    var ship = randomPick(SHIPS);
    els.ship.value = ship || "";
    els.homeport.value = randomPick(["Ohio Outpost // Sol-3", "Earth", sp.origin]);
    state.holder = randHolder();
    state.issued = tyStamp();
    var names = document.querySelector('input[name="gid-photosrc"][value="species"]');
    if (names) names.checked = true;
    loadSpeciesHead(sp.slug, scheduleRender);
    setStatus("New souvenir issued: " + state.holder + "  ·  " + state.issued);
  }

  function safeName() {
    return nameValue().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "card";
  }

  function downloadOne(cv, side) {
    var a = document.createElement("a");
    a.href = cv.toDataURL("image/png");
    a.download = "galactic-id-" + safeName() + "-" + side + ".png";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  function downloadFront() { downloadOne(els.front, "front"); setStatus("Saved the front as a PNG on this device."); }
  function downloadBack() { drawBack(els.back); downloadOne(els.back, "back"); setStatus("Saved the back as a PNG on this device."); }
  function downloadBoth() {
    downloadFront();
    window.setTimeout(function () { downloadBack(); }, 400);
  }

  function setStatus(msg) {
    if (els.status) els.status.textContent = msg || "";
  }

  function init() {
    els.alias = $("gid-alias");
    els.role = $("gid-role");
    els.roleCustom = $("gid-role-custom");
    els.roleCustomLab = $("gid-role-custom-lab");
    els.species = $("gid-species");
    els.origin = $("gid-origin");
    els.originCustom = $("gid-origin-custom");
    els.originCustomLab = $("gid-origin-custom-lab");
    els.theme = $("gid-theme");
    els.style = $("gid-style");
    els.layout = $("gid-layout");
    els.ship = $("gid-ship");
    els.shipCustom = $("gid-ship-custom");
    els.shipCustomLab = $("gid-ship-custom-lab");
    els.homeport = $("gid-homeport");
    els.handle = $("gid-handle");
    els.upload = $("gid-upload");
    els.uploadLab = $("gid-upload-lab");
    els.zoom = $("gid-zoom");
    els.panx = $("gid-panx");
    els.pany = $("gid-pany");
    els.zoomRow = $("gid-zoom-row");
    els.front = $("gid-front");
    els.back = $("gid-back");
    els.flip = $("gid-flip");
    els.flipBtn = $("gid-flip-btn");
    els.status = $("gid-status");
    els.vaultBreaker = $("gid-vault-breaker");
    els.vaultBreakerRow = $("gid-vault-breaker-row");
    if (!els.front || !els.alias) return;

    fillSelect(els.role, ROLES, true);
    fillSelect(els.species, SPECIES, false);
    fillSelect(els.origin, ORIGINS, true);
    fillSelect(els.ship, SHIPS, true);
    els.theme.innerHTML = "";
    Object.keys(THEMES).forEach(function (k) {
      var o = document.createElement("option");
      o.value = k;
      o.textContent = THEMES[k].label;
      els.theme.appendChild(o);
    });

    state.holder = randHolder();
    state.issued = tyStamp();
    els.role.value = "Crew";
    els.species.value = "ventkin";
    els.origin.value = "Europa";
    els.theme.value = "teal";
    els.style.value = "sleek";
    els.layout.value = "horizontal";
    els.alias.value = "";
    els.homeport.value = "Ohio Outpost // Sol-3";
    if (els.vaultBreakerRow && vaultUnlocked()) {
      els.vaultBreakerRow.classList.remove("gid-hidden");
    }
    if (els.vaultBreaker) {
      els.vaultBreaker.addEventListener("change", scheduleRender);
    }

    ["alias", "role", "roleCustom", "species", "origin", "originCustom", "theme", "style", "layout", "ship", "shipCustom", "homeport", "handle", "zoom", "panx", "pany"].forEach(function (k) {
      if (!els[k]) return;
      els[k].addEventListener("input", k === "species" ? onSpeciesChange : scheduleRender);
      els[k].addEventListener("change", k === "species" ? onSpeciesChange : scheduleRender);
    });
    document.querySelectorAll('input[name="gid-photosrc"]').forEach(function (r) {
      r.addEventListener("change", onPhotoSource);
    });
    els.upload.addEventListener("change", onUpload);
    els.flipBtn.addEventListener("click", flipCard);
    $("gid-random").addEventListener("click", randomize);
    $("gid-dl-front").addEventListener("click", downloadFront);
    $("gid-dl-back").addEventListener("click", downloadBack);
    $("gid-dl-both").addEventListener("click", downloadBoth);

    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    ready.then(function () {
      loadSpeciesHead("ventkin", scheduleRender);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
