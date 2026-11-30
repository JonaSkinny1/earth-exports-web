(function () {
  var mount = document.getElementById("quiz-app");
  if (!mount) return;
  var data = null;
  var answers = [];
  var result = null;

  function el(html) {
    var d = document.createElement("div");
    d.innerHTML = html;
    return d.firstElementChild;
  }

  function showQuestion(i) {
    var q = data.questions[i];
    mount.innerHTML = "";
    mount.appendChild(el('<p class="eg-quiz-progress">Question ' + (i + 1) + " of " + data.questions.length + "</p>"));
    var wrap = el('<div class="eg-q"></div>');
    wrap.appendChild(el("<h2>" + q.text + "</h2>"));
    var list = el('<div class="eg-choices" role="group" aria-label="Answers"></div>');
    q.choices.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = c.label;
      b.addEventListener("click", function () {
        answers[i] = c;
        if (i + 1 < data.questions.length) showQuestion(i + 1);
        else finish();
      });
      list.appendChild(b);
    });
    wrap.appendChild(list);
    mount.appendChild(wrap);
  }

  function finish() {
    var scores = {};
    answers.forEach(function (c) {
      Object.keys(c.scores || {}).forEach(function (k) {
        scores[k] = (scores[k] || 0) + c.scores[k];
      });
    });
    var ranked = data.results.slice().sort(function (a, b) {
      return (scores[b.id] || 0) - (scores[a.id] || 0);
    });
    result = ranked[0];
    renderResult();
  }

  function renderResult() {
    var r = result;
    var src = "images/cards/" + r.slug + "-ee.webp?v=20261130-engage";
    mount.innerHTML = "";
    var box = el('<div class="eg-result"></div>');
    box.innerHTML =
      '<div><img alt="' + r.name + ' Earth file card" src="' + src + '" width="750" height="1050"></div>' +
      '<div><p class="eg-quiz-progress">Your species file</p><h2>' + r.name + "</h2>" +
      "<p class='world'>" + r.home + "</p>" +
      "<p>" + r.blurb + "</p>" +
      '<p class="eg-fineprint">Fiction, not a scientific identification. Art is the current Earth file (light card).</p>' +
      '<p><a href="' + r.index + '">Read ' + r.name + " in the Alien Index</a></p>" +
      '<div class="eg-result-actions">' +
      '<button class="btn" type="button" id="quiz-download">Download result image</button>' +
      '<button class="btn btn-secondary" type="button" id="quiz-share">Copy share text</button>' +
      '<button class="btn btn-secondary" type="button" id="quiz-again">Try again</button>' +
      "</div><canvas id='quiz-canvas' width='1080' height='1350' hidden></canvas></div>";
    mount.appendChild(box);
    document.getElementById("quiz-again").addEventListener("click", function () {
      answers = [];
      result = null;
      showQuestion(0);
    });
    document.getElementById("quiz-download").addEventListener("click", function () { makeImage(true); });
    document.getElementById("quiz-share").addEventListener("click", function () {
      var text = "I’m " + r.name + " on the Earth Exports species quiz. " + r.blurb + " Packed on Sol-3, bound for the stars. https://earthexportsshop.com/quiz.html";
      if (navigator.share) {
        navigator.share({ title: "I’m " + r.name, text: text }).catch(function () { copy(text); });
      } else copy(text);
    });
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast("Share text copied."); }, function () { window.prompt("Copy this text", text); });
    } else window.prompt("Copy this text", text);
  }

  function toast(msg) {
    var t = document.getElementById("quiz-toast");
    if (!t) {
      t = document.createElement("p");
      t.id = "quiz-toast";
      t.setAttribute("role", "status");
      mount.appendChild(t);
    }
    t.textContent = msg;
  }

  function makeImage(download) {
    var r = result;
    var canvas = document.getElementById("quiz-canvas");
    var ctx = canvas.getContext("2d");
    var w = canvas.width, h = canvas.height;
    var bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#151C28");
    bg.addColorStop(1, "#0B0E14");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#00A896";
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    var logo = new Image();
    var card = new Image();
    var loaded = 0;
    function done() {
      loaded += 1;
      if (loaded < 2) return;
      if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, 64, 56, 96, 96);
      ctx.fillStyle = "#E0E6ED";
      ctx.font = "600 28px Outfit, DM Sans, sans-serif";
      ctx.fillText("EARTH EXPORTS", 180, 92);
      ctx.font = "16px IBM Plex Mono, monospace";
      ctx.fillStyle = "#00A896";
      ctx.fillText("WHICH SPECIES ARE YOU?", 180, 126);
      ctx.fillStyle = "#8B95A5";
      ctx.fillText("Ohio Outpost // Sol-3", 180, 150);

      var cw = 620, ch = 868, cx = (w - cw) / 2, cy = 200;
      if (card.naturalWidth) {
        ctx.drawImage(card, cx, cy, cw, ch);
      }
      ctx.fillStyle = "#E6E0D4";
      ctx.font = "700 54px Outfit, sans-serif";
      wrapText(ctx, "You are " + r.name, 80, 1110, w - 160, 58);
      ctx.fillStyle = "#C8D0DA";
      ctx.font = "28px DM Sans, sans-serif";
      wrapText(ctx, r.blurb, 80, 1180, w - 160, 36);
      ctx.fillStyle = "#00A896";
      ctx.font = "20px IBM Plex Mono, monospace";
      ctx.fillText("Packed on Sol-3, bound for the stars.", 80, h - 70);

      if (download) {
        var a = document.createElement("a");
        a.href = canvas.toDataURL("image/png");
        a.download = "earth-exports-" + r.slug + ".png";
        a.click();
        toast("Image saved.");
      }
    }
    logo.onload = done; logo.onerror = done;
    card.onload = done; card.onerror = done;
    logo.src = "assets/logos/ee-logo-sol3-final.png";
    card.src = "images/cards/" + r.slug + "-ee.webp?v=20261130-engage";
  }

  function wrapText(ctx, text, x, y, max, lh) {
    var words = text.split(" ");
    var line = "";
    var yy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + " " + words[i] : words[i];
      if (ctx.measureText(test).width > max && line) {
        ctx.fillText(line, x, yy);
        line = words[i];
        yy += lh;
      } else line = test;
    }
    if (line) ctx.fillText(line, x, yy);
  }

  fetch("data/quiz.json")
    .then(function (r) { return r.json(); })
    .then(function (d) { data = d; showQuestion(0); })
    .catch(function () { mount.innerHTML = "<p>The quiz file could not be loaded.</p>"; });
})();
