(function () {
  var mount = document.getElementById("sky-app");
  if (!mount) return;

  function todayISO() {
    var parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
    return parts;
  }
  function inRange(iso, range) {
    if (!range) return false;
    var p = range.split("/");
    return iso >= p[0] && iso <= p[1];
  }
  function parseISO(s) { return s; }
  function daysUntil(from, to) {
    var a = new Date(from + "T12:00:00");
    var b = new Date(to + "T12:00:00");
    return Math.round((b - a) / 86400000);
  }
  function speciesLine(list) {
    if (!list || !list.length) return "<p class='eg-fineprint'>No Alien Index species is tied to this body in the current files.</p>";
    return "<ul>" + list.map(function (s) {
      return "<li><a href='alien-index.html#" + s.id + "'>" + s.name + "</a> — " + s.world + ' · <a href="star-map.html#' + s.id + '">Star map</a></li>';
    }).join("") + "</ul>";
  }
  function sources(item) {
    var urls = (item.sourceUrls || []).map(function (u) {
      var label = u.replace(/^https?:\/\//, "");
      return '<a href="' + u + '" rel="noopener noreferrer">' + label + "</a>";
    }).join(" · ");
    return '<p class="eg-source">Source: ' + item.source + (urls ? " — " + urls : "") + "</p>";
  }

  fetch("data/sky-events.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var today = todayISO();
      var upcoming = [];
      var active = [];
      (data.showers || []).forEach(function (s) {
        if (inRange(today, s.active)) active.push(s);
        var start = s.active.split("/")[0];
        var peak = (s.peak || "").match(/\d{1,2}–\d{1,2} \w+ \d{4}/);
        if (today <= s.active.split("/")[1]) upcoming.push(s);
      });

      var nowBits = "<p class='eg-quiz-progress'>Tonight’s date · " + today + " (New York time)</p>";
      if (active.length) {
        nowBits += "<h2>In season tonight</h2><ul>" + active.map(function (s) {
          return "<li><strong>" + s.name + "</strong> — " + s.peak + " " + (s.notes || "") + "</li>";
        }).join("") + "</ul>";
      } else {
        nowBits += "<h2>In season tonight</h2><p>No listed meteor shower is inside its IMO activity window on this date. Upcoming showers are below.</p>";
      }
      nowBits += "<p>Bright planets for this season (December 2026 pattern, sources read 1 Dec 2026): Saturn in the evening south; Jupiter and Mars late night into dawn; Venus before dawn in the east. Mercury is very low before dawn in early December, fading by about Dec 10; a thin Moon is nearby on Dec 7. This page does not invent local clock times.</p>";

      var showers = (data.showers || []).map(function (s) {
        var on = inRange(today, s.active);
        return '<article class="eg-sky-item' + (on ? " in-season" : "") + '"><p class="eg-quiz-progress">' + (on ? "Active now" : "Upcoming or recent") + ' · verified</p><h3>' + s.name + "</h3><p>Active " + s.active.replace("/", " to ") + ".</p><p>" + s.peak + "</p><p>" + (s.notes || "") + "</p>" + speciesLine(s.species) + sources(s) + "</article>";
      }).join("");

      var planets = (data.planets || []).map(function (p) {
        return '<article class="eg-sky-item"><p class="eg-quiz-progress">Planet · ' + p.status + "</p><h3>" + p.name + "</h3><p>" + p.when + "</p>" + speciesLine(p.species) + sources(p) + "</article>";
      }).join("");

      var events = (data.events || []).map(function (e) {
        return '<article class="eg-sky-item"><p class="eg-quiz-progress">Calendar · ' + e.status + "</p><h3>" + e.name + "</h3><p>" + e.when + "</p><p>" + (e.notes || "") + "</p>" + sources(e) + "</article>";
      }).join("");
      var eventsBlock = events ? "<h2>Calendar events</h2><div class='eg-sky-list'>" + events + "</div>" : "";

      var ph = (data.placeholders || []).map(function (p) {
        return '<div class="eg-placeholder-box"><strong>Placeholder / not invented:</strong> ' + p.name + " — " + p.reason + "</div>";
      }).join("");

      mount.innerHTML = '<div class="eg-sky-now">' + nowBits + "</div><h2>Meteor showers</h2><div class='eg-sky-list'>" + showers + "</div><h2>Planets</h2><div class='eg-sky-list'>" + planets + "</div>" + eventsBlock + "<h2>What we will not invent</h2>" + ph;
    })
    .catch(function () { mount.innerHTML = "<p>Sky data could not be loaded.</p>"; });
})();
