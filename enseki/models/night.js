(function () {
  'use strict';
  window.MODELS = window.MODELS || {};

  var PI = Math.PI;
  var FACE = [0, PI / 2, PI, -PI / 2]; // front(+Z), right(+X), back(-Z), left(-X)
  var C = { three: null, tex: {}, mat: {}, geo: {} };

  function cache(T) {
    if (C.three !== T) { C.three = T; C.tex = {}; C.mat = {}; C.geo = {}; }
    return C;
  }

  function rng(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function mkCanvas() {
    var cv = document.createElement('canvas');
    cv.width = 512; cv.height = 512;
    return cv;
  }

  function rr(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  /* ---------------- textures (3 total) ---------------- */

  // 1) office windows: 16 cols x 30 rows grid (rows 0..29) + lobby strip (bottom 32px)
  function texOffice(T) {
    if (C.tex.office) return C.tex.office;
    var cv = mkCanvas(), g = cv.getContext('2d'), R = rng(11);
    g.fillStyle = '#141a36'; g.fillRect(0, 0, 512, 512);
    var warm = ['#ffd27a', '#ffc35e', '#ffe3a3', '#ffb04a', '#ffdc8c', '#ffcf6e'];
    for (var r = 0; r < 30; r++) {
      var floorLit = 0.3 + R() * 0.45;
      for (var c = 0; c < 16; c++) {
        var x = c * 32 + 3, y = r * 16 + 3, w = 26, h = 10;
        if (R() < floorLit) {
          var p = R(), col;
          if (p < 0.74) col = warm[Math.floor(R() * warm.length)];
          else if (p < 0.88) col = '#eef1ff';
          else col = '#9fe4ff';
          g.fillStyle = col; g.fillRect(x, y, w, h);
          g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(x + 3, y + 1, w - 6, 3);
          if (R() < 0.3) {
            g.fillStyle = 'rgba(40,30,60,0.35)';
            g.fillRect(x, y, w, 3 + Math.floor(R() * 4));
          }
        } else {
          var gr = g.createLinearGradient(x, y, x + w, y + h);
          gr.addColorStop(0, '#2b3870'); gr.addColorStop(1, '#19214a');
          g.fillStyle = gr; g.fillRect(x, y, w, h);
        }
        g.fillStyle = 'rgba(10,14,30,0.6)'; g.fillRect(x + 12, y, 2, h);
      }
    }
    var lg = g.createLinearGradient(0, 480, 0, 512);
    lg.addColorStop(0, '#fff0c8'); lg.addColorStop(1, '#ffb860');
    g.fillStyle = lg; g.fillRect(0, 480, 512, 32);
    g.fillStyle = 'rgba(255,255,255,0.35)';
    for (var k = 0; k < 16; k++) { g.beginPath(); g.arc(k * 32 + 16, 494, 3, 0, PI * 2); g.fill(); }
    g.fillStyle = '#141a36';
    for (var i = 0; i <= 16; i++) g.fillRect(i * 32 - 1, 480, 3, 32);
    g.fillRect(0, 480, 512, 3); g.fillRect(0, 488, 512, 2);
    var t = new T.CanvasTexture(cv);
    t.wrapS = T.RepeatWrapping; t.wrapT = T.RepeatWrapping;
    C.tex.office = t;
    return t;
  }

  // 2) apartment rooms: 8 cols x 20 rows, each room a different light colour
  function texApt(T) {
    if (C.tex.apt) return C.tex.apt;
    var cv = mkCanvas(), g = cv.getContext('2d'), R = rng(23), rh = 512 / 20;
    g.fillStyle = '#1b2247'; g.fillRect(0, 0, 512, 512);
    var pal = ['#ffb347', '#ffd45e', '#ffc49a', '#ff9ec8', '#fff0c4', '#ff8a5c', '#ffe08a',
      '#ffb347', '#ffcf73', '#ffa868', '#eef2ff', '#8fe3ff', '#c6a6ff', '#a6f0c4'];
    for (var r = 0; r < 20; r++) {
      for (var c = 0; c < 8; c++) {
        var x = c * 64 + 4, y = r * rh + 3, w = 56, h = rh - 6;
        if (R() < 0.74) {
          var col = pal[Math.floor(R() * pal.length)];
          g.fillStyle = col; g.fillRect(x, y, w, h);
          var gr = g.createRadialGradient(x + w / 2, y + h * 0.4, 2, x + w / 2, y + h * 0.4, w * 0.55);
          gr.addColorStop(0, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = gr; g.fillRect(x, y, w, h);
          var cw = 6 + Math.floor(R() * 8);
          g.fillStyle = 'rgba(70,30,60,0.3)';
          g.fillRect(x, y, cw, h); g.fillRect(x + w - cw, y, cw, h);
          if (R() < 0.25) {
            g.fillStyle = 'rgba(30,45,40,0.5)';
            g.beginPath(); g.arc(x + w - cw - 6, y + h - 4, 5, 0, PI * 2); g.fill();
          }
        } else {
          var gd = g.createLinearGradient(x, y, x + w, y + h);
          gd.addColorStop(0, '#29336a'); gd.addColorStop(1, '#151b3b');
          g.fillStyle = gd; g.fillRect(x, y, w, h);
          g.fillStyle = 'rgba(150,170,230,0.14)'; g.fillRect(x + 8, y, 6, h);
        }
        g.fillStyle = '#121833';
        g.fillRect(x + w / 2 - 1, y, 2, h);
        g.fillRect(x, y, w, 1.5);
      }
    }
    var t = new T.CanvasTexture(cv);
    C.tex.apt = t;
    return t;
  }

  // 3) neon sign atlas + colour swatches + shop front
  var JP = '"Hiragino Kaku Gothic ProN","Hiragino Sans","Noto Sans JP","Yu Gothic","Meiryo",sans-serif';
  function texSigns(T) {
    if (C.tex.signs) return C.tex.signs;
    var cv = mkCanvas(), g = cv.getContext('2d');
    g.fillStyle = '#120a22'; g.fillRect(0, 0, 512, 512);

    function panel(x, y, w, h, bg1, bg2, tube, rad) {
      var gr = g.createLinearGradient(0, y, 0, y + h);
      gr.addColorStop(0, bg1); gr.addColorStop(1, bg2);
      g.fillStyle = gr; rr(g, x + 2, y + 2, w - 4, h - 4, rad); g.fill();
      g.save();
      g.shadowColor = tube; g.shadowBlur = 10; g.strokeStyle = tube; g.lineWidth = 5;
      rr(g, x + 9, y + 9, w - 18, h - 18, Math.max(2, rad - 6)); g.stroke();
      g.shadowBlur = 0; g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1.5;
      rr(g, x + 9, y + 9, w - 18, h - 18, Math.max(2, rad - 6)); g.stroke();
      g.restore();
    }
    function neon(text, cx, cy, size, font, glow, core, maxW) {
      g.save();
      g.font = 'bold ' + size + 'px ' + font;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      var mw = g.measureText(text).width;
      var s = (maxW && mw > maxW) ? maxW / mw : 1;
      g.translate(cx, cy); g.scale(s, 1);
      g.shadowColor = glow; g.shadowBlur = size * 0.3;
      g.strokeStyle = glow; g.lineWidth = size * 0.14; g.strokeText(text, 0, 0);
      g.shadowBlur = size * 0.15; g.fillStyle = core; g.fillText(text, 0, 0);
      g.restore();
    }
    function star(cx, cy, R, col) {
      g.save(); g.shadowColor = col; g.shadowBlur = 10; g.fillStyle = col; g.beginPath();
      for (var i = 0; i < 10; i++) {
        var a = -PI / 2 + i * PI / 5, rad = (i % 2) ? R * 0.45 : R;
        g.lineTo(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      }
      g.closePath(); g.fill(); g.restore();
    }

    // A: ホテル (0,0,512,128)
    panel(0, 0, 512, 128, '#3a1450', '#1c0a2c', '#ff4fd8', 22);
    neon('ホテル', 256, 66, 84, JP, '#ff3fd0', '#ffe8fa', 340);
    star(62, 64, 18, '#ffe14a'); star(450, 64, 18, '#ffe14a');
    // B: ラーメン (0,128,384,96)
    panel(0, 128, 384, 96, '#d0202e', '#86101a', '#ffd23f', 18);
    neon('ラーメン', 192, 178, 62, JP, '#ffb020', '#fff6d0', 320);
    // C: カラオケ vertical (384,128,128,384)
    panel(384, 128, 128, 384, '#0f2a66', '#081638', '#3ff0ff', 20);
    var kc = ['カ', 'ラ', 'オ', 'ケ'];
    for (var i = 0; i < 4; i++) {
      neon(kc[i], 448, 142 + 89 * (i + 0.5), 72, JP, i % 2 ? '#ffe14a' : '#3ff0ff', '#f4ffff', 100);
    }
    // D: BAR (0,224,192,96)
    panel(0, 224, 192, 96, '#2a0f40', '#150822', '#ffb02e', 16);
    neon('BAR', 96, 274, 60, 'Georgia,"Times New Roman",serif', '#ffae2e', '#fff4d8', 150);
    // G: BAR vertical (192,224,64,192)
    panel(192, 224, 64, 192, '#0e3324', '#071a12', '#49ff9a', 12);
    var bl = ['B', 'A', 'R'];
    for (var j = 0; j < 3; j++) {
      neon(bl[j], 224, 238 + 54.7 * (j + 0.5), 44, 'Georgia,"Times New Roman",serif', '#49ff9a', '#eafff3', 48);
    }
    // E: swatches (256,224,128,128) 2 x 4
    var sw = ['#ff4fd8', '#3ff0ff', '#ffe14a', '#49ff9a', '#ff2a2a', '#f4f6ff', '#b26bff', '#ff9a2a'];
    for (var s = 0; s < 8; s++) {
      g.fillStyle = sw[s];
      g.fillRect(256 + (s % 2) * 64, 224 + ((s / 2) | 0) * 32, 64, 32);
    }
    // F: shop front (0,416,384,96)
    var fg = g.createLinearGradient(0, 416, 0, 512);
    fg.addColorStop(0, '#fff2cc'); fg.addColorStop(1, '#ffbf6a');
    g.fillStyle = fg; g.fillRect(0, 416, 384, 96);
    g.fillStyle = '#8a1826';
    for (var n = 0; n < 12; n++) g.fillRect(n * 32 + 2, 416, 28, 20);
    g.save(); g.shadowColor = '#fff6d8'; g.shadowBlur = 8; g.fillStyle = '#fffbe8';
    for (var l = 0; l < 6; l++) { g.beginPath(); g.arc(32 + 64 * l, 446, 6, 0, PI * 2); g.fill(); }
    g.restore();
    g.fillStyle = 'rgba(70,40,40,0.55)';
    var heads = [60, 110, 200, 250, 330];
    for (var hh = 0; hh < heads.length; hh++) {
      g.beginPath(); g.arc(heads[hh], 474, 7, 0, PI * 2); g.fill();
      g.fillRect(heads[hh] - 9, 480, 18, 8);
    }
    g.fillStyle = '#c98a52'; g.fillRect(0, 484, 384, 4);
    g.fillStyle = '#5a3524'; g.fillRect(0, 488, 384, 24);
    g.fillStyle = '#2a1f2a';
    for (var m = 0; m <= 4; m++) g.fillRect(m * 96 - 2, 416, 4, 96);

    var t = new T.CanvasTexture(cv);
    C.tex.signs = t;
    return t;
  }

  function aUV(px, py, pw, ph) {
    var e = 1.5;
    return [(px + e) / 512, 1 - (py + ph - e) / 512, (px + pw - e) / 512, 1 - (py + e) / 512];
  }
  var SG = {
    A: aUV(0, 0, 512, 128), B: aUV(0, 128, 384, 96), C: aUV(384, 128, 128, 384),
    D: aUV(0, 224, 192, 96), G: aUV(192, 224, 64, 192), F: aUV(0, 416, 384, 96)
  };
  function swUV(k) {
    return [(256 + (k % 2) * 64 + 32) / 512, 1 - (224 + ((k / 2) | 0) * 32 + 16) / 512];
  }
  function officeUV(c0, nc, r0, nr) {
    return [c0 / 16, 1 - (r0 + nr) / 32, (c0 + nc) / 16, 1 - r0 / 32];
  }
  function LOBBY(nc) { return [0, 0.004, nc / 16, 0.058]; }

  /* ---------------- materials ---------------- */

  function phong(T, key, color, extra) {
    if (!C.mat[key]) {
      var p = { color: color, specular: 0x1b1e2c, shininess: 28 };
      if (extra) for (var k in extra) p[k] = extra[k];
      C.mat[key] = new T.MeshPhongMaterial(p);
    }
    return C.mat[key];
  }
  function basic(T, key, params) {
    if (!C.mat[key]) C.mat[key] = new T.MeshBasicMaterial(params);
    return C.mat[key];
  }

  /* ---------------- geometry helpers ---------------- */

  function remapUV(g, r) {
    var uv = g.attributes.uv;
    for (var i = 0; i < uv.count; i++) {
      uv.setXY(i, r[0] + uv.getX(i) * (r[2] - r[0]), r[1] + uv.getY(i) * (r[3] - r[1]));
    }
    uv.needsUpdate = true;
    return g;
  }
  function pointUV(g, p) {
    var uv = g.attributes.uv;
    for (var i = 0; i < uv.count; i++) uv.setXY(i, p[0], p[1]);
    uv.needsUpdate = true;
    return g;
  }
  function put(g, x, y, z, ry) {
    g.translate(x, y, z);
    if (ry) g.rotateY(ry);
    return g;
  }
  function plane(T, w, h, uvr) {
    var g = new T.PlaneGeometry(w, h);
    if (uvr) remapUV(g, uvr);
    return g;
  }
  function box(T, w, h, d) { return new T.BoxGeometry(w, h, d); }
  function cyl(T, rt, rb, h, seg, open) { return new T.CylinderGeometry(rt, rb, h, seg, 1, !!open); }
  function lamp(T, r, x, y, z) { var g = new T.SphereGeometry(r, 6, 3); g.translate(x, y, z); return g; }

  // rounded-corner prism (footprint w x d, height h, base at y=0), smooth corner normals,
  // optional chamfered top edge (bev) and bottom cap
  function rprism(T, w, d, h, r, seg, bev, bottom) {
    var hw = w / 2, hd = d / 2;
    r = Math.max(0.05, Math.min(r, hw - 0.05, hd - 0.05));
    bev = Math.max(0, Math.min(bev || 0, r * 0.8, h * 0.45));
    function ring(inset) {
      var pts = [], sg = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
      for (var k = 0; k < 4; k++) {
        var cx = sg[k][0] * (hw - r), cz = sg[k][1] * (hd - r);
        for (var s = 0; s <= seg; s++) {
          var an = (k + s / seg) * PI / 2, ca = Math.cos(an), sa = Math.sin(an);
          pts.push([cx + (r - inset) * ca, cz + (r - inset) * sa, ca, sa]);
        }
      }
      return pts;
    }
    var o = ring(0), t = bev > 0 ? ring(bev) : o, n = o.length, y1 = h - bev;
    var pos = [], nor = [], s2 = Math.SQRT1_2;
    function V(x, y, z, nx, ny, nz) { pos.push(x, y, z); nor.push(nx, ny, nz); }
    for (var i = 0; i < n; i++) {
      var j = (i + 1) % n, a = o[i], b = o[j], ta = t[i], tb = t[j];
      V(a[0], 0, a[1], a[2], 0, a[3]); V(b[0], y1, b[1], b[2], 0, b[3]); V(b[0], 0, b[1], b[2], 0, b[3]);
      V(a[0], 0, a[1], a[2], 0, a[3]); V(a[0], y1, a[1], a[2], 0, a[3]); V(b[0], y1, b[1], b[2], 0, b[3]);
      if (bev > 0) {
        V(a[0], y1, a[1], a[2] * s2, s2, a[3] * s2); V(tb[0], h, tb[1], b[2] * s2, s2, b[3] * s2); V(b[0], y1, b[1], b[2] * s2, s2, b[3] * s2);
        V(a[0], y1, a[1], a[2] * s2, s2, a[3] * s2); V(ta[0], h, ta[1], a[2] * s2, s2, a[3] * s2); V(tb[0], h, tb[1], b[2] * s2, s2, b[3] * s2);
      }
      V(0, h, 0, 0, 1, 0); V(tb[0], h, tb[1], 0, 1, 0); V(ta[0], h, ta[1], 0, 1, 0);
      if (bottom) { V(0, 0, 0, 0, -1, 0); V(a[0], 0, a[1], 0, -1, 0); V(b[0], 0, b[1], 0, -1, 0); }
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2));
    return g;
  }

  // thin light lines along the 4 straight edges of a rounded block (at height y)
  function edgeLines(T, w, d, y, r) {
    var t = 0.5, out = [];
    out.push(put(box(T, w - 2 * r, t, t), 0, y, d / 2 + 0.05));
    out.push(put(box(T, w - 2 * r, t, t), 0, y, -(d / 2 + 0.05)));
    out.push(put(box(T, t, t, d - 2 * r), w / 2 + 0.05, y, 0));
    out.push(put(box(T, t, t, d - 2 * r), -(w / 2 + 0.05), y, 0));
    return out;
  }
  // vertical light lines on the 4 rounded corners
  function cornerLines(T, w, d, r, y0, y1) {
    var out = [], h = y1 - y0;
    var ox = w / 2 - r + r * 0.7071 + 0.1, oz = d / 2 - r + r * 0.7071 + 0.1;
    var sg = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    for (var k = 0; k < 4; k++) {
      var g = box(T, 0.5, h, 0.5);
      g.rotateY(PI / 4);
      g.translate(sg[k][0] * ox, (y0 + y1) / 2, sg[k][1] * oz);
      out.push(g);
    }
    return out;
  }

  function beam(T, a, b, r1, r2, seg) {
    var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    var len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.001;
    var g = new T.CylinderGeometry(r2, r1, len, seg, 1, true);
    var q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx / len, dy / len, dz / len));
    var m = new T.Matrix4().compose(
      new T.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new T.Vector3(1, 1, 1));
    g.applyMatrix4(m);
    return g;
  }

  function mergeGeos(T, list) {
    var arr = [], total = 0, i;
    for (i = 0; i < list.length; i++) {
      var g = list[i];
      if (g.index) { var ng = g.toNonIndexed(); g.dispose(); g = ng; }
      if (!g.attributes.normal) g.computeVertexNormals();
      arr.push(g);
      total += g.attributes.position.count;
    }
    var P = new Float32Array(total * 3), N = new Float32Array(total * 3), U = new Float32Array(total * 2), o = 0;
    for (i = 0; i < arr.length; i++) {
      var a = arr[i], c = a.attributes.position.count;
      P.set(a.attributes.position.array, o * 3);
      N.set(a.attributes.normal.array, o * 3);
      if (a.attributes.uv) U.set(a.attributes.uv.array, o * 2);
      o += c;
      a.dispose();
    }
    var out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(P, 3));
    out.setAttribute('normal', new T.BufferAttribute(N, 3));
    out.setAttribute('uv', new T.BufferAttribute(U, 2));
    out.computeBoundingBox();
    out.computeBoundingSphere();
    return out;
  }

  function model(name, matFn, buildFn) {
    return function (THREE) {
      var T = THREE;
      cache(T);
      var mats = matFn(T);
      var geos = C.geo[name];
      if (!geos) {
        var parts = {};
        var add = function (k, g) { (parts[k] = parts[k] || []).push(g); return g; };
        buildFn(T, add);
        geos = {};
        for (var k in parts) geos[k] = mergeGeos(T, parts[k]);
        C.geo[name] = geos;
      }
      var grp = new T.Group();
      grp.name = name;
      for (var key in geos) {
        var mesh = new T.Mesh(geos[key], mats[key]);
        mesh.name = name + '_' + key;
        if (mats[key].isMeshPhongMaterial) { mesh.castShadow = true; mesh.receiveShadow = true; }
        grp.add(mesh);
      }
      return grp;
    };
  }

  /* ================= night_tower (54 x 54 x 170) ================= */
  window.MODELS.night_tower = model('night_tower', function (T) {
    return {
      wall: phong(T, 'tw_wall', 0x34416f),
      trim: phong(T, 'tw_trim', 0x27325f),
      metal: phong(T, 'metal', 0x7c86ad),
      win: basic(T, 'win_office', { map: texOffice(T) }),
      line: basic(T, 'line_cyan', { color: 0x8af0ff }),
      red: basic(T, 'red_light', { color: 0xff2b3b })
    };
  }, function (T, add) {
    var f, k, sg = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    // lobby base
    add('trim', rprism(T, 52, 52, 12, 6, 3, 0, false));
    for (f = 0; f < 4; f++) add('win', put(plane(T, 40, 8, LOBBY(12)), 0, 5, 26.25, FACE[f]));
    add('trim', put(rprism(T, 54, 54, 1.6, 6, 3, 0.5, true), 0, 12, 0));
    // main shaft
    add('wall', put(rprism(T, 46, 46, 114.6, 5, 3, 0, false), 0, 13.4, 0));
    var offs = [0, 5, 9, 13];
    for (f = 0; f < 4; f++) {
      add('win', put(plane(T, 36, 112, officeUV(offs[f], 11, 0, 30)), 0, 70.5, 23.25, FACE[f]));
      add('trim', put(box(T, 1.4, 112, 1.2), 0, 70.5, 23.4, FACE[f]));
    }
    cornerLines(T, 46, 46, 5, 13.6, 128).forEach(function (g) { add('line', g); });
    add('trim', put(rprism(T, 50, 50, 1.6, 5.5, 3, 0.5, true), 0, 128, 0));
    // setback tier
    add('wall', put(rprism(T, 38, 38, 22, 4, 3, 0, false), 0, 129.4, 0));
    var o2 = [[2, 3], [7, 10], [11, 17], [4, 22]];
    for (f = 0; f < 4; f++) add('win', put(plane(T, 30, 19, officeUV(o2[f][0], 9, o2[f][1], 5)), 0, 140.7, 19.25, FACE[f]));
    // crown
    add('trim', put(rprism(T, 34, 34, 7, 4.5, 3, 1.2, false), 0, 151.2, 0));
    for (f = 0; f < 4; f++) add('line', put(plane(T, 22, 1.6), 0, 154.4, 17.25, FACE[f]));
    // edge light lines
    edgeLines(T, 54, 54, 12.8, 6).concat(edgeLines(T, 50, 50, 128.8, 5.5), edgeLines(T, 38, 38, 150.9, 4))
      .forEach(function (g) { add('line', g); });
    // rooftop
    add('metal', put(box(T, 8, 3, 6), -7, 159.7, 5));
    add('metal', put(box(T, 6, 2.4, 7), 7, 159.4, -6));
    add('metal', put(cyl(T, 0.35, 0.7, 10, 6), 0, 163.2, 0));
    add('red', lamp(T, 0.9, 0, 169.1, 0));
    for (k = 0; k < 4; k++) {
      add('red', lamp(T, 0.7, sg[k][0] * 13, 158.9, sg[k][1] * 13));
      add('red', lamp(T, 0.7, sg[k][0] * 21, 130.3, sg[k][1] * 21));
    }
  });

  /* ================= night_apartment (62 x 50 x 110) ================= */
  window.MODELS.night_apartment = model('night_apartment', function (T) {
    return {
      wall: phong(T, 'ap_wall', 0x2d3864),
      balc: phong(T, 'ap_balc', 0x3d4a7c),
      win2: basic(T, 'win_apt', { map: texApt(T) }),
      win: basic(T, 'win_office', { map: texOffice(T) }),
      line: basic(T, 'line_cyan', { color: 0x8af0ff }),
      red: basic(T, 'red_light', { color: 0xff2b3b })
    };
  }, function (T, add) {
    var i, k, fi, sg = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    add('wall', rprism(T, 56, 44, 103.2, 3, 3, 0, false));
    add('balc', put(rprism(T, 58, 50, 1.6, 3, 3, 0.5, true), 0, 103, 0));
    add('wall', put(rprism(T, 18, 10, 4.2, 1.5, 2, 0, false), 0, 104.4, -2));
    // side stair / elevator cores
    add('balc', put(rprism(T, 5, 16, 107, 1.5, 2, 0, false), 28.5, 0, 0));
    add('balc', put(rprism(T, 5, 16, 107, 1.5, 2, 0, false), -28.5, 0, 0));
    add('win', put(plane(T, 3, 92, officeUV(1, 1, 0, 23)), 0, 54, 31.25, FACE[1]));
    add('win', put(plane(T, 3, 92, officeUV(6, 1, 4, 23)), 0, 54, 31.25, FACE[3]));
    // side windows
    var sc = [[0, 0], [4, 6], [8, 10], [12, 3]], n = 0;
    [1, 3].forEach(function (f) {
      [-14, 14].forEach(function (a) {
        add('win', put(plane(T, 9, 96, officeUV(sc[n][0], 3, sc[n][1], 20)), a, 55, 28.25, FACE[f]));
        n++;
      });
    });
    // front / back room lights
    add('win2', put(plane(T, 52, 96, [0, 0, 0.5, 1]), 0, 55, 22.25, FACE[0]));
    add('win2', put(plane(T, 52, 96, [0.5, 0, 1, 1]), 0, 55, 22.25, FACE[2]));
    for (fi = 0; fi < 4; fi += 2) {
      add('win', put(plane(T, 20, 5.4, LOBBY(10)), 0, 3.2, 22.25, FACE[fi]));
      add('balc', put(box(T, 16, 0.6, 3), 0, 6, 23.5, FACE[fi]));
      for (i = 0; i < 20; i++) {
        var fy = 7 + 4.8 * i;
        add('balc', put(box(T, 52, 1.3, 3.4), 0, fy + 0.65, 23.3, FACE[fi]));
      }
      add('balc', put(box(T, 2, 96.4, 4), 27, 55.2, 23, FACE[fi]));
      add('balc', put(box(T, 2, 96.4, 4), -27, 55.2, 23, FACE[fi]));
      [-13, 0, 13].forEach(function (x) { add('balc', put(box(T, 0.8, 96, 3.4), x, 55, 23.3, FACE[fi])); });
    }
    // light lines
    edgeLines(T, 58, 50, 103.8, 3).forEach(function (g) { add('line', g); });
    for (k = 0; k < 4; k++) add('line', put(box(T, 0.5, 96, 0.5), sg[k][0] * 28.1, 55, sg[k][1] * 25.1));
    // aviation lights
    add('red', lamp(T, 0.7, 0, 109.3, -2));
    for (k = 0; k < 4; k++) add('red', lamp(T, 0.6, sg[k][0] * 27, 105.2, sg[k][1] * 23));
  });

  /* ================= night_neon (52 x 50 x 90) ================= */
  window.MODELS.night_neon = model('night_neon', function (T) {
    return {
      wall: phong(T, 'ne_wall', 0x2f3866),
      trim: phong(T, 'ne_trim', 0x222a4e),
      accent: phong(T, 'ne_accent', 0xc4404e),
      win: basic(T, 'win_office', { map: texOffice(T) }),
      sign: basic(T, 'sign_atlas', { map: texSigns(T) })
    };
  }, function (T, add) {
    var k, sg = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    function swAdd(g, c) { add('sign', pointUV(g, swUV(c))); }
    function signFlat(region, w, h, a, y, d, face) {
      add('trim', put(box(T, w + 0.6, h + 0.6, 0.6), a, y, d + 0.3, face));
      add('sign', put(plane(T, w, h, region), a, y, d + 0.85, face));
    }
    function blade(region, x, y, col) {
      add('trim', put(box(T, 1, 20, 7.2), x, y, 21.4));
      var g1 = plane(T, 6.4, 19.2, region); g1.rotateY(PI / 2); g1.translate(x + 0.75, y, 21.6); add('sign', g1);
      var g2 = plane(T, 6.4, 19.2, region); g2.rotateY(-PI / 2); g2.translate(x - 0.75, y, 21.6); add('sign', g2);
      swAdd(put(box(T, 1.3, 0.4, 7.2), x, y + 10.1, 21.4), col);
      swAdd(put(box(T, 1.3, 0.4, 7.2), x, y - 10.1, 21.4), col);
      swAdd(put(box(T, 1.3, 20.6, 0.4), x, y, 24.85), col);
    }
    // body
    add('wall', rprism(T, 44, 36, 80.2, 2.5, 3, 0, false));
    add('trim', put(rprism(T, 46, 38, 1.6, 3, 3, 0.5, true), 0, 80, 0));
    // windows
    add('win', put(plane(T, 39, 66, officeUV(2, 8, 4, 11)), 0, 46, 18.25, FACE[0]));
    add('win', put(plane(T, 39, 66, officeUV(9, 8, 15, 11)), 0, 46, 18.25, FACE[2]));
    add('win', put(plane(T, 31, 66, officeUV(5, 6, 9, 11)), 0, 46, 22.25, FACE[1]));
    add('win', put(plane(T, 31, 66, officeUV(12, 6, 19, 11)), 0, 46, 22.25, FACE[3]));
    // ground floor shops
    add('sign', put(plane(T, 30, 5.6, SG.F), 0, 3.2, 18.25, FACE[0]));
    add('sign', put(plane(T, 20, 5.6, SG.F), 0, 3.2, 18.25, FACE[2]));
    add('win', put(plane(T, 24, 5.6, LOBBY(10)), 0, 3.2, 22.25, FACE[1]));
    add('win', put(plane(T, 24, 5.6, LOBBY(10)), 0, 3.2, 22.25, FACE[3]));
    var aw = box(T, 32, 0.5, 4); aw.rotateX(0.35); add('accent', put(aw, 0, 6.6, 19.9, FACE[0]));
    var aw2 = box(T, 22, 0.5, 3); aw2.rotateX(0.35); add('accent', put(aw2, 0, 6.6, 19.45, FACE[2]));
    // signs
    signFlat(SG.B, 16, 4, 0, 9.6, 18, FACE[0]);     // ラーメン
    signFlat(SG.D, 12, 6, 8, 21, 18, FACE[0]);      // BAR
    signFlat(SG.C, 8, 24, 6, 52, 22, FACE[1]);      // カラオケ
    signFlat(SG.G, 6, 18, -8, 32, 22, FACE[3]);     // BAR (vertical)
    signFlat(SG.B, 14, 3.5, 4, 9.5, 22, FACE[3]);   // ラーメン
    signFlat(SG.D, 10, 5, -10, 60, 18, FACE[2]);    // BAR
    blade(SG.C, -19, 36, 1);
    blade(SG.G, 19, 32, 3);
    // rooftop billboard ホテル
    var fr = rprism(T, 30, 7.6, 1.2, 1, 2, 0, true);
    fr.rotateX(PI / 2); fr.translate(0, 86, -2.6);
    add('trim', fr);
    add('sign', put(plane(T, 28.8, 7.2, SG.A), 0, 86, -1.15));
    var bb = plane(T, 28.8, 7.2, SG.A); bb.rotateY(PI); bb.translate(0, 86, -2.85); add('sign', bb);
    add('trim', put(box(T, 1, 1, 1), 10, 82, -2));
    add('trim', put(box(T, 1, 1, 1), -10, 82, -2));
    swAdd(lamp(T, 0.5, 15.1, 89.5, -2), 4);
    swAdd(lamp(T, 0.5, -15.1, 89.5, -2), 4);
    for (k = 0; k < 4; k++) swAdd(lamp(T, 0.6, sg[k][0] * 21, 82.2, sg[k][1] * 17), 4);
    add('trim', put(cyl(T, 2, 2, 3, 8), 14, 83.1, 11));
    add('wall', put(rprism(T, 8, 6, 3.6, 1, 2, 0.3, false), -13, 81.5, 11));
    // neon lines
    var cl = cornerLines(T, 44, 36, 2.5, 7, 80);
    for (k = 0; k < 4; k++) swAdd(cl[k], k % 2 ? 1 : 0);
    edgeLines(T, 44, 36, 12.6, 2.5).forEach(function (g) { swAdd(g, 2); });
    edgeLines(T, 46, 38, 80.8, 3).forEach(function (g) { swAdd(g, 6); });
    // AC units on back
    [30, 42, 54].forEach(function (y) { add('trim', put(box(T, 3, 2, 1.6), 12, y, 18.8, FACE[2])); });
  });

  /* ================= night_tokyo (base 70, height 260) ================= */
  window.MODELS.night_tokyo = model('night_tokyo', function (T) {
    return {
      red: phong(T, 'tk_red', 0xe24a2c, { emissive: 0x6e1a0c, side: T.DoubleSide }),
      white: phong(T, 'tk_white', 0xc6cad8, { emissive: 0x3c3c48, side: T.DoubleSide }),
      deck: phong(T, 'tk_deck', 0x2c3762),
      win: basic(T, 'win_office', { map: texOffice(T) }),
      light: basic(T, 'red_light', { color: 0xff2b3b }),
      lineW: basic(T, 'line_white', { color: 0xfff1cf })
    };
  }, function (T, add) {
    var H = [0, 25, 50, 75, 100, 130, 160, 185, 205];
    var CS = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
    function W(h) { var t = 1 - h / 215; return 2.2 + 30.8 * t * t; }
    function P(k, i) { var w = W(H[i]); return [CS[k][0] * w, H[i], CS[k][1] * w]; }
    function LR(h) { return 1.9 - 1.3 * h / 205; }
    var i, k, f;
    // legs
    for (k = 0; k < 4; k++) for (i = 0; i < 8; i++) add('red', beam(T, P(k, i), P(k, i + 1), LR(H[i]), LR(H[i + 1]), 4));
    // white rings
    [1, 2, 3, 5, 7].forEach(function (li) {
      var rr2 = 0.6 - 0.25 * H[li] / 205;
      for (var q = 0; q < 4; q++) add('white', beam(T, P(q, li), P((q + 1) % 4, li), rr2, rr2, 3));
    });
    // braces
    for (i = 0; i < 8; i++) {
      var rd = 0.45 - 0.2 * H[i] / 205;
      for (k = 0; k < 4; k++) {
        var a = k, b = (k + 1) % 4;
        if (i < 4) {
          add('red', beam(T, P(a, i), P(b, i + 1), rd, rd, 3));
          add('red', beam(T, P(b, i), P(a, i + 1), rd, rd, 3));
        } else if (i % 2 === 0) {
          add('red', beam(T, P(a, i), P(b, i + 1), rd, rd, 3));
        } else {
          add('red', beam(T, P(b, i), P(a, i + 1), rd, rd, 3));
        }
      }
    }
    // main deck
    add('deck', put(cyl(T, 19, 17, 2, 8), 0, 97, 0));
    add('win', put(remapUV(cyl(T, 18.3, 18.3, 5.5, 8, true), officeUV(0, 32, 6, 1)), 0, 100.75, 0));
    add('white', put(cyl(T, 19, 19, 1, 8), 0, 104, 0));
    add('win', put(remapUV(cyl(T, 16.5, 16.5, 4, 8, true), officeUV(3, 28, 12, 1)), 0, 106.5, 0));
    add('deck', put(cyl(T, 12, 17.2, 2, 8), 0, 109.5, 0));
    // upper deck
    add('deck', put(cyl(T, 8.5, 7, 1.5, 8), 0, 157.75, 0));
    add('win', put(remapUV(cyl(T, 8, 8, 3.5, 8, true), officeUV(1, 14, 20, 1)), 0, 160.25, 0));
    add('deck', put(cyl(T, 6, 8.6, 1.5, 8), 0, 162.75, 0));
    // top platform + antenna mast
    add('white', put(cyl(T, 3.2, 4, 2, 8), 0, 205, 0));
    add('white', put(cyl(T, 1.3, 1.7, 19, 6, true), 0, 215.5, 0));
    add('red', put(cyl(T, 0.9, 1.3, 17, 6, true), 0, 233.5, 0));
    add('white', put(cyl(T, 0.5, 0.9, 14, 6, true), 0, 249, 0));
    add('red', put(cyl(T, 0.22, 0.5, 2.2, 6, true), 0, 257.1, 0));
    // aviation lights
    var top = new T.OctahedronGeometry(1, 0); top.translate(0, 259, 0); add('light', top);
    var ax = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (k = 0; k < 4; k++) {
      var l1 = new T.OctahedronGeometry(0.7, 0); l1.translate(ax[k][0] * 11, 111, ax[k][1] * 11); add('light', l1);
      var l2 = new T.OctahedronGeometry(0.6, 0); l2.translate(ax[k][0] * 4.5, 164, ax[k][1] * 4.5); add('light', l2);
    }
    for (k = 0; k < 2; k++) {
      var l3 = new T.OctahedronGeometry(0.6, 0); l3.translate(ax[k][0] * 3, 206.5, 0); add('light', l3);
    }
    // podium
    add('deck', rprism(T, 44, 44, 8, 5, 2, 0.6, false));
    for (f = 0; f < 4; f++) add('win', put(plane(T, 34, 5, LOBBY(12)), 0, 3.6, 22.25, FACE[f]));
    edgeLines(T, 44, 44, 6.9, 5).forEach(function (g) { add('lineW', g); });
  });
})();
