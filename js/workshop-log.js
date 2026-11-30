(function () {
  var root = document.getElementById("workshop-list");
  if (!root) return;
  fetch("data/workshop-posts.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      root.innerHTML = (data.posts || []).map(function (post) {
        return '<li class="log-entry is-sample"><p class="log-meta eg-meta-row"><span>' + post.dateLabel + '</span><span class="eg-tag eg-tag-sample">Sample placeholder</span></p><h2>' + post.title + "</h2><p>" + post.body + "</p></li>";
      }).join("");
    })
    .catch(function () {
      root.innerHTML = "<li class='log-entry'><p>Workshop posts could not be loaded.</p></li>";
    });
})();
