(function () {
  var root = document.getElementById("dispatch-list");
  if (!root) return;
  var filter = "all";
  var posts = [];

  function badge(post) {
    if (post.kind === "real") return '<span class="eg-tag eg-tag-real">Real news</span>';
    return '<span class="eg-tag eg-tag-world">In-world</span>';
  }

  function linkify(text) {
    return String(text)
      .replace(/earthexportsshop@gmail\.com/g, '<a href="mailto:earthexportsshop@gmail.com">earthexportsshop@gmail.com</a>')
      .replace(/weigh-stone/g, '<a class="eg-subtle" href="files/edge-toll.html">weigh-stone</a>')
      .replace(/The Helion vault stays locked\./g, 'The Helion vault stays locked. <a class="eg-subtle" href="files/vex-lock.html">[transcript leaf]</a>')
      .replace(/Earth Exports\. Always there\./g, 'Earth Exports. Always there. <a class="eg-subtle" href="files/ceres-lamps.html">[work slate]</a>');
  }

  function chips(post) {
    var bits = [].concat(post.species || [], post.cargo || []);
    if (!bits.length) return "";
    return '<p class="log-chips">' + bits.map(function (b) { return "<span>" + escapeHtml(b) + "</span>"; }).join("") + "</p>";
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }

  function visible(post) {
    if (filter === "all") return true;
    if (filter === "real") return post.kind === "real";
    if (filter === "in-world") return post.kind === "in-world";
    return true;
  }

  function render() {
    var html = "";
    posts.filter(visible).forEach(function (post) {
      var sample = post.sample ? '<span class="eg-tag eg-tag-sample">Sample</span>' : "";
      var time = post.date ? '<time datetime="' + escapeHtml(post.date) + '">' + escapeHtml(post.dateLabel) + "</time> " : "";
      html += '<li class="log-entry' + (post.sample ? " is-sample" : "") + '">';
      html += '<p class="log-meta eg-meta-row">' + time + (post.date ? "" : "<span>" + escapeHtml(post.dateLabel) + "</span>") + badge(post) + sample + "</p>";
      html += "<h2>" + escapeHtml(post.title) + "</h2>";
      html += "<p>" + linkify(escapeHtml(post.body)) + "</p>";
      html += chips(post);
      html += "</li>";
    });
    root.innerHTML = html || "<li class='log-entry'><p>No notices in this filter.</p></li>";
  }

  function setFilter(btn) {
    filter = btn.getAttribute("data-filter") || "all";
    document.querySelectorAll(".eg-filters [data-filter]").forEach(function (b) {
      b.setAttribute("aria-pressed", b === btn ? "true" : "false");
    });
    render();
  }

  document.querySelectorAll(".eg-filters [data-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () { setFilter(btn); });
  });

  fetch("data/dispatch-posts.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      posts = data.posts || [];
      render();
    })
    .catch(function () {
      root.innerHTML = "<li class='log-entry'><p>The dispatch file could not be loaded. Try opening this page from the site, not as a local file.</p></li>";
    });
})();
