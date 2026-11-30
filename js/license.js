(function () {
  var form = document.getElementById("license-form");
  var canvas = document.getElementById("license-canvas");
  if (!form || !canvas) return;
  var ctx = canvas.getContext("2d");
  var logo = new Image();
  logo.src = "assets/logos/ee-logo-sol3-final.png";

  var worlds = [
    "Earth",
    "Europa, a moon of Jupiter",
    "Enceladus, a moon of Saturn",
    "Titan, a moon of Saturn",
    "Venus",
    "Mars",
    "Io, a moon of Jupiter",
    "Ceres",
    "Triton, a moon of Neptune",
    "Ganymede, a moon of Jupiter",
    "Charon, Pluto’s moon"
  ];
  var ships = ["Earth Mule", "Frostrunner", "Kiln Barge", "Longwick Courier", "Lantern Skiff", "Salvage Tug", "Edgerunner", "Twin-Sun Hauler", "Cosmic Voyager"];

  var worldSel = document.getElementById("lic-world");
  var shipSel = document.getElementById("lic-ship");
  worlds.forEach(function (w) {
    var o = document.createElement("option"); o.value = w; o.textContent = w; worldSel.appendChild(o);
  });
  var customW = document.createElement("option"); customW.value = "other"; customW.textContent = "Other (type below)"; worldSel.appendChild(customW);
  ships.forEach(function (s) {
    var o = document.createElement("option"); o.value = s; o.textContent = s; shipSel.appendChild(o);
  });
  var customS = document.createElement("option"); customS.value = "other"; customS.textContent = "Other (type below)"; shipSel.appendChild(customS);

  function cadetNo(name, ship) {
    var s = (name + "|" + ship).toUpperCase();
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
    var n = Math.abs(h) % 10000;
    return "EE-CAD-" + String(n).padStart(4, "0");
  }

  function draw() {
    var name = document.getElementById("lic-name").value.trim() || "Cadet";
    var ship = shipSel.value === "other" ? (document.getElementById("lic-ship-other").value.trim() || "Unnamed ship") : shipSel.value;
    var world = worldSel.value === "other" ? (document.getElementById("lic-world-other").value.trim() || "Earth") : worldSel.value;
    var no = cadetNo(name, ship);
    var w = canvas.width, h = canvas.height;
    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#121820");
    bg.addColorStop(1, "#0B0E14");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#00A896";
    ctx.lineWidth = 6;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.strokeStyle = "rgba(247,127,0,.55)";
    ctx.lineWidth = 1;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, 48, 44, 86, 86);
    ctx.fillStyle = "#E0E6ED";
    ctx.font = "700 28px Outfit, sans-serif";
    ctx.fillText("EARTH EXPORTS", 150, 76);
    ctx.fillStyle = "#00A896";
    ctx.font = "16px IBM Plex Mono, monospace";
    ctx.fillText("CARGO LICENSE  ·  CADET", 150, 104);
    ctx.fillStyle = "#8B95A5";
    ctx.fillText("Ohio Outpost // Sol-3", 150, 126);

    function field(label, value, x, y) {
      ctx.fillStyle = "#8B95A5";
      ctx.font = "12px IBM Plex Mono, monospace";
      ctx.fillText(label, x, y);
      ctx.fillStyle = "#E6E0D4";
      ctx.font = "600 26px Outfit, sans-serif";
      ctx.fillText(value, x, y + 32);
    }
    field("NAME", name, 48, 180);
    field("SHIP", ship, 48, 250);
    field("HOME WORLD", world, 48, 320);
    field("LICENSE NO.", no, 48, 390);
    field("HOME PORT", "Earth", 420, 390);

    ctx.fillStyle = "#00A896";
    ctx.font = "14px IBM Plex Mono, monospace";
    ctx.fillText("Packed on Sol-3, bound for the stars.", 48, h - 58);
    ctx.fillStyle = "#8B95A5";
    ctx.font = "11px IBM Plex Mono, monospace";
    ctx.fillText("Fiction souvenir · not a government credential · Earth Exports", 48, h - 36);
  }

  ["lic-name", "lic-ship", "lic-world", "lic-ship-other", "lic-world-other"].forEach(function (id) {
    var n = document.getElementById(id);
    if (n) n.addEventListener("input", draw);
    if (n) n.addEventListener("change", draw);
  });
  logo.onload = draw;
  draw();

  document.getElementById("lic-download").addEventListener("click", function () {
    draw();
    var a = document.createElement("a");
    var name = (document.getElementById("lic-name").value.trim() || "cadet").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    a.href = canvas.toDataURL("image/png");
    a.download = "earth-exports-cadet-license-" + name + ".png";
    a.click();
  });
})();
