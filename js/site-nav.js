/* Earth Exports · four main menus, plus About. Works on every page, including files/ and 404. */
(function () {
  "use strict";
  if (window.__eeNavBooted) return;
  window.__eeNavBooted = true;
  var nav = document.getElementById("site-nav");
  if (!nav) return;

  var path = location.pathname.replace(/\/+$/, "");
  var file = path.split("/").pop() || "index.html";
  if (!/\.html$/.test(file) && file !== "") file = "index.html";
  var inFiles = /\/files\//.test(path);
  var rootAbs = path.indexOf("/404") !== -1 || document.querySelector('link[href^="/css/"]');
  function href(p) {
    if (rootAbs) return "/" + p;
    return (inFiles ? "../" : "") + p;
  }
  function current(p) {
    if (p.indexOf("#") !== -1) return "";
    var base = p.split("#")[0];
    return file === base ? ' aria-current="page"' : "";
  }
  function item(p, label) {
    return '<li><a href="' + href(p) + '"' + current(p) + ">" + label + "</a></li>";
  }
  function group(title, items) {
    return '<li><details class="nav-group"><summary>' + title + "</summary><ul>" + items.join("") + "</ul></details></li>";
  }

  nav.innerHTML =
    group("Shop", [
      item("index.html#field-guide", "Field Guide"),
      item("cards-and-games.html", "Cards &amp; games"),
      item("sector-02.html", "Props"),
      item("stl-files.html", "STL files"),
      item("star-mall.html", "Star Mall")
    ]) +
    group("Explore", [
      item("alien-index.html", "Alien Index"),
      item("star-map.html", "Star Map"),
      item("quiz.html", "Quiz"),
      item("scanner.html", "Pocket Scanner"),
      item("sky.html", "Sky lookup"),
      item("trade-run.html", "Trade game"),
      item("galactic-id.html", "Galactic Identification"),
      item("gallery.html", "Fan Ship Gallery"),
      item("explore.html", "Deck board")
    ]) +
    group("Aboard the Voyager", [
      item("about.html#crew", "Crew"),
      item("ship-builder.html", "Ship builder"),
      item("ship-cams.html", "Ship cams"),
      item("captains-log.html", "Captain’s Log")
    ]) +
    group("Dispatch", [
      item("lane-dispatch.html", "Lane Dispatch"),
      item("lane-dispatch.html", "News"),
      item("sky.html", "Real astronomy")
    ]) +
    '<li><a href="' + href("about.html#contact") + '"' + current("about.html") + ">About &amp; Contact</a></li>" +
    '<li><a href="' + href("policies.html") + '"' + current("policies.html") + ">Policies</a></li>";

  var footer = document.querySelector(".footer-nav");
  if (footer) {
    footer.innerHTML = [
      item("index.html#field-guide", "Field Guide"),
      item("cards-and-games.html", "Cards &amp; games"),
      item("sector-02.html", "Props"),
      item("stl-files.html", "STL files"),
      item("alien-index.html", "Alien Index"),
      item("star-map.html", "Star Map"),
      item("ship-cams.html", "Ship cams"),
      item("lane-dispatch.html", "Lane Dispatch"),
      item("captains-log.html", "Captain’s Log"),
      item("about.html#contact", "About &amp; Contact"),
      item("contact.html", "Contact"),
      item("outpost.html", "Find Us"),
      item("policies.html", "Policies")
    ].join("");
  }
})();
