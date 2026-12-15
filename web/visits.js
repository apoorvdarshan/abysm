/* ============================================================
   ABYSM — visitor count
   A quiet readout on the trench floor: the public visit total
   from visits.apoorvdarshan.com. Only the deployed site counts,
   a browser adds at most one visit a day, and if the count
   can't be loaded nothing is shown.
   ============================================================ */

(function () {
  "use strict";

  var VISITS_URL = "https://visits.apoorvdarshan.com/v1/abysm";
  var VISIT_DAY_KEY = "visit-day";

  var out = document.getElementById("visitCount");
  if (!out) return;
  if (location.protocol !== "https:" || /^(localhost|127\.|\[::1\])/.test(location.hostname)) return;

  var today = new Date().toISOString().slice(0, 10);
  var counted;
  try {
    counted = localStorage.getItem(VISIT_DAY_KEY) === today;
  } catch (e) {
    counted = true; // storage blocked: only read the count, so this browser can't inflate it
  }

  fetch(VISITS_URL, { method: counted ? "GET" : "POST", headers: { Accept: "application/json" } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      var n = d && d.visits;
      if (typeof n !== "number" || !isFinite(n) || n <= 0) return;
      try { localStorage.setItem(VISIT_DAY_KEY, today); } catch (e) { /* still show the count */ }

      // The number in the pixel face, like the dive computer's depth.
      var num = document.createElement("span");
      num.className = "foot-visits-n";
      num.textContent = n.toLocaleString("en-US");
      out.appendChild(num);
      out.appendChild(document.createTextNode(n === 1 ? " visitor" : " visitors"));
      out.hidden = false;
    })
    .catch(function () {});
})();
