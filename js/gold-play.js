/* Gold in-app games: shared scores, daily play caps and fixed Farm Star rewards.
   Kids' side only: no prize wheel, no chance, no outside links, no contact buttons.
   Everything is stored in this device's localStorage. Nothing is sent anywhere. */
(function (global) {
  var STARS_KEY = "gold_farm_stars_v1";
  var CAPS_KEY = "coc_play_caps_v1";
  var PLAYS_PER_CHAR_PER_DAY = 3;
  var FACTS = [
    "Goats have rectangular pupils and can see almost all the way around.",
    "Muscovy ducks hiss more than they quack.",
    "Chickens dream. They have REM sleep, just like us.",
    "Pigs are quick learners and can come when called.",
    "A rabbit can see nearly all around without turning its head.",
    "Rhode Island Red hens are hardy birds that lay brown eggs.",
    "Great Pyrenees were bred to watch flocks through the night.",
    "Barn cats keep mice and snakes out of the hay.",
    "Toulouse geese are big gray geese with a loud honk.",
    "Nigerian Dwarf goats are small and love to climb."
  ];
  var NAMES = { "pyrenees-guard": "Homestead Defender", "barn-cat": "Barncat Defender", "evade-elon": "Evade Elon", "critter-match": "Critter Match" };

  function getBest(key) {
    try { var v = parseInt(localStorage.getItem(key), 10); return isNaN(v) ? 0 : v; } catch (e) { return 0; }
  }
  function setBest(key, score) {
    var best = getBest(key);
    if (score > best) { try { localStorage.setItem(key, String(score)); } catch (e) {} return score; }
    return best;
  }
  function learnFact() { return FACTS[Math.floor(Math.random() * FACTS.length)]; }

  function readStars() {
    try { var o = JSON.parse(localStorage.getItem(STARS_KEY) || "{}"); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; }
  }
  function addStar(game) {
    var s = readStars();
    var first = !s[game];
    s[game] = { count: ((s[game] && s[game].count) || 0) + 1, at: new Date().toISOString().slice(0, 10) };
    try { localStorage.setItem(STARS_KEY, JSON.stringify(s)); } catch (e) {}
    return { first: first, count: s[game].count };
  }

  function todayKey() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function readCaps() {
    var obj;
    try { obj = JSON.parse(localStorage.getItem(CAPS_KEY) || "null"); } catch (e) { obj = null; }
    if (!obj || typeof obj !== "object" || obj.date !== todayKey()) obj = { date: todayKey(), plays: {}, spinClaims: 0 };
    if (!obj.plays || typeof obj.plays !== "object") obj.plays = {};
    return obj;
  }
  function writeCaps(o) { try { localStorage.setItem(CAPS_KEY, JSON.stringify(o)); } catch (e) {} }

  /* Sponsor-prize card. OFF for now: Michael said no prizes from anyone but us (Dec 9, 2026).
     Sponsors are branding only. Set PRIZE_ENABLED = true and PRIZE_SPONSOR only if he changes that. */
  var PRIZE_ENABLED = false;
  var PRIZE_SPONSOR = "";
  function hideReward() {
    var r = document.getElementById("win-reward");
    if (r) { r.hidden = true; r.textContent = ""; }
  }
  function clearWin() {
    var line = document.getElementById("win-line");
    if (line) { line.hidden = true; line.textContent = ""; }
    hideReward();
    var learnEl = document.getElementById("learn-prompt");
    if (learnEl) learnEl.textContent = learnFact();
  }

  /* Fixed reward: beat the game's goal in one run and you always get a Farm Star. No chance involved. */
  function applyResult(opts) {
    opts = opts || {};
    var score = opts.score || 0;
    var prior = typeof opts.prior === "number" ? opts.prior : getBest(opts.key);
    var best = opts.key ? setBest(opts.key, score) : Math.max(prior, score);
    var goal = typeof opts.spinAt === "number" ? opts.spinAt : null;
    var earned = goal !== null && score >= goal;
    var line = document.getElementById("win-line");
    var reward = document.getElementById("win-reward");
    if (line) {
      line.hidden = goal === null;
      line.textContent = earned ? "Score " + score + ". You did it!" : (goal !== null ? "Score " + score + ". Reach " + goal + " to earn a Farm Star." : "");
    }
    if (earned && reward) {
      var s = addStar(opts.game || opts.key || "play");
      reward.innerHTML = 'Show a grown-up!' +
        '<p class="parent-claim">Grown-ups: claim this Sheehan Homestead reward. ' +
        '<a href="https://sheehanhomestead.com/booking-help" target="_blank" rel="noopener">sheehanhomestead.com/booking-help</a> · call or text <a href="tel:9142631311">914-263-1311</a></p>' +
        (PRIZE_ENABLED && PRIZE_SPONSOR ?
          '<div class="prize-card"><div class="pz-title">You won a free slice!</div>' +
          '<div class="pz-by">Courtesy of <b>' + PRIZE_SPONSOR + "</b></div></div>" : "");
      reward.hidden = false;
    } else hideReward();
    return { beat: score > prior && score > 0, earned: earned, best: best, spinAt: goal };
  }

  var CP = global.CrittersPlay || (global.CrittersPlay = {});
  CP.getBest = getBest;
  CP.setBest = setBest;
  CP.learnFact = learnFact;
  CP.clearWin = clearWin;
  CP.applyResult = applyResult;
  CP.noteSpin = function () {};
  CP.paintGates = function () {};
  CP.spinReady = function () { return false; };
  CP.readStars = readStars;
  CP.GAME_NAMES = NAMES;
  CP.PLAYS_PER_CHAR_PER_DAY = PLAYS_PER_CHAR_PER_DAY;
  CP.playsRemainingToday = function (id) {
    var c = readCaps(); return Math.max(0, PLAYS_PER_CHAR_PER_DAY - (c.plays[String(id || "").toLowerCase()] || 0));
  };
  CP.canStartPlay = function (id) { return CP.playsRemainingToday(id) > 0; };
  CP.consumePlay = function (id) {
    var k = String(id || "").toLowerCase(); var c = readCaps(); var used = c.plays[k] || 0;
    if (used >= PLAYS_PER_CHAR_PER_DAY) return false;
    c.plays[k] = used + 1; writeCaps(c); return true;
  };

  var learnEl = document.getElementById("learn-prompt");
  if (learnEl) learnEl.textContent = learnFact();
})(window);
