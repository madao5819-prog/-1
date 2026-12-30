(function () {
  'use strict';
  window.MODELS = window.MODELS || {};

  var PI = Math.PI;
  var JP = '"Hiragino Maru Gothic ProN","Hiragino Sans","Yu Gothic","Meiryo","Noto Sans CJK JP","Noto Sans JP",sans-serif';

  // ---- atlas regions (px, 512x512) ----
  var R = {
    win: [0, 0, 256, 288],
    low: [0, 288, 256, 448],
    side: [256, 0, 384, 256],
    time: [384, 0, 512, 256],
    bus: [256, 256, 384, 384],
    post: [384, 256, 448, 352],
    cone: [448, 256, 512, 384],
    stripe: [384, 352, 448, 384],
    sign: [256, 384, 512, 512]
  };

  function lcg(s) {
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function rrPath(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  function circ(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill(); }
  function clipRect(g, x, y, w, h) { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); }

  // ---------- atlas drawing ----------
  function drawCan(g, cx, b, col) {
    var w = 30, h = 50, x = cx - w / 2, y = b - h;
    g.fillStyle = col; rrPath(g, x, y, w, h, 6); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.88)'; g.fillRect(x, y + 17, w, 11);
    circ(g, cx, y + 22.5, 4, col);
    g.fillStyle = '#cfd6dc'; rrPath(g, x + 2, y - 3, w - 4, 6, 3); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 4, y + 4, 4, h - 8);
    g.fillStyle = 'rgba(0,0,0,0.13)'; g.fillRect(x + w - 7, y + 4, 4, h - 8);
  }
  function drawBottle(g, cx, b, col) {
    var x = cx - 13;
    g.fillStyle = col; rrPath(g, x, b - 46, 26, 46, 8); g.fill();
    rrPath(g, cx - 7, b - 58, 14, 16, 5); g.fill();
    g.fillStyle = '#f3f3f0'; rrPath(g, cx - 6, b - 64, 12, 7, 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(x, b - 32, 26, 13);
    g.fillStyle = col; g.fillRect(x + 5, b - 27, 16, 3);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + 4, b - 44, 4, 38);
  }
  function drawWindow(g, x, y, w, h) {
    g.fillStyle = '#2f3742'; g.fillRect(x, y, w, h);
    var gr = g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, '#f6fcff'); gr.addColorStop(1, '#d3e9f5');
    g.fillStyle = gr; rrPath(g, x + 7, y + 7, w - 14, h - 14, 10); g.fill();
    var cols = ['#e8433a', '#f6b928', '#3fa34d', '#2f7fd1', '#f07fb0', '#8a5cc7', '#ff8a2a', '#26b5b0', '#7a4a2a', '#5bc0eb'];
    var rows = 3, ih = (h - 14) / rows;
    for (var r = 0; r < rows; r++) {
      var ry = y + 7 + r * ih, base = ry + ih - 22;
      for (var i = 0; i < 5; i++) {
        var cx = x + 7 + (w - 14) * (i + 0.5) / 5;
        var col = cols[(r * 3 + i * 7) % cols.length];
        if ((r + i) % 3 === 1) drawBottle(g, cx, base, col); else drawCan(g, cx, base, col);
        g.fillStyle = '#ffffff'; rrPath(g, cx - 17, base + 3, 34, 9, 2); g.fill();
        g.fillStyle = '#5a6470'; g.fillRect(cx - 11, base + 6, 22, 3);
        circ(g, cx, base + 15.5, 3.5, (r + i) % 2 ? '#38b6ff' : '#4cd27a');
      }
      g.fillStyle = '#9db2c2'; g.fillRect(x + 7, ry + ih - 2, w - 14, 2);
    }
    clipRect(g, x + 7, y + 7, w - 14, h - 14);
    g.fillStyle = 'rgba(255,255,255,0.22)';
    g.beginPath(); g.moveTo(x + 60, y); g.lineTo(x + 100, y); g.lineTo(x + 30, y + h); g.lineTo(x - 10, y + h); g.closePath(); g.fill();
    g.restore();
  }
  function drawLower(g, x, y, w, h) {
    g.fillStyle = '#dfe4e9'; g.fillRect(x, y, w, h);
    g.fillStyle = '#f7f9fb'; rrPath(g, x + 6, y + 6, w - 12, h - 12, 10); g.fill();
    g.fillStyle = '#1f2a26'; rrPath(g, x + 16, y + 16, 96, 26, 5); g.fill();
    for (var i = 0; i < 4; i++) { g.fillStyle = '#62f5a0'; g.fillRect(x + 24 + i * 21, y + 24, 13, 10); }
    var bc = ['#e8433a', '#2f7fd1', '#3fa34d', '#f6b928'];
    for (i = 0; i < 4; i++) { g.fillStyle = bc[i]; rrPath(g, x + 16 + i * 24, y + 56, 18, 10, 3); g.fill(); }
    g.fillStyle = '#39424d'; rrPath(g, x + 176, y + 14, 64, 80, 8); g.fill();
    g.fillStyle = '#c9d2da'; rrPath(g, x + 186, y + 24, 44, 12, 3); g.fill();
    g.fillStyle = '#111418'; g.fillRect(x + 190, y + 28, 36, 4);
    g.fillStyle = '#c9d2da'; rrPath(g, x + 200, y + 46, 16, 26, 3); g.fill();
    g.fillStyle = '#111418'; g.fillRect(x + 206, y + 50, 4, 18);
    circ(g, x + 208, y + 84, 5, '#f2b632');
    g.fillStyle = '#20252b'; rrPath(g, x + 16, y + 104, 150, 44, 8); g.fill();
    g.fillStyle = '#4a535e'; rrPath(g, x + 20, y + 108, 142, 14, 5); g.fill();
    g.fillStyle = '#20252b'; rrPath(g, x + 186, y + 110, 44, 30, 6); g.fill();
  }
  function drawSide(g, x, y, w, h) {
    g.fillStyle = '#e8483f'; g.fillRect(x, y, w, h);
    g.fillStyle = '#fbfaf5'; rrPath(g, x + 6, y + 6, w - 12, h - 12, 14); g.fill();
    g.save(); rrPath(g, x + 6, y + 6, w - 12, h - 12, 14); g.clip();
    g.fillStyle = '#ffcc3a';
    g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + 140);
    g.bezierCurveTo(x + 40, y + 110, x + 80, y + 180, x + w, y + 140); g.lineTo(x + w, y + h); g.closePath(); g.fill();
    g.fillStyle = '#e8483f';
    g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + 175);
    g.bezierCurveTo(x + 40, y + 145, x + 80, y + 215, x + w, y + 175); g.lineTo(x + w, y + h); g.closePath(); g.fill();
    circ(g, x + 40, y + 60, 16, '#3fb6e8');
    circ(g, x + 82, y + 38, 9, '#3fb6e8');
    circ(g, x + 90, y + 88, 12, '#7fd36b');
    circ(g, x + 36, y + 104, 7, '#f07fb0');
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.beginPath(); g.arc(x + 34, y + 54, 5, 0, PI * 2); g.fill();
    g.restore();
  }
  function drawTimetable(g, x, y, w, h) {
    g.fillStyle = '#9aa3ab'; g.fillRect(x, y, w, h);
    g.fillStyle = '#fbfbf7'; rrPath(g, x + 5, y + 5, w - 10, h - 10, 8); g.fill();
    g.fillStyle = '#2d6fc4'; rrPath(g, x + 10, y + 10, w - 20, 40, 6); g.fill();
    g.fillStyle = '#ffffff'; g.font = 'bold 28px ' + JP; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('バス', x + w / 2, y + 31);
    var rnd = lcg(3);
    for (var r = 0; r < 12; r++) {
      var ry = y + 58 + r * 15;
      g.fillStyle = r % 2 ? '#eaf1f8' : '#ffffff'; g.fillRect(x + 10, ry, w - 20, 15);
      g.fillStyle = '#2d6fc4'; g.fillRect(x + 13, ry + 4, 14, 7);
      var n = 2 + Math.floor(rnd() * 4);
      for (var k = 0; k < n; k++) { g.fillStyle = '#3b4148'; g.fillRect(x + 35 + k * 20, ry + 5, 12, 5); }
    }
  }
  function drawBusSign(g, x, y, s) {
    var cx = x + s / 2, cy = y + s / 2;
    g.fillStyle = '#f4f4ef'; g.fillRect(x, y, s, s);
    circ(g, cx, cy, s / 2 - 1, '#f4f4ef');
    circ(g, cx, cy, s / 2 - 10, '#2d6fc4');
    g.strokeStyle = '#ffffff'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, s / 2 - 16, 0, PI * 2); g.stroke();
    g.fillStyle = '#ffffff'; g.font = 'bold 46px ' + JP; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('バス', cx, cy + 2);
  }
  function drawPost(g, x, y, w, h) {
    g.clearRect(x, y, w, h);
    g.fillStyle = '#f8f4ea'; rrPath(g, x + 3, y + 3, w - 6, h - 6, 12); g.fill();
    g.fillStyle = '#d9362d';
    rrPath(g, x + 12, y + 22, 40, 8, 2); g.fill();
    rrPath(g, x + 12, y + 38, 40, 8, 2); g.fill();
    rrPath(g, x + 28, y + 38, 8, 38, 2); g.fill();
  }
  function drawCone(g, x, y, w, h) {
    var bands = [[0, 0.16, 1], [0.16, 0.36, 0], [0.36, 0.56, 1], [0.56, 0.78, 0], [0.78, 1, 1]];
    for (var i = 0; i < bands.length; i++) {
      var y0 = y + bands[i][0] * h, y1 = y + bands[i][1] * h;
      if (bands[i][2]) { g.fillStyle = '#e8432f'; g.fillRect(x, y0, w, y1 - y0); }
      else {
        g.fillStyle = '#eef2f6'; g.fillRect(x, y0, w, y1 - y0);
        g.fillStyle = '#d2dbe5';
        for (var yy = y0 + 3; yy < y1 - 2; yy += 6)
          for (var xx = x + ((yy - y0) % 12 < 6 ? 2 : 5); xx < x + w; xx += 6) g.fillRect(xx, yy, 2, 2);
      }
    }
  }
  function drawStripe(g, x, y, w, h) {
    g.fillStyle = '#f5c518'; g.fillRect(x, y, w, h);
    clipRect(g, x, y, w, h);
    g.fillStyle = '#26282b';
    for (var k = -3; k < 6; k++) {
      var sx = x + k * 16;
      g.beginPath(); g.moveTo(sx, y + h); g.lineTo(sx + 8, y + h); g.lineTo(sx + 8 + h, y); g.lineTo(sx + h, y); g.closePath(); g.fill();
    }
    g.restore();
  }
  function drawSign(g, x, y, w, h) {
    g.fillStyle = '#2a62b8'; g.fillRect(x, y, w, h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 5; rrPath(g, x + 8, y + 8, w - 16, h - 16, 12); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath();
    g.moveTo(x + 72, y + 32); g.lineTo(x + 150, y + 32); g.lineTo(x + 150, y + 20); g.lineTo(x + 186, y + 44);
    g.lineTo(x + 150, y + 68); g.lineTo(x + 150, y + 56); g.lineTo(x + 72, y + 56); g.closePath(); g.fill();
    var fs = 34; g.font = 'bold ' + fs + 'px ' + JP;
    var tw = g.measureText('まちあわせ場所').width;
    if (tw > 216) { fs = Math.max(12, Math.floor(fs * 216 / tw)); g.font = 'bold ' + fs + 'px ' + JP; }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('まちあわせ場所', x + w / 2, y + 93);
  }
  function drawAtlas(g) {
    g.clearRect(0, 0, 512, 512);
    var r;
    r = R.win; drawWindow(g, r[0], r[1], r[2] - r[0], r[3] - r[1]);
    r = R.low; drawLower(g, r[0], r[1], r[2] - r[0], r[3] - r[1]);
    r = R.side; drawSide(g, r[0], r[1], r[2] - r[0], r[3] - r[1]);
    r = R.time; drawTimetable(g, r[0], r[1], r[2] - r[0], r[3] - r[1]);
    r = R.bus; drawBusSign(g, r[0], r[1], r[2] - r[0]);
    r = R.post; drawPost(g, r[0], r[1], r[2] - r[0], r[3] - r[1]);
    r = R.cone; drawCone(g, r[0], r[1], r[2] - r[0], r[3] - r[1]);
    r = R.stripe; drawStripe(g, r[0], r[1], r[2] - r[0], r[3] - r[1]);
    r = R.sign; drawSign(g, r[0], r[1], r[2] - r[0], r[3] - r[1]);
  }
  function drawWood(g, S) {
    var rnd = lcg(7), i;
    g.fillStyle = '#c8914f'; g.fillRect(0, 0, S, S);
    var tones = ['rgba(255,220,170,0.18)', 'rgba(120,60,20,0.10)', 'rgba(255,235,200,0.08)'];
    g.fillStyle = tones[0]; g.fillRect(S / 6, 0, S / 3, S);
    g.fillStyle = tones[1]; g.fillRect(S / 2, 0, S / 3, S);
    g.fillStyle = tones[2]; g.fillRect(5 * S / 6, 0, S / 6, S); g.fillRect(0, 0, S / 6, S);
    for (i = 0; i < 70; i++) {
      var x = rnd() * S, amp = 1 + rnd() * 3, k = 1 + Math.floor(rnd() * 3), ph = rnd() * 6.28;
      g.strokeStyle = 'rgba(120,68,28,' + (0.12 + rnd() * 0.25).toFixed(2) + ')';
      g.lineWidth = 0.8 + rnd() * 1.8;
      g.beginPath();
      for (var y = 0; y <= S; y += 8) {
        var xx = x + Math.sin(y / S * PI * 2 * k + ph) * amp;
        if (y === 0) g.moveTo(xx, y); else g.lineTo(xx, y);
      }
      g.stroke();
    }
    for (i = 0; i < 3; i++) {
      g.fillStyle = 'rgba(110,60,25,0.35)';
      g.beginPath(); g.ellipse(S * (0.3 + i * 0.27), S * (0.2 + i * 0.3), 3, 7, 0, 0, PI * 2); g.fill();
    }
    var gaps = [S / 6, S / 2, 5 * S / 6];
    for (i = 0; i < 3; i++) {
      g.fillStyle = '#6a4120'; g.fillRect(gaps[i] - 2, 0, 4, S);
      g.fillStyle = 'rgba(255,232,195,0.4)'; g.fillRect(gaps[i] + 2, 0, 2, S);
    }
  }

  // ---------- kit ----------
  var KIT = null;
  function kit(THREE) {
    if (KIT && KIT.THREE === THREE) return KIT;
    var K = { THREE: THREE, mats: {}, tex: {}, protos: {} };
    KIT = K;

    K.mat = function (key, make) { return K.mats[key] || (K.mats[key] = make()); };
    function merge(p, extra) { if (extra) for (var k in extra) p[k] = extra[k]; return p; }
    K.phong = function (key, color, shin, extra) {
      return K.mat(key, function () {
        return new THREE.MeshPhongMaterial(merge({ color: color, shininess: shin == null ? 30 : shin, specular: 0x222222 }, extra));
      });
    };
    K.lambert = function (key, color, extra) {
      return K.mat(key, function () { return new THREE.MeshLambertMaterial(merge({ color: color }, extra)); });
    };
    K.basic = function (key, color, extra) {
      return K.mat(key, function () { return new THREE.MeshBasicMaterial(merge({ color: color }, extra)); });
    };

    K.atlas = function () {
      if (K.tex.atlas) return K.tex.atlas;
      var c = document.createElement('canvas'); c.width = 512; c.height = 512;
      drawAtlas(c.getContext('2d'));
      var t = new THREE.CanvasTexture(c);
      t.anisotropy = 4;
      K.tex.atlas = t; return t;
    };
    K.wood = function () {
      if (K.tex.wood) return K.tex.wood;
      var c = document.createElement('canvas'); c.width = 256; c.height = 256;
      drawWood(c.getContext('2d'), 256);
      var t = new THREE.CanvasTexture(c);
      t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 4;
      K.tex.wood = t; return t;
    };
    K.atlasMat = function () {
      return K.mat('atlas', function () { return new THREE.MeshLambertMaterial({ color: 0xffffff, map: K.atlas(), alphaTest: 0.5 }); });
    };
    K.glowMat = function () {
      return K.mat('atlasGlow', function () { return new THREE.MeshBasicMaterial({ color: 0xf0f0f0, map: K.atlas() }); });
    };
    K.woodMat = function () {
      return K.mat('wood', function () { return new THREE.MeshLambertMaterial({ color: 0xffffff, map: K.wood() }); });
    };

    K.rrShape = function (w, h, r) {
      r = Math.max(0.01, Math.min(r, w / 2 - 0.01, h / 2 - 0.01));
      var s = new THREE.Shape(), x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
      s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
      s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
      return s;
    };
    // rounded slab: a (shape X), b (shape Y), len (extrusion). axis 'z' default; 'y': a->x, b->z, len->y; 'x': a->z, b->y, len->x
    K.rr = function (a, b, len, r, c, axis, bevel) {
      var bs = bevel || 0;
      var shape = K.rrShape(a - 2 * bs, b - 2 * bs, r - bs);
      var depth = Math.max(0.01, len - 2 * bs);
      var g = new THREE.ExtrudeGeometry(shape, {
        depth: depth, steps: 1, curveSegments: c || 2,
        bevelEnabled: bs > 0, bevelThickness: bs, bevelSize: bs, bevelOffset: 0, bevelSegments: 1
      });
      g.translate(0, 0, -depth / 2);
      if (axis === 'y') g.rotateX(-PI / 2);
      else if (axis === 'x') g.rotateY(PI / 2);
      return g;
    };
    K.region = function (geo, r) {
      var S = 512, pad = 1.5;
      var u0 = (r[0] + pad) / S, u1 = (r[2] - pad) / S, v0 = 1 - (r[3] - pad) / S, v1 = 1 - (r[1] + pad) / S;
      var uv = geo.attributes.uv;
      for (var i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
      uv.needsUpdate = true;
      return geo;
    };
    K.scaleUV = function (geo, su, sv) {
      var uv = geo.attributes.uv;
      for (var i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
      uv.needsUpdate = true;
      return geo;
    };
    K.add = function (group, geo, mat, x, y, z, rx, ry, rz) {
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x || 0, y || 0, z || 0);
      if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
      group.add(m);
      return m;
    };
    K.make = function (name, build) {
      if (!K.protos[name]) K.protos[name] = build(K);
      return K.protos[name].clone();
    };
    return K;
  }

  // ---------- builders ----------
  function buildLamp(K, night) {
    var THREE = K.THREE, G = new THREE.Group();
    var body = K.phong('lampBody', 0x3f6f8f, 40);
    var trim = K.phong('lampTrim', 0xe3e7ea, 30);
    var lens = night ? K.basic('lampGlow', 0xffd98a) : K.lambert('lampLens', 0xf3efe2);

    K.add(G, new THREE.CylinderGeometry(2.3, 2.8, 3, 10), trim, 0, 1.5, 0);
    K.add(G, new THREE.CylinderGeometry(1.0, 2.0, 2, 10, 1, true), body, 0, 4, 0);
    K.add(G, new THREE.CylinderGeometry(0.7, 0.85, 50, 8, 1, true), body, 0, 30, 0);
    K.add(G, new THREE.CylinderGeometry(1.0, 1.0, 1.2, 8, 1, true), trim, 0, 20, 0);
    K.add(G, new THREE.CylinderGeometry(0.95, 0.95, 1.0, 8, 1, true), trim, 0, 54.4, 0);
    K.add(G, new THREE.TorusGeometry(4.5, 0.7, 6, 5, PI / 2), body, 0, 55, 4.5, 0, PI / 2, 0);
    K.add(G, new THREE.CylinderGeometry(0.7, 0.7, 8.5, 6, 1, true), body, 0, 59.5, 8.75, PI / 2, 0, 0);
    var dome = K.add(G, new THREE.SphereGeometry(3.4, 10, 3, 0, PI * 2, 0, PI / 2), body, 0, 59.62, 13);
    dome.scale.set(1, 0.7, 1);
    K.add(G, new THREE.CylinderGeometry(3.45, 3.45, 0.6, 10, 1, true), trim, 0, 59.4, 13);
    K.add(G, new THREE.CircleGeometry(3.45, 10), body, 0, 59.1, 13, PI / 2, 0, 0);
    var bulb = K.add(G, new THREE.SphereGeometry(2.9, 10, 2, 0, PI * 2, PI / 2, PI / 2), lens, 0, 58.9, 13);
    bulb.scale.set(1, 0.5, 1);

    if (night) {
      var haze = K.basic('lampHaze', 0xffcf73, { transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
      var pool = K.basic('lampPool', 0xffd88a, { transparent: true, opacity: 0.3, depthWrite: false });
      K.add(G, new THREE.ConeGeometry(10, 57.6, 16, 1, true), haze, 0, 29.8, 13);
      K.add(G, new THREE.CircleGeometry(10, 16), pool, 0, 0.22, 13, -PI / 2, 0, 0);
    }
    return G;
  }

  function buildPole(K) {
    var THREE = K.THREE, G = new THREE.Group();
    var conc = K.lambert('poleConc', 0xc9ccc6);
    var metal = K.phong('poleMetal', 0x6d7680, 40);
    var ins = K.phong('poleIns', 0xe4e0d8, 50);
    var trans = K.phong('poleTrans', 0xa9bcbc, 35);
    var atl = K.atlasMat();

    K.add(G, new THREE.CylinderGeometry(1.2, 1.7, 78.8, 10, 1, true), conc, 0, 39.4, 0);
    K.add(G, new THREE.SphereGeometry(1.2, 6, 2, 0, PI * 2, 0, PI / 2), conc, 0, 78.8, 0);
    K.add(G, K.region(new THREE.CylinderGeometry(1.9, 1.95, 10, 10, 1, true), R.stripe), atl, 0, 7, 0);

    // cross arms + insulators
    var arms = [[75.5, 22, [-9.5, -4, 9.5]], [71, 18, [-7.5, 4, 7.5]]];
    var insGeo = new THREE.CylinderGeometry(0.45, 0.75, 1.8, 5);
    for (var i = 0; i < arms.length; i++) {
      var ay = arms[i][0];
      K.add(G, K.rr(1.8, 1.4, arms[i][1], 0.4, 1, 'x'), metal, 0, ay, 0);
      for (var j = 0; j < 3; j++) K.add(G, insGeo, ins, arms[i][2][j], ay + 0.7 + 0.9, 0);
    }
    // transformer
    K.add(G, new THREE.CylinderGeometry(2.8, 2.8, 7, 10), trans, 4.6, 62, 0);
    K.add(G, new THREE.ConeGeometry(3.1, 1.3, 10, 1, true), trans, 4.6, 66.15, 0);
    K.add(G, K.rr(1.6, 5, 3.2, 0.4, 1, 'x'), metal, 2.2, 62, 0);
    // step bolts
    var stepGeo = new THREE.CylinderGeometry(0.18, 0.18, 3.2, 4, 1, true);
    for (var k = 0; k < 6; k++) {
      var side = k % 2 ? 1 : -1;
      K.add(G, stepGeo, metal, side * 1.6, 24 + k * 6, 0, 0, 0, PI / 2);
    }
    return G;
  }

  function buildVending(K) {
    var THREE = K.THREE, G = new THREE.Group();
    var body = K.phong('vendBody', 0xe8483f, 40);
    var white = K.phong('vendWhite', 0xefefea, 30);
    var dark = K.lambert('vendDark', 0x353b43);
    var glow = K.glowMat();
    var atl = K.atlasMat();

    K.add(G, new THREE.BoxGeometry(13.4, 1.2, 10.4), dark, 0, 0.6, 0);
    K.add(G, K.rr(14, 11, 23.7, 1.4, 2, 'y'), body, 0, 13.05, 0);
    K.add(G, K.rr(14.4, 11.4, 1.2, 1.6, 2, 'y'), white, 0, 25.4, 0);
    K.add(G, K.region(new THREE.PlaneGeometry(10.8, 12.15), R.win), glow, 0, 17.05, 5.75);
    K.add(G, K.region(new THREE.PlaneGeometry(10.8, 6.75), R.low), atl, 0, 6.9, 5.75);
    K.add(G, K.rr(1.2, 0.5, 6.6, 0.2, 1, 'x'), white, -1.56, 6.15, 6.1);
    K.add(G, K.rr(1.4, 0.6, 12, 0.25, 1, 'x'), white, 0, 23.6, 6.15);
    var sideGeo = K.region(new THREE.PlaneGeometry(8, 16), R.side);
    K.add(G, sideGeo, atl, 7.25, 13.5, 0, 0, PI / 2, 0);
    K.add(G, sideGeo, atl, -7.25, 13.5, 0, 0, -PI / 2, 0);
    return G;
  }

  function buildBusstop(K) {
    var THREE = K.THREE, G = new THREE.Group();
    var roof = K.phong('busRoof', 0x2fa6c8, 40);
    var frame = K.phong('busFrame', 0xdde2e6, 40);
    var glass = K.phong('busGlass', 0xbfe6f2, 50, { transparent: true, opacity: 0.45, depthWrite: false, side: THREE.DoubleSide });
    var wood = K.woodMat();
    var atl = K.atlasMat();

    // roof (z -9..6, y 32..34)
    K.add(G, K.rr(40, 15, 2, 1.8, 3, 'y', 0.6), roof, 0, 33, -1.5);
    // posts
    var postGeo = new THREE.CylinderGeometry(0.8, 0.8, 32, 8, 1, true);
    var px = [-18.3, 18.3], pz = [-7.3, 4.3];
    for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) K.add(G, postGeo, frame, px[i], 16, pz[j]);
    // glass walls
    K.add(G, K.rr(35, 22, 0.6, 1.2, 1, 'z'), glass, 0, 18, -7.3);
    K.add(G, K.rr(10, 22, 0.6, 1.2, 1, 'x'), glass, -18.3, 18, -1.5);
    // bench
    K.add(G, K.scaleUV(K.rr(4, 1, 26, 0.45, 2, 'x'), 1 / 4, 1 / 13), wood, 0, 7.5, -4.8);
    var legGeo = K.rr(3.4, 7, 0.8, 0.4, 1, 'x');
    K.add(G, legGeo, frame, -10, 3.5, -4.8);
    K.add(G, legGeo, frame, 10, 3.5, -4.8);
    // bus stop sign pole
    var sx = 16.5, sz = 7.2;
    K.add(G, new THREE.CylinderGeometry(1.3, 1.6, 1, 8), frame, sx, 0.5, sz);
    K.add(G, new THREE.CylinderGeometry(0.45, 0.45, 26.4, 8, 1, true), frame, sx, 14.2, sz);
    K.add(G, new THREE.CylinderGeometry(3.2, 3.2, 0.6, 16, 1, true), frame, sx, 30.6, sz, PI / 2, 0, 0);
    var face = K.region(new THREE.CircleGeometry(3.2, 16), R.bus);
    K.add(G, face, atl, sx, 30.6, sz + 0.3);
    K.add(G, face, atl, sx, 30.6, sz - 0.3, 0, PI, 0);
    // timetable
    K.add(G, K.rr(4.2, 7.8, 0.5, 0.4, 1, 'z'), frame, sx, 18, sz + 0.7);
    K.add(G, K.region(new THREE.PlaneGeometry(3.6, 7.2), R.time), atl, sx, 18, sz + 1.2);
    return G;
  }

  function buildPostbox(K) {
    var THREE = K.THREE, G = new THREE.Group();
    var red = K.phong('postRed', 0xd9362d, 45);
    var dark = K.lambert('postDark', 0x34373b);
    var atl = K.atlasMat();

    K.add(G, new THREE.CylinderGeometry(4.7, 5.0, 1.2, 14), dark, 0, 0.6, 0);
    K.add(G, new THREE.CylinderGeometry(4.3, 4.3, 15.0, 14, 1, true), red, 0, 8.7, 0);
    var V = THREE.Vector2;
    var prof = [new V(4.3, 16.2), new V(5.05, 16.45), new V(5.05, 17.05), new V(4.2, 17.35),
      new V(3.75, 19.7), new V(2.2, 21.5), new V(0, 22)];
    K.add(G, new THREE.LatheGeometry(prof, 14), red, 0, 0, 0);
    K.add(G, K.rr(1.4, 0.6, 4, 0.25, 1, 'x'), red, 0, 14.6, 4.4);
    K.add(G, new THREE.PlaneGeometry(3.4, 0.55), dark, 0, 13.95, 4.6);
    K.add(G, K.region(new THREE.PlaneGeometry(2.4, 3.6), R.post), atl, 0, 10.2, 4.55);
    return G;
  }

  function railGeo(THREE) {
    var m = 21, pts = [], pos = [], nor = [], uv = [], idx = [], i;
    var y0 = 8.6, y1 = 13.6;
    for (i = 0; i < m; i++) {
      var t = i / (m - 1);
      pts.push([1.5 + 0.9 * (1 - Math.cos(4 * PI * t)) / 2, y0 + (y1 - y0) * t]);
    }
    for (i = 0; i < m; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(m - 1, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
      for (var k = 0; k < 2; k++) {
        pos.push(pts[i][0], pts[i][1], k ? 24 : -24);
        nor.push(dy / L, -dx / L, 0);
        uv.push(i / (m - 1), k);
      }
    }
    for (i = 0; i < m - 1; i++) {
      var A = 2 * i, B = 2 * i + 1, C = 2 * i + 2, D = 2 * i + 3;
      idx.push(A, C, B, C, D, B);
    }
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  }

  function buildGuardrail(K) {
    var THREE = K.THREE, G = new THREE.Group();
    var white = K.phong('grWhite', 0xeceeea, 40, { side: THREE.DoubleSide });
    var post = K.phong('grPost', 0xd4d8da, 35);
    var bolt = K.phong('grBolt', 0x8b9299, 50);

    K.add(G, railGeo(THREE), white, 0, 0, 0);
    var lip = new THREE.CylinderGeometry(0.4, 0.4, 48, 6, 1, true);
    K.add(G, lip, white, 1.5, 13.6, 0, PI / 2, 0, 0);
    K.add(G, lip, white, 1.5, 8.6, 0, PI / 2, 0, 0);
    var postGeo = new THREE.CylinderGeometry(0.8, 0.8, 12.6, 8, 1, true);
    var capGeo = new THREE.SphereGeometry(0.8, 8, 2, 0, PI * 2, 0, PI / 2);
    var spGeo = new THREE.BoxGeometry(1.2, 2.4, 1.4);
    var boltGeo = new THREE.ConeGeometry(0.42, 0.35, 6, 1, true);
    var zs = [-12, 12];
    for (var i = 0; i < 2; i++) {
      var z = zs[i];
      K.add(G, postGeo, post, 0, 6.3, z);
      K.add(G, capGeo, post, 0, 12.6, z);
      K.add(G, spGeo, bolt, 0.9, 11.1, z);
      K.add(G, boltGeo, bolt, 1.675, 11.1, z - 0.7, 0, 0, -PI / 2);
      K.add(G, boltGeo, bolt, 1.675, 11.1, z + 0.7, 0, 0, -PI / 2);
    }
    var ez = [-23.3, -22.3, 22.3, 23.3];
    for (var j = 0; j < 4; j++) K.add(G, boltGeo, bolt, 1.675, 11.1, ez[j], 0, 0, -PI / 2);
    return G;
  }

  function buildCone(K) {
    var THREE = K.THREE, G = new THREE.Group();
    var atl = K.atlasMat();
    var black = K.lambert('coneBase', 0x2e3034);
    var red = K.phong('coneRed', 0xe8432f, 40);

    K.add(G, K.rr(9.6, 9.6, 1.0, 1.8, 2, 'y'), black, 0, 0.5, 0);
    K.add(G, new THREE.CylinderGeometry(3.9, 4.3, 0.6, 12, 1, true), black, 0, 1.3, 0);
    K.add(G, K.region(new THREE.CylinderGeometry(0.75, 3.7, 13.4, 12, 1, true), R.cone), atl, 0, 7.7, 0);
    var tip = K.add(G, new THREE.SphereGeometry(0.75, 8, 2, 0, PI * 2, 0, PI / 2), red, 0, 14.4, 0);
    tip.scale.set(1, 0.8, 1);
    return G;
  }

  function buildBench(K) {
    var THREE = K.THREE, G = new THREE.Group();
    var wood = K.woodMat();
    var iron = K.phong('benchIron', 0x2f3d3c, 45);

    var P = [[2.4, 0], [3.4, 0], [2.7, 7.3], [-2.3, 7.3], [-3.1, 14.2], [-4.0, 14.2], [-3.9, 0], [-2.9, 0], [-2.4, 6.3], [1.9, 6.3]];
    var s = new THREE.Shape();
    s.moveTo(P[0][0], P[0][1]);
    for (var i = 1; i < P.length; i++) s.lineTo(P[i][0], P[i][1]);
    s.lineTo(P[0][0], P[0][1]);
    var fg = new THREE.ExtrudeGeometry(s, {
      depth: 0.6, steps: 1, curveSegments: 1, bevelEnabled: true,
      bevelThickness: 0.15, bevelSize: 0.12, bevelOffset: 0, bevelSegments: 1
    });
    fg.translate(0, 0.12, -0.3);
    fg.rotateY(-PI / 2);
    K.add(G, fg, iron, -12.5, 0, 0.3);
    K.add(G, fg, iron, 12.5, 0, 0.3);

    K.add(G, K.scaleUV(K.rr(5.2, 1.0, 30, 0.45, 2, 'x'), 1 / 5.2, 1 / 15), wood, 0, 7.92, 0.7);
    K.add(G, K.scaleUV(K.rr(0.8, 5.0, 30, 0.35, 2, 'x'), 1 / 5, 1 / 15), wood, 0, 11.6, -1.95, -0.115, 0, 0);
    return G;
  }

  function buildStreetsign(K) {
    var THREE = K.THREE, G = new THREE.Group();
    var metal = K.phong('ssMetal', 0xb9c0c7, 45);
    var blue = K.phong('ssBlue', 0x2a62b8, 40);
    var dark = K.lambert('ssDark', 0x4a5058);
    var atl = K.atlasMat();

    K.add(G, new THREE.CylinderGeometry(1.4, 1.7, 1, 8), dark, 0, 0.5, 0);
    K.add(G, new THREE.CylinderGeometry(0.6, 0.6, 44.4, 8, 1, true), metal, 0, 23.2, 0);
    K.add(G, new THREE.SphereGeometry(0.6, 8, 2, 0, PI * 2, 0, PI / 2), metal, 0, 45.4, 0);
    K.add(G, K.rr(17, 9, 0.8, 1.2, 2, 'z', 0.25), blue, 0, 39.5, 1.4);
    var face = K.region(new THREE.PlaneGeometry(16, 8), R.sign);
    K.add(G, face, atl, 0, 39.5, 2.02);
    K.add(G, face, atl, 0, 39.5, 0.78, 0, PI, 0);
    var br = new THREE.CylinderGeometry(0.3, 0.3, 1.0, 6, 1, true);
    K.add(G, br, metal, 0, 37, 0.5, PI / 2, 0, 0);
    K.add(G, br, metal, 0, 42, 0.5, PI / 2, 0, 0);
    return G;
  }

  // ---------- exports ----------
  function reg(name, fn) {
    window.MODELS[name] = function (THREE) { return kit(THREE).make(name, fn); };
  }
  reg('lamp', function (K) { return buildLamp(K, false); });
  reg('lamp_night', function (K) { return buildLamp(K, true); });
  reg('pole', buildPole);
  reg('vending', buildVending);
  reg('busstop', buildBusstop);
  reg('postbox', buildPostbox);
  reg('guardrail', buildGuardrail);
  reg('cone', buildCone);
  reg('bench', buildBench);
  reg('streetsign', buildStreetsign);
})();
