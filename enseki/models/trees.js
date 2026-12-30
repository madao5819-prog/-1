window.MODELS = window.MODELS || {};
(function () {
  'use strict';
  var MODELS = window.MODELS;
  var CACHE = { T: null, mats: null };

  /* ---------------- small utils ---------------- */
  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hx(h) { return [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255]; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function sstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function lerp3(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function hash3(x, y, z) {
    var h = Math.sin(Math.round(x * 20) * 12.9898 + Math.round(y * 20) * 78.233 + Math.round(z * 20) * 37.719) * 43758.5453;
    return h - Math.floor(h);
  }
  function noise3(x, y, z, s) {
    return (Math.sin(x * 1.9 + s * 1.3 + Math.sin(z * 1.4 + s)) * Math.cos(y * 1.7 - s * 0.7) +
      0.6 * Math.sin(y * 2.6 + z * 1.8 + s * 2.1) +
      0.5 * Math.cos(z * 2.2 - x * 2.4 + s * 0.4)) / 2.1;
  }

  /* ---------------- canvas textures (3 total, shared) ---------------- */
  function rgb(r, g, b) {
    return 'rgb(' + clamp(Math.round(r), 0, 255) + ',' + clamp(Math.round(g), 0, 255) + ',' + clamp(Math.round(b), 0, 255) + ')';
  }
  function gray(l) { return rgb(l, l, l); }
  function wrapPts(x, y, w, h, m, wrapY) {
    var xs = [x], ys = [y], out = [], i, j;
    if (x < m) xs.push(x + w);
    if (x > w - m) xs.push(x - w);
    if (wrapY) { if (y < m) ys.push(y + h); if (y > h - m) ys.push(y - h); }
    for (i = 0; i < xs.length; i++) for (j = 0; j < ys.length; j++) out.push([xs[i], ys[j]]);
    return out;
  }
  function ell(g, x, y, rx, ry, rot) { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fill(); }
  function rrect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }

  // leaf grains (grayscale, multiplied by vertex colours)
  function drawLeaf(g) {
    var r = rng(101), i, k, P;
    g.fillStyle = gray(168); g.fillRect(0, 0, 256, 256);
    for (i = 0; i < 900; i++) {
      var x = r() * 256, y = r() * 256, rx = 4 + r() * 6, ry = rx * (0.45 + r() * 0.2), rot = r() * Math.PI, l = 186 + r() * 66;
      P = wrapPts(x, y, 256, 256, 14, true);
      for (k = 0; k < P.length; k++) {
        g.fillStyle = gray(l);
        ell(g, P[k][0], P[k][1], rx, ry, rot);
        g.fillStyle = gray(l + 18);
        ell(g, P[k][0] - Math.cos(rot) * rx * 0.2, P[k][1] - Math.sin(rot) * rx * 0.2 - ry * 0.15, rx * 0.55, ry * 0.45, rot);
      }
    }
  }

  // top half: bark streaks / bottom half: palm trunk node
  function drawBark(g) {
    var r = rng(202), i, k, x, w, l, y, ry, rw;
    g.save(); g.beginPath(); g.rect(0, 0, 256, 128); g.clip();
    g.fillStyle = gray(205); g.fillRect(0, 0, 256, 128);
    for (i = 0; i < 90; i++) {
      x = r() * 256; w = 1 + r() * 4; l = 150 + r() * 95;
      g.fillStyle = gray(l); g.fillRect(x, 0, w, 128);
      if (x + w > 256) g.fillRect(x - 256, 0, w, 128);
    }
    for (i = 0; i < 46; i++) {
      x = r() * 256; y = r() * 128; ry = 5 + r() * 14; rw = 1 + r() * 1.3; l = 110 + r() * 40;
      g.fillStyle = gray(l);
      ell(g, x, y, rw, ry, 0);
      if (x < 4) ell(g, x + 256, y, rw, ry, 0);
      if (x > 252) ell(g, x - 256, y, rw, ry, 0);
    }
    g.restore();

    g.save(); g.beginPath(); g.rect(0, 128, 256, 128); g.clip();
    var gr = g.createLinearGradient(0, 128, 0, 256);
    gr.addColorStop(0, gray(238)); gr.addColorStop(0.6, gray(205)); gr.addColorStop(1, gray(160));
    g.fillStyle = gr; g.fillRect(0, 128, 256, 128);
    g.lineWidth = 3;
    for (i = 0; i < 28; i++) {
      x = r() * 256; l = 150 + r() * 50; g.strokeStyle = gray(l);
      for (k = -1; k <= 1; k++) {
        var bx = x + k * 256;
        g.beginPath(); g.moveTo(bx, 146); g.lineTo(bx + 30, 232); g.stroke();
        g.beginPath(); g.moveTo(bx, 146); g.lineTo(bx - 30, 232); g.stroke();
      }
    }
    g.fillStyle = gray(244); g.fillRect(0, 132, 256, 10);
    g.fillStyle = gray(118); g.fillRect(0, 232, 256, 18);
    g.restore();
  }

  // top half: bricks / bottom half: soil
  function drawGround(g) {
    var r = rng(303), i, k, w, row, P;
    g.fillStyle = rgb(224, 212, 194); g.fillRect(0, 0, 256, 256);
    for (row = 0; row < 4; row++) {
      var off = (row % 2) * 64, y = row * 64;
      for (k = 0; k < 2; k++) {
        var cr = 168 + r() * 38, cg = 82 + r() * 24, cb = 58 + r() * 16;
        for (w = -1; w <= 1; w++) {
          var x = k * 128 + off + w * 256;
          g.fillStyle = rgb(cr, cg, cb); rrect(g, x + 4, y + 4, 120, 56, 12); g.fill();
          g.fillStyle = rgb(cr + 28, cg + 22, cb + 16); rrect(g, x + 10, y + 8, 108, 12, 6); g.fill();
          g.fillStyle = rgb(cr - 24, cg - 16, cb - 10); rrect(g, x + 10, y + 46, 108, 10, 5); g.fill();
        }
      }
    }
    for (i = 0; i < 260; i++) {
      g.fillStyle = r() < 0.5 ? 'rgba(90,40,25,0.22)' : 'rgba(255,230,200,0.18)';
      g.fillRect(r() * 250, r() * 250, 2 + r() * 2, 2);
    }
    g.fillStyle = rgb(112, 80, 55); g.fillRect(0, 256, 256, 256);
    for (i = 0; i < 900; i++) {
      var sx = r() * 256, sy = 260 + r() * 248, s = 1 + r() * 2.6, t = r();
      g.fillStyle = t < 0.45 ? rgb(84 + r() * 14, 58, 40) : (t < 0.9 ? rgb(140 + r() * 20, 104, 72) : rgb(170, 150, 120));
      P = wrapPts(sx, sy, 256, 512, 4, false);
      for (k = 0; k < P.length; k++) { g.beginPath(); g.arc(P[k][0], P[k][1], s, 0, Math.PI * 2); g.fill(); }
    }
  }

  function makeTex(T, w, h, draw) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var g = c.getContext('2d');
    if (g) draw(g);
    var t = new T.CanvasTexture(c);
    t.wrapS = T.RepeatWrapping;
    t.wrapT = T.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  }

  function mats(T) {
    if (CACHE.T !== T || !CACHE.mats) {
      var leaf = makeTex(T, 256, 256, drawLeaf);
      var bark = makeTex(T, 256, 256, drawBark);
      var ground = makeTex(T, 256, 512, drawGround);
      CACHE.T = T;
      CACHE.mats = {
        leaf: new T.MeshLambertMaterial({ map: leaf, vertexColors: true }),
        leaf2: new T.MeshLambertMaterial({ map: leaf, vertexColors: true, side: T.DoubleSide }),
        bark: new T.MeshLambertMaterial({ map: bark, vertexColors: true }),
        ground: new T.MeshPhongMaterial({ map: ground, shininess: 12, specular: 0x141414 }),
        flower: new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
        nut: new T.MeshPhongMaterial({ color: 0x7c5632, shininess: 36, specular: 0x1e1e1e })
      };
    }
    return CACHE.mats;
  }

  /* ---------------- geometry helpers ---------------- */
  function v2(T, arr) { return arr.map(function (q) { return new T.Vector2(q[0], q[1]); }); }

  function smoothN(g) {
    g.computeVertexNormals();
    var p = g.attributes.position, n = g.attributes.normal, map = {}, keys = new Array(p.count), i, k, a, l;
    for (i = 0; i < p.count; i++) {
      k = Math.round(p.getX(i) * 1000) + '|' + Math.round(p.getY(i) * 1000) + '|' + Math.round(p.getZ(i) * 1000);
      keys[i] = k;
      a = map[k];
      if (!a) { a = [0, 0, 0]; map[k] = a; }
      a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i);
    }
    for (i = 0; i < p.count; i++) {
      a = map[keys[i]];
      l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
      if (l > 1e-8) n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); else n.setXYZ(i, 0, 1, 0);
    }
    n.needsUpdate = true;
  }

  function boxUV(T, g, s) {
    if (g.index) g = g.toNonIndexed();
    var p = g.attributes.position, n = p.count, uv = new Float32Array(n * 2), i, k;
    for (i = 0; i + 2 < n; i += 3) {
      var ax = p.getX(i), ay = p.getY(i), az = p.getZ(i);
      var bx = p.getX(i + 1) - ax, by = p.getY(i + 1) - ay, bz = p.getZ(i + 1) - az;
      var cx = p.getX(i + 2) - ax, cy = p.getY(i + 2) - ay, cz = p.getZ(i + 2) - az;
      var nx = Math.abs(by * cz - bz * cy), ny = Math.abs(bz * cx - bx * cz), nz = Math.abs(bx * cy - by * cx);
      for (k = 0; k < 3; k++) {
        var j = i + k, x = p.getX(j), y = p.getY(j), z = p.getZ(j), u, v;
        if (ny >= nx && ny >= nz) { u = x; v = z; } else if (nx >= nz) { u = z; v = y; } else { u = x; v = y; }
        uv[j * 2] = u * s; uv[j * 2 + 1] = v * s;
      }
    }
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    return g;
  }

  function remapUV(g, uRep, v0, v1) {
    var uv = g.attributes.uv, i;
    for (i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uRep, v0 + uv.getY(i) * (v1 - v0));
    uv.needsUpdate = true;
  }

  // vertex colours: stepped palette (dark bottom -> bright top)
  function paint(T, g, pal, tf, jit, ao) {
    var P = pal.map(function (c) { return typeof c === 'number' ? hx(c) : c; });
    var p = g.attributes.position, nr = g.attributes.normal, n = p.count, c = new Float32Array(n * 3), m = P.length - 1, i;
    for (i = 0; i < n; i++) {
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i), ny = nr ? nr.getY(i) : 1;
      var t = clamp(tf(x, y, z, ny), 0, 1) * m;
      var k = Math.min(m - 1, Math.floor(t)), f = sstep(0.2, 0.8, t - k);
      var a = P[k], b = P[k + 1];
      var sh = (1 + (hash3(x, y, z) - 0.5) * jit) * (1 - ao * clamp(-ny, 0, 1));
      c[i * 3] = clamp((a[0] + (b[0] - a[0]) * f) * sh, 0, 1);
      c[i * 3 + 1] = clamp((a[1] + (b[1] - a[1]) * f) * sh, 0, 1);
      c[i * 3 + 2] = clamp((a[2] + (b[2] - a[2]) * f) * sh, 0, 1);
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3));
    return g;
  }

  function merge(T, list) {
    var nv = 0, ni = 0, hasC = false, i, j, g;
    for (i = 0; i < list.length; i++) {
      g = list[i];
      nv += g.attributes.position.count;
      ni += g.index ? g.index.count : g.attributes.position.count;
      if (g.attributes.color) hasC = true;
    }
    var P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), Cc = hasC ? new Float32Array(nv * 3) : null;
    var I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), vo = 0, io = 0;
    for (i = 0; i < list.length; i++) {
      g = list[i];
      var p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = g.attributes.color, cnt = p.count;
      for (j = 0; j < cnt; j++) {
        var q = (vo + j) * 3, q2 = (vo + j) * 2;
        P[q] = p.getX(j); P[q + 1] = p.getY(j); P[q + 2] = p.getZ(j);
        if (n) { N[q] = n.getX(j); N[q + 1] = n.getY(j); N[q + 2] = n.getZ(j); } else { N[q + 1] = 1; }
        if (u) { U[q2] = u.getX(j); U[q2 + 1] = u.getY(j); }
        if (Cc) {
          if (c) { Cc[q] = c.getX(j); Cc[q + 1] = c.getY(j); Cc[q + 2] = c.getZ(j); } else { Cc[q] = 1; Cc[q + 1] = 1; Cc[q + 2] = 1; }
        }
      }
      if (g.index) { for (j = 0; j < g.index.count; j++) I[io++] = g.index.getX(j) + vo; } else { for (j = 0; j < cnt; j++) I[io++] = vo + j; }
      vo += cnt;
    }
    var out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(P, 3));
    out.setAttribute('normal', new T.BufferAttribute(N, 3));
    out.setAttribute('uv', new T.BufferAttribute(U, 2));
    if (Cc) out.setAttribute('color', new T.BufferAttribute(Cc, 3));
    out.setIndex(new T.BufferAttribute(I, 1));
    out.computeBoundingSphere();
    return out;
  }

  function mk(T, g, mat, cast, recv) {
    var m = new T.Mesh(g, mat);
    m.castShadow = !!cast; m.receiveShadow = !!recv;
    return m;
  }

  // tapered open cylinder from A to B (bark texture rows)
  function limb(T, A, B, r0, r1, seg, uRep, v0, v1) {
    if (v0 == null) { v0 = 0.52; v1 = 0.98; }
    var dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
    var g = new T.CylinderGeometry(r1, r0, len, seg, 1, true);
    g.translate(0, len / 2, 0);
    var q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(dx / len, dy / len, dz / len));
    g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q));
    g.translate(A[0], A[1], A[2]);
    remapUV(g, uRep, v0, v1);
    return g;
  }

  function barkMesh(T, parts, lo, hi, yTop, mat) {
    var g = merge(T, parts);
    paint(T, g, [lo, hi], function (x, y) { return y / yTop; }, 0.08, 0);
    return mk(T, g, mat, true, false);
  }

  // lumpy foliage clump
  function blob(T, o) {
    var g = new T.SphereGeometry(1, o.w || 8, o.h || 6), p, i;
    if (o.poleZ) g.rotateX(Math.PI / 2);
    p = g.attributes.position;
    var f = o.freq || 2.2, s = o.seed || 0, amp = o.amp == null ? 0.13 : o.amp;
    for (i = 0; i < p.count; i++) {
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      var d = 1 + amp * noise3(x * f, y * f, z * f, s);
      var tp = o.taper ? o.taper(clamp(y, -1, 1)) : 1;
      if (o.blunt) z = (z < 0 ? -1 : 1) * Math.pow(Math.abs(z), 0.75);
      var yy = (o.flat && y < 0) ? y * (1 - o.flat) : y;
      p.setXYZ(i, x * d * tp * o.rx, yy * d * o.ry, z * d * tp * o.rz);
    }
    smoothN(g);
    g = g.toNonIndexed();
    if (o.rot) g.rotateY(o.rot);
    g.translate(o.x || 0, o.y || 0, o.z || 0);
    return g;
  }

  function foliage(T, specs, pal, y0, y1) {
    var list = [];
    specs.forEach(function (o) {
      var g = blob(T, o);
      g = boxUV(T, g, 0.08);
      var off = (((o.seed || 0) * 7919) % 11 - 5) * 0.008;
      paint(T, g, pal, function (x, y, z, ny) { return (y - y0) / (y1 - y0) + ny * 0.16 + off; }, 0.14, 0.22);
      list.push(g);
    });
    return merge(T, list);
  }

  function upTri(arr, a, b, c) {
    var cy = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    if (cy >= 0) arr.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    else arr.push(a[0], a[1], a[2], c[0], c[1], c[2], b[0], b[1], b[2]);
  }

  function fanUp(T, pts, y, uvf) {
    var pos = [], nor = [], uv = [], n = pts.length, i, cx = 0, cz = 0;
    for (i = 0; i < n; i++) { cx += pts[i][0]; cz += pts[i][1]; }
    cx /= n; cz /= n;
    for (i = 0; i < n; i++) {
      var b = pts[i], c = pts[(i + 1) % n];
      upTri(pos, [cx, y, cz], [b[0], y, b[1]], [c[0], y, c[1]]);
    }
    for (i = 0; i < pos.length / 3; i++) {
      nor.push(0, 1, 0);
      var t = uvf(pos[i * 3], pos[i * 3 + 2]);
      uv.push(t[0], t[1]);
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    return g;
  }

  // rounded rectangle centre-line (x,z) with outward normals, closed with duplicate
  function rrPath(hxs, hzs, rc, per) {
    var cs = [[hxs - rc, hzs - rc, 0], [-(hxs - rc), hzs - rc, 1], [-(hxs - rc), -(hzs - rc), 2], [hxs - rc, -(hzs - rc), 3]], out = [], i, k;
    for (i = 0; i < 4; i++) {
      for (k = 0; k < per; k++) {
        var a = (cs[i][2] + k / (per - 1)) * Math.PI / 2;
        out.push({ x: cs[i][0] + rc * Math.cos(a), z: cs[i][1] + rc * Math.sin(a), nx: Math.cos(a), nz: Math.sin(a) });
      }
    }
    out.push({ x: out[0].x, z: out[0].z, nx: out[0].nx, nz: out[0].nz });
    return out;
  }

  // sweep a 2D profile [offset, y] along the closed path
  function sweep(T, path, prof, tile, v0, v1) {
    var np = path.length, nq = prof.length, pos = [], uv = [], idx = [], pl = [0], acc = [0], i, j;
    for (j = 1; j < nq; j++) pl.push(pl[j - 1] + Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]));
    for (i = 1; i < np; i++) acc.push(acc[i - 1] + Math.hypot(path[i].x - path[i - 1].x, path[i].z - path[i - 1].z));
    var total = acc[np - 1], us = total / Math.max(1, Math.round(total / tile));
    for (i = 0; i < np; i++) {
      for (j = 0; j < nq; j++) {
        var o = prof[j][0];
        pos.push(path[i].x + path[i].nx * o, prof[j][1], path[i].z + path[i].nz * o);
        uv.push(acc[i] / us, v0 + pl[j] / pl[nq - 1] * (v1 - v0));
      }
    }
    for (i = 0; i < np - 1; i++) {
      for (j = 0; j < nq - 1; j++) {
        var a = i * nq + j, b = (i + 1) * nq + j, c = b + 1, d = a + 1;
        idx.push(a, d, b, b, d, c);
      }
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    smoothN(g);
    return g;
  }

  // star-shaped little flower (center vertex raised, coloured centre)
  function flowerGeo(T, r, petals, pc, cc, x, y, z, tx, tz, ry) {
    var pos = [], col = [], n = petals * 2, k, lo = [pc[0] * 0.82, pc[1] * 0.82, pc[2] * 0.82];
    function pt(k) {
      var a = k * Math.PI / petals, tip = k % 2 === 0, rr = tip ? r : r * 0.42;
      return [rr * Math.cos(a), tip ? r * 0.1 : 0, -rr * Math.sin(a)];
    }
    for (k = 0; k < n; k++) {
      var p0 = pt(k), p1 = pt(k + 1);
      pos.push(0, r * 0.3, 0, p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]);
      var c0 = k % 2 === 0 ? pc : lo, c1 = (k + 1) % 2 === 0 ? pc : lo;
      col.push(cc[0], cc[1], cc[2], c0[0], c0[1], c0[2], c1[0], c1[1], c1[2]);
    }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    g.rotateY(ry); g.rotateX(tx); g.rotateZ(tz);
    g.translate(x, y, z);
    return g;
  }

  function fit(grp, H, uniform) {
    var maxY = 0;
    grp.children.forEach(function (m) {
      var p = m.geometry.attributes.position, i;
      for (i = 0; i < p.count; i++) if (p.getY(i) > maxY) maxY = p.getY(i);
    });
    if (maxY > 0) {
      var s = H / maxY;
      grp.children.forEach(function (m) {
        if (uniform) m.geometry.scale(s, s, s); else m.geometry.scale(1, s, 1);
        m.geometry.computeBoundingBox();
        m.geometry.computeBoundingSphere();
      });
    }
    return grp;
  }

  var PAL = {
    round: [0x3b742d, 0x559538, 0x74b046, 0x95c757],
    ginkgo: [0x6a9629, 0x8fb733, 0xb3cd42, 0xd2dc5a],
    cedar: [0x29502e, 0x376934, 0x4a833d, 0x63a04a],
    cherry: [0xbb6d8c, 0xd78aa6, 0xe8a4bb, 0xf0b8c9],
    petal: [0xd58ca6, 0xe6a6bb, 0xf0bccb],
    hedge: [0x2b5f28, 0x3e7a35, 0x559541, 0x71af4e],
    bed: [0x2e682c, 0x418338, 0x5a9d43, 0x76b451]
  };

  /* ================= tree_round (h 44) ================= */
  MODELS.tree_round = function (THREE) {
    var T = THREE, m = mats(T), grp = new T.Group(), k;
    grp.name = 'tree_round';
    // round tree pit: brick curb + soil
    var curb = new T.LatheGeometry(v2(T, [[7.9, 0], [7.85, 1.3], [7.2, 1.75], [6.55, 1.3], [6.5, 0]]), 14);
    remapUV(curb, 11, 0.52, 0.98);
    smoothN(curb);
    var soil = new T.CircleGeometry(6.8, 14);
    soil.rotateX(-Math.PI / 2); soil.translate(0, 1.1, 0);
    remapUV(soil, 3, 0.03, 0.47);
    grp.add(mk(T, merge(T, [curb, soil]), m.ground, false, true));
    // trunk & forks
    grp.add(barkMesh(T, [
      limb(T, [0, 0.9, 0], [0, 24, 0], 1.25, 0.85, 8, 2),
      limb(T, [0, 0.9, 0], [0, 2.4, 0], 1.9, 1.2, 8, 2),
      limb(T, [0, 15.5, 0], [-5, 24.5, 1.5], 0.75, 0.4, 6, 1),
      limb(T, [0.2, 14.5, 0], [4.6, 23.5, -2.2], 0.7, 0.4, 6, 1)
    ], 0x584232, 0x8a6a50, 24, m.bark));
    // canopy
    var specs = [{ x: 0, y: 31.5, z: 0, rx: 11, ry: 10, rz: 11, w: 9, h: 7, seed: 1, amp: 0.1 }];
    for (k = 0; k < 6; k++) {
      var a = k * Math.PI / 3 + 0.26, r = 6.2 + (k % 3) * 0.5;
      specs.push({ x: Math.cos(a) * 8.2, y: 28.5 + (k % 2) * 3.5, z: Math.sin(a) * 8.2, rx: r, ry: r * 0.92, rz: r, w: 7, h: 5, seed: 10 + k });
    }
    specs.push({ x: 0.8, y: 39, z: -0.6, rx: 5.8, ry: 5.4, rz: 5.8, w: 7, h: 5, seed: 20 });
    grp.add(mk(T, foliage(T, specs, PAL.round, 20, 44), m.leaf, true, false));
    return fit(grp, 44, true);
  };

  /* ================= tree_ginkgo (h 50) ================= */
  MODELS.tree_ginkgo = function (THREE) {
    var T = THREE, m = mats(T), grp = new T.Group(), k, a;
    grp.name = 'tree_ginkgo';
    var disc = new T.CircleGeometry(3.6, 12);
    disc.rotateX(-Math.PI / 2); disc.translate(0, 0.25, 0);
    remapUV(disc, 2, 0.03, 0.47);
    grp.add(mk(T, disc, m.ground, false, true));
    grp.add(barkMesh(T, [
      limb(T, [0, 0, 0], [0, 30, 0], 1.05, 0.6, 8, 2),
      limb(T, [0, 0, 0], [0, 1.3, 0], 1.55, 1.0, 8, 2)
    ], 0x5c4d42, 0x8c7b69, 14, m.bark));
    var specs = [{
      x: 0, y: 29, z: 0, rx: 11, ry: 20, rz: 11, w: 10, h: 8, seed: 3, amp: 0.08,
      taper: function (y) { return 1 - 0.62 * Math.pow(Math.max(0, (y + 1) / 2), 1.2); }
    }];
    for (k = 0; k < 4; k++) {
      a = k * Math.PI / 2 + 0.35;
      specs.push({ x: Math.cos(a) * 7, y: 16.5 + (k % 2) * 1.2, z: Math.sin(a) * 7, rx: 4.8, ry: 4.5, rz: 4.8, w: 7, h: 5, seed: 30 + k });
    }
    for (k = 0; k < 3; k++) {
      a = k * Math.PI * 2 / 3 + 1.1;
      specs.push({ x: Math.cos(a) * 5.6, y: 25.5, z: Math.sin(a) * 5.6, rx: 4.0, ry: 3.9, rz: 4.0, w: 6, h: 5, seed: 40 + k });
    }
    for (k = 0; k < 2; k++) {
      a = k * Math.PI + 0.5;
      specs.push({ x: Math.cos(a) * 4.2, y: 34, z: Math.sin(a) * 4.2, rx: 3.3, ry: 3.4, rz: 3.3, w: 6, h: 4, seed: 50 + k });
    }
    specs.push({ x: 0, y: 44, z: 0, rx: 3.0, ry: 4.4, rz: 3.0, w: 6, h: 5, seed: 60 });
    grp.add(mk(T, foliage(T, specs, PAL.ginkgo, 9, 50), m.leaf, true, false));
    return fit(grp, 50, true);
  };

  /* ================= tree_cedar (h 90) ================= */
  MODELS.tree_cedar = function (THREE) {
    var T = THREE, m = mats(T), grp = new T.Group(), list = [];
    grp.name = 'tree_cedar';
    grp.add(barkMesh(T, [
      limb(T, [0, 0, 0], [0, 84, 0], 1.5, 0.5, 7, 2),
      limb(T, [0, 0, 0], [0, 1.8, 0], 2.2, 1.45, 7, 2)
    ], 0x6a3f2c, 0x94603f, 12, m.bark));
    var tiers = [[9, 33, 13, 12], [22, 45, 11.5, 12], [35, 57, 10, 11], [48, 68, 8.2, 10], [60, 79, 6.4, 9], [71, 90, 4.6, 8]];
    tiers.forEach(function (t, i) {
      var yb = t[0], yt = t[1], R = t[2], seg = t[3], h = yt - yb, L = Math.floor(seg / 2), j;
      var pts = v2(T, [[R * 0.3, yb + h * 0.25], [R * 0.85, yb], [R, yb + 0.9], [R * 0.55, yb + h * 0.45], [0, yt]]);
      var g = new T.LatheGeometry(pts, seg), p = g.attributes.position;
      for (j = 0; j < p.count; j++) {
        var x = p.getX(j), y = p.getY(j), z = p.getZ(j), r = Math.sqrt(x * x + z * z);
        if (r < 1e-4) continue;
        var ang = Math.atan2(x, z), w = (r / R) * (r / R), lobe = Math.cos(L * ang), nz = noise3(x * 0.3, y * 0.3, z * 0.3, i * 2.0);
        var f = 1 + 0.14 * lobe * w + 0.06 * nz;
        p.setXYZ(j, x * f, y + w * (-0.9 * lobe - 0.3) + 0.5 * nz * w, z * f);
      }
      g.rotateY(i * 0.6);
      smoothN(g);
      g = g.toNonIndexed();
      g = boxUV(T, g, 0.08);
      paint(T, g, PAL.cedar, function (x, y, z, ny) { return 0.55 * (y - yb) / h + 0.45 * y / 90 + 0.12 * ny; }, 0.12, 0.2);
      list.push(g);
    });
    grp.add(mk(T, merge(T, list), m.leaf, true, false));
    return fit(grp, 90, true);
  };

  /* ================= tree_palm (h 70) ================= */
  function frondGeo(T, C, specs) {
    var pos = [], col = [], idx = [], M = 10, base = 0;
    var cS0 = hx(0xb4cc62), cS1 = hx(0x86ad46), cTip = hx(0x4a9536), cTipEnd = hx(0x3b7d2e), cNotch = hx(0x2f6c29);
    specs.forEach(function (s) {
      var hX = Math.cos(s.th), hZ = Math.sin(s.th), sX = -hZ, sZ = hX, lift = s.lift || 1, i, q;
      var H = s.L * 0.95;
      for (i = 0; i <= M; i++) {
        var t = i / M;
        var px = C[0] + hX * (1 + H * t), py = C[1] + 0.5 + s.L * (s.e * t - (s.e + 0.45) * t * t), pz = C[2] + hZ * (1 + H * t);
        var tv = s.L * (s.e - 2 * (s.e + 0.45) * t), tl = Math.sqrt(H * H + tv * tv);
        var tX = hX * H / tl, tY = tv / tl, tZ = hZ * H / tl;
        var nX = -sZ * tY, nY = sZ * tX - sX * tZ, nZ = sX * tY;
        var odd = i % 2 === 1;
        var w = (i === 0 || i === M) ? 0 : s.W * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.8) * (odd ? 1 : 0.58);
        var d = w * 0.32 + (odd ? 0.35 : 0.1), fw = odd ? 0.8 : 0, ra = 0.14 + 0.06 * w;
        pos.push(px + sX * w - nX * d + tX * fw, py - nY * d + tY * fw, pz + sZ * w - nZ * d + tZ * fw);
        pos.push(px + nX * ra, py + nY * ra, pz + nZ * ra);
        pos.push(px - sX * w - nX * d + tX * fw, py - nY * d + tY * fw, pz - sZ * w - nZ * d + tZ * fw);
        var e = odd ? lerp3(cTip, cTipEnd, t) : cNotch, sp = lerp3(cS0, cS1, t);
        var cols = [e, sp, e];
        for (q = 0; q < 3; q++) col.push(clamp(cols[q][0] * lift, 0, 1), clamp(cols[q][1] * lift, 0, 1), clamp(cols[q][2] * lift, 0, 1));
      }
      for (i = 0; i < M; i++) {
        var L0 = base + i * 3, C0 = L0 + 1, R0 = L0 + 2, L1 = L0 + 3, C1 = L0 + 4, R1 = L0 + 5;
        idx.push(C0, L0, L1, C0, L1, C1, C0, R1, R0, C0, C1, R1);
      }
      base += (M + 1) * 3;
    });
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    g = g.toNonIndexed();
    return boxUV(T, g, 0.12);
  }

  MODELS.tree_palm = function (THREE) {
    var T = THREE, m = mats(T), grp = new T.Group(), k, i;
    grp.name = 'tree_palm';
    var P0 = [0, 0, 0], P1 = [0.6, 30, 0], P2 = [6, 61, -1.5];
    function bez(t) {
      var a = (1 - t) * (1 - t), b = 2 * (1 - t) * t, c = t * t;
      return [a * P0[0] + b * P1[0] + c * P2[0], a * P0[1] + b * P1[1] + c * P2[1], a * P0[2] + b * P1[2] + c * P2[2]];
    }
    // sand
    var sand = new T.CircleGeometry(4.2, 12);
    sand.rotateX(-Math.PI / 2); sand.translate(0, 0.25, 0);
    remapUV(sand, 2, 0.03, 0.47);
    grp.add(mk(T, sand, m.ground, false, true));
    // trunk: stacked node segments along a gentle curve
    var parts = [];
    for (i = 0; i < 10; i++) {
      var t0 = i / 10, t1 = (i + 1) / 10, A = bez(t0), B = bez(t1);
      var dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2];
      var A2 = i === 0 ? A : [A[0] - dx * 0.04, A[1] - dy * 0.04, A[2] - dz * 0.04];
      var B2 = [B[0] + dx * 0.03, B[1] + dy * 0.03, B[2] + dz * 0.03];
      parts.push(limb(T, A2, B2, (1.75 - 0.6 * t0) * 0.93, (1.75 - 0.6 * t1) * 1.08, 7, 2, 0.03, 0.47));
    }
    parts.push(limb(T, [0, 0, 0], [0, 1.7, 0], 2.5, 1.5, 7, 2));
    grp.add(barkMesh(T, parts, 0x86663f, 0xbc9a66, 61, m.bark));
    // crown: 8 drooping fronds + heart
    var C = P2, es = [1.0, 0.45, 0.85, 0.4, 1.0, 0.5, 0.8, 0.42], specs = [];
    for (k = 0; k < 8; k++) {
      specs.push({ th: k * Math.PI / 4 + 0.2 + (k % 3) * 0.08, e: es[k], L: 23 + (k % 3) * 1.6, W: 4.6, lift: es[k] > 0.7 ? 1.08 : 0.92 });
    }
    var fr = frondGeo(T, C, specs);
    var heart = blob(T, { x: C[0], y: C[1] + 0.6, z: C[2], rx: 2.4, ry: 2.0, rz: 2.4, w: 6, h: 4, seed: 70, amp: 0.1 });
    heart = boxUV(T, heart, 0.12);
    paint(T, heart, [0x4c5726, 0x7a8a3a], function (x, y) { return (y - C[1] + 1.5) / 4; }, 0.1, 0.2);
    grp.add(mk(T, merge(T, [fr, heart]), m.leaf2, true, false));
    // coconuts
    var nuts = [];
    for (k = 0; k < 4; k++) {
      var a = k * Math.PI / 2 + 0.5, cg = new T.SphereGeometry(1.3, 6, 4);
      cg.scale(1, 1.12, 1);
      cg.translate(C[0] + Math.cos(a) * 1.55, C[1] - 1.5 - (k % 2) * 0.5, C[2] + Math.sin(a) * 1.55);
      nuts.push(cg);
    }
    grp.add(mk(T, merge(T, nuts), m.nut, true, false));
    return fit(grp, 70, true);
  };

  /* ================= tree_cherry (h 54) ================= */
  MODELS.tree_cherry = function (THREE) {
    var T = THREE, m = mats(T), grp = new T.Group(), k, a;
    grp.name = 'tree_cherry';
    function ringY(k) { return 34.5 + (k % 2) * 2.5; }
    var bp = [limb(T, [0, 0, 0], [0, 13, 0], 1.9, 1.3, 8, 2), limb(T, [0, 0, 0], [0, 1.5, 0], 2.6, 1.75, 8, 2)];
    [0, 2, 3, 5].forEach(function (k) {
      var a = k * Math.PI / 3 + 0.17;
      bp.push(limb(T, [0, 11.5, 0], [Math.cos(a) * 9.2, ringY(k) - 1, Math.sin(a) * 9.2], 1.0, 0.55, 6, 1));
    });
    grp.add(barkMesh(T, bp, 0x4c3937, 0x7a5c59, 30, m.bark));
    // blossom clumps
    var specs = [{ x: 0, y: 40, z: 0, rx: 13, ry: 9, rz: 13, w: 10, h: 7, seed: 5, amp: 0.1 }];
    for (k = 0; k < 6; k++) {
      a = k * Math.PI / 3 + 0.17;
      var r = 7.6 + ((k * 7) % 3) * 0.5;
      specs.push({ x: Math.cos(a) * 12.5, y: ringY(k), z: Math.sin(a) * 12.5, rx: r, ry: r * 0.82, rz: r, w: 8, h: 5, seed: 80 + k });
    }
    for (k = 0; k < 3; k++) {
      a = k * Math.PI * 2 / 3 + 0.7;
      specs.push({ x: Math.cos(a) * 5, y: 46.5, z: Math.sin(a) * 5, rx: 6.4, ry: 5.8, rz: 6.4, w: 7, h: 5, seed: 90 + k });
    }
    var fol = foliage(T, specs, PAL.cherry, 26, 54);
    // fallen petal ring
    var ring = new T.RingGeometry(3.2, 13.5, 18, 1);
    ring.rotateX(-Math.PI / 2);
    var rp = ring.attributes.position;
    for (k = 0; k < rp.count; k++) {
      var x = rp.getX(k), z = rp.getZ(k), rr = Math.sqrt(x * x + z * z), th = Math.atan2(z, x);
      var j = rr > 8 ? 0.86 + 0.26 * (0.5 + 0.5 * Math.sin(5 * th + 1) * Math.cos(3 * th)) : 0.92 + 0.12 * (0.5 + 0.5 * Math.sin(4 * th));
      rp.setXYZ(k, x * j, 0.25, z * j);
    }
    ring = ring.toNonIndexed();
    var fp = [], fn = [], r2 = rng(77);
    for (k = 0; k < 18; k++) {
      var fr = 4 + r2() * 15, fa = r2() * Math.PI * 2, cx = Math.cos(fa) * fr, cz = Math.sin(fa) * fr, ph = r2() * Math.PI;
      var s1 = 0.55 + r2() * 0.3, s2 = s1 * 0.6;
      var d1x = Math.cos(ph) * s1, d1z = Math.sin(ph) * s1, d2x = -Math.sin(ph) * s2, d2z = Math.cos(ph) * s2;
      var A = [cx + d1x, 0.5, cz + d1z], B = [cx + d2x, 0.5, cz + d2z], Cq = [cx - d1x, 0.5, cz - d1z], D = [cx - d2x, 0.5, cz - d2z];
      upTri(fp, A, B, Cq); upTri(fp, A, Cq, D);
    }
    for (k = 0; k < fp.length / 3; k++) fn.push(0, 1, 0);
    var flakes = new T.BufferGeometry();
    flakes.setAttribute('position', new T.Float32BufferAttribute(fp, 3));
    flakes.setAttribute('normal', new T.Float32BufferAttribute(fn, 3));
    var pet = boxUV(T, merge(T, [ring, flakes]), 0.1);
    paint(T, pet, PAL.petal, function (x, y, z) { return (Math.sqrt(x * x + z * z) - 3) / 15; }, 0.16, 0);
    grp.add(mk(T, merge(T, [fol, pet]), m.leaf, true, false));
    return fit(grp, 54, true);
  };

  /* ================= hedge (z 44, x 9, h 11) ================= */
  MODELS.hedge = function (THREE) {
    var T = THREE, m = mats(T), grp = new T.Group(), k, i, a;
    grp.name = 'hedge';
    var bs = 1.2, hw = 4.5 - bs, top = 10.55 - bs, rc = 1.6, s = new T.Shape();
    s.moveTo(-hw, bs);
    for (i = 0; i <= 3; i++) { a = Math.PI - i * Math.PI / 6; s.lineTo(-hw + rc + rc * Math.cos(a), top - rc + rc * Math.sin(a)); }
    for (i = 0; i <= 3; i++) { a = Math.PI / 2 - i * Math.PI / 6; s.lineTo(hw - rc + rc * Math.cos(a), top - rc + rc * Math.sin(a)); }
    s.lineTo(hw, bs);
    var depth = 44 - 2 * bs;
    var g = new T.ExtrudeGeometry(s, { depth: depth, steps: 2, bevelEnabled: true, bevelThickness: bs, bevelSize: bs, bevelOffset: 0, bevelSegments: 2, curveSegments: 1 });
    g.translate(0, 0, -depth / 2);
    smoothN(g);
    g = boxUV(T, g, 0.08);
    paint(T, g, PAL.hedge, function (x, y, z, ny) { return y / 10.6 + ny * 0.1; }, 0.12, 0.15);
    grp.add(mk(T, g, m.leaf, true, false));
    // little flowers on top
    var r = rng(55), fl = [], cols = [[0xf07aa6, 0xf8d75a], [0xe6dde2, 0xf3c43c], [0xd65597, 0xf8d75a]];
    for (k = 0; k < 10; k++) {
      var cp = cols[k % 3], fr = 0.9 + r() * 0.3;
      fl.push(flowerGeo(T, fr, 5, hx(cp[0]), hx(cp[1]), (r() * 2 - 1) * 1.4, 10.77, -19 + (k + r()) * 3.8, (r() - 0.5) * 0.4, (r() - 0.5) * 0.4, r() * 6.28));
    }
    grp.add(mk(T, merge(T, fl), m.flower, false, false));
    return fit(grp, 11, false);
  };

  /* ================= flowerbed (z 40, x 12, h 9) ================= */
  MODELS.flowerbed = function (THREE) {
    var T = THREE, m = mats(T), grp = new T.Group(), k, i, j;
    grp.name = 'flowerbed';
    // brick border + soil
    var path = rrPath(5.2, 19.2, 2.2, 3);
    var border = sweep(T, path, [[0.8, 0], [0.8, 2.6], [0.45, 3.2], [-0.45, 3.2], [-0.8, 2.6], [-0.8, 1.9]], 5.6, 0.52, 0.98);
    var pts = [];
    for (i = 0; i < path.length - 1; i++) pts.push([path[i].x - path[i].nx * 0.5, path[i].z - path[i].nz * 0.5]);
    var soil = fanUp(T, pts, 2.25, function (x, z) { return [z / 9, 0.04 + clamp((x + 6) / 12, 0, 1) * 0.42]; });
    grp.add(mk(T, merge(T, [border, soil]), m.ground, true, true));
    // leafy mounds
    var mounds = [
      { x: 0, y: 4.7, z: -12, rx: 4.3, ry: 3.6, rz: 6.3 },
      { x: 0, y: 4.9, z: 0, rx: 4.3, ry: 3.6, rz: 6.8 },
      { x: 0, y: 4.7, z: 12, rx: 4.3, ry: 3.6, rz: 6.3 }
    ];
    var specs = mounds.map(function (o, n) {
      return { x: o.x, y: o.y, z: o.z, rx: o.rx, ry: o.ry, rz: o.rz, w: 7, h: 5, poleZ: true, blunt: true, flat: 0.25, amp: 0.07, seed: 100 + n * 3 };
    });
    grp.add(mk(T, foliage(T, specs, PAL.bed, 2.2, 8.6), m.leaf, true, false));
    // colourful flowers
    var r = rng(909), fl = [];
    var FC = [[0xe5484f, 0xf6cf4a], [0xf5c33b, 0xe9822e], [0xf08bb5, 0xf7d65a], [0x9a78e0, 0xf7d65a], [0xf39a3d, 0xf9dc5c], [0xe6e1d8, 0xf2c437], [0x5f8fe8, 0xf7e06a]];
    for (k = 0; k < 19; k++) {
      var best = null, fx = 0, fz = 0;
      for (var tr = 0; tr < 12 && !best; tr++) {
        fx = (r() * 2 - 1) * 3.3;
        fz = -17.6 + (k + r()) * (35.2 / 19);
        for (j = 0; j < mounds.length; j++) {
          var o = mounds[j], q = 1 - Math.pow(fx / o.rx, 2) - Math.pow((fz - o.z) / o.rz, 2);
          if (q > 0.15) {
            var hh = o.y + o.ry * Math.sqrt(q);
            if (!best || hh > best.h) best = { h: hh, o: o };
          }
        }
      }
      if (!best) continue;
      var c = FC[(k * 3) % 7], frr = 1.0 + r() * 0.3;
      fl.push(flowerGeo(T, frr, 5, hx(c[0]), hx(c[1]), fx, best.h + 0.32, fz,
        ((fz - best.o.z) / best.o.rz) * 0.6 + (r() - 0.5) * 0.2,
        -(fx / best.o.rx) * 0.6 + (r() - 0.5) * 0.2,
        r() * 6.28));
    }
    grp.add(mk(T, merge(T, fl), m.flower, false, false));
    return fit(grp, 9, false);
  };
})();
