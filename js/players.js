/* Gold players: real homestead animals in team jerseys.
   - One roster, one jersey renderer (canvas 2D), shared by every game.
   - Jersey = forest green #1f4d2b, gold #c9a227 trim, cream #f6f0e1 type.
   - A player card (above the scoreboard) lets kids pick who plays.
   - Sponsor logos live in product-placement spots (scoreboard strip + a board on the field),
     never on the jersey. The jersey text is the main credit.

   TO FILL A PLACEHOLDER: edit the ROSTER below. Search this file for "PLACEHOLDER". */
(function (global) {
  var GREEN = "#1f4d2b", GOLD = "#c9a227", CREAM = "#f6f0e1";
  var STORE = "gold-player-v1";
  var PHOTO_DIR = "assets/players/", LOGO_DIR = "assets/sponsors/";

  var LOGOS = {
    "wild-oak": { src: "wild-oak-explorers.jpg", name: "Wild Oak Explorers", ratio: 1.0 },
    "callahan-pro": { src: "callahan-pro-heating-air.png", name: "Callahan Pro Heating & Air", ratio: 1.5 },
    "krackers": { src: "krackers-boiled-peanuts.jpg", name: "Krackers Boiled Peanuts", ratio: 1.0 }
  };

  /* jersey.top: small line on the chest (null for team jerseys). jersey.lines: the main credit. */
  var ROSTER = [
    { id: "gus", name: "Gus", role: "Pyrenees mix", photo: "gus.jpg", num: 7, jersey: { lines: ["CRITTERS", "ON CALL"] } },
    { id: "betty", name: "Betty", role: "Great Pyrenees", photo: "betty.jpg", num: 3, jersey: { lines: ["CRITTERS", "ON CALL"] } },
    { id: "sophie", name: "Sophie", role: "Great Pyrenees", photo: "sophie.jpg", num: 1, jersey: { lines: ["CRITTERS", "ON CALL"] } },
    { id: "goat", name: "Goat", role: "Farm goat", photo: "goat.jpg", num: 8,
      jersey: { top: "SPONSORED BY", lines: ["CALLAHAN PRO", "HEATING & AIR"] }, logo: "callahan-pro" },
    { id: "bunny", name: "Bunny", role: "Farm bunny", photo: "bunny-white.jpg", num: 4,
      jersey: { top: "SPONSORED BY", lines: ["WILD OAK", "EXPLORERS"] }, logo: "wild-oak" },
    { id: "spicy", name: "Spicy", role: "Serama rooster", photo: "rooster.jpg", num: 5, jersey: { lines: ["STEM", "ON CALL"] } },
    /* PLACEHOLDER photo: no photo of Elon (a Muscovy duck) exists on the box. Drop one in assets/players/elon.jpg and set photo. */
    { id: "elon", name: "Elon", role: "Muscovy duck", photo: null, glyph: "\uD83E\uDD86", num: 9, jersey: { lines: ["STEM", "ON CALL"] } },
    /* PLACEHOLDER photo: no source on the box says what animal Peanut is. Drop a photo in assets/players/peanut.jpg and set photo. */
    { id: "peanut", name: "Peanut", role: "Homestead critter", photo: null, glyph: "P", num: 2,
      jersey: { top: "SPONSORED BY", lines: ["KRACKERS", "BOILED PEANUTS"] }, logo: "krackers" }
  ];
  var BY_ID = {}; ROSTER.forEach(function (p) { BY_ID[p.id] = p; });

  var DEFAULTS = { "charity-stripe": "goat", "pigskin-toss": "bunny", "wiffle-derby": "gus", "barn-cat": "betty",
    "evade-elon": "spicy", "homestead-defender": "betty" };

  var imgCache = {};
  function loadImg(src, cb) {
    var c = imgCache[src];
    if (c && c.done) { cb && cb(c.img); return c.img; }
    if (!c) {
      c = imgCache[src] = { img: new Image(), done: false, cbs: [] };
      c.img.onload = function () { c.done = true; c.cbs.forEach(function (f) { f(c.img); }); c.cbs = []; };
      c.img.src = src;
    }
    if (cb) c.cbs.push(cb);
    return c.img;
  }

  function getStored() { try { return localStorage.getItem(STORE); } catch (e) { return null; } }
  function pageGame() {
    var m = location.pathname.match(/\/([a-z-]+)\.html/); var g = m ? m[1] : "";
    return g === "homestead-defender" ? "homestead-defender" : g;
  }
  var currentId = (function () { var s = getStored(); return BY_ID[s] ? s : (DEFAULTS[pageGame()] || "betty"); })();
  var listeners = [];

  /* ---------- jersey bust (200 x 290 design units) ---------- */
  var busts = {};
  function fit(c, text, maxW, size, weight, face) {
    var s = size;
    do { c.font = weight + " " + s + "px " + face; if (c.measureText(text).width <= maxW) break; s -= 0.5; } while (s > 8);
    return s;
  }
  function spaced(c, text, x, y, sp) {
    var w = 0, i; for (i = 0; i < text.length; i++) w += c.measureText(text[i]).width + sp; w -= sp;
    var cx = x - w / 2; c.textAlign = "left";
    for (i = 0; i < text.length; i++) { c.fillText(text[i], cx, y); cx += c.measureText(text[i]).width + sp; }
  }
  function drawBust(p, W, photo) {
    var u = W / 200, cv = document.createElement("canvas"), dpr = 2;
    cv.width = Math.round(W * dpr); cv.height = Math.round(W * 1.45 * dpr);
    var c = cv.getContext("2d"); c.scale(u * dpr, u * dpr);
    var DISP = "Fraunces, Georgia, serif", SANS = "'DM Sans', system-ui, sans-serif";
    /* torso */
    c.save();
    c.shadowColor = "rgba(0,0,0,0.28)"; c.shadowBlur = 10; c.shadowOffsetY = 3;
    c.beginPath();
    c.moveTo(8, 290); c.lineTo(10, 196); c.quadraticCurveTo(14, 158, 52, 148); c.lineTo(80, 138);
    c.lineTo(100, 176); c.lineTo(120, 138); c.lineTo(148, 148); c.quadraticCurveTo(186, 158, 190, 196); c.lineTo(192, 290); c.closePath();
    c.fillStyle = GREEN; c.fill(); c.restore();
    c.save(); c.clip();
    c.beginPath();
    c.moveTo(8, 290); c.lineTo(10, 196); c.quadraticCurveTo(14, 158, 52, 148); c.lineTo(80, 138);
    c.lineTo(100, 176); c.lineTo(120, 138); c.lineTo(148, 148); c.quadraticCurveTo(186, 158, 190, 196); c.lineTo(192, 290); c.closePath(); c.clip();
    /* side panels + sleeve bands (gold trim) */
    c.fillStyle = "rgba(255,255,255,0.05)"; c.fillRect(0, 140, 200, 150);
    [[44, 150, 6], [150, 150, 6]].forEach(function (s) {
      c.fillStyle = GOLD; c.fillRect(s[0], s[1], s[2], 150);
      c.fillStyle = CREAM; c.fillRect(s[0] + s[2] + 2, s[1], 1.6, 150);
    });
    c.fillStyle = GOLD; c.fillRect(0, 202, 14, 5); c.fillRect(186, 202, 14, 5);
    c.fillStyle = CREAM; c.fillRect(0, 209, 14, 1.6); c.fillRect(186, 209, 14, 1.6);
    c.fillStyle = GOLD; c.fillRect(0, 280, 200, 10);
    c.restore();
    /* V collar */
    c.save();
    c.lineJoin = "round"; c.lineCap = "round";
    c.beginPath(); c.moveTo(80, 138); c.lineTo(100, 176); c.lineTo(120, 138);
    c.strokeStyle = GOLD; c.lineWidth = 9; c.stroke();
    c.strokeStyle = CREAM; c.lineWidth = 2; c.stroke();
    c.restore();
    /* chest type */
    var j = p.jersey, y = 196, maxW = 94;
    c.fillStyle = CREAM; c.textBaseline = "alphabetic";
    if (j.top) {
      c.font = "700 9.5px " + SANS; c.fillStyle = GOLD; spaced(c, j.top, 100, y, 1.6); y += 20;
    } else { y += 4; }
    c.fillStyle = CREAM;
    j.lines.forEach(function (ln, i) {
      var sz = fit(c, ln, maxW, j.lines.length > 1 && j.top ? 19 : 22, 700, DISP);
      c.font = "700 " + sz + "px " + DISP; c.textAlign = "center"; c.fillText(ln, 100, y + 2); y += sz + 3;
    });
    /* number */
    c.font = "700 44px " + DISP; c.textAlign = "center";
    c.lineJoin = "round"; c.lineWidth = 5; c.strokeStyle = GOLD; c.strokeText(String(p.num), 100, 272);
    c.fillStyle = CREAM; c.fillText(String(p.num), 100, 272);
    /* head: photo in a gold-ringed circle */
    var cx = 100, cy = 88, r = 76;
    c.save();
    c.shadowColor = "rgba(0,0,0,0.3)"; c.shadowBlur = 10; c.shadowOffsetY = 3;
    c.beginPath(); c.arc(cx, cy, r + 5, 0, 6.2832); c.fillStyle = GOLD; c.fill(); c.restore();
    c.beginPath(); c.arc(cx, cy, r + 1.5, 0, 6.2832); c.fillStyle = CREAM; c.fill();
    c.save(); c.beginPath(); c.arc(cx, cy, r - 1, 0, 6.2832); c.clip();
    if (photo) {
      var s = Math.min(photo.width, photo.height);
      c.drawImage(photo, (photo.width - s) / 2, (photo.height - s) / 2, s, s, cx - r, cy - r, r * 2, r * 2);
    } else {
      var g = c.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, "#fbf7ec"); g.addColorStop(1, "#e7dcc0");
      c.fillStyle = g; c.fillRect(cx - r, cy - r, r * 2, r * 2);
      c.fillStyle = GREEN; c.textAlign = "center"; c.textBaseline = "middle";
      if (p.glyph && p.glyph.length > 1) { c.font = "84px serif"; c.fillText(p.glyph, cx, cy + 4); }
      else { c.font = "700 92px " + DISP; c.fillText(p.glyph || p.name[0], cx, cy + 4); }
    }
    c.restore();
    return cv;
  }
  function bust(id, W, cb) {
    var p = BY_ID[id], key = id + "@" + W;
    if (busts[key]) return busts[key];
    var url = p.photo ? PHOTO_DIR + p.photo : null;
    var ok = !p.photo || (imgCache[url] && imgCache[url].done);
    var photo = url ? (ok ? imgCache[url].img : loadImg(url, function () { delete busts[key]; cb && cb(); })) : null;
    var cv = drawBust(p, W, ok ? photo : null);
    if (ok && fontsReady) busts[key] = cv;
    return cv;
  }
  var fontsReady = false;
  function ready(cb) {
    if (!document.fonts || !document.fonts.load) { fontsReady = true; return cb(); }
    Promise.all([document.fonts.load("700 20px Fraunces"), document.fonts.load("700 10px 'DM Sans'")]).then(function () { fontsReady = true; busts = {}; cb(); }, function () { fontsReady = true; cb(); });
  }

  /* ---------- sponsor placements ---------- */
  function sponsorOf(id) { var p = BY_ID[id || currentId]; return p && p.logo ? LOGOS[p.logo] : null; }
  function drawSponsor(e, x, y, w, h) {
    var lg = sponsorOf(); if (!lg) return;
    var img = loadImg(LOGO_DIR + lg.src);
    e.save();
    var g = e.createLinearGradient(x, y, x, y + h); g.addColorStop(0, "#143820"); g.addColorStop(1, "#08180e");
    e.shadowColor = "rgba(201,162,39,0.55)"; e.shadowBlur = 10;
    e.fillStyle = g; e.strokeStyle = GOLD; e.lineWidth = 1.5; rr(e, x, y, w, h, 7); e.fill(); e.stroke();
    e.shadowBlur = 0;
    e.fillStyle = "rgba(255,255,255,0.05)"; for (var i = 3; i < h - 2; i += 4) e.fillRect(x + 3, y + i, w - 6, 1); /* LED scanlines */
    e.fillStyle = "#f3dc8a"; e.font = "700 7px 'DM Sans', sans-serif"; e.textAlign = "left"; e.textBaseline = "middle";
    e.fillText("SPONSORED BY", x + 8, y + h / 2);
    if (img && img.complete && img.naturalWidth) {
      var ih = h - 10, iw = Math.min(ih * (img.naturalWidth / img.naturalHeight), 52);
      e.fillStyle = CREAM; rr(e, x + w - iw - 10, y + 3, iw + 8, h - 6, 5); e.fill();
      e.drawImage(img, x + w - iw - 6, y + 5, iw, ih);
    }
    e.restore();
  }
  function rr(e, x, y, w, h, r) {
    e.beginPath(); e.moveTo(x + r, y); e.arcTo(x + w, y, x + w, y + h, r); e.arcTo(x + w, y + h, x, y + h, r);
    e.arcTo(x, y + h, x, y, r); e.arcTo(x, y, x + w, y, r); e.closePath();
  }
  function drawPlayer(e, x, y, w) {
    var cv = bust(currentId, 200); /* high-res cache */
    e.drawImage(cv, x, y, w, w * 1.45);
  }

  /* ---------- DOM: player card + sponsor strip ---------- */
  var cardEl = null, barEl = null;
  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function renderCard() {
    if (!cardEl) return;
    var p = BY_ID[currentId], lg = sponsorOf(), idx = ROSTER.indexOf(p);
    var cv = bust(currentId, 200, renderCard); cv.className = "pc-bust"; cv.setAttribute("aria-label", p.name + " in a #" + p.num + " jersey");
    cardEl.innerHTML = "";
    var card = el("div", "pcard"); card.setAttribute("data-tilt", "");
    card.appendChild(el("div", "pcard-num", pad2(p.num)));
    var left = el("div", "pcard-hero"); left.appendChild(cv); card.appendChild(left);
    var info = el("div", "pcard-info");
    info.appendChild(el("p", "pc-kicker", "Critter roster \u00b7 " + pad2(idx + 1) + "/" + pad2(ROSTER.length)));
    info.appendChild(el("h2", "pc-name", p.name));
    info.appendChild(el("p", "pc-role", p.role));
    info.appendChild(el("div", "pc-patch" + (lg ? "" : " team"), lg
      ? '<span>Sponsored by</span><b>' + lg.name + "</b>" : "<span>Team jersey</span><b>" + p.jersey.lines.join(" ") + "</b>"));
    card.appendChild(info);
    card.appendChild(el("div", "pcard-sheen"));
    tilt(card);
    cardEl.appendChild(card);
    var rail = el("div", "pc-rail"); rail.setAttribute("role", "list");
    ROSTER.forEach(function (q) {
      var b = el("button", "pc-mini" + (q.id === currentId ? " on" : "")); b.type = "button"; b.setAttribute("aria-label", q.name + " number " + q.num);
      var ph = el("span", "pc-mini-photo");
      if (q.photo) { var im = new Image(); im.src = PHOTO_DIR + q.photo; im.alt = ""; ph.appendChild(im); } else ph.appendChild(el("i", "", q.glyph));
      b.appendChild(ph); b.appendChild(el("em", "", "#" + q.num));
      b.onclick = function () { select(q.id, true); };
      rail.appendChild(b);
    });
    cardEl.appendChild(rail);
    var on = rail.querySelector(".on"); if (on && rail.scrollTo) rail.scrollLeft = Math.max(0, on.offsetLeft - 120);
    renderBar();
  }
  function tilt(card) {
    function move(ev) {
      var r = card.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
      card.style.setProperty("--rx", ((0.5 - y) * 8).toFixed(2) + "deg"); card.style.setProperty("--ry", ((x - 0.5) * 10).toFixed(2) + "deg");
      card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
    }
    function rest() { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); }
    card.addEventListener("pointermove", move); card.addEventListener("pointerleave", rest); card.addEventListener("pointerup", rest);
  }
  function renderBar() {
    if (!barEl) return;
    var lg = sponsorOf();
    if (!lg) { barEl.hidden = true; barEl.innerHTML = ""; return; }
    barEl.hidden = false;
    barEl.innerHTML = '<span class="sb-label">Sponsored by</span><span class="sb-plate"><img class="sb-logo" src="' + LOGO_DIR + lg.src + '" alt="' + lg.name + ' logo" /></span><span class="sb-name">' + lg.name + "</span>";
  }
  function step(d) {
    var i = ROSTER.findIndex(function (q) { return q.id === currentId; });
    select(ROSTER[(i + d + ROSTER.length) % ROSTER.length].id, true);
  }
  function select(id, store) {
    if (!BY_ID[id]) return;
    currentId = id;
    if (store) { try { localStorage.setItem(STORE, id); } catch (e) {} }
    renderCard();
    listeners.forEach(function (f) { f(BY_ID[id]); });
  }
  function mount() {
    var shell = document.querySelector(".game-shell"); if (!shell) return;
    if (document.body.hasAttribute("data-no-player-card")) return;
    cardEl = el("section", "player-card"); cardEl.setAttribute("aria-label", "Your player");
    var lede = shell.querySelector(".game-lede");
    if (lede) lede.insertAdjacentElement("afterend", cardEl); else shell.insertBefore(cardEl, shell.firstChild);
    var hud = shell.querySelector(".game-hud");
    barEl = el("div", "sponsor-bar"); barEl.hidden = true;
    if (hud) hud.insertAdjacentElement("afterend", barEl); else cardEl.insertAdjacentElement("afterend", barEl);
    renderCard();
  }

  global.GoldPlayers = {
    roster: ROSTER, get: function (id) { return BY_ID[id || currentId]; }, current: function () { return BY_ID[currentId]; },
    select: function (id) { select(id, false); }, onChange: function (f) { listeners.push(f); },
    bust: bust, drawPlayer: drawPlayer, drawSponsor: drawSponsor, sponsor: sponsorOf, photoURL: function (id) { var p = BY_ID[id]; return p && p.photo ? PHOTO_DIR + p.photo : null; },
    jerseyColors: { green: GREEN, gold: GOLD, cream: CREAM }
  };
  ready(function () {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  });
  if (document.readyState === "loading") { /* mount after fonts */ }
  loadImg(LOGO_DIR + "wild-oak-explorers.jpg"); loadImg(LOGO_DIR + "callahan-pro-heating-air.png"); loadImg(LOGO_DIR + "krackers-boiled-peanuts.jpg");
})(window);
