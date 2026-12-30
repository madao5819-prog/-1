(function () {
  'use strict';
  window.MODELS = window.MODELS || {};
  var PI = Math.PI;
  var FONT = '"Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","Meiryo","Noto Sans JP",sans-serif';
  // atlas regions [x, y, w, h] in a 512x512 canvas
  var R = {
    SIGN: [0, 0, 512, 128], SODE: [0, 136, 96, 376], NOREN: [104, 136, 200, 120],
    RAIL: [104, 264, 200, 56], WIN: [104, 328, 200, 184], GLS: [312, 136, 96, 120],
    EXTRA: [416, 136, 96, 376], BOARD: [416, 136, 96, 158],
    M1: [312, 264, 96, 48], M2: [312, 316, 96, 48], M3: [312, 368, 96, 48], M4: [312, 420, 96, 92]
  };

  // ---------------- 2D helpers ----------------
  function sh(hex, k) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    var t = k > 0 ? 255 : 0, a = Math.min(1, Math.abs(k));
    r = Math.round(r + (t - r) * a); g = Math.round(g + (t - g) * a); b = Math.round(b + (t - b) * a);
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function rp(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function circ(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function txt(c, s, x, y, size, fill, stroke, sx) {
    c.save(); c.translate(x, y); if (sx) c.scale(sx, 1);
    c.font = '900 ' + size + 'px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (stroke) { c.lineJoin = 'round'; c.lineWidth = size * 0.16; c.strokeStyle = stroke; c.strokeText(s, 0, 0); }
    c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
  }
  function vtxt(c, s, x, y0, y1, size, fill, stroke) {
    var n = s.length, st = (y1 - y0) / n;
    for (var i = 0; i < n; i++) {
      var ch = s[i], cy = y0 + st * (i + 0.5);
      if (ch === 'ー') { c.save(); c.translate(x, cy); c.rotate(PI / 2); txt(c, ch, 0, 0, size, fill, stroke); c.restore(); }
      else txt(c, ch, x, cy, size, fill, stroke);
    }
  }

  // ---------------- tiling textures (256px) ----------------
  function brick(base, mortar) {
    return function (c, r) {
      c.fillStyle = mortar; c.fillRect(0, 0, 256, 256);
      for (var j = 0; j < 8; j++) for (var i = -1; i < 4; i++) {
        c.fillStyle = sh(base, (r() - 0.5) * 0.18); rp(c, i * 64 + (j % 2) * 32 + 3, j * 32 + 3, 58, 26, 5); c.fill();
      }
    };
  }
  function planks(base) {
    return function (c, r) {
      for (var i = 0; i < 4; i++) {
        c.fillStyle = sh(base, (r() - 0.5) * 0.14); c.fillRect(i * 64, 0, 64, 256);
        c.strokeStyle = 'rgba(110,60,20,0.2)'; c.lineWidth = 2;
        for (var k = 0; k < 4; k++) {
          var gx = i * 64 + 10 + r() * 44; c.beginPath(); c.moveTo(gx, 0); c.bezierCurveTo(gx + 8, 90, gx - 8, 170, gx, 256); c.stroke();
        }
        c.fillStyle = sh(base, -0.45); c.fillRect(i * 64, 0, 4, 256);
        c.fillStyle = sh(base, 0.25); c.fillRect(i * 64 + 4, 0, 2, 256);
      }
    };
  }
  function tiles(a, b, grout) {
    return function (c) {
      c.fillStyle = grout; c.fillRect(0, 0, 256, 256);
      for (var j = 0; j < 8; j++) for (var i = 0; i < 8; i++) {
        c.fillStyle = (i + j * 2) % 5 === 0 ? b : a; rp(c, i * 32 + 2, j * 32 + 2, 28, 28, 4); c.fill();
      }
    };
  }
  function siding(base) {
    return function (c, r) {
      for (var j = 0; j < 8; j++) {
        c.fillStyle = sh(base, (r() - 0.5) * 0.12); c.fillRect(0, j * 32, 256, 32);
        c.fillStyle = sh(base, 0.2); c.fillRect(0, j * 32, 256, 3);
        c.fillStyle = sh(base, -0.4); c.fillRect(0, j * 32 + 27, 256, 5);
      }
    };
  }
  function scales(base) {
    return function (c) {
      c.fillStyle = sh(base, -0.35); c.fillRect(0, 0, 256, 256);
      for (var j = -1; j <= 8; j++) for (var i = -1; i <= 8; i++) {
        var im = ((i % 8) + 8) % 8, jm = ((j % 8) + 8) % 8, k = (im * 7 + jm * 13) % 5;
        var cx = i * 32 + (jm % 2) * 16 + 16, cy = j * 32 + 10;
        c.fillStyle = sh(base, (k - 2) * 0.05); c.beginPath(); c.arc(cx, cy, 17, 0, 7); c.fill();
        c.strokeStyle = sh(base, -0.32); c.lineWidth = 2; c.stroke();
        c.fillStyle = 'rgba(255,255,255,0.18)'; c.beginPath(); c.arc(cx, cy + 4, 9, 0.2, PI - 0.2); c.fill();
      }
    };
  }
  function kawara(base) {
    return function (c) {
      for (var i = 0; i < 8; i++) {
        var g = c.createLinearGradient(i * 32, 0, i * 32 + 32, 0);
        g.addColorStop(0, sh(base, -0.35)); g.addColorStop(0.5, sh(base, 0.22)); g.addColorStop(1, sh(base, -0.35));
        c.fillStyle = g; c.fillRect(i * 32, 0, 32, 256);
      }
      for (var j = 0; j < 8; j++) {
        c.fillStyle = sh(base, -0.5); c.fillRect(0, j * 32 + 28, 256, 4);
        c.fillStyle = 'rgba(255,255,255,0.15)'; c.fillRect(0, j * 32, 256, 3);
      }
    };
  }
  function slate(base) {
    return function (c) {
      c.fillStyle = sh(base, -0.45); c.fillRect(0, 0, 256, 256);
      for (var j = 0; j < 8; j++) for (var i = -1; i < 4; i++) {
        var k = (((i + 4) % 4) * 3 + j * 5) % 4;
        c.fillStyle = sh(base, (k - 1.5) * 0.06); rp(c, i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28, 3); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(i * 64 + (j % 2) * 32 + 4, j * 32 + 3, 56, 3);
      }
    };
  }
  function concrete(base) {
    return function (c, r) {
      c.fillStyle = base; c.fillRect(0, 0, 256, 256);
      for (var n = 0; n < 160; n++) { c.fillStyle = r() < 0.5 ? sh(base, -0.08) : sh(base, 0.12); c.fillRect(r() * 256, r() * 256, 3, 3); }
      c.fillStyle = sh(base, -0.25);
      for (var i = 0; i < 4; i++) { c.fillRect(i * 64, 0, 3, 256); c.fillRect(0, i * 64, 256, 3); }
    };
  }

  // ---------------- small atlas pictures ----------------
  function fruits(base, hl, rad) {
    return function (c, x, y, w, h, rnd) {
      c.fillStyle = '#5a3d22'; c.fillRect(x, y, w, h);
      var row = 0;
      for (var yy = y + h; yy > y - rad; yy -= rad * 1.5, row++)
        for (var xx = x - (row % 2) * rad; xx < x + w + rad; xx += rad * 2) {
          circ(c, xx, yy, rad, sh(base, (rnd() - 0.5) * 0.25));
          circ(c, xx - rad * 0.35, yy - rad * 0.35, rad * 0.28, hl);
        }
    };
  }
  function ice(c, x, y, w, h, rnd) {
    c.fillStyle = '#e3f5fc'; c.fillRect(x, y, w, h);
    for (var i = 0; i < 46; i++) {
      var px = x + rnd() * w, py = y + rnd() * h, s = 4 + rnd() * 8;
      c.fillStyle = rnd() < 0.5 ? '#ffffff' : '#bfe4f3';
      c.beginPath(); c.moveTo(px, py - s); c.lineTo(px + s, py); c.lineTo(px, py + s * 0.8); c.lineTo(px - s * 0.9, py); c.fill();
    }
  }
  function flowers(c, x, y, w, h, rnd) {
    c.fillStyle = '#4c8f3a'; c.fillRect(x, y, w, h);
    for (var i = 0; i < 26; i++) circ(c, x + rnd() * w, y + rnd() * h, 5 + rnd() * 4, '#3a7430');
    var cols = ['#ff7aa8', '#ffd84a', '#ffffff', '#ff8a5c', '#c58cff'];
    for (var j = 0; j < 22; j++) {
      var px = x + rnd() * w, py = y + rnd() * h;
      circ(c, px, py, 5, cols[j % 5]); circ(c, px, py, 2, '#ffb000');
    }
  }
  function gingham(col) {
    return function (c, x, y, w, h) {
      c.fillStyle = '#ffffff'; c.fillRect(x, y, w, h);
      c.globalAlpha = 0.5; c.fillStyle = col;
      for (var i = 0; i < w; i += 16) c.fillRect(x + i, y, 8, h);
      for (var j = 0; j < h; j += 16) c.fillRect(x, y + j, w, 8);
      c.globalAlpha = 1;
    };
  }
  function noboriPic(bg, fg, band) {
    return function (c, x, y, w, h, C) {
      c.fillStyle = bg; c.fillRect(x, y, w, h);
      c.fillStyle = band; c.fillRect(x, y, 14, h); c.fillRect(x, y + h - 18, w, 18);
      for (var i = 0; i < 6; i++) circ(c, x + 7, y + 30 + i * 60, 4, '#ffffff');
      vtxt(c, C.text, x + w / 2 + 7, y + 30, y + h - 34, 60, fg, '#ffffff');
    };
  }
  function boardPic(bg, fg, cupStyle) {
    return function (c, x, y, w, h, C) {
      var b = R.BOARD; x = b[0]; y = b[1]; w = b[2]; h = b[3];
      c.fillStyle = '#8a5a32'; c.fillRect(x, y, w, h);
      c.fillStyle = bg; rp(c, x + 7, y + 7, w - 14, h - 14, 6); c.fill();
      txt(c, C.text, x + w / 2, y + 30, 26, fg, null);
      c.strokeStyle = fg; c.fillStyle = fg; c.lineWidth = 4;
      if (cupStyle) {
        rp(c, x + 26, y + 66, 34, 34, 6); c.stroke();
        c.beginPath(); c.arc(x + 62, y + 82, 8, -1.4, 1.4); c.stroke();
        c.beginPath(); c.moveTo(x + 36, y + 60); c.bezierCurveTo(x + 30, y + 52, x + 42, y + 48, x + 36, y + 40); c.stroke();
        c.beginPath(); c.moveTo(x + 50, y + 60); c.bezierCurveTo(x + 44, y + 52, x + 56, y + 48, x + 50, y + 40); c.stroke();
      } else {
        c.fillStyle = '#d08a3c'; c.beginPath(); c.ellipse(x + 48, y + 80, 30, 17, 0, 0, 7); c.fill();
        c.strokeStyle = '#8a4a22'; c.lineWidth = 3;
        for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + 48 + i * 14 - 5, y + 72); c.lineTo(x + 48 + i * 14 + 5, y + 88); c.stroke(); }
        c.strokeStyle = fg;
      }
      c.lineWidth = 3;
      for (var j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x + 20, y + 115 + j * 12); c.lineTo(x + w - 20 - j * 10, y + 115 + j * 12); c.stroke(); }
    };
  }

  // shop window items
  function itemBread(c, cx, by, k) {
    var cl = ['#c47a33', '#e0a557', '#a8602a'][k % 3];
    c.fillStyle = cl; c.beginPath(); c.ellipse(cx, by - 13, 19, 12, 0, 0, 7); c.fill();
    c.strokeStyle = sh('#c47a33', 0.5); c.lineWidth = 3; c.beginPath(); c.moveTo(cx - 9, by - 17); c.lineTo(cx + 9, by - 17); c.stroke();
  }
  function itemVeg(c, cx, by, k) {
    var cl = ['#ff9a2e', '#e8383d', '#7cc243', '#ffd23f'][k % 4];
    circ(c, cx - 9, by - 9, 9, cl); circ(c, cx + 9, by - 9, 9, cl); circ(c, cx, by - 23, 9, sh(cl, 0.1));
  }
  function itemFish(c, cx, by, k) {
    var cl = k % 3 === 1 ? '#e0574b' : '#6f93ad';
    c.fillStyle = cl; c.beginPath(); c.ellipse(cx, by - 12, 18, 8, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(cx + 14, by - 12); c.lineTo(cx + 26, by - 20); c.lineTo(cx + 26, by - 4); c.fill();
    circ(c, cx - 10, by - 14, 2.5, '#222');
  }
  function itemBowl(c, cx, by, k) {
    c.fillStyle = '#d8322e'; c.beginPath(); c.arc(cx, by - 18, 20, 0, PI); c.fill();
    c.fillStyle = '#f2b457'; c.fillRect(cx - 20, by - 22, 40, 5);
    c.strokeStyle = '#fff0a0'; c.lineWidth = 2;
    for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(cx - 14, by - 26 - i * 3); c.quadraticCurveTo(cx, by - 32 - i * 3, cx + 14, by - 26 - i * 3); c.stroke(); }
    if (k % 2) circ(c, cx + 8, by - 26, 5, '#f7f1e0');
  }
  function itemCafe(c, cx, by, k) {
    if (k % 2) {
      c.fillStyle = '#ffffff'; c.fillRect(cx - 12, by - 26, 24, 24);
      c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.arc(cx + 13, by - 15, 7, -1.4, 1.4); c.stroke();
      c.fillStyle = '#7a4a2a'; c.fillRect(cx - 10, by - 26, 20, 4);
    } else {
      c.fillStyle = '#fbe3b0'; c.beginPath(); c.moveTo(cx - 18, by - 2); c.lineTo(cx + 18, by - 2); c.lineTo(cx + 18, by - 22); c.closePath(); c.fill();
      circ(c, cx + 13, by - 25, 5, '#e8383d');
    }
  }

  function drawAtlas(c, C, rnd) {
    var x, y, w, h, a, g, i;
    // main sign (text compressed so that it reads naturally on the wide board)
    a = R.SIGN; x = a[0]; y = a[1]; w = a[2]; h = a[3];
    var f = ((C.signW - 1.2) / 5.4) / (w / h);
    c.fillStyle = C.signEdge; c.fillRect(x, y, w, h);
    rp(c, x + 6, y + 6, w - 12, h - 12, 16); c.fillStyle = C.signBg; c.fill();
    c.lineWidth = 4; c.strokeStyle = C.signFg; rp(c, x + 16, y + 14, w - 32, h - 28, 10); c.stroke();
    var n = C.text.length, sp = (n <= 2 ? 150 : n === 3 ? 125 : 104) / f;
    for (i = 0; i < n; i++) txt(c, C.text[i], 256 + (i - (n - 1) / 2) * sp, 66, 100, C.signFg, C.signStroke, 1 / f);
    c.fillStyle = C.signAcc;
    [42, 470].forEach(function (px) { c.beginPath(); c.ellipse(px, 64, 13 / f, 13, 0, 0, 7); c.fill(); });
    // sode sign
    a = R.SODE; x = a[0]; y = a[1]; w = a[2]; h = a[3];
    c.fillStyle = C.sodeFg; c.fillRect(x, y, w, h);
    c.fillStyle = C.sodeBg; c.fillRect(x + 7, y + 7, w - 14, h - 14);
    vtxt(c, C.text, x + w / 2, y + 22, y + h - 22, 62, C.sodeFg, null);
    // noren
    a = R.NOREN; x = a[0]; y = a[1]; w = a[2]; h = a[3];
    c.fillStyle = C.norenBg; c.fillRect(x, y, w, h);
    c.fillStyle = sh(C.norenBg, -0.25); c.fillRect(x, y, w, 14); c.fillRect(x, y + h - 8, w, 8);
    circ(c, x + w / 2, y + h * 0.56, 40, sh(C.norenBg, 0.12));
    txt(c, C.text, x + w / 2, y + h * 0.56, 52, C.norenFg, null, Math.min(1, 190 / (n * 54)));
    // balcony railing (transparent gaps)
    a = R.RAIL; x = a[0]; y = a[1]; w = a[2]; h = a[3];
    c.clearRect(x, y, w, h); c.fillStyle = C.rail;
    c.fillRect(x, y + h - 8, w, 8); c.fillRect(x, y + h * 0.45, w, 4);
    for (i = 0; i <= 25; i++) c.fillRect(x + i * 8, y, 3, h);
    // shop display window
    a = R.WIN; x = a[0]; y = a[1]; w = a[2]; h = a[3];
    g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, C.winBg[0]); g.addColorStop(1, C.winBg[1]);
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = C.shelf;
    [0.45, 0.8].forEach(function (s) { c.fillRect(x + 8, y + h * s, w - 16, 7); });
    [0.45, 0.8].forEach(function (s, j) { for (var k = 0; k < 4; k++) C.winItem(c, x + 30 + k * (w - 60) / 3, y + h * s, j * 4 + k); });
    c.fillStyle = 'rgba(255,255,255,0.3)';
    c.beginPath(); c.moveTo(x + 60, y); c.lineTo(x + 100, y); c.lineTo(x + 50, y + h); c.lineTo(x + 10, y + h); c.fill();
    c.beginPath(); c.moveTo(x + 112, y); c.lineTo(x + 124, y); c.lineTo(x + 74, y + h); c.lineTo(x + 62, y + h); c.fill();
    c.strokeStyle = C.trim; c.lineWidth = 6; c.strokeRect(x + 3, y + 3, w - 6, h - 6);
    // upper floor window glass with curtains
    a = R.GLS; x = a[0]; y = a[1]; w = a[2]; h = a[3];
    g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#a8daf0'); g.addColorStop(1, '#e6f6fb');
    c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = C.curtain;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30, y); c.quadraticCurveTo(x + 12, y + h * 0.5, x + 24, y + h); c.lineTo(x, y + h); c.fill();
    c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w - 30, y); c.quadraticCurveTo(x + w - 12, y + h * 0.5, x + w - 24, y + h); c.lineTo(x + w, y + h); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.45)';
    c.beginPath(); c.moveTo(x + 40, y); c.lineTo(x + 56, y); c.lineTo(x + 30, y + h); c.lineTo(x + 14, y + h); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(x + w / 2 - 3, y, 6, h); c.fillRect(x, y + h * 0.42, w, 5);
    c.strokeStyle = '#ffffff'; c.lineWidth = 8; c.strokeRect(x + 4, y + 4, w - 8, h - 8);
    // extra (flag / board)
    a = R.EXTRA; c.save(); c.beginPath(); c.rect(a[0], a[1], a[2], a[3]); c.clip();
    c.fillStyle = '#dddddd'; c.fillRect(a[0], a[1], a[2], a[3]);
    if (C.extra) C.extra(c, a[0], a[1], a[2], a[3], C);
    c.restore();
    // misc patterns
    ['M1', 'M2', 'M3'].forEach(function (key, idx) {
      var b = R[key]; c.save(); c.beginPath(); c.rect(b[0], b[1], b[2], b[3]); c.clip();
      c.fillStyle = '#cccccc'; c.fillRect(b[0], b[1], b[2], b[3]);
      if (C.misc && C.misc[idx]) C.misc[idx](c, b[0], b[1], b[2], b[3], rnd);
      c.restore();
    });
    // air conditioner grill
    a = R.M4; x = a[0]; y = a[1]; w = a[2]; h = a[3];
    c.fillStyle = '#eef1f2'; c.fillRect(x, y, w, h);
    c.fillStyle = '#c9d0d4'; rp(c, x + 4, y + 4, w - 8, h - 8, 8); c.fill();
    circ(c, x + 60, y + 46, 32, '#8d979d');
    c.strokeStyle = '#dfe4e7'; c.lineWidth = 2;
    for (i = 8; i <= 32; i += 6) { c.beginPath(); c.arc(x + 60, y + 46, i, 0, 7); c.stroke(); }
    c.beginPath(); c.moveTo(x + 28, y + 46); c.lineTo(x + 92, y + 46); c.moveTo(x + 60, y + 14); c.lineTo(x + 60, y + 78); c.stroke();
    c.fillStyle = '#9aa3a8';
    for (i = 0; i < 7; i++) c.fillRect(x + 10, y + 14 + i * 10, 14, 4);
  }

  // ---------------- 3D builder ----------------
  function build(T, C) {
    var g = new T.Group(), cur = g;
    var seed = C.seed;
    function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function mk(w, h) { var e = document.createElement('canvas'); e.width = w; e.height = h; return e; }
    var ca = mk(512, 512), cw = mk(256, 256), cr = mk(256, 256);
    drawAtlas(ca.getContext('2d'), C, rnd);
    C.wallTex(cw.getContext('2d'), rnd);
    C.roofTex(cr.getContext('2d'), rnd);
    var tA = new T.CanvasTexture(ca), tW = new T.CanvasTexture(cw), tR = new T.CanvasTexture(cr);
    [[tW, C.wallP], [tR, C.roofP]].forEach(function (p) {
      p[0].wrapS = p[0].wrapT = T.RepeatWrapping; p[0].repeat.set(1 / p[1], 1 / p[1]);
    });

    // 5 materials
    var spec = new T.Color(0x1a1a1a);
    var mWall = new T.MeshLambertMaterial({ map: tW });
    var mRoof = new T.MeshPhongMaterial({ map: tR, shininess: 18, specular: spec });
    var mSign = new T.MeshLambertMaterial({ map: tA, alphaTest: 0.5, side: T.DoubleSide });
    var mCol = new T.MeshPhongMaterial({ vertexColors: true, shininess: 26, specular: spec, side: T.DoubleSide });
    var mGlow = new T.MeshBasicMaterial({ vertexColors: true });

    function paint(geo, top, bot) {
      var p = geo.attributes.position, n = p.count, arr = new Float32Array(n * 3);
      var c1 = new T.Color(top), c2 = new T.Color(bot === undefined ? top : bot), c = new T.Color();
      geo.computeBoundingBox();
      var y0 = geo.boundingBox.min.y, hy = Math.max(geo.boundingBox.max.y - y0, 1e-6);
      for (var i = 0; i < n; i++) {
        c.copy(c2).lerp(c1, (p.getY(i) - y0) / hy);
        arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b;
      }
      geo.setAttribute('color', new T.BufferAttribute(arr, 3));
      return geo;
    }
    function add(geo, mat, x, y, z, rx, ry, rz) {
      var m = new T.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0); m.rotation.set(rx || 0, ry || 0, rz || 0);
      cur.add(m); return m;
    }
    function colm(geo, hex, x, y, z, rx, ry, rz, hex2) { return add(paint(geo, hex, hex2), mCol, x, y, z, rx, ry, rz); }
    function rr(w, h, r) {
      var s = new T.Shape(), x = -w / 2, y = -h / 2;
      if (r <= 0.001) { s.moveTo(x, y); s.lineTo(x + w, y); s.lineTo(x + w, y + h); s.lineTo(x, y + h); s.closePath(); return s; }
      s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    }
    // rounded box (bevelled), centred
    function rbox(w, h, d, r) {
      r = Math.min(r, w / 2 - 0.01, h / 2 - 0.01, d / 2 - 0.01);
      var iw = w - 2 * r, ih = h - 2 * r, ir = Math.min(r, iw / 2 - 0.001, ih / 2 - 0.001);
      var dep = Math.max(d - 2 * r, 0.01);
      var geo = new T.ExtrudeGeometry(rr(iw, ih, ir), { depth: dep, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelOffset: 0, bevelSegments: 1, curveSegments: 1 });
      geo.translate(0, 0, -dep / 2); return geo;
    }
    // rounded footprint prism, bottom at y=0
    function body(w, d, h, r) {
      var geo = new T.ExtrudeGeometry(rr(w, d, r), { depth: h, bevelEnabled: false, curveSegments: 2 });
      geo.rotateX(-PI / 2); return geo;
    }
    function ring(w, h, t, d) {
      var s = rr(w + 2 * t, h + 2 * t, 0); s.holes.push(rr(w, h, 0));
      var geo = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 1 });
      geo.translate(0, 0, -d / 2); return geo;
    }
    function cyl(r, h, seg, rb, open) { return new T.CylinderGeometry(r, rb === undefined ? r : rb, h, seg, 1, !!open); }
    function reg(geo, a, su0, su1) {
      su0 = su0 || 0; su1 = su1 === undefined ? 1 : su1;
      var uv = geo.attributes.uv, u0 = a[0] / 512, u1 = (a[0] + a[2]) / 512, v0 = 1 - (a[1] + a[3]) / 512, v1 = 1 - a[1] / 512;
      for (var i = 0; i < uv.count; i++) {
        var u = su0 + uv.getX(i) * (su1 - su0);
        uv.setXY(i, u0 + u * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
      }
      return geo;
    }
    function pl(w, h, a) { return reg(new T.PlaneGeometry(w, h), a); }
    function sgn(w, h, a, x, y, z, ry) { return add(pl(w, h, a), mSign, x, y, z, 0, ry || 0, 0); }
    function hemi(seg, rows) { return new T.SphereGeometry(1, seg, rows, 0, PI * 2, 0, PI / 2); }
    function win(x, y, z, w, h) { add(pl(w, h, R.GLS), mSign, x, y, z); colm(ring(w, h, 0.7, 0.8), C.trim, x, y, z + 0.1); }

    // striped canvas awning with sag and scalloped valance
    function awning(W, yT, zB, dz, dy, sag, vh, sc, n, cA, cB) {
      var pos = [], col = [], ca2 = new T.Color(cA), cb2 = new T.Color(cB);
      function prof(v) { return [yT - dy * v - sag * Math.sin(PI * v), zB + dz * v]; }
      function tri(a, b, c3, cc) { pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c3[0], c3[1], c3[2]); for (var i = 0; i < 3; i++) col.push(cc.r, cc.g, cc.b); }
      function quad(a, b, c3, d, cc) { tri(a, b, c3, cc); tri(a, c3, d, cc); }
      var VS = 3, SS = 4, x0 = -W / 2, sw = W / n, yf = yT - dy, zf = zB + dz, i, j;
      for (i = 0; i < n; i++) {
        var cc = i % 2 ? cb2 : ca2, xa = x0 + i * sw, xb = xa + sw;
        for (j = 0; j < VS; j++) {
          var p0 = prof(j / VS), p1 = prof((j + 1) / VS);
          quad([xa, p0[0], p0[1]], [xb, p0[0], p0[1]], [xb, p1[0], p1[1]], [xa, p1[0], p1[1]], cc);
        }
        for (var s = 0; s < SS; s++) {
          var t0 = s / SS, t1 = (s + 1) / SS, xs0 = xa + sw * t0, xs1 = xa + sw * t1;
          var b0 = yf - vh - sc * Math.sin(PI * t0), b1 = yf - vh - sc * Math.sin(PI * t1);
          quad([xs0, yf, zf], [xs1, yf, zf], [xs1, b1, zf], [xs0, b0, zf], cc);
        }
      }
      [x0, -x0].forEach(function (sx) {
        for (var k = 0; k < VS; k++) {
          var q0 = prof(k / VS), q1 = prof((k + 1) / VS);
          tri([sx, yf, zB], [sx, q0[0], q0[1]], [sx, q1[0], q1[1]], ca2);
        }
      });
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new T.Float32BufferAttribute(col, 3));
      geo.computeVertexNormals();
      return geo;
    }

    // gable roof, ridge along local x
    function gable(len, Rr, half, blen, hr) {
      var sub = new T.Group(); cur = sub;
      var hr0 = hr * half / Rr, s = new T.Shape();
      s.moveTo(-half, 0); s.lineTo(half, 0); s.lineTo(0, hr0); s.closePath();
      var pg = new T.ExtrudeGeometry(s, { depth: blen, bevelEnabled: false });
      pg.translate(0, 0, -blen / 2); pg.rotateY(PI / 2);
      colm(pg, C.wall2, 0, 0, 0, 0, 0, 0, C.wall2b);
      var a = Math.atan2(hr, Rr), L = Math.sqrt(Rr * Rr + hr * hr) + 0.4;
      [-1, 1].forEach(function (sd) { add(rbox(len, 1.2, L, 0.45), mRoof, 0, hr / 2 + 0.45, sd * Rr / 2, sd * a, 0, 0); });
      colm(cyl(0.9, len + 0.2, 6), C.ridge, 0, hr + 0.75, 0, 0, 0, PI / 2);
      cur = g; g.add(sub); return sub;
    }

    var H1 = 20.8, H2 = C.h2, zF = 22, cz = -1, yb = H2 + 0.7;

    // ---- main volumes
    colm(body(49, 47, 1.2, 2), C.plinth, 0, 0, cz);
    add(body(48, 46, H1 - 1.2, 1.6), mWall, 0, 1.2, cz);
    colm(body(49, 47, 1.6, 2), C.trim, 0, H1 - 0.8, cz);
    colm(body(47.2, 45.2, H2 - H1, 1.4), C.wall2, 0, H1, cz, 0, 0, 0, C.wall2b);
    colm(body(48.4, 46.4, 1.4, 1.8), C.trim, 0, H2 - 0.7, cz);

    // ---- shop front
    colm(new T.PlaneGeometry(42, 15.4), C.frontPanel, 0, 8.9, zF + 0.25);
    add(pl(18, 10, R.WIN), mSign, 9.5, 8.6, zF + 0.5);
    colm(ring(18, 10, 0.8, 0.8), C.trim, 9.5, 8.6, zF + 0.6);
    colm(new T.PlaneGeometry(11, 12.6), '#cfe8ef', -9.5, 7.5, zF + 0.5, 0, 0, 0, '#7fa6b8');
    colm(ring(11, 12.6, 0.8, 0.8), C.trim, -9.5, 7.5, zF + 0.6);
    [-21.6, 21.6].forEach(function (x) { colm(new T.BoxGeometry(2, 16.6, 1.2), C.trim, x, 9.5, zF + 0.6); });
    // noren
    colm(cyl(0.22, 13.6, 5), C.trim, -9.5, 14.6, zF + 1.3, 0, 0, PI / 2);
    for (var ni = 0; ni < 3; ni++) {
      add(reg(new T.PlaneGeometry(4.1, 5.8), R.NOREN, ni / 3, (ni + 1) / 3), mSign, -9.5 + (ni - 1) * 4.3, 11.5, zF + 1.45, -0.05, 0, 0);
    }
    // awning + front rod
    add(awning(48.6, 18.2, zF + 0.2, 3.5, 3.4, 0.5, 1.8, 0.7, 8, C.awn[0], C.awn[1]), mCol);
    colm(cyl(0.25, 48.6, 5), C.trim, 0, 14.8, zF + 3.7, 0, 0, PI / 2);
    // big sign
    colm(rbox(C.signW, 6.6, 1.0, 0.45), C.signEdge, 0, 21.9, zF + 1.1);
    add(pl(C.signW - 1.2, 5.4, R.SIGN), mSign, 0, 21.9, zF + 1.85);
    // projecting (sode) sign
    add(reg(new T.BoxGeometry(0.9, 11, 3.6), R.SODE), mSign, 21.6, 30.5, 24.0);
    colm(new T.BoxGeometry(1.3, 0.8, 3.9), C.trim, 21.6, 36.4, 24.0);
    colm(new T.BoxGeometry(1.3, 0.8, 3.9), C.trim, 21.6, 24.6, 24.0);
    colm(new T.BoxGeometry(0.5, 0.5, 1.0), C.trim, 21.6, 36.4, 21.9);
    // lanterns
    if (C.lantern) [-18.2, -1.6].forEach(function (x) {
      var s = new T.SphereGeometry(1.35, 6, 4); s.scale(1, 1.3, 1);
      add(paint(s, C.lantern, sh(C.lantern, -0.3)), mGlow, x, 13.6, 23.8);
      colm(cyl(0.75, 3.9, 6), '#2a2a2a', x, 13.6, 23.8);
      colm(cyl(0.06, 1.4, 3), '#2a2a2a', x, 16.2, 23.8);
    });

    // ---- upper floor front
    var z2 = cz + 22.6;
    if (C.upper === 'bay') {
      colm(rbox(22, 9.6, 3.0, 0.5), C.trim, 0, 31, z2 + 1.3);
      add(pl(19.6, 7.4, R.GLS), mSign, 0, 31, z2 + 3.05);
      [-1, 1].forEach(function (s) { add(pl(2.0, 7.4, R.GLS), mSign, s * 11.25, 31, z2 + 1.3, 0, s * PI / 2, 0); });
      colm(rbox(23.6, 0.9, 4.2, 0.4), C.ridge, 0, 36.4, z2 + 1.5, 0.18, 0, 0);
      colm(rbox(23, 0.9, 3.8, 0.4), C.trim, 0, 25.9, z2 + 1.4);
    } else if (C.upper === 'balcony') {
      colm(rbox(40, 1.0, 4.2, 0.4), C.trim, 0, 26.2, z2 + 2.1);
      add(pl(39, 3.6, R.RAIL), mSign, 0, 28.6, z2 + 3.9);
      [-1, 1].forEach(function (s) {
        add(pl(3.8, 3.6, R.RAIL), mSign, s * 19.6, 28.6, z2 + 2.1, 0, PI / 2, 0);
        colm(new T.BoxGeometry(0.5, 0.5, 4.0), C.trim, s * 19.6, 30.6, z2 + 2.0);
      });
      colm(new T.BoxGeometry(40, 0.5, 0.7), C.trim, 0, 30.6, z2 + 3.85);
      win(-9.5, 31.6, z2 + 0.3, 14, 9.6); win(9.5, 31.6, z2 + 0.3, 14, 9.6);
      colm(rbox(5, 3.2, 1.8, 0.3), '#eef1f2', 15, 28.3, z2 + 1.8);
      sgn(4.4, 2.6, R.M4, 15, 28.3, z2 + 2.95);
      if (C.laundry) {
        colm(cyl(0.12, 13, 4), '#c9c9c9', -9.5, 35.0, z2 + 3.0, 0, 0, PI / 2);
        [['#ffffff', -13], ['#7fc6e8', -9], ['#ffd84a', -5.5]].forEach(function (t) {
          colm(new T.PlaneGeometry(2.6, 3.4), t[0], t[1], 33.2, z2 + 3.0, 0, 0, 0, sh(t[0], -0.12));
        });
      }
    } else {
      [-11, 11].forEach(function (x) {
        win(x, 31, z2 + 0.3, 11, 8);
        colm(rbox(13, 1.4, 1.8, 0.4), C.trim, x, 26.2, z2 + 0.9);
        var m = hemi(6, 3); m.scale(6.0, 1.3, 0.8); add(reg(m, R.M2), mSign, x, 26.9, z2 + 0.9);
      });
    }

    // ---- back and sides
    [-11, 11].forEach(function (x) { sgn(8, 6.4, R.GLS, x, 30.5, cz - 22.85, PI); });
    colm(new T.PlaneGeometry(6, 11), C.frontPanel, 10, 6.7, cz - 23.25, 0, PI, 0);
    colm(rbox(8, 0.6, 2.0, 0.25), C.trim, 10, 13, cz - 24.0);
    [-1, 1].forEach(function (s) {
      sgn(9, 6.4, R.GLS, s * 23.85, 30.5, -4, s * PI / 2);
      sgn(7, 5, R.GLS, s * 24.25, 12, -10, s * PI / 2);
    });
    colm(cyl(0.4, H2, 6), '#b9bfc4', 21.5, H2 / 2, cz - 23.6);
    colm(rbox(6, 4, 1.6, 0.3), '#eef1f2', -12, 3.2, cz - 23.9);
    sgn(5.2, 3.4, R.M4, -12, 3.2, cz - 24.95, PI);

    // ---- roof
    if (C.roof === 'gableX') {
      gable(49.6, 24.0, 22.6, 47.2, C.roofH).position.set(0, yb, cz);
    } else if (C.roof === 'gableZ') {
      var gz = gable(48.4, 24.2, 23.6, 45.2, C.roofH); gz.position.set(0, yb, cz); gz.rotation.y = PI / 2;
      colm(new T.CircleGeometry(2.0, 10), '#ffffff', 0, yb + 4.5, z2 + 0.25);
      colm(new T.CircleGeometry(1.4, 10), '#2f5f8a', 0, yb + 4.5, z2 + 0.5);
    } else if (C.roof === 'flat') {
      add(rbox(47.6, 0.8, 45.6, 0.3), mRoof, 0, yb + 0.1, cz);
      var pr = ring(46.2, 44.2, 1.2, 2.6); pr.rotateX(-PI / 2);
      colm(pr, C.trim, 0, yb + 1.3, cz);
      colm(new T.BoxGeometry(7, 1.2, 7), '#9aa3a8', -12, yb + 1.1, -10);
      colm(cyl(3, 4.4, 8), '#eef3f6', -12, yb + 3.9, -10, 0, 0, 0, '#c9d3d9');
      [-10, 10].forEach(function (x) { colm(new T.BoxGeometry(0.8, 7.5, 0.8), '#7d868c', x, yb + 4.25, 14); });
      colm(rbox(37.2, 6.2, 0.8, 0.35), C.signEdge, 0, yb + 10, 14);
      sgn(36, 5.0, R.SIGN, 0, yb + 10, 14.65);
    } else {
      colm(rbox(49.4, 1.0, 47.4, 0.4), C.trim, 0, yb + 0.5, cz);
      var cg = new T.ConeGeometry(1, C.roofH, 4, 1);
      var uv = cg.attributes.uv;
      for (var ui = 0; ui < uv.count; ui++) uv.setXY(ui, uv.getX(ui) * 196, uv.getY(ui) * 28);
      cg.rotateY(PI / 4); cg.scale(24.6 * Math.SQRT2, 1, 23.6 * Math.SQRT2);
      add(cg, mRoof, 0, yb + 1 + C.roofH / 2, cz);
      // dormer
      colm(rbox(9, 6.5, 8, 0.4), C.wall2, 0, yb + 4.25, cz + 17, 0, 0, 0, C.wall2b);
      var ds = new T.Shape(); ds.moveTo(-5.4, 0); ds.lineTo(5.4, 0); ds.lineTo(0, 3); ds.closePath();
      var dg = new T.ExtrudeGeometry(ds, { depth: 9, bevelEnabled: false }); dg.translate(0, 0, -4.5);
      add(dg, mRoof, 0, yb + 7.5, cz + 16.8);
      add(pl(5.4, 3.8, R.GLS), mSign, 0, yb + 4.6, cz + 21.25);
      colm(ring(5.4, 3.8, 0.5, 0.6), C.trim, 0, yb + 4.6, cz + 21.35);
      var fin = new T.SphereGeometry(0.8, 6, 4);
      colm(fin, '#e8c25a', 0, yb + 1 + C.roofH + 0.4, cz, 0, 0, 0, '#b8902e');
    }
    if (C.chimney) {
      add(rbox(3.6, 9, 3.6, 0.4), mWall, 14, yb + 10.5, cz - 9);
      colm(new T.BoxGeometry(4.4, 0.8, 4.4), '#4a3a32', 14, yb + 15.4, cz - 9);
    }

    // ---- goods in front
    C.goods({ T: T, PI: PI, add: add, colm: colm, rbox: rbox, cyl: cyl, hemi: hemi, reg: reg, pl: pl, sgn: sgn, mSign: mSign, mCol: mCol, sh: sh });
    return g;
  }

  // ---------------- goods helpers ----------------
  function nobori(k, x, z, side) {
    k.colm(k.cyl(0.16, 13.2, 5), '#d9d9d9', x, 6.6, z);
    k.add(k.pl(3.0, 10, R.EXTRA), k.mSign, x + side * 1.7, 7.6, z);
    k.colm(new k.T.BoxGeometry(3.4, 0.25, 0.25), '#d9d9d9', x + side * 1.7, 12.7, z);
  }
  function aboard(k, x) {
    k.add(k.reg(new k.T.PlaneGeometry(3.4, 5.6), R.BOARD), k.mSign, x, 2.85, 25.1, -0.2, 0, 0);
    k.add(k.reg(new k.T.PlaneGeometry(3.4, 5.6), R.BOARD), k.mSign, x, 2.85, 23.9, 0.2, PI, 0);
    k.colm(new k.T.BoxGeometry(3.6, 0.4, 0.6), '#8a5a32', x, 5.6, 24.5);
  }

  function goodsBakery(k) {
    var T = k.T;
    k.colm(k.rbox(18, 0.8, 3.4, 0.3), '#c98d55', 10.5, 7.0, 24.2);
    k.colm(new T.BoxGeometry(17, 6.6, 2.8), '#fbf3e6', 10.5, 3.3, 24.2);
    k.sgn(16.4, 5.6, R.M1, 10.5, 3.5, 25.85);
    var shp = [[0.95, 0.62, 0.95], [1.55, 0.55, 0.7], [1.15, 0.5, 0.75]];
    var cols = [['#b8692c', '#f2c27c'], ['#c98a3e', '#f6d9a0'], ['#9c5424', '#e7a85c']];
    var offs = [[-0.9, 0.3, -0.35], [0.9, 0.3, -0.35], [0, 0.45, 0.6]];
    [5.4, 10.5, 15.6].forEach(function (x, i) {
      k.colm(k.cyl(2.3, 1.5, 8, 1.8, true), '#b47a3e', x, 8.15, 24.2, 0, 0, 0, '#7e4f26');
      offs.forEach(function (o, j) {
        var geo = new T.SphereGeometry(1, 6, 3); geo.scale(shp[i][0], shp[i][1], shp[i][2]);
        k.colm(geo, cols[i][0], x + o[0], 8.5 + o[1], 24.2 + o[2], 0, i === 1 ? 0.3 * (j - 1) + 0.4 : j, 0, cols[i][1]);
      });
    });
    aboard(k, -19);
  }
  function goodsGreen(k) {
    var T = k.T, regs = [R.M1, R.M2, R.M3];
    k.colm(new T.BoxGeometry(18, 4.6, 3.4), '#b07a45', 10.5, 2.3, 24.2);
    k.colm(new T.BoxGeometry(18, 3.2, 1.6), '#9a6538', 10.5, 6.2, 23.3);
    for (var i = 0; i < 3; i++) {
      var x = 4.6 + i * 5.9, m;
      k.colm(new T.BoxGeometry(5.4, 1.2, 1.7), '#e9c27e', x, 5.2, 25.0);
      m = k.hemi(6, 3); m.scale(2.6, 0.9, 0.8); k.add(k.reg(m, regs[i]), k.mSign, x, 5.8, 25.0);
      k.colm(new T.BoxGeometry(5.4, 1.2, 1.5), '#e9c27e', x, 8.4, 23.3);
      m = k.hemi(6, 3); m.scale(2.6, 0.9, 0.72); k.add(k.reg(m, regs[(i + 1) % 3]), k.mSign, x, 9.0, 23.3);
      k.colm(new T.PlaneGeometry(1.4, 1.0), '#fff35c', x + 1.6, 7.0, 25.3);
    }
    nobori(k, -19, 24.8, 1);
  }
  function goodsFish(k) {
    var T = k.T;
    k.colm(new T.BoxGeometry(17.4, 5.8, 2.9), '#eaf4fa', 10.5, 2.9, 24.2, 0, 0, 0, '#c4dce9');
    k.colm(k.rbox(18, 0.8, 3.4, 0.3), '#2e78b8', 10.5, 6.2, 24.2);
    k.add(k.reg(new T.BoxGeometry(17, 0.9, 3.0), R.M1), k.mSign, 10.5, 6.95, 24.2, 0.1, 0, 0);
    var fc = [['#4d7392', '#e8f0f4'], ['#df5a4c', '#ffe0d6'], ['#7f97a3', '#eef3f5']];
    [[5, 23.4, 0.15, 0], [10.5, 23.4, -0.12, 1], [16, 23.4, 0.1, 2], [5.2, 24.8, -0.12, 2], [10.6, 24.8, 0.15, 0], [15.8, 24.8, -0.1, 1]].forEach(function (f) {
      var y = 7.7 - (f[1] - 24.2) * 0.1;
      var b = new T.SphereGeometry(1, 6, 3); b.scale(1.9, 0.42, 0.75);
      k.colm(b, fc[f[3]][0], f[0], y, f[1], 0, f[2], 0, fc[f[3]][1]);
      var t = new T.ConeGeometry(0.7, 1.0, 4); t.rotateZ(-PI / 2); t.scale(1, 0.3, 1); t.translate(-2.2, 0, 0);
      k.colm(t, fc[f[3]][0], f[0], y, f[1], 0, f[2], 0);
    });
    nobori(k, -19, 24.8, 1);
  }
  function goodsRamen(k) {
    var T = k.T;
    k.colm(k.rbox(9.5, 0.7, 3.0, 0.3), '#c8262c', 10.75, 4.4, 24.2);
    [7, 14.5].forEach(function (x) { k.colm(new T.BoxGeometry(0.8, 4.05, 2.4), '#3b2416', x, 2.02, 24.2); });
    [9.3, 12.6].forEach(function (x) {
      k.colm(k.cyl(1.3, 1.1, 8, 0.75, true), '#e2382f', x, 5.3, 24.2, 0, 0, 0, '#9e1f1a');
      k.colm(new T.CircleGeometry(1.1, 8), '#f2b457', x, 5.6, 24.2, -PI / 2, 0, 0);
    });
    nobori(k, 2.2, 25.0, 1); nobori(k, 19.2, 25.0, -1);
  }
  function goodsCafe(k) {
    var T = k.T;
    k.colm(k.cyl(1.8, 0.35, 10), '#ffffff', 11, 6.2, 24.0, 0, 0, 0, '#d8d0c4');
    k.colm(k.cyl(0.22, 6.0, 5), '#3a3a3a', 11, 3.0, 24.0);
    k.colm(k.cyl(1.0, 0.3, 8, 1.2), '#3a3a3a', 11, 0.15, 24.0);
    [[7.2, 1], [14.8, -1]].forEach(function (p) {
      k.colm(k.rbox(2.4, 0.5, 2.4, 0.2), '#2c9c98', p[0], 3.9, 24.0);
      k.colm(new T.BoxGeometry(0.35, 2.8, 2.2), '#2c9c98', p[0] - p[1] * 1.05, 5.5, 24.0);
      k.colm(k.cyl(0.2, 3.6, 4), '#3a3a3a', p[0], 1.8, 24.0);
    });
    [[10.2, 23.5], [11.8, 24.5]].forEach(function (p) { k.colm(k.cyl(0.45, 0.7, 6, 0.35), '#ffffff', p[0], 6.72, p[1]); });
    k.colm(k.rbox(2.8, 2.4, 2.8, 0.4), '#c8764a', 19, 1.2, 24.2);
    var s = new T.SphereGeometry(1, 6, 4); s.scale(1.5, 1.9, 1.5);
    k.colm(s, '#62b84f', 19, 4.2, 24.2, 0, 0, 0, '#3c7f34');
    aboard(k, -19);
  }

  // ---------------- shop definitions ----------------
  var SHOPS = {
    shop_bakery: {
      text: 'パン', seed: 11, wallTex: brick('#efc7a0', '#fbeedd'), wallP: 10, roofTex: scales('#d4643f'), roofP: 8,
      wall2: '#fff3e2', wall2b: '#f1dcc2', trim: '#8a4f2a', ridge: '#7b3a22', plinth: '#c9b8a6', frontPanel: '#6e4126',
      awn: ['#a55f31', '#fff1d8'], signBg: '#fff3dc', signFg: '#8a4a22', signEdge: '#8a4f2a', signAcc: '#e8843f', signStroke: '#ffffff', signW: 38,
      sodeBg: '#fff3dc', sodeFg: '#a0522d', norenBg: '#c8763a', norenFg: '#fff6e6', rail: '#8a4f2a', curtain: '#f4a8a0',
      winBg: ['#fff6e3', '#f3d6a8'], shelf: '#a86a3c', winItem: itemBread, extra: boardPic('#fff4dc', '#8a4a22', false),
      misc: [gingham('#e2554a')], h2: 38, roof: 'gableX', roofH: 12, upper: 'bay', lantern: null, chimney: true, goods: goodsBakery
    },
    shop_green: {
      text: 'やおや', seed: 23, wallTex: planks('#e6c088'), wallP: 12, roofTex: concrete('#cfd6d2'), roofP: 8,
      wall2: '#e5f6d6', wall2b: '#c9e4b3', trim: '#2f7d43', ridge: '#2f7d43', plinth: '#b8b2a6', frontPanel: '#3d5a32',
      awn: ['#3dae5c', '#ffffff'], signBg: '#2f9e4f', signFg: '#ffffff', signEdge: '#226b37', signAcc: '#ffd23f', signStroke: '#1d5c2f', signW: 40,
      sodeBg: '#ffffff', sodeFg: '#2f9e4f', norenBg: '#2f8f48', norenFg: '#ffffff', rail: '#ffffff', curtain: '#ffe08a',
      winBg: ['#f4fbe8', '#d8eec0'], shelf: '#8a5a32', winItem: itemVeg, extra: noboriPic('#ffe14d', '#2f7d43', '#2f9e4f'),
      misc: [fruits('#ff9a2e', '#ffd9a0', 9), fruits('#e8383d', '#ffb3b3', 9), fruits('#7cc243', '#d8f5b0', 11)],
      h2: 39, roof: 'flat', upper: 'balcony', lantern: null, goods: goodsGreen
    },
    shop_fish: {
      text: 'さかな', seed: 37, wallTex: tiles('#ffffff', '#cfeaf6', '#9cc7dc'), wallP: 8, roofTex: slate('#3f6690'), roofP: 8,
      wall2: '#dcf0fb', wall2b: '#bcdcef', trim: '#1d5a94', ridge: '#24496e', plinth: '#aab4bb', frontPanel: '#24496e',
      awn: ['#2b80d6', '#ffffff'], signBg: '#ffffff', signFg: '#1b63ad', signEdge: '#1d5a94', signAcc: '#ff7a59', signStroke: '#d9ecfb', signW: 40,
      sodeBg: '#1b63ad', sodeFg: '#ffffff', norenBg: '#1f4f86', norenFg: '#ffffff', rail: '#ffffff', curtain: '#ffd0a0',
      winBg: ['#eef8fd', '#cfe7f3'], shelf: '#6f8a9c', winItem: itemFish, extra: noboriPic('#ffffff', '#1b63ad', '#ff7a59'),
      misc: [ice, flowers], h2: 39, roof: 'gableZ', roofH: 14, upper: 'win2', lantern: '#fff3d6', goods: goodsFish
    },
    shop_ramen: {
      text: 'らーめん', seed: 41, wallTex: siding('#7c4a2b'), wallP: 10, roofTex: kawara('#68717b'), roofP: 6,
      wall2: '#f6ead2', wall2b: '#e3cfab', trim: '#3b2416', ridge: '#454c54', plinth: '#9c958c', frontPanel: '#2e1c12',
      awn: ['#d7342f', '#fff2d2'], signBg: '#cf2a2a', signFg: '#ffd84a', signEdge: '#3b2416', signAcc: '#ffffff', signStroke: '#5a1010', signW: 40,
      sodeBg: '#ffd84a', sodeFg: '#c42222', norenBg: '#c42222', norenFg: '#ffffff', rail: '#3b2416', curtain: '#9fd0c0',
      winBg: ['#fff3dc', '#f2d3a2'], shelf: '#5a3a22', winItem: itemBowl, extra: noboriPic('#ffd84a', '#c42222', '#c42222'),
      misc: [], h2: 40, roof: 'gableX', roofH: 11, upper: 'balcony', laundry: true, lantern: '#ff4a3a', goods: goodsRamen
    },
    shop_cafe: {
      text: 'きっさ', seed: 53, wallTex: brick('#b6573d', '#e8d5c0'), wallP: 10, roofTex: scales('#5fae8f'), roofP: 7,
      wall2: '#fbecd2', wall2b: '#ead2ad', trim: '#2f4f46', ridge: '#2f4f46', plinth: '#a89c90', frontPanel: '#2a3a34',
      awn: ['#2c9c98', '#fff6e2'], signBg: '#2f4f46', signFg: '#ffe9b5', signEdge: '#c99a4a', signAcc: '#e86a5a', signStroke: '#1d302a', signW: 34,
      sodeBg: '#ffe9b5', sodeFg: '#2f4f46', norenBg: '#fff4dc', norenFg: '#2f4f46', rail: '#2f4f46', curtain: '#e86a5a',
      winBg: ['#fff2df', '#ecd0a6'], shelf: '#6b4a2e', winItem: itemCafe, extra: boardPic('#2f4a3a', '#ffffff', true),
      misc: [], h2: 38, roof: 'hip', roofH: 14, upper: 'bay', lantern: null, goods: goodsCafe
    }
  };

  Object.keys(SHOPS).forEach(function (name) {
    window.MODELS[name] = function (THREE) { return build(THREE, SHOPS[name]); };
  });
})();
