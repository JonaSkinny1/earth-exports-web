(function () {
  var feature = document.getElementById("gallery-feature");
  var berths = document.getElementById("gallery-berths");
  if (!feature || !berths) return;
  fetch("data/gallery.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var f = data.featured || {};
      feature.innerHTML = '<p class="eg-berth-kicker"><span class="eg-tag eg-tag-sample">Placeholder</span></p><h2>' + f.title + "</h2><p>" + f.caption + "</p>";
      berths.innerHTML = (data.entries || []).map(function (e) {
        return '<article class="eg-berth"><p class="ph">Placeholder · not a real submission</p><h3>' + e.title + "</h3><p>" + e.caption + "</p><p class='eg-fineprint'>Builder: " + e.builder + "</p></article>";
      }).join("");
    })
    .catch(function () {
      feature.innerHTML = "<p>Gallery data could not be loaded.</p>";
    });
})();
