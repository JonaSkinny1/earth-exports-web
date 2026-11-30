(function () {
  var form = document.getElementById("scanner-form");
  var out = document.getElementById("scanner-out");
  if (!form || !out) return;
  var files = [];
  var video = document.getElementById("scanner-video");
  var stream = null;
  var scanning = false;

  function norm(s) {
    return String(s || "").trim().toLowerCase().replace(/^\s*ee:/, "").replace(/\s+/g, " ");
  }
  function find(q) {
    var n = norm(q);
    if (!n) return null;
    try {
      if (/^https?:/.test(q) || /\?q=/.test(q) || /scanner\.html/.test(q)) {
        var u = new URL(q, location.href);
        n = norm(u.searchParams.get("q") || u.hash.replace("#", "") || n);
      }
    } catch (e) {}
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      var aliases = [f.code, f.id, f.slug, f.name].concat(f.aliases || []);
      for (var j = 0; j < aliases.length; j++) {
        if (aliases[j] && norm(aliases[j]) === n) return f;
      }
    }
    return null;
  }

  function render(f) {
    if (!f) {
      out.innerHTML = "<p role='status'>No file by that name. Try a species (Ventkin), a slug (ventkin), or an Index code (SOL-01).</p>";
      return;
    }
    if (f.kind === "hidden") {
      out.innerHTML = '<div class="eg-scan-result" style="grid-template-columns:1fr"><div><p class="eg-quiz-progress">Misfiled leaf</p><h2>' + f.name + '</h2><p class="eg-log">' + f.log + '</p><p><a href="' + f.href + '">Open the torn page</a></p></div></div>';
      return;
    }
    out.innerHTML = '<div class="eg-scan-result"><div><img alt="' + f.name + ' Earth file" src="' + f.art + '?v=20261130-engage" width="750" height="1050"></div><div><p class="eg-quiz-progress">File ' + f.code + '</p><h2>' + f.name + '</h2><p class="eg-log">' + f.log + '</p><p><a href="' + f.index + '">Open the Alien Index entry</a> · <a href="star-map.html#' + f.id + '">Star map</a></p></div></div>';
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var q = document.getElementById("scanner-q").value;
    render(find(q));
    if (find(q)) {
      var url = new URL(location.href);
      url.searchParams.set("q", (find(q).slug || find(q).code));
      history.replaceState(null, "", url);
    }
  });

  var camBtn = document.getElementById("scanner-cam");
  if (camBtn) {
    camBtn.addEventListener("click", function () {
      if (scanning) { stopCam(); return; }
      startCam();
    });
  }

  function stopCam() {
    scanning = false;
    if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
    if (video) { video.classList.remove("is-on"); video.srcObject = null; }
    if (camBtn) camBtn.textContent = "Scan a QR code";
  }

  function startCam() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      out.innerHTML = "<p>This browser can’t open a camera. Type the file name instead.</p>";
      return;
    }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }).then(function (s) {
      stream = s;
      scanning = true;
      video.srcObject = s;
      video.classList.add("is-on");
      video.setAttribute("playsinline", "true");
      video.play();
      camBtn.textContent = "Stop camera";
      if ("BarcodeDetector" in window) loopDetect();
      else out.innerHTML = "<p>Camera is on, but this browser has no built-in QR reader. Type the code shown on the card or in the QR.</p>";
    }).catch(function () {
      out.innerHTML = "<p>Camera permission was declined. You can still type a file name.</p>";
    });
  }

  function loopDetect() {
    var det = new BarcodeDetector({ formats: ["qr_code"] });
    function tick() {
      if (!scanning) return;
      if (video.readyState >= 2) {
        det.detect(video).then(function (codes) {
          if (codes && codes[0] && codes[0].rawValue) {
            document.getElementById("scanner-q").value = codes[0].rawValue;
            render(find(codes[0].rawValue) || null);
            if (find(codes[0].rawValue)) stopCam();
          }
        }).catch(function () {});
      }
      requestAnimationFrame(tick);
    }
    tick();
  }

  fetch("data/scanner-files.json")
    .then(function (r) { return r.json(); })
    .then(function (d) {
      files = d.files || [];
      var q = new URLSearchParams(location.search).get("q") || location.hash.replace("#", "");
      if (q) {
        document.getElementById("scanner-q").value = q;
        render(find(q));
      }
    })
    .catch(function () { out.innerHTML = "<p>Scanner files could not be loaded.</p>"; });
})();
