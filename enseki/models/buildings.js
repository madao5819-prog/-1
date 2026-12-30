(function () {
  'use strict';

  var CACHE = null;
  var TEXC = 0xe6e6e6, TEXK = 0xe6 / 255;
  var PI = Math.PI, HP = Math.PI / 2;

  function mul(hex, f) {
    f = f || TEXK;
    var r = ((hex >> 16) & 255) * f, g = ((hex >> 8) & 255) * f, b = (hex & 255) * f;
    return ((r | 0) << 16) | ((g | 0) << 8) | (b | 0);
  }
  function rng(seed) {
    var s = seed >>> 0;
    return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  }

  /* ================= canvas helpers ================= */
  function newCanvas(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rrect(g, x, y, w, h, r) {
    r = Math.max(0.1, Math.min(r, w / 2, h / 2));
    g.beginPath(); g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  function dot(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill(); }
  function clipRect(g, x, y, w, h) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); }
  function sheen(g, x, y, w, h, a) {
    g.fillStyle = 'rgba(255,255,255,' + a + ')';
    g.beginPath(); g.moveTo(x + w * 0.1, y + h); g.lineTo(x + w * 0.5, y); g.lineTo(x + w * 0.72, y); g.lineTo(x + w * 0.32, y + h); g.closePath(); g.fill();
  }
  function person(g, px, py, s, col) {
    g.fillStyle = col; dot(g, px, py, s);
    rrect(g, px - s * 1.8, py + s * 1.15, s * 3.6, s * 6, s * 1.3); g.fill();
  }
  function star(g, cx, cy, r, col) {
    g.fillStyle = col; g.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -HP + i * PI / 5, rr = (i & 1) ? r * 0.45 : r;
      if (i === 0) g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); else g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    g.closePath(); g.fill();
  }
  function fitText(g, txt, x, y, maxW, sx) {
    var w = g.measureText(txt).width || 1, k = Math.min(1, maxW / w);
    g.save(); g.translate(x, y); g.scale(k * (sx || 1), 1); g.fillText(txt, 0, 0); g.restore();
  }
  function archPath(g, x, y, w, h) {
    var r = w / 2; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.arc(x + r, y + r, r, PI, 0); g.lineTo(x + w, y + h); g.closePath();
  }

  function glassWin(g, x, y, w, h, R) {
    clipRect(g, x, y, w, h);
    var gr = g.createLinearGradient(x, y, x + w * 0.3, y + h);
    gr.addColorStop(0, '#cde7f5'); gr.addColorStop(0.5, '#78afd8'); gr.addColorStop(1, '#3f6e9c');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    var t = R();
    if (t < 0.3) {
      var bh = h * (0.25 + R() * 0.6);
      g.fillStyle = '#eceeec'; g.fillRect(x, y, w, bh);
      g.fillStyle = 'rgba(110,120,130,0.35)';
      for (var yy = y + 2; yy < y + bh; yy += 3) g.fillRect(x, yy, w, 1);
    } else if (t < 0.55) {
      person(g, x + w * (0.3 + R() * 0.4), y + h * (0.42 + R() * 0.12), Math.min(w, h) * 0.13, 'rgba(28,48,78,0.6)');
    } else if (t < 0.7) {
      var qx = x + w * (0.25 + R() * 0.5), qy = y + h * 0.78;
      g.fillStyle = 'rgba(60,135,80,0.8)';
      dot(g, qx, qy - 3, w * 0.11); dot(g, qx - w * 0.08, qy, w * 0.08); dot(g, qx + w * 0.08, qy, w * 0.08);
    } else if (t < 0.82) {
      g.fillStyle = 'rgba(255,225,160,0.45)'; g.fillRect(x, y, w, h);
    }
    sheen(g, x, y, w, h, 0.3);
    g.restore();
  }

  /* ---------- facade atlas (512x512) ---------- */
  function officeFloor(g, x0, y0, R) {
    clipRect(g, x0, y0, 256, 64);
    g.fillStyle = '#d6c3a0'; g.fillRect(x0, y0, 256, 64);
    for (var i = 0; i < 160; i++) {
      g.fillStyle = R() < 0.5 ? 'rgba(255,248,235,0.25)' : 'rgba(150,115,80,0.15)';
      g.fillRect(x0 + Math.floor(R() * 32) * 8, y0 + Math.floor(R() * 16) * 4, 8, 4);
    }
    g.fillStyle = 'rgba(120,95,70,0.22)';
    for (var yy = 0; yy < 64; yy += 4) g.fillRect(x0, y0 + yy, 256, 1);
    for (var xx = 0; xx < 256; xx += 8) g.fillRect(x0 + xx, y0, 1, 64);
    var bw = 256 / 5;
    for (i = 0; i < 5; i++) {
      var wx = x0 + i * bw + 6, ww = bw - 12, wy = y0 + 9, wh = 40;
      g.fillStyle = '#6f7c88'; rrect(g, wx - 3, wy - 3, ww + 6, wh + 6, 3); g.fill();
      glassWin(g, wx, wy, ww, wh, R);
      g.fillStyle = '#6f7c88'; g.fillRect(wx + ww / 2 - 1, wy, 2, wh); g.fillRect(wx, wy + wh * 0.7, ww, 2);
      g.fillStyle = '#f4eee2'; g.fillRect(wx - 4, wy + wh + 3, ww + 8, 3);
    }
    g.restore();
  }
  function hotelFloor(g, x0, y0, R) {
    clipRect(g, x0, y0, 256, 64);
    g.fillStyle = '#efe0bd'; g.fillRect(x0, y0, 256, 64);
    g.fillStyle = 'rgba(170,140,100,0.12)';
    for (var yy = 6; yy < 64; yy += 7) g.fillRect(x0, y0 + yy, 256, 1);
    var cur = ['#f0b3aa', '#f3d59a', '#b9d8c6', '#c8c1e6', '#f6efe2'];
    for (var i = 0; i < 4; i++) {
      var wx = x0 + i * 64 + 9, ww = 46, wy = y0 + 7, wh = 53;
      g.fillStyle = '#faf6ee'; rrect(g, wx - 3, wy - 3, ww + 6, wh + 3, 3); g.fill();
      glassWin(g, wx, wy, ww, wh, R);
      var cc = cur[Math.floor(R() * cur.length)], cw = ww * (0.14 + R() * 0.12);
      g.fillStyle = cc; g.fillRect(wx, wy, cw, wh); g.fillRect(wx + ww - cw, wy, cw, wh);
      g.fillStyle = 'rgba(0,0,0,0.08)';
      for (var f = 3; f < cw; f += 4) { g.fillRect(wx + f, wy, 1, wh); g.fillRect(wx + ww - f, wy, 1, wh); }
      g.fillStyle = '#faf6ee'; g.fillRect(wx + ww / 2 - 1, wy, 2, wh);
    }
    g.fillStyle = '#d8c296'; g.fillRect(x0, y0 + 62, 256, 2);
    g.restore();
  }
  function deptFloor(g, x0, y0, k, R) {
    clipRect(g, x0, y0, 256, 64);
    g.fillStyle = '#f2d3bf'; g.fillRect(x0, y0, 256, 64);
    if (k === 0) {
      g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x0, y0 + 4, 256, 5); g.fillRect(x0, y0 + 55, 256, 5);
      for (var i = 0; i < 6; i++) {
        var wx = x0 + 13 + i * 41.5, wy = y0 + 18;
        g.fillStyle = '#fbf3ea'; rrect(g, wx - 2, wy - 2, 26, 30, 4); g.fill();
        glassWin(g, wx, wy, 22, 26, R);
      }
    } else {
      for (var xx = 4; xx < 256; xx += 12) {
        g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x0 + xx, y0 + 8, 6, 48);
        g.fillStyle = 'rgba(170,110,90,0.15)'; g.fillRect(x0 + xx + 6, y0 + 8, 1.5, 48);
      }
      g.fillStyle = '#e46f6a'; g.fillRect(x0, y0 + 28, 256, 6);
    }
    g.restore();
  }
  function lobby(g, x0, y0, k, R) {
    clipRect(g, x0, y0, 256, 64);
    g.fillStyle = k ? '#dcdad4' : '#eadcc0'; g.fillRect(x0, y0, 256, 64);
    g.fillStyle = k ? '#76838f' : '#b07d52'; g.fillRect(x0, y0, 256, 9);
    var gr = g.createLinearGradient(0, y0 + 10, 0, y0 + 58);
    if (k) { gr.addColorStop(0, '#d4eaf6'); gr.addColorStop(1, '#6f9cc0'); } else { gr.addColorStop(0, '#fcebc8'); gr.addColorStop(1, '#cf9a63'); }
    g.fillStyle = gr; g.fillRect(x0 + 3, y0 + 11, 250, 47);
    var i;
    if (!k) {
      for (i = 0; i < 3; i++) {
        g.fillStyle = 'rgba(255,250,220,0.45)'; dot(g, x0 + 48 + i * 80, y0 + 19, 9);
        g.fillStyle = 'rgba(255,244,200,0.95)'; dot(g, x0 + 48 + i * 80, y0 + 19, 5);
      }
    } else {
      g.fillStyle = 'rgba(80,95,110,0.5)'; g.fillRect(x0 + 160, y0 + 42, 56, 10);
    }
    g.fillStyle = '#4e9a5e'; dot(g, x0 + 14, y0 + 44, 7); dot(g, x0 + 242, y0 + 44, 7);
    g.fillStyle = '#7a5a3a'; g.fillRect(x0 + 9, y0 + 48, 10, 10); g.fillRect(x0 + 237, y0 + 48, 10, 10);
    for (i = 0; i < 4; i++) if (R() < 0.75) person(g, x0 + 30 + R() * 196, y0 + 35, 3.2, 'rgba(40,50,70,0.55)');
    var fc = k ? '#5d6a75' : '#b08a4a';
    g.strokeStyle = fc; g.lineWidth = 3; g.beginPath(); g.arc(x0 + 128, y0 + 58, 22, PI, 0); g.stroke();
    g.fillStyle = fc;
    for (var xx = 3; xx <= 254; xx += 31.25) g.fillRect(x0 + xx - 1.5, y0 + 11, 3, 47);
    for (i = 0; i < 4; i++) sheen(g, x0 + 10 + i * 62, y0 + 11, 50, 47, 0.22);
    g.fillStyle = '#66696d'; g.fillRect(x0, y0 + 58, 256, 6);
    g.restore();
  }
  function shopFront(g, x0, y0, k, R) {
    var fas = ['#e8574a', '#2a9d8f', '#f2b134', '#3d6fc4'][k];
    var pal = ['#ff7f8f', '#ffd23f', '#ff9f43', '#7ed6a5', '#8fb8ff', '#c77dff', '#ffffff'];
    clipRect(g, x0, y0, 256, 64);
    g.fillStyle = '#ece6da'; g.fillRect(x0, y0, 256, 64);
    g.fillStyle = fas; g.fillRect(x0, y0, 256, 15);
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (var i = 0; i < 8; i++) dot(g, x0 + 16 + i * 32, y0 + 7.5, 3);
    var gr = g.createLinearGradient(0, y0 + 17, 0, y0 + 57);
    gr.addColorStop(0, '#dceef7'); gr.addColorStop(1, '#86aecb');
    g.fillStyle = gr; g.fillRect(x0 + 3, y0 + 17, 250, 40);
    for (var b = 0; b < 4; b++) {
      var bx = x0 + 3 + b * 62.5, by = y0 + 17, j;
      if (b === 2) {
        g.fillStyle = 'rgba(30,50,70,0.4)'; g.fillRect(bx + 14, by + 2, 34, 38);
        g.fillStyle = '#d0d0d0'; g.fillRect(bx + 28, by + 16, 1.5, 10); g.fillRect(bx + 32.5, by + 16, 1.5, 10);
        g.fillStyle = '#4a4f55'; g.fillRect(bx + 30.5, by + 2, 1.5, 38);
        continue;
      }
      if (k === 0) {
        for (j = 0; j < 2; j++) {
          var px = bx + 17 + j * 28;
          g.fillStyle = '#e9d7c4'; dot(g, px, by + 9, 3.2);
          g.fillStyle = pal[Math.floor(R() * pal.length)];
          g.beginPath(); g.moveTo(px, by + 12); g.lineTo(px - 9, by + 34); g.lineTo(px + 9, by + 34); g.closePath(); g.fill();
          g.fillStyle = '#777'; g.fillRect(px - 0.5, by + 34, 1, 6);
        }
      } else if (k === 1) {
        g.fillStyle = 'rgba(255,220,160,0.4)'; g.fillRect(bx, by, 62, 40);
        g.fillStyle = '#9a6a45'; g.fillRect(bx + 4, by + 26, 54, 14);
        for (j = 0; j < 5; j++) { g.fillStyle = j & 1 ? '#ffffff' : '#f6a6b2'; dot(g, bx + 10 + j * 10.5, by + 23, 3.4); }
        g.fillStyle = 'rgba(255,245,210,0.9)'; dot(g, bx + 31, by + 6, 3);
      } else if (k === 2) {
        for (j = 0; j < 4; j++) {
          g.fillStyle = '#3d6b4f'; g.fillRect(bx + 5 + j * 13.5, by + 27, 9, 13);
          for (var f = 0; f < 5; f++) { g.fillStyle = pal[Math.floor(R() * pal.length)]; dot(g, bx + 9.5 + j * 13.5 + (R() - 0.5) * 10, by + 22 + (R() - 0.5) * 8, 2.6); }
        }
      } else {
        for (j = 0; j < 3; j++) {
          var sy = by + 13 + j * 10;
          for (var xx = bx + 5; xx < bx + 56; xx += 4 + R() * 3) { g.fillStyle = pal[Math.floor(R() * pal.length)]; g.fillRect(xx, sy - 6 - R() * 2, 3, 6 + R() * 2); }
          g.fillStyle = '#8a6a4a'; g.fillRect(bx + 3, sy, 56, 2);
        }
      }
      sheen(g, bx, by, 62, 40, 0.25);
    }
    g.fillStyle = '#4a4f55';
    for (b = 0; b <= 4; b++) g.fillRect(x0 + 1.5 + b * 62.5, y0 + 16, 3, 42);
    g.fillRect(x0, y0 + 16, 256, 2);
    g.fillStyle = '#55595e'; g.fillRect(x0, y0 + 57, 256, 7);
    g.restore();
  }
  function drawFacade() {
    var cv = newCanvas(512, 512), g = cv.getContext('2d'), R = rng(12345), k;
    g.fillStyle = '#cfc8bb'; g.fillRect(0, 0, 512, 512);
    for (k = 0; k < 4; k++) officeFloor(g, 0, k * 64, R);
    for (k = 0; k < 4; k++) hotelFloor(g, 256, k * 64, R);
    for (k = 0; k < 2; k++) deptFloor(g, 0, 256 + k * 64, k, R);
    lobby(g, 0, 384, 0, R); lobby(g, 0, 448, 1, R);
    for (k = 0; k < 4; k++) shopFront(g, 256, 256 + k * 64, k, R);
    return cv;
  }

  /* ---------- signs / station atlas (512x512) ---------- */
  function bricks(g, x, y, w, h, R) {
    clipRect(g, x, y, w, h);
    g.fillStyle = '#e6d6c0'; g.fillRect(x, y, w, h);
    var bw = 12, bh = 5;
    for (var row = 0; row * bh < h; row++) {
      var off = (row & 1) ? bw / 2 : 0;
      for (var cx = -bw; cx < w + bw; cx += bw) {
        var c = 0.86 + R() * 0.2;
        g.fillStyle = 'rgb(' + ((196 * c) | 0) + ',' + ((86 * c) | 0) + ',' + ((62 * c) | 0) + ')';
        g.fillRect(x + cx + off + 0.6, y + row * bh + 0.6, bw - 1.2, bh - 1.2);
      }
    }
    g.restore();
  }
  function archWin(g, x, y, w, h, door, R) {
    g.fillStyle = '#f1e8d4'; archPath(g, x - 3, y - 3, w + 6, h + 3); g.fill();
    var gr = g.createLinearGradient(x, y, x, y + h);
    if (door) { gr.addColorStop(0, '#bcd9ea'); gr.addColorStop(0.45, '#6d93b5'); gr.addColorStop(0.46, '#f2d7a2'); gr.addColorStop(1, '#b98a58'); }
    else { gr.addColorStop(0, '#c4e1f2'); gr.addColorStop(1, '#4a77a3'); }
    g.save(); archPath(g, x, y, w, h); g.clip();
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    if (door) for (var i = 0; i < 3; i++) if (R() < 0.7) person(g, x + w * (0.2 + 0.3 * i), y + h * 0.62, 2.6, 'rgba(60,40,30,0.5)');
    sheen(g, x, y, w, h, 0.3);
    g.fillStyle = '#f1e8d4'; g.fillRect(x + w / 2 - 1, y + w * 0.25, 2, h); g.fillRect(x, y + w / 2, w, 2);
    g.restore();
    g.fillStyle = '#f1e8d4'; g.fillRect(x + w / 2 - 3, y - 6, 6, 7);
  }
  function brickStrip(g, x0, y0, w, n, ground, R) {
    bricks(g, x0, y0, w, 64, R);
    clipRect(g, x0, y0, w, 64);
    g.fillStyle = '#efe5d0'; g.fillRect(x0, y0, w, 4);
    if (ground) { g.fillStyle = '#a49c90'; g.fillRect(x0, y0 + 54, w, 10); g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x0, y0 + 54, w, 1.5); }
    var bw = w / n;
    for (var i = 0; i < n; i++) {
      var cx = x0 + bw * (i + 0.5);
      if (ground) archWin(g, cx - bw * 0.32, y0 + 10, bw * 0.64, 46, true, R);
      else archWin(g, cx - 12, y0 + 13, 24, 40, false, R);
    }
    g.restore();
  }
  function drawSigns() {
    var cv = newCanvas(512, 512), g = cv.getContext('2d'), R = rng(777), k, s;
    g.fillStyle = '#b5583f'; g.fillRect(0, 0, 512, 512);
    // department sign
    g.fillStyle = '#c92f36'; g.fillRect(0, 0, 512, 128);
    g.fillStyle = '#e8443f'; rrect(g, 6, 6, 500, 116, 22); g.fill();
    g.strokeStyle = '#fff1d0'; g.lineWidth = 6; rrect(g, 16, 16, 480, 96, 16); g.stroke();
    star(g, 54, 64, 20, '#ffd34d'); star(g, 458, 64, 20, '#ffd34d');
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 80px "Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","Meiryo","Noto Sans JP",sans-serif';
    g.fillStyle = 'rgba(110,10,20,0.55)'; fitText(g, 'デパート', 259, 70, 350);
    g.fillStyle = '#fffaf0'; fitText(g, 'デパート', 256, 66, 350);
    // station sign
    g.fillStyle = '#1e3a66'; g.fillRect(0, 128, 256, 128);
    g.strokeStyle = '#e3b54b'; g.lineWidth = 6; rrect(g, 9, 137, 238, 110, 14); g.stroke();
    g.font = 'bold 92px "Hiragino Mincho ProN","Yu Mincho","Hiragino Sans","Noto Sans JP",serif';
    g.fillStyle = 'rgba(0,0,0,0.35)'; fitText(g, '駅', 131, 197, 200, 0.8);
    g.fillStyle = '#ffffff'; fitText(g, '駅', 128, 194, 200, 0.8);
    // clock face
    var cx = 320, cy = 192;
    g.fillStyle = '#fbf5e6'; g.fillRect(256, 128, 128, 128);
    g.strokeStyle = '#3a3a3a'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, 57, 0, PI * 2); g.stroke();
    g.fillStyle = '#2f2f2f';
    for (k = 0; k < 12; k++) {
      var a = k * PI / 6, big = k % 3 === 0;
      g.save(); g.translate(cx, cy); g.rotate(a); g.fillRect(big ? -2.5 : -1.5, -52, big ? 5 : 3, big ? 12 : 8); g.restore();
    }
    g.strokeStyle = '#222'; g.lineCap = 'round';
    var ha = (10 + 10 / 60) / 12 * PI * 2, ma = 10 / 60 * PI * 2;
    g.lineWidth = 6; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ha) * 30, cy - Math.cos(ha) * 30); g.stroke();
    g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(ma) * 45, cy - Math.cos(ma) * 45); g.stroke();
    g.fillStyle = '#d2a645'; dot(g, cx, cy, 5);
    // awnings (4 strips)
    var ac = ['#e8473f', '#2aa198', '#f2b632', '#3b7dd8'];
    for (k = 0; k < 4; k++) {
      var ay = 128 + k * 32;
      for (s = 0; s < 10; s++) { g.fillStyle = (s & 1) ? '#f7f1e4' : ac[k]; g.fillRect(384 + s * 12.8, ay, 12.8, 32); }
      var sh = g.createLinearGradient(0, ay, 0, ay + 32);
      sh.addColorStop(0, 'rgba(0,0,0,0.12)'); sh.addColorStop(0.5, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(255,255,255,0.14)');
      g.fillStyle = sh; g.fillRect(384, ay, 128, 32);
    }
    // brick strips
    brickStrip(g, 0, 256, 256, 4, false, R);
    brickStrip(g, 0, 320, 256, 3, true, R);
    bricks(g, 256, 320, 128, 64, R);
    g.fillStyle = '#efe5d0'; g.fillRect(256, 320, 128, 4);
    archWin(g, 302, 333, 36, 46, false, R);
    // slate roof
    clipRect(g, 384, 256, 128, 128);
    g.fillStyle = '#56657d'; g.fillRect(384, 256, 128, 128);
    for (var row = 17; row >= 0; row--) {
      var yy = 256 + row * 8 - 4, off = (row & 1) ? 6 : 0;
      for (var xx = -12; xx < 128; xx += 12) {
        var v = 0.88 + R() * 0.22, bx = 384 + xx + off;
        g.fillStyle = 'rgb(' + ((92 * v) | 0) + ',' + ((110 * v) | 0) + ',' + ((136 * v) | 0) + ')';
        g.beginPath(); g.moveTo(bx, yy); g.lineTo(bx + 12, yy); g.lineTo(bx + 12, yy + 5); g.arc(bx + 6, yy + 5, 6, 0, PI); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(30,38,52,0.55)'; g.lineWidth = 1; g.stroke();
      }
    }
    var rs = g.createLinearGradient(0, 256, 0, 384);
    rs.addColorStop(0, 'rgba(255,255,255,0.12)'); rs.addColorStop(1, 'rgba(0,0,0,0.08)');
    g.fillStyle = rs; g.fillRect(384, 256, 128, 128);
    g.restore();
    return cv;
  }

  /* ---------- glass curtain wall (256x512, repeat S) ---------- */
  function cloud(g, x, y, s) {
    g.fillStyle = 'rgba(255,255,255,0.82)';
    var p = [[0, 0, 22], [20, 4, 16], [-21, 5, 15], [8, -10, 15], [-9, -8, 13], [34, 8, 10]];
    for (var i = 0; i < p.length; i++) dot(g, x + p[i][0] * s, y + p[i][1] * s * 0.7, p[i][2] * s);
  }
  function drawGlass() {
    var cv = newCanvas(256, 512), g = cv.getContext('2d'), R = rng(99), i, dx;
    var gr = g.createLinearGradient(0, 0, 0, 512);
    gr.addColorStop(0, '#d6eefa'); gr.addColorStop(0.3, '#93cbee'); gr.addColorStop(0.7, '#4b8fcc'); gr.addColorStop(1, '#2d639c');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
    for (i = 0; i < 7; i++) {
      var cx = R() * 256, cy = 30 + R() * 270, s = 0.6 + R() * 0.7;
      for (dx = -256; dx <= 256; dx += 256) cloud(g, cx + dx, cy, s);
    }
    g.fillStyle = 'rgba(25,55,95,0.22)';
    for (i = 0; i < 8; i++) {
      var bx = R() * 256, bw = 18 + R() * 40, bh = 40 + R() * 120;
      for (dx = -256; dx <= 256; dx += 256) g.fillRect(bx + dx, 512 - bh, bw, bh);
    }
    g.fillStyle = 'rgba(255,255,255,0.1)';
    for (i = 0; i < 3; i++) {
      var sx = i * 90 + 20;
      g.beginPath(); g.moveTo(sx, 512); g.lineTo(sx + 60, 0); g.lineTo(sx + 90, 0); g.lineTo(sx + 30, 512); g.closePath(); g.fill();
    }
    for (i = 0; i < 46; i++) {
      g.fillStyle = R() < 0.5 ? 'rgba(240,245,250,0.22)' : 'rgba(255,230,170,0.16)';
      g.fillRect(Math.floor(R() * 8) * 32 + 3, Math.floor(R() * 32) * 16 + 1, 27, 10);
    }
    for (var y = 0; y < 512; y += 16) {
      g.fillStyle = 'rgba(20,50,90,0.45)'; g.fillRect(0, y + 12, 256, 3);
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, y + 11, 256, 1);
    }
    for (var x = 0; x < 256; x += 32) {
      g.fillStyle = 'rgba(20,50,90,0.45)'; g.fillRect(x, 0, 2, 512);
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + 2, 0, 1, 512);
    }
    return cv;
  }

  /* ================= shared resources ================= */
  function reg(x, y, w, h, W, H) {
    return { u0: (x + 1.5) / W, u1: (x + w - 1.5) / W, v0: 1 - (y + h - 1.5) / H, v1: 1 - (y + 1.5) / H };
  }
  function makeTex(T, cv, wrapS) {
    var t = new T.CanvasTexture(cv);
    if (wrapS) t.wrapS = T.RepeatWrapping;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  }
  function getRes(T) {
    if (CACHE && CACHE.T === T) return CACHE;
    var c = { T: T, m: {} };
    c.texF = makeTex(T, drawFacade());
    c.texS = makeTex(T, drawSigns());
    c.texG = makeTex(T, drawGlass(), true);
    var q = [0, 1, 2, 3];
    c.rg = {
      office: q.map(function (k) { return reg(0, k * 64, 256, 64, 512, 512); }),
      hotel: q.map(function (k) { return reg(256, k * 64, 256, 64, 512, 512); }),
      dept: [reg(0, 256, 256, 64, 512, 512), reg(0, 320, 256, 64, 512, 512)],
      lobby: [reg(0, 384, 256, 64, 512, 512), reg(0, 448, 256, 64, 512, 512)],
      shop: q.map(function (k) { return reg(256, 256 + k * 64, 256, 64, 512, 512); }),
      deptSign: reg(0, 0, 512, 128, 512, 512),
      eki: reg(0, 128, 256, 128, 512, 512),
      clock: reg(256, 128, 128, 128, 512, 512),
      awn: q.map(function (k) { return reg(384, 128 + k * 32, 128, 32, 512, 512); }),
      brick4: reg(0, 256, 256, 64, 512, 512),
      brickG: reg(0, 320, 256, 64, 512, 512),
      brickP: reg(256, 320, 128, 64, 512, 512),
      slate: reg(384, 256, 128, 128, 512, 512)
    };
    CACHE = c;
    return c;
  }
  function M(c, key, fn) { return c.m[key] || (c.m[key] = fn(c.T)); }
  function lam(c, key, color, extra) {
    return M(c, key, function (T) {
      var p = { color: color };
      if (extra) for (var k in extra) p[k] = extra[k];
      return new T.MeshLambertMaterial(p);
    });
  }
  function matFacade(c) { return lam(c, 'facade', TEXC, { map: c.texF }); }
  function matSign(c) { return lam(c, 'sign', TEXC, { map: c.texS, side: c.T.DoubleSide }); }
  function matWhite(c) { return lam(c, 'white', 0xe3e0d8, { side: c.T.DoubleSide }); }
  function matMetal(c) { return lam(c, 'metal', 0x98a1aa, { side: c.T.DoubleSide }); }

  /* ================= geometry helpers ================= */
  function makeGeo(T, pos, nor, uv) {
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return g;
  }
  function remap(geo, rg) {
    var a = geo.attributes.uv;
    for (var i = 0; i < a.count; i++) a.setXY(i, rg.u0 + a.getX(i) * (rg.u1 - rg.u0), rg.v0 + a.getY(i) * (rg.v1 - rg.v0));
    a.needsUpdate = true;
    return geo;
  }
  function panel(T, w, h, rg) { return remap(new T.PlaneGeometry(w, h), rg); }

  // rounded-rectangle prism standing on Y (smooth side normals, optional bevelled top)
  function prism(T, w, d, y0, y1, r, n, o) {
    o = o || {};
    n = Math.max(1, n | 0);
    r = Math.max(0.05, Math.min(r, w / 2 - 0.001, d / 2 - 0.001));
    var bev = Math.max(0, Math.min(o.bev || 0, r * 0.8, (y1 - y0) * 0.5));
    var top = o.top !== false, bot = !!o.bot, urep = o.urep || 1;
    var hw = w / 2 - r, hd = d / 2 - r;
    var C = [[hw, hd], [hw, -hd], [-hw, -hd], [-hw, hd]];
    var P = [], i, k, p, q;
    for (k = 0; k < 4; k++) for (i = 0; i <= n; i++) {
      var a = HP - k * HP - (i / n) * HP;
      P.push([C[k][0], C[k][1], Math.cos(a), Math.sin(a)]);
    }
    var N = P.length, cum = [0], L = 0;
    for (i = 0; i < N; i++) {
      p = P[i]; q = P[(i + 1) % N];
      L += Math.sqrt(Math.pow(q[0] + r * q[2] - p[0] - r * p[2], 2) + Math.pow(q[1] + r * q[3] - p[1] - r * p[3], 2));
      cum.push(L);
    }
    if (!(L > 0)) L = 1;
    var pos = [], nor = [], uv = [];
    function V(x, y, z, nx, ny, nz, u, v) { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(u, v); }
    var ys = y1 - bev, H = (y1 - y0) || 1, ri = r - bev;
    for (i = 0; i < N; i++) {
      p = P[i]; q = P[(i + 1) % N];
      var ax = p[0] + r * p[2], az = p[1] + r * p[3], bx = q[0] + r * q[2], bz = q[1] + r * q[3];
      var ua = cum[i] / L * urep, ub = cum[i + 1] / L * urep, vb = (ys - y0) / H;
      V(ax, y0, az, p[2], 0, p[3], ua, 0); V(bx, y0, bz, q[2], 0, q[3], ub, 0); V(bx, ys, bz, q[2], 0, q[3], ub, vb);
      V(ax, y0, az, p[2], 0, p[3], ua, 0); V(bx, ys, bz, q[2], 0, q[3], ub, vb); V(ax, ys, az, p[2], 0, p[3], ua, vb);
      if (bev > 0) {
        var cx = p[0] + ri * p[2], cz = p[1] + ri * p[3], dx = q[0] + ri * q[2], dz = q[1] + ri * q[3];
        V(ax, ys, az, p[2] * 0.7, 0.7, p[3] * 0.7, ua, vb); V(bx, ys, bz, q[2] * 0.7, 0.7, q[3] * 0.7, ub, vb); V(dx, y1, dz, q[2] * 0.35, 0.94, q[3] * 0.35, ub, 1);
        V(ax, ys, az, p[2] * 0.7, 0.7, p[3] * 0.7, ua, vb); V(dx, y1, dz, q[2] * 0.35, 0.94, q[3] * 0.35, ub, 1); V(cx, y1, cz, p[2] * 0.35, 0.94, p[3] * 0.35, ua, 1);
      }
    }
    var rt = bev > 0 ? ri : r;
    if (top) for (i = 0; i < N; i++) {
      p = P[i]; q = P[(i + 1) % N];
      V(0, y1, 0, 0, 1, 0, 0.5, 0.5);
      V(p[0] + rt * p[2], y1, p[1] + rt * p[3], 0, 1, 0, 0.5, 0.5);
      V(q[0] + rt * q[2], y1, q[1] + rt * q[3], 0, 1, 0, 0.5, 0.5);
    }
    if (bot) for (i = 0; i < N; i++) {
      p = P[i]; q = P[(i + 1) % N];
      V(0, y0, 0, 0, -1, 0, 0.5, 0.5);
      V(q[0] + r * q[2], y0, q[1] + r * q[3], 0, -1, 0, 0.5, 0.5);
      V(p[0] + r * p[2], y0, p[1] + r * p[3], 0, -1, 0, 0.5, 0.5);
    }
    return makeGeo(T, pos, nor, uv);
  }

  // hipped roof: base w(x) x d(z) at y=0, ridge along X at height h (ins = hip inset, ins>=w/2 -> pyramid)
  function hipRoof(T, w, d, h, ins, rg) {
    var hx = w / 2, hz = d / 2, rx = Math.max(0, hx - ins);
    var A = [-hx, 0, hz], B = [hx, 0, hz], Cc = [hx, 0, -hz], D = [-hx, 0, -hz], E = [-rx, h, 0], F = [rx, h, 0];
    var pos = [], nor = [], uv = [];
    function face(pts) {
      var p0 = pts[0], p1 = pts[1], p2 = pts[2];
      var ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2];
      var bx = p2[0] - p0[0], by = p2[1] - p0[1], bz = p2[2] - p0[2];
      var nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
      var L2 = (ax * ax + az * az) || 1;
      function put(p) {
        var u = ((p[0] - p0[0]) * ax + (p[2] - p0[2]) * az) / L2;
        var v = h > 0 ? p[1] / h : 0;
        pos.push(p[0], p[1], p[2]); nor.push(nx, ny, nz);
        uv.push(rg.u0 + (rg.u1 - rg.u0) * u, rg.v0 + (rg.v1 - rg.v0) * v);
      }
      put(pts[0]); put(pts[1]); put(pts[2]);
      if (pts.length > 3 && rx > 0) { put(pts[0]); put(pts[2]); put(pts[3]); }
    }
    face([A, B, F, E]); face([B, Cc, F]); face([Cc, D, E, F]); face([D, A, E]);
    return makeGeo(T, pos, nor, uv);
  }

  // merge-by-material builder
  function Kit(T) {
    this.T = T; this.bins = [];
    this.m4 = new T.Matrix4(); this.q = new T.Quaternion(); this.e = new T.Euler();
    this.p = new T.Vector3(); this.s = new T.Vector3();
  }
  Kit.prototype.add = function (mat, geo, x, y, z, rx, ry, rz, sx, sy, sz) {
    var g = geo.index ? geo.toNonIndexed() : geo;
    this.e.set(rx || 0, ry || 0, rz || 0);
    this.q.setFromEuler(this.e);
    this.p.set(x || 0, y || 0, z || 0);
    var a = sx || 1;
    this.s.set(a, sy || a, sz || a);
    this.m4.compose(this.p, this.q, this.s);
    g.applyMatrix4(this.m4);
    var bin = null;
    for (var i = 0; i < this.bins.length; i++) if (this.bins[i].mat === mat) bin = this.bins[i];
    if (!bin) { bin = { mat: mat, list: [] }; this.bins.push(bin); }
    bin.list.push(g);
  };
  Kit.prototype.build = function (name) {
    var T = this.T, grp = new T.Group();
    grp.name = name || '';
    for (var b = 0; b < this.bins.length; b++) {
      var list = this.bins[b].list, total = 0, i;
      for (i = 0; i < list.length; i++) total += list[i].attributes.position.count;
      var pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), uv = new Float32Array(total * 2), o = 0;
      for (i = 0; i < list.length; i++) {
        var at = list[i].attributes, cnt = at.position.count;
        pos.set(at.position.array, o * 3);
        if (at.normal) nor.set(at.normal.array, o * 3);
        if (at.uv) uv.set(at.uv.array, o * 2);
        o += cnt;
        list[i].dispose();
      }
      var geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3));
      geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
      geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
      geo.computeBoundingBox(); geo.computeBoundingSphere();
      var mesh = new T.Mesh(geo, this.bins[b].mat);
      mesh.castShadow = true; mesh.receiveShadow = true;
      grp.add(mesh);
    }
    return grp;
  };

  // 4 facade panels around a w x d footprint (front +Z, back, right +X, left)
  function ring4(K, T, mat, w, d, pw, pd, yc, h, off, fn) {
    K.add(mat, panel(T, pw, h, fn(0)), 0, yc, d / 2 + off, 0, 0, 0);
    K.add(mat, panel(T, pw, h, fn(1)), 0, yc, -d / 2 - off, 0, PI, 0);
    K.add(mat, panel(T, pd, h, fn(2)), w / 2 + off, yc, 0, 0, HP, 0);
    K.add(mat, panel(T, pd, h, fn(3)), -w / 2 - off, yc, 0, 0, -HP, 0);
  }
  // striped shop awning attached to a wall at local z=0, sloping out to +Z
  function awning(K, T, mat, rg, w, x, z, ry, yTop) {
    var a = 1.13, L = 4.2;
    var s = panel(T, w, L, rg);
    s.rotateX(-a); s.translate(0, yTop - Math.cos(a) * L / 2, Math.sin(a) * L / 2);
    K.add(mat, s, x, 0, z, 0, ry, 0);
    var v = panel(T, w, 1.1, rg);
    v.translate(0, yTop - Math.cos(a) * L - 0.5, Math.sin(a) * L);
    K.add(mat, v, x, 0, z, 0, ry, 0);
  }
  function acUnit(K, T, mBox, mFan, x, y, z, w, h, d, fr) {
    K.add(mBox, new T.BoxGeometry(w, h, d), x, y + h / 2, z);
    K.add(mFan, new T.CylinderGeometry(fr, fr, 0.4, 6), x, y + h + 0.25, z);
  }

  window.MODELS = window.MODELS || {};

  /* ================= bldg_office : 56 x 54 x 130 ================= */
  window.MODELS.bldg_office = function (THREE) {
    var T = THREE, c = getRes(T), rg = c.rg, K = new Kit(T), i, f;
    var mF = matFacade(c), mBody = lam(c, 'officeBody', mul(0xd6c3a0)), mTrim = matWhite(c), mMetal = matMetal(c);
    var mAcc = lam(c, 'tealTank', 0x4c9ea3);

    // ground floor (recessed, shop windows + lobby)
    K.add(mMetal, prism(T, 44, 42, 0, 10.2, 2, 2, { top: false }));
    ring4(K, T, mF, 44, 42, 38, 36, 4.9, 9.4, 0.25, function (s) { return s === 0 ? rg.lobby[1] : rg.shop[s]; });
    for (i = 0; i < 4; i++) K.add(mTrim, new T.CylinderGeometry(2.6, 2.6, 10.2, 8, 1, true), (i & 1 ? 21 : -21), 5.1, (i & 2 ? 20 : -20));
    K.add(mTrim, prism(T, 30, 6, 8.2, 9.2, 1.5, 1, { bot: true }), 0, 0, 24);
    K.add(mTrim, prism(T, 30, 6, 8.2, 9.2, 1.5, 1, { bot: true }), 0, 0, -24);
    K.add(mTrim, prism(T, 6, 28, 8.2, 9.2, 1.5, 1, { bot: true }), 25, 0, 0);
    K.add(mTrim, prism(T, 6, 28, 8.2, 9.2, 1.5, 1, { bot: true }), -25, 0, 0);

    // tower body with window rows
    K.add(mBody, prism(T, 50, 48, 10, 118, 4, 3, { top: false, bot: true }));
    for (f = 0; f < 9; f++) {
      ring4(K, T, mF, 50, 48, 41, 39, 16 + f * 12, 12, 0.25, function (s) { return rg.office[(f * 3 + s) & 3]; });
    }
    [10, 46, 82].forEach(function (y) { K.add(mTrim, prism(T, 52, 50, y, y + 1.4, 5, 2, { bot: true })); });
    [-12.6, 12.6].forEach(function (x) {
      K.add(mTrim, prism(T, 1.4, 1.2, 11.4, 117.8, 0.5, 1, { top: false }), x, 0, 24.5);
      K.add(mTrim, prism(T, 1.4, 1.2, 11.4, 117.8, 0.5, 1, { top: false }), x, 0, -24.5);
    });
    K.add(mTrim, prism(T, 53, 51, 117.5, 120.5, 5.5, 2, { bev: 0.6, bot: true }));
    K.add(mTrim, prism(T, 51, 49, 120.5, 122.3, 5, 2, { top: false }));

    // roof equipment
    K.add(mBody, prism(T, 18, 14, 120.5, 127.6, 2, 2, { bev: 0.4 }), -9, 0, -6);
    K.add(mMetal, new T.CylinderGeometry(0.12, 0.2, 2.4, 5, 1, true), -14, 128.8, -9);
    K.add(mMetal, new T.BoxGeometry(2.4, 0.15, 0.15), -14, 129.4, -9);
    for (i = 0; i < 4; i++) K.add(mMetal, new T.BoxGeometry(0.5, 3, 0.5), 12 + (i & 1 ? 1.9 : -1.9), 122, -10 + (i & 2 ? 1.9 : -1.9));
    K.add(mAcc, new T.CylinderGeometry(3.2, 3.2, 4.4, 12), 12, 125.7, -10);
    K.add(mAcc, new T.ConeGeometry(3.3, 1.1, 12, 1, true), 12, 128.45, -10);
    for (i = 0; i < 3; i++) acUnit(K, T, mTrim, mMetal, 2 + i * 6, 120.5, 13, 5, 2.6, 4, 1.3);

    return K.build('bldg_office');
  };

  /* ================= bldg_glass : 54 x 54 x 170 ================= */
  window.MODELS.bldg_glass = function (THREE) {
    var T = THREE, c = getRes(T), rg = c.rg, K = new Kit(T), i;
    var mG = M(c, 'glass', function (T) { return new T.MeshPhongMaterial({ color: TEXC, map: c.texG, shininess: 40, specular: 0x2a3440 }); });
    var mF = matFacade(c), mW = matWhite(c), mSt = lam(c, 'stoneGray', 0xb4bac2), mMetal = matMetal(c);
    var mRed = M(c, 'redLight', function (T) { return new T.MeshBasicMaterial({ color: 0xff4d3d }); });

    // podium
    K.add(mSt, prism(T, 48, 48, 0, 12, 10, 4, { top: false }));
    ring4(K, T, mF, 48, 48, 26, 26, 5.4, 10, 0.25, function (s) { return s === 0 ? rg.lobby[1] : rg.shop[(s + 1) & 3]; });
    K.add(mW, prism(T, 30, 3.4, 10, 11, 1.2, 1, { bot: true }), 0, 0, 25.3);
    K.add(mW, prism(T, 30, 3.4, 10, 11, 1.2, 1, { bot: true }), 0, 0, -25.3);
    K.add(mW, prism(T, 3.4, 30, 10, 11, 1.2, 1, { bot: true }), 25.3, 0, 0);
    K.add(mW, prism(T, 3.4, 30, 10, 11, 1.2, 1, { bot: true }), -25.3, 0, 0);
    K.add(mW, prism(T, 53, 53, 11.4, 13, 11.5, 4, { bot: true }));

    // rounded glass tower
    K.add(mG, prism(T, 52, 52, 12.6, 156.2, 11, 5, { top: false, urep: 3 }));
    [60, 108].forEach(function (y) { K.add(mW, prism(T, 53, 53, y, y + 1, 11.5, 4, {})); });
    K.add(mW, prism(T, 53.6, 53.6, 156, 160, 11.8, 4, { bev: 0.6 }));

    // roof
    K.add(mSt, prism(T, 26, 20, 160, 165.5, 3, 2, { bev: 0.4 }), 0, 0, -4);
    K.add(mMetal, prism(T, 50, 50, 160, 161.8, 10, 4, { top: false }));
    K.add(mMetal, new T.CylinderGeometry(0.15, 0.35, 3.9, 6, 1, true), 0, 167.45, -4);
    K.add(mRed, new T.OctahedronGeometry(0.6), 0, 169.4, -4);
    K.add(mRed, new T.OctahedronGeometry(0.4), 12, 165.9, -13);
    K.add(mRed, new T.OctahedronGeometry(0.4), -12, 165.9, -13);
    for (i = 0; i < 3; i++) acUnit(K, T, mW, mMetal, -12 + i * 8, 160, 14, 4, 2.2, 3.4, 1.1);
    K.add(mSt, new T.CylinderGeometry(2.4, 3, 3.2, 10), 17, 161.6, 10);

    return K.build('bldg_glass');
  };

  /* ================= bldg_hotel : 60 x 52 x 150 ================= */
  window.MODELS.bldg_hotel = function (THREE) {
    var T = THREE, c = getRes(T), rg = c.rg, K = new Kit(T), i, f;
    var mF = matFacade(c), mCream = lam(c, 'hotelCream', mul(0xefe0bd)), mW = matWhite(c);
    var mAcc = lam(c, 'terracotta', 0xb8664b), mMetal = matMetal(c), mTank = lam(c, 'tankBlue', 0x6aa6c8);

    // lobby floor
    K.add(mAcc, prism(T, 52, 40, 0, 12.2, 2, 2, { top: false }));
    ring4(K, T, mF, 52, 40, 46, 34, 5.8, 11, 0.25, function (s) { return s === 0 ? rg.lobby[0] : rg.shop[s]; });
    K.add(mAcc, prism(T, 30, 6, 9.6, 11, 3, 3, { bot: true }), 0, 0, 23);
    K.add(mMetal, new T.CylinderGeometry(0.45, 0.45, 9.6, 6, 1, true), 13, 4.8, 25);
    K.add(mMetal, new T.CylinderGeometry(0.45, 0.45, 9.6, 6, 1, true), -13, 4.8, 25);

    // guest floors + balconies
    K.add(mCream, prism(T, 56, 44, 12, 142.5, 3, 3, { top: false, bot: true }));
    for (f = 0; f < 10; f++) {
      ring4(K, T, mF, 56, 44, 49, 37, 18.5 + f * 13, 13, 0.25, function (s) { return rg.hotel[(f + s) & 3]; });
      K.add(mW, prism(T, 52, 3.6, 11.4 + f * 13, 15 + f * 13, 1, 1, {}), 0, 0, 23.8);
      K.add(mW, prism(T, 52, 3.6, 11.4 + f * 13, 15 + f * 13, 1, 1, {}), 0, 0, -23.8);
    }
    K.add(mAcc, prism(T, 4, 3, 12, 143, 0.8, 1, { top: false }), 28, 0, 0);
    K.add(mAcc, prism(T, 4, 3, 12, 143, 0.8, 1, { top: false }), -28, 0, 0);

    // crown + roof
    K.add(mAcc, prism(T, 60, 48, 142, 145, 4, 2, { bev: 0.6, bot: true }));
    K.add(mW, prism(T, 58, 46, 145, 146.6, 3.6, 2, { top: false }));
    K.add(mCream, prism(T, 18, 13, 145, 149.4, 2, 2, { bev: 0.4 }), -13, 0, -6);
    for (i = 0; i < 4; i++) K.add(mMetal, new T.BoxGeometry(0.45, 1.6, 0.45), 12 + (i & 1 ? 1.8 : -1.8), 145.8, -8 + (i & 2 ? 1.8 : -1.8));
    K.add(mTank, new T.CylinderGeometry(2.6, 2.6, 2.6, 10), 12, 147.9, -8);
    K.add(mTank, new T.ConeGeometry(2.7, 0.8, 10, 1, true), 12, 149.6, -8);
    for (i = 0; i < 3; i++) acUnit(K, T, mW, mMetal, 2 + i * 5.6, 145, 12, 4.4, 2.2, 3.4, 1.2);

    return K.build('bldg_hotel');
  };

  /* ================= bldg_dept : 70 x 60 x 110 ================= */
  window.MODELS.bldg_dept = function (THREE) {
    var T = THREE, c = getRes(T), rg = c.rg, K = new Kit(T), i, f;
    var mF = matFacade(c), mS = matSign(c), mBody = lam(c, 'deptBody', mul(0xf2d3bf)), mW = matWhite(c);
    var mRed = lam(c, 'popRed', 0xd63a3c), mMetal = matMetal(c);

    // shop floor with striped awnings
    K.add(mW, prism(T, 62, 52, 0, 11.2, 9, 4, { top: false }));
    ring4(K, T, mF, 62, 52, 42, 32, 5.3, 10, 0.25, function (s) { return rg.shop[s]; });
    awning(K, T, mS, rg.awn[0], 40, 0, 26, 0, 10.5);
    awning(K, T, mS, rg.awn[1], 40, 0, -26, PI, 10.5);
    awning(K, T, mS, rg.awn[2], 30, 31, 0, HP, 10.5);
    awning(K, T, mS, rg.awn[3], 30, -31, 0, -HP, 10.5);

    // round-cornered body
    var fh = 79 / 6;
    K.add(mBody, prism(T, 66, 56, 11, 90, 11, 4, { top: false, bot: true }));
    for (f = 0; f < 6; f++) {
      ring4(K, T, mF, 66, 56, 43, 33, 11 + fh * (f + 0.5), fh, 0.25, function () { return rg.dept[(f >= 2 && f <= 4) ? 1 : 0]; });
    }
    K.add(mW, prism(T, 68, 58, 11, 12.4, 12, 4, { bot: true }));
    K.add(mW, prism(T, 68, 58, 11 + fh * 2, 12.2 + fh * 2, 12, 4, { bot: true }));
    K.add(mW, prism(T, 68, 58, 90, 93, 12, 4, { bev: 0.6 }));

    // big wall signs (front & back)
    K.add(mRed, prism(T, 48, 1.2, 52.5, 66.5, 0.5, 1, {}), 0, 0, 28.6);
    K.add(mS, panel(T, 46, 12.4, rg.deptSign), 0, 59.5, 29.45);
    K.add(mRed, prism(T, 48, 1.2, 52.5, 66.5, 0.5, 1, {}), 0, 0, -28.6);
    K.add(mS, panel(T, 46, 12.4, rg.deptSign), 0, 59.5, -29.45, 0, PI, 0);

    // roof: railing, machine room
    K.add(mMetal, prism(T, 64, 54, 93, 95, 10, 4, { top: false }));
    K.add(mBody, prism(T, 16, 12, 93, 98.5, 2, 2, { bev: 0.4 }), -8, 0, -14);

    // red ferris wheel
    var wx = 14, wz = -6, wy = 103.9, R = 5.8;
    K.add(mW, prism(T, 14, 6, 93, 94.6, 1, 1, {}), wx, 0, wz);
    K.add(mRed, new T.TorusGeometry(R, 0.3, 3, 18), wx, wy, wz);
    for (i = 0; i < 4; i++) K.add(mW, new T.BoxGeometry(2 * R, 0.22, 0.22), wx, wy, wz, 0, 0, i * PI / 4);
    K.add(mW, new T.CylinderGeometry(0.7, 0.7, 1.6, 8), wx, wy, wz, HP, 0, 0);
    var lg = Math.sqrt(3.6 * 3.6 + 9.3 * 9.3), ang = Math.atan2(3.6, 9.3);
    [-1, 1].forEach(function (sd) {
      [-1, 1].forEach(function (fz) {
        K.add(mMetal, new T.BoxGeometry(0.5, lg, 0.5), wx + sd * 1.8, 94.6 + 4.65, wz + fz * 0.9, 0, 0, sd * ang);
      });
    });
    for (i = 0; i < 8; i++) {
      var a = i * PI / 4 + PI / 8;
      K.add(i & 1 ? mRed : mW, new T.BoxGeometry(1.3, 1.5, 1.3), wx + R * Math.cos(a), wy + R * Math.sin(a) - 0.9, wz);
    }

    // red advertising balloon
    K.add(mRed, new T.SphereGeometry(3.4, 8, 6), -18, 104, 6, 0, 0, 0, 1, 1.1, 1);
    K.add(mRed, new T.ConeGeometry(0.6, 0.9, 6, 1, true), -18, 99.9, 6, PI, 0, 0);
    K.add(mMetal, new T.CylinderGeometry(0.06, 0.06, 6.5, 3, 1, true), -18, 96.25, 6);

    return K.build('bldg_dept');
  };

  /* ================= station : 150 x 70 x 70 ================= */
  window.MODELS.station = function (THREE) {
    var T = THREE, c = getRes(T), rg = c.rg, K = new Kit(T), i;
    var mS = matSign(c), mBrick = lam(c, 'brick', 0xa9503a), mStone = lam(c, 'stoneCream', 0xe6dcc6);
    var mRoof = lam(c, 'slate', 0x4e5b71), mDark = lam(c, 'darkGreen', 0x2f4b47), mGold = lam(c, 'gold', 0xd2a645);

    function quoins(cx, cz, hw, hd, y0, y1, s) {
      for (var k = 0; k < 4; k++) {
        K.add(mStone, prism(T, s, s, y0, y1, 0.6, 1, { top: false }), cx + (k & 1 ? 1 : -1) * (hw - 0.4), 0, cz + (k & 2 ? 1 : -1) * (hd - 0.4));
      }
    }

    // ---- central pavilion ----
    K.add(mBrick, prism(T, 40, 60, 0, 36, 1.2, 1, { top: false }));
    ring4(K, T, mS, 40, 60, 37, 57, 6.1, 11.8, 0.25, function (s) { return s < 2 ? rg.brickG : rg.brick4; });
    ring4(K, T, mS, 40, 60, 37, 57, 18.5, 11, 0.25, function () { return rg.brick4; });
    ring4(K, T, mS, 40, 60, 37, 57, 29.75, 9.5, 0.25, function () { return rg.brick4; });
    K.add(mStone, prism(T, 41.2, 61.2, 12, 13, 1.6, 1, { bot: true }));
    K.add(mStone, prism(T, 41.2, 61.2, 24, 25, 1.6, 1, { bot: true }));
    K.add(mStone, prism(T, 42.4, 62.4, 34.5, 36.2, 1.8, 1, { bev: 0.4 }));
    quoins(0, 0, 20, 30, 0, 34.9, 2.6);
    K.add(mS, hipRoof(T, 62.4, 42.4, 9, 21.2, rg.slate), 0, 36.2, 0, 0, HP, 0);

    // ---- clock tower with pointed roof ----
    K.add(mBrick, prism(T, 15, 15, 40, 56, 0.8, 1, { top: false }));
    quoins(0, 0, 7.5, 7.5, 40, 55.4, 2);
    K.add(mStone, prism(T, 15.8, 15.8, 45.5, 46.5, 0.9, 1, { bot: true }));
    K.add(mStone, prism(T, 17, 17, 55, 57, 1, 1, { bev: 0.4 }));
    for (i = 0; i < 4; i++) {
      var ry = i * HP, dx = Math.sin(ry), dz = Math.cos(ry);
      K.add(mGold, new T.CircleGeometry(3.8, 16), dx * 7.75, 50.9, dz * 7.75, 0, ry, 0);
      K.add(mS, remap(new T.CircleGeometry(3.4, 20), rg.clock), dx * 8.0, 50.9, dz * 8.0, 0, ry, 0);
    }
    K.add(mS, hipRoof(T, 16, 16, 12, 8, rg.slate), 0, 57, 0);
    K.add(mGold, new T.SphereGeometry(0.6, 6, 4), 0, 69.2, 0);
    K.add(mGold, new T.ConeGeometry(0.2, 0.9, 4, 1, true), 0, 69.55, 0);

    // ---- wings + end pavilions ----
    [-1, 1].forEach(function (sd) {
      var wx = sd * 39, j;
      K.add(mBrick, prism(T, 40, 52, 0, 26, 1, 1, { top: false }), wx, 0, 0);
      [1, -1].forEach(function (zs) {
        var r = zs > 0 ? 0 : PI;
        K.add(mS, panel(T, 38, 12.8, rg.brickG), wx, 6.6, zs * 26.25, 0, r, 0);
        K.add(mS, panel(T, 38, 11, rg.brick4), wx, 19.5, zs * 26.25, 0, r, 0);
        for (j = 0; j < 3; j++) {
          var px = wx - 12 + j * 12;
          K.add(mStone, new T.BoxGeometry(3.4, 4, 4), px, 29.3, zs * 18);
          K.add(mS, hipRoof(T, 4.6, 4.2, 1.8, 0.6, rg.slate), px, 31.3, zs * 18, 0, HP, 0);
          K.add(mDark, new T.PlaneGeometry(1.8, 1.8), px, 29.9, zs * 20.25, 0, r, 0);
        }
      });
      K.add(mStone, prism(T, 40, 53.2, 13, 14, 1.2, 1, { bot: true }), wx, 0, 0);
      K.add(mStone, prism(T, 40, 54.4, 24.8, 26.4, 1.4, 1, { bev: 0.4 }), wx, 0, 0);
      K.add(mS, hipRoof(T, 40, 54.4, 8, 2, rg.slate), wx, 26.4, 0);
      K.add(mGold, new T.BoxGeometry(36, 0.45, 0.45), wx, 34.5, 0);

      var ex = sd * 66;
      K.add(mBrick, prism(T, 16, 58, 0, 30, 1.2, 1, { top: false }), ex, 0, 0);
      quoins(ex, 0, 8, 29, 0, 28.9, 2.6);
      [1, -1].forEach(function (zs) {
        var r = zs > 0 ? 0 : PI;
        K.add(mS, panel(T, 13, 14.3, rg.brickP), ex, 7.35, zs * 29.25, 0, r, 0);
        K.add(mS, panel(T, 13, 13, rg.brickP), ex, 22, zs * 29.25, 0, r, 0);
      });
      K.add(mS, panel(T, 55, 14.3, rg.brickG), sd * 74.25, 7.35, 0, 0, sd * HP, 0);
      K.add(mS, panel(T, 55, 13, rg.brick4), sd * 74.25, 22, 0, 0, sd * HP, 0);
      K.add(mStone, prism(T, 16.8, 58.8, 14.5, 15.5, 1.5, 1, { bot: true }), ex, 0, 0);
      K.add(mStone, prism(T, 18, 60, 28.5, 30.2, 1.6, 1, { bev: 0.4 }), ex, 0, 0);
      K.add(mS, hipRoof(T, 60, 18, 9, 12, rg.slate), ex, 30.2, 0, 0, HP, 0);
      K.add(mGold, new T.BoxGeometry(0.45, 0.45, 36), ex, 39.3, 0);
      K.add(mStone, new T.CylinderGeometry(3.4, 3.4, 5.3, 8, 1, true), ex, 38.15, 0);
      K.add(mRoof, new T.ConeGeometry(3.9, 7, 8, 1, true), ex, 44.3, 0);
      K.add(mGold, new T.ConeGeometry(0.25, 1.5, 4, 1, true), ex, 48.55, 0);
    });

    // ---- entrance canopies, "駅" signs, lamps (front & back) ----
    [1, -1].forEach(function (zs) {
      var r = zs > 0 ? 0 : PI;
      K.add(mDark, prism(T, 34, 5, 9.4, 10.6, 1.2, 1, { bot: true }), 0, 0, zs * 32.5);
      K.add(mDark, new T.CylinderGeometry(0.35, 0.35, 9.4, 6, 1, true), 15.5, 4.7, zs * 34.3);
      K.add(mDark, new T.CylinderGeometry(0.35, 0.35, 9.4, 6, 1, true), -15.5, 4.7, zs * 34.3);
      K.add(mDark, prism(T, 15, 0.8, 10.6, 16.8, 0.4, 1, {}), 0, 0, zs * 34.3);
      K.add(mS, panel(T, 14, 5.6, rg.eki), 0, 13.7, zs * 34.95, 0, r, 0);
      [-32, 32].forEach(function (x) {
        K.add(mDark, new T.CylinderGeometry(0.3, 0.3, 8, 6, 1, true), x, 4, zs * 29.5);
        K.add(mStone, new T.SphereGeometry(0.9, 6, 4), x, 8.7, zs * 29.5);
      });
    });

    return K.build('station');
  };
})();
