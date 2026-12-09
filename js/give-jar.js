/* Play to give: the Giving Jar. A community goal shown in Gold.
   Local tally on this device only for now. No money, no chance, nothing sent anywhere.
   Sharing progress lives in Gold's grown-ups area. */
(function (global) {
  var KEY = "gold_giving_jar_v1";
  var GOAL = 1000;
  function read() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  }
  function total() { var o = read(); return Object.keys(o).reduce(function (s, k) { return s + (o[k] || 0); }, 0); }
  function add(game, pts) {
    pts = Math.max(0, Math.round(pts || 0)); if (!pts) return total();
    var o = read(); o[game] = (o[game] || 0) + pts;
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
    render(); return total();
  }
  function render() {
    var el = document.getElementById("give-jar"); if (!el) return;
    var t = total(), pct = Math.min(100, Math.round(t / GOAL * 100));
    el.innerHTML = '<div class="jar-row"><span class="jar-emoji" aria-hidden="true">🫙</span><span><strong>Giving Jar</strong> · ' + t + " / " + GOAL +
      ' give-points</span></div><div class="jar-bar"><i style="width:' + pct + '%"></i></div>' +
      '<p class="jar-note">Every point you score here goes in the jar, cheering on our Violet ticket visits for schools and families. Counted on this device for now.</p>';
  }
  global.GiveJar = { add: add, total: total, read: read, GOAL: GOAL, render: render };
  if (document.readyState !== "loading") render(); else document.addEventListener("DOMContentLoaded", render);
})(window);
