/* Earth Exports · contact form + Founding Crew launch-list signup.
   If SILENTFORMS_ACCESS_KEY is set in js/forms-config.js, forms POST to
   SilentForms and show an honest success or error. If the key is still the
   YOUR_ placeholder, the page never claims a signup or message was delivered. */
(function () {
  "use strict";
  if (window.__eeFormsBooted) return;
  window.__eeFormsBooted = true;
  var CFG = window.EE_FORMS || {};
  var TO = CFG.EMAIL || "earthexportsshop@gmail.com";
  var ENDPOINT = "https://silentforms.com/api/submit";

  function configured(key) {
    return !!key && !/^YOUR_/.test(key);
  }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function status(form, cls, html) {
    var el = form.querySelector(".form-status");
    if (!el) {
      el = document.createElement("p");
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      (form.querySelector(".form-body") || form).appendChild(el);
    }
    el.className = "form-note form-status " + cls;
    el.innerHTML = html;
    return el;
  }
  var mailLink = '<a href="mailto:' + TO + '">' + TO + "</a>";

  function pendingNote() {
    return "Signup is not active yet. Nothing was sent and you are not on the list. Email us at " + mailLink + " and we will add you.";
  }

  function postSilent(form, extra) {
    var key = CFG.SILENTFORMS_ACCESS_KEY;
    var data = new FormData(form);
    data.set("accessKey", key);
    if (!data.get("email") && data.get("Email")) data.set("email", data.get("Email"));
    if (!data.get("name") && data.get("Name")) data.set("name", data.get("Name"));
    if (!data.get("message") && data.get("Message")) data.set("message", data.get("Message"));
    if (data.get("Intent") && !data.get("message")) data.set("message", data.get("Intent"));
    else if (data.get("Intent") && data.get("message")) data.set("message", "About: " + data.get("Intent") + "\n\n" + data.get("message"));
    if (extra) {
      Object.keys(extra).forEach(function (k) { data.set(k, extra[k]); });
    }
    return fetch(ENDPOINT, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" }
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        var ok = r.ok && (j.success === true || j.ok === true || j.status === "success");
        return { ok: ok, json: j, status: r.status };
      });
    });
  }

  function wire(form, buildMail, okMsg, extra) {
    if (!form || form.dataset.wired === "1") return;
    form.dataset.wired = "1";
    var key = CFG.SILENTFORMS_ACCESS_KEY;
    var live = configured(key);
    form.dataset.mode = live ? "silentforms" : "pending";
    form.addEventListener("submit", function (e) {
      if (!form.checkValidity()) return;
      e.preventDefault();
      if (!live) {
        var pending = form.id === "query"
          ? "The contact form is not active yet. Nothing was sent. Email us at " + mailLink + "."
          : pendingNote();
        status(form, "form-err", pending);
        return;
      }
      var btn = form.querySelector("button[type=submit]");
      if (btn) {
        btn.disabled = true;
        btn.dataset.label = btn.textContent;
        btn.textContent = "Sending…";
      }
      status(form, "form-pending", "Sending…");
      postSilent(form, extra)
        .then(function (res) {
          if (res.ok) {
            form.reset();
            status(form, "form-ok", okMsg);
            return;
          }
          var why = res.json && res.json.message ? " (" + esc(res.json.message) + ")" : "";
          status(form, "form-err", "Sorry, that didn’t go through" + why + ". Please try again, or email us at " + mailLink + ".");
        })
        .catch(function () {
          status(form, "form-err", "Sorry, we couldn’t reach the form service. Check your connection and try again, or email us at " + mailLink + ".");
        })
        .then(function () {
          if (btn) {
            btn.disabled = false;
            btn.textContent = btn.dataset.label || "Send";
          }
        });
    });
  }

  function wireFounding(form) {
    if (!form || form.dataset.wired === "1") return;
    var interest = form.querySelector("[name=interest]");
    wire(form, null, "You’re on the Founding Crew list. We’ll write when the Field Guide, collectibles, or transmissions are ready.", {
      subject: "Founding Crew signup",
      from_name: "Earth Exports Founding Crew",
      source: (interest && interest.value) || form.getAttribute("data-source") || "Founding Crew form"
    });
  }

  window.EEForms = {
    wire: wire,
    wireFounding: wireFounding,
    configured: configured,
    cfg: CFG,
    notifyMail: function (email) {
      var body = "Please add me to the Earth Exports Founding Crew launch list.\n\nMy email: " + email + "\n";
      return "mailto:" + TO + "?subject=" + encodeURIComponent("Founding Crew") + "&body=" + encodeURIComponent(body);
    }
  };

  var query = document.getElementById("query");
  if (query) {
    wire(query, null, "Thanks! Your message reached our inbox. We usually reply within a few days.", {
      subject: "Earth Exports contact",
      from_name: "Earth Exports website"
    });
    if (configured(CFG.SILENTFORMS_ACCESS_KEY)) {
      var how = query.querySelector(".form-how");
      if (how) how.textContent = "“Send message” sends your note straight to our inbox. Real people reply, usually within a few days.";
      var fc = query.querySelector(".fc-how");
      if (fc) fc.textContent = "sends to our inbox";
      var btn = query.querySelector("button[type=submit]");
      if (btn) btn.textContent = "Send message";
    } else {
      var how2 = query.querySelector(".form-how");
      if (how2) how2.textContent = "The contact form is not connected yet. Nothing is sent until the shop finishes setup. Please email us directly.";
      var btn2 = query.querySelector("button[type=submit]");
      if (btn2) btn2.textContent = "Send message";
    }
  }

  document.querySelectorAll(".founding-form, #notify-form").forEach(wireFounding);
})();

/* Topic preselect from the link: contact.html?topic=cards|props|stl|custom|pickup */
(function () {
  var sel = document.getElementById("intent");
  if (!sel || !window.URLSearchParams) return;
  var t = (new URLSearchParams(location.search).get("topic") || "").toLowerCase().replace(/[^a-z]/g, "");
  var map = {
    cards: "Cards & games", games: "Cards & games",
    props: "Props", stl: "STL files", stlfiles: "STL files",
    custom: "Custom build", custombuild: "Custom build",
    pickup: "Local pickup", localpickup: "Local pickup",
    founding: "Founding Crew list", notify: "Founding Crew list"
  };
  if (map[t]) sel.value = map[t];
})();

/* Notify me buttons jump to the nearest Founding Crew form and remember the item. */
(function () {
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-notify]");
    if (!btn) return;
    var interest = btn.getAttribute("data-notify") || "Founding Crew";
    var form = document.querySelector(".founding-form, #notify-form");
    if (!form) {
      window.location.href = (btn.getAttribute("href") || "index.html#founding-crew");
      return;
    }
    e.preventDefault();
    var field = form.querySelector("[name=interest]");
    if (field) field.value = interest;
    form.scrollIntoView({ behavior: "smooth", block: "center" });
    var first = form.querySelector("input[required]:not([type=hidden])");
    if (first) first.focus();
  });
})();
