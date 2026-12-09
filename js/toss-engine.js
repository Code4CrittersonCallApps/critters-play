/* Shared swipe-to-throw engine for the play-to-give farm games.
   Swipe up from the ball: sideways drift = aim, swipe length = power.
   The game supplies the scene, the target position and a judge(hErr, vErr) function. */
(function (global) {
  function TossEngine(opt) {
    var W = 340, H = 440;
    var canvas = document.getElementById("canvas"), ctx = canvas.getContext("2d");
    var S = { x: W / 2, y: H - 52 };
    var st = { ball: null, drag: null, msg: null, t: 0, ready: false };
    var last = 0;
    function toCanvas(ev) { var r = canvas.getBoundingClientRect(); return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height }; }
    function launch(dx, dy) {
      if (!st.ready || st.ball) return false;
      if (dy > -30) { st.msg = { text: "Swipe up to throw", t: 1 }; return false; }
      var tgt = opt.target(st);
      var power = Math.min(1.5, -dy / 260);
      var hErr = dx * 0.9 + (opt.wind ? opt.wind(st) : 0);
      var vErr = (power - (opt.idealPower || 0.75)) * 140;
      st.ball = { k: 0, from: { x: S.x, y: S.y }, to: { x: tgt.x + hErr, y: tgt.y - vErr }, hErr: hErr, vErr: vErr, dur: 0.85, after: 0 };
      if (opt.onThrow) opt.onThrow(st);
      return true;
    }
    canvas.addEventListener("pointerdown", function (ev) {
      if (!st.ready || st.ball) return;
      var p = toCanvas(ev);
      if (Math.hypot(p.x - S.x, p.y - S.y) < 80) { st.drag = { x0: p.x, y0: p.y, x: p.x, y: p.y }; canvas.setPointerCapture(ev.pointerId); }
    });
    canvas.addEventListener("pointermove", function (ev) { if (st.drag) { var p = toCanvas(ev); st.drag.x = p.x; st.drag.y = p.y; } });
    canvas.addEventListener("pointerup", function () { if (!st.drag) return; var d = st.drag; st.drag = null; launch(d.x - d.x0, d.y - d.y0); });
    canvas.addEventListener("pointercancel", function () { st.drag = null; });

    function update(dt) {
      st.t += dt;
      if (st.msg) { st.msg.t -= dt; if (st.msg.t <= 0) st.msg = null; }
      var b = st.ball;
      if (b) {
        if (b.k < 1) {
          b.k = Math.min(1, b.k + dt / b.dur);
          if (b.k >= 1) {
            var r = opt.judge(b.hErr, b.vErr, st);
            b.result = r;
            st.msg = { text: r.label, t: 1.3, good: r.hit };
          }
        } else {
          b.after += dt;
          if (b.after > 0.9) { st.ball = null; if (opt.onResult) opt.onResult(b.result, st); }
        }
      }
      if (opt.update) opt.update(dt, st);
    }
    function draw() {
      var e = ctx;
      opt.drawScene(e, st, W, H);
      if (global.GoldPlayers) { GoldPlayers.drawSponsor(e, 8, 12, 132, 34); GoldPlayers.drawPlayer(e, S.x - 104, S.y - 46, 64); }
      var b = st.ball;
      if (st.drag) {
        e.strokeStyle = "rgba(253,230,138,0.7)"; e.lineWidth = 3; e.setLineDash([5, 5]);
        e.beginPath(); e.moveTo(S.x, S.y); e.lineTo(S.x + (st.drag.x - st.drag.x0), S.y + (st.drag.y - st.drag.y0)); e.stroke(); e.setLineDash([]);
      }
      var bx = S.x, by = S.y, sc = 1;
      if (b) {
        var k = b.k;
        bx = b.from.x + (b.to.x - b.from.x) * k;
        by = b.from.y + (b.to.y - b.from.y) * k - Math.sin(Math.PI * k) * 120;
        sc = 1 - 0.45 * k;
        if (k >= 1) { var a = b.after; by += (b.result && b.result.hit ? 60 : 30) * a * a * 2; bx += (b.result && !b.result.hit ? (b.hErr >= 0 ? 1 : -1) * 30 * a : 0); }
      }
      if (b || st.ready) {
        e.beginPath(); e.ellipse(bx, (b ? b.from.y + (b.to.y - b.from.y) * Math.min(1, b.k) : S.y) + 14 * sc, 12 * sc, 4 * sc, 0, 0, Math.PI * 2); e.fillStyle = "rgba(0,0,0,0.25)"; e.fill();
        e.save(); e.translate(bx, by); e.rotate(b ? b.k * 8 : 0); e.font = Math.round(34 * sc) + "px serif"; e.textAlign = "center"; e.textBaseline = "middle"; e.fillText(opt.ball, 0, 0); e.restore();
        if (opt.drawFront) opt.drawFront(e, st, W, H);
      }
      if (st.msg) {
        e.globalAlpha = Math.min(1, st.msg.t * 2); e.font = "600 22px Fraunces, Georgia, serif"; e.textAlign = "center";
        e.lineWidth = 4; e.strokeStyle = "rgba(20,18,15,0.7)"; e.strokeText(st.msg.text, W / 2, H * 0.55);
        e.fillStyle = st.msg.good ? "#fde68a" : "#f3eee4"; e.fillText(st.msg.text, W / 2, H * 0.55); e.globalAlpha = 1;
      }
    }
    function loop(ts) { if (!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; update(dt); draw(); requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
    var api = { state: st, launch: launch, start: { x: S.x, y: S.y }, setReady: function (v) { st.ready = v; } };
    global.Toss = api;
    return api;
  }
  /* shared farm backdrop pieces */
  TossEngine.sky = function (e, W, H, top, bottom) {
    var g = e.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top || "#f6c98a"); g.addColorStop(0.45, bottom || "#b9d4c4"); g.addColorStop(0.46, "#5e7f4a"); g.addColorStop(1, "#3f5c33");
    e.fillStyle = g; e.fillRect(0, 0, W, H);
  };
  TossEngine.goose = function (e, x, y, flip) {
    e.save(); e.translate(x, y); if (flip) e.scale(-1, 1);
    e.fillStyle = "#f4f1ea"; e.beginPath(); e.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2); e.fill();
    e.beginPath(); e.moveTo(8, -4); e.quadraticCurveTo(12, -22, 16, -24); e.lineWidth = 5; e.strokeStyle = "#f4f1ea"; e.stroke();
    e.fillStyle = "#f2a33a"; e.beginPath(); e.moveTo(17, -26); e.lineTo(24, -23); e.lineTo(17, -21); e.fill();
    e.fillStyle = "#222"; e.beginPath(); e.arc(16, -25, 1.3, 0, Math.PI * 2); e.fill();
    e.fillStyle = "#f2a33a"; e.fillRect(-4, 9, 2, 7); e.fillRect(3, 9, 2, 7);
    e.restore();
  };
  global.TossEngine = TossEngine;
})(window);
