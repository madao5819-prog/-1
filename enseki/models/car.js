window.MODELS = window.MODELS || {};
// 水色のコンパクトカー。agy が作った形を土台に、屋根の線・窓・顔・お尻を手直ししたもの。マークや車名は入れない
window.MODELS.car = function (THREE) {
  var DS = THREE.DoubleSide;
  var root = new THREE.Group(); root.name = 'car';
  var body = new THREE.Group(); body.name = 'body'; root.add(body);

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function sstep(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function cr(p0, p1, p2, p3, t) { var t2 = t * t, t3 = t2 * t; return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
  function tab(T, z) {
    var n = T.length; if (z <= T[0][0]) return T[0][1]; if (z >= T[n - 1][0]) return T[n - 1][1];
    var i = 0; while (i < n - 2 && z > T[i + 1][0]) i++;
    var t = (z - T[i][0]) / (T[i + 1][0] - T[i][0]);
    return cr(T[Math.max(i - 1, 0)][1], T[i][1], T[i + 1][1], T[Math.min(i + 2, n - 1)][1], t);
  }

  // ---------------- materials (13) ----------------
  var cv = document.createElement('canvas'); cv.width = 512; cv.height = 512;
  var g = cv.getContext('2d');
  function grad(x, y, w, h, c) { var gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, c[0]); gr.addColorStop(0.5, c[1]); gr.addColorStop(1, c[2]); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  function rr2(x, y, w, h, r, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); g.fill(); }
  function streak(p, a) { g.fillStyle = 'rgba(220,240,255,' + a + ')'; g.beginPath(); g.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }
  // side windows (top half)
  grad(0, 0, 512, 256, ['#4a6a85', '#26394b', '#1c2c3a']);
  rr2(192, 62, 30, 92, 12, '#30465a'); rr2(330, 66, 28, 86, 12, '#2d4255');
  g.strokeStyle = '#2c4255'; g.lineWidth = 5; g.beginPath(); g.ellipse(106, 178, 9, 36, 0.3, 0, Math.PI * 2); g.stroke();
  streak([40, 0, 120, 0, 60, 256, -20, 256], 0.07); streak([300, 0, 330, 0, 270, 256, 240, 256], 0.05);
  // windshield (bottom-left)
  grad(0, 256, 256, 256, ['#506f8a', '#2a3f52', '#1c2c3a']);
  rr2(57, 298, 30, 36, 9, '#283c4e'); rr2(169, 298, 30, 36, 9, '#283c4e');
  rr2(52, 322, 40, 56, 12, '#30465a'); rr2(164, 322, 40, 56, 12, '#30465a');
  g.fillStyle = '#17232e'; g.fillRect(0, 478, 256, 34);
  g.strokeStyle = '#34495d'; g.lineWidth = 6; g.beginPath(); g.ellipse(184, 446, 32, 16, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(152, 446); g.lineTo(216, 446); g.stroke();
  streak([20, 256, 90, 256, 40, 512, 0, 512], 0.07);
  // rear glass (bottom-right)
  grad(256, 256, 256, 256, ['#46657f', '#26394b', '#1c2c3a']);
  rr2(306, 342, 30, 40, 9, '#283c4e'); rr2(420, 342, 30, 40, 9, '#283c4e');
  rr2(300, 392, 44, 66, 13, '#30465a'); rr2(412, 392, 44, 66, 13, '#30465a');
  streak([300, 256, 360, 256, 320, 512, 270, 512], 0.06);
  var glassTex = new THREE.CanvasTexture(cv);

  var M = {
    body: new THREE.MeshPhongMaterial({ color: 0x7cc8e8, shininess: 40, specular: 0x1c2a30, side: DS }),
    trim: new THREE.MeshLambertMaterial({ color: 0x2a2e34, side: DS }),
    seam: new THREE.MeshLambertMaterial({ color: 0x4b98bf, side: DS }),
    recess: new THREE.MeshLambertMaterial({ color: 0x66b0d2, side: DS }),
    plate: new THREE.MeshLambertMaterial({ color: 0xeef0ec, side: DS }),
    glow: new THREE.MeshBasicMaterial({ color: 0xf2fbff, side: DS }),
    house: new THREE.MeshPhongMaterial({ color: 0x5d7183, shininess: 50, specular: 0x303840, side: DS }),
    lens: new THREE.MeshPhongMaterial({ color: 0xe6eef4, shininess: 60, specular: 0x404850, side: DS }),
    tail: new THREE.MeshBasicMaterial({ color: 0xff3a46, side: DS }),
    tailLens: new THREE.MeshPhongMaterial({ color: 0x9a1c28, shininess: 50, specular: 0x3a2020, side: DS }),
    tire: new THREE.MeshLambertMaterial({ color: 0x2b2d31, side: DS }),
    wheel: new THREE.MeshPhongMaterial({ color: 0xc6ccd3, shininess: 55, specular: 0x3a3f45, side: DS }),
    glass: new THREE.MeshPhongMaterial({ color: 0xffffff, map: glassTex, shininess: 60, specular: 0x2a3540, side: DS })
  };

  // ---------------- body shape ----------------
  // 横から見た屋根の線。短いボンネットから屋根までが 1 本の線でつながり、屋根は後ろまで長く、お尻はすとんと落ちる
  var YT_T = [[-29, 13.6], [-26, 14.3], [-23, 15.1], [-20, 16.0], [-17.5, 17.1], [-14, 19.7], [-10, 22.7], [-6, 25.3], [-2, 27.0], [2, 27.8], [6, 28], [10.5, 27.9], [15, 27.5], [19, 26.9], [21.6, 26.2], [22.8, 25.2], [24.2, 22.0], [25.6, 18.6], [26.4, 17.2], [29.5, 16.6]];
  function YT(z) { return tab(YT_T, z); }
  function W(z) { return 14.2 - 1.0 * Math.pow(clamp((-z - 10) / 15, 0, 1), 2) - 0.6 * Math.pow(clamp((z - 14) / 13.5, 0, 1), 2); }
  function YB(z) { return 2.6 + 1.3 * sstep(-19, -26, z) + 1.1 * sstep(20, 26.4, z); }
  function WR(z, w) { return lerp(w - 1.8, 11.5, sstep(-20, -9, z)) - 0.4 * sstep(12, 25, z); }

  var SUB = [1, 2, 2, 3, 3, 2, 2, 2, 2, 2, 2], IB = 13, IR = 17, IC = 23, NP = 24, RING = 47;
  function section(z) {
    var w = W(z), yt = YT(z), yb = YB(z), wr = WR(z, w);
    var ybl = 15.4 + 0.035 * (z + 10), ybe = Math.min(ybl, yt - 2.5), yc = Math.min(13.5, ybe - 1.2);
    var c = [[0, yb], [w * 0.55, yb], [w - 1.1, yb + 0.45], [w - 0.3, yb + 2.4], [w - 0.05, (yb + 2.4 + yc) / 2], [w, yc], [w - 0.55, ybe],
      [lerp(w - 0.55, wr, 0.55) + 0.25, lerp(ybe, yt - 1.0, 0.55)], [wr, yt - 1.0], [wr - 1.5, yt - 0.18], [wr * 0.5, yt - 0.03], [0, yt]];
    var n = c.length, out = [];
    for (var i = 0; i < n - 1; i++) {
      var p0 = i === 0 ? [-c[1][0], c[1][1]] : c[i - 1];
      var p3 = i + 2 > n - 1 ? [-c[n - 2][0], c[n - 2][1]] : c[i + 2];
      var p1 = c[i], p2 = c[i + 1];
      for (var s = 0; s < SUB[i]; s++) { var t = s / SUB[i]; out.push([cr(p0[0], p1[0], p2[0], p3[0], t), cr(p0[1], p1[1], p2[1], p3[1], t)]); }
    }
    out.push([0, yt]);
    return out;
  }
  function secN(sec, i) { var a = sec[Math.max(i - 1, 0)], b = sec[Math.min(i + 1, NP - 1)]; var tx = b[0] - a[0], ty = b[1] - a[1], l = Math.sqrt(tx * tx + ty * ty) || 1; return [ty / l, -tx / l]; }
  // point on surface (mid region) at fractional section index
  function gp(z, fi, off, sx) {
    var sec = section(z); var i = Math.floor(fi); if (i > NP - 2) i = NP - 2; if (i < 0) i = 0; var f = clamp(fi - i, 0, 1);
    var a = sec[i], b = sec[i + 1], n0 = secN(sec, i), n1 = secN(sec, i + 1);
    var nx = lerp(n0[0], n1[0], f), ny = lerp(n0[1], n1[1], f), l = Math.sqrt(nx * nx + ny * ny) || 1;
    return [sx * (lerp(a[0], b[0], f) + nx / l * off), lerp(a[1], b[1], f) + ny / l * off, z];
  }
  function topPt(z, x, off) {
    var sec = section(z), ax = Math.abs(x), sg = x < 0 ? -1 : 1;
    for (var i = IC; i > IR - 2; i--) {
      var a = sec[i], b = sec[i - 1];
      if (b[0] >= ax) {
        var f = clamp((ax - a[0]) / ((b[0] - a[0]) || 1), 0, 1), n0 = secN(sec, i), n1 = secN(sec, i - 1);
        var nx = lerp(n0[0], n1[0], f), ny = lerp(n0[1], n1[1], f), l = Math.sqrt(nx * nx + ny * ny) || 1;
        return new THREE.Vector3(sg * (lerp(a[0], b[0], f) + nx / l * off), lerp(a[1], b[1], f) + ny / l * off, z);
      }
    }
    return new THREE.Vector3(x, sec[IC][1] + off, z);
  }

  // stations (rounded caps front/rear)
  var ST = [], j, ph;
  for (j = 0; j < 6; j++) { ph = j / 6 * Math.PI / 2; ST.push([-25.4 - 3.4 * Math.pow(Math.cos(ph), 0.62), Math.pow(Math.sin(ph), 0.5)]); }
  for (j = 0; j <= 25; j++) ST.push([lerp(-25.4, 21, j / 25), 1]);
  for (j = 1; j <= 9; j++) ST.push([lerp(21, 26.4, j / 9), 1]);
  for (j = 5; j >= 0; j--) { ph = j / 6 * Math.PI / 2; ST.push([26.4 + 2.6 * Math.pow(Math.cos(ph), 0.6), Math.pow(Math.sin(ph), 0.4)]); }
  var S = ST.length, NV = S * RING, pos = new Float32Array(NV * 3), wk = new Float32Array(NV), ybv = new Float32Array(NV);
  var i, r, v;
  for (i = 0; i < S; i++) {
    var z = ST[i][0], k = ST[i][1], sec = section(z), ym = (sec[0][1] + sec[IC][1]) / 2;
    for (r = 0; r < RING; r++) {
      var q = r < NP ? sec[r] : sec[2 * IC - r], sx = r < NP ? 1 : -1;
      v = i * RING + r;
      pos[v * 3] = sx * q[0] * k; pos[v * 3 + 1] = ym + (q[1] - ym) * k; pos[v * 3 + 2] = z;
      wk[v] = W(z) * k; ybv[v] = sec[0][1];
    }
  }
  // wheel arches
  var WZ = [-18, 18], AR = 7.0, AY = 6;
  var inside = new Uint8Array(NV), bnd = new Uint8Array(NV);
  for (v = 0; v < NV; v++) {
    var x = pos[v * 3], y = pos[v * 3 + 1], zz = pos[v * 3 + 2];
    if (Math.abs(x) > 0.7 * wk[v]) for (var w = 0; w < 2; w++) { var dz = zz - WZ[w], dy = y - AY; if (dz * dz + dy * dy < AR * AR) inside[v] = 1; }
  }
  var quads = [];
  for (i = 0; i < S - 1; i++) for (r = 0; r < RING - 1; r++) { var a0 = i * RING + r, b0 = a0 + RING; quads.push([a0, a0 + 1, b0], [a0 + 1, b0 + 1, b0]); }
  var tn;
  for (tn = 0; tn < quads.length; tn++) {
    var T3 = quads[tn];
    if (inside[T3[0]] || inside[T3[1]] || inside[T3[2]]) for (var m = 0; m < 3; m++) if (!inside[T3[m]]) bnd[T3[m]] = 1;
  }
  for (v = 0; v < NV; v++) {
    var px = pos[v * 3], py = pos[v * 3 + 1], pz = pos[v * 3 + 2], sgn = px < 0 ? -1 : 1;
    if (Math.abs(px) <= 0.6 * wk[v]) continue;
    var wz = Math.abs(pz - WZ[0]) < Math.abs(pz - WZ[1]) ? WZ[0] : WZ[1];
    var ddz = pz - wz, ddy = py - AY, d = Math.sqrt(ddz * ddz + ddy * ddy);
    if (bnd[v] && Math.abs(px) > 0.7 * wk[v] && d < AR + 2.5 && d > 0.001) { pz = wz + ddz / d * AR; py = AY + ddy / d * AR; d = AR; pos[v * 3 + 1] = py; pos[v * 3 + 2] = pz; }
    if (!inside[v] && py < 15.5 && d >= AR - 0.01) {
      var bb = 0.45 * Math.pow(Math.max(0, 1 - (d - AR) / 3.2), 2) * sstep(15, 12, py);
      pos[v * 3] = px + sgn * bb;
    }
  }
  var idx = [];
  function area(a, b, c) {
    var ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2];
    var vx = pos[c * 3] - pos[a * 3], vy = pos[c * 3 + 1] - pos[a * 3 + 1], vz = pos[c * 3 + 2] - pos[a * 3 + 2];
    var cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx; return Math.sqrt(cx * cx + cy * cy + cz * cz);
  }
  for (tn = 0; tn < quads.length; tn++) {
    var t3 = quads[tn];
    if (inside[t3[0]] || inside[t3[1]] || inside[t3[2]]) continue;
    if (area(t3[0], t3[1], t3[2]) < 1e-6) continue;
    idx.push(t3[0], t3[1], t3[2]);
  }
  var bodyGeo = new THREE.BufferGeometry();
  bodyGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  bodyGeo.setIndex(idx);
  bodyGeo.computeVertexNormals();
  var shell = new THREE.Mesh(bodyGeo, M.body); shell.name = 'shell'; body.add(shell);
  var nor = bodyGeo.getAttribute('normal').array;

  // ---------------- raycast decals ----------------
  function triList(f) {
    var L = [];
    for (var t = 0; t < idx.length; t += 3) {
      var a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
      if (f((pos[a] + pos[b] + pos[c]) / 3, (pos[a + 1] + pos[b + 1] + pos[c + 1]) / 3, (pos[a + 2] + pos[b + 2] + pos[c + 2]) / 3)) L.push(t);
    }
    return L;
  }
  var LF = triList(function (x, y, z) { return z < -17; });
  var LRr = triList(function (x, y, z) { return z > 17; });
  var LSR = triList(function (x) { return x > 5; });
  var LSL = triList(function (x) { return x < -5; });
  function cast(o, d, L) {
    var best = 1e9, bt = -1, bu = 0, bv = 0, ox = o[0], oy = o[1], oz = o[2], dx = d[0], dy = d[1], dz = d[2];
    for (var n = 0; n < L.length; n++) {
      var t = L[n], ia = idx[t] * 3, ib = idx[t + 1] * 3, ic = idx[t + 2] * 3;
      var ax = pos[ia], ay = pos[ia + 1], az = pos[ia + 2];
      var e1x = pos[ib] - ax, e1y = pos[ib + 1] - ay, e1z = pos[ib + 2] - az;
      var e2x = pos[ic] - ax, e2y = pos[ic + 1] - ay, e2z = pos[ic + 2] - az;
      var qx0 = dy * e2z - dz * e2y, qy0 = dz * e2x - dx * e2z, qz0 = dx * e2y - dy * e2x;
      var det = e1x * qx0 + e1y * qy0 + e1z * qz0; if (det > -1e-10 && det < 1e-10) continue;
      var inv = 1 / det, sx = ox - ax, sy = oy - ay, sz = oz - az;
      var u = (sx * qx0 + sy * qy0 + sz * qz0) * inv; if (u < 0 || u > 1) continue;
      var qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
      var vv = (dx * qx + dy * qy + dz * qz) * inv; if (vv < 0 || u + vv > 1) continue;
      var tt = (e2x * qx + e2y * qy + e2z * qz) * inv;
      if (tt > 1e-4 && tt < best) { best = tt; bt = t; bu = u; bv = vv; }
    }
    if (bt < 0) return null;
    var w0 = 1 - bu - bv, a = idx[bt] * 3, b = idx[bt + 1] * 3, c = idx[bt + 2] * 3;
    var nx = nor[a] * w0 + nor[b] * bu + nor[c] * bv, ny = nor[a + 1] * w0 + nor[b + 1] * bu + nor[c + 1] * bv, nz = nor[a + 2] * w0 + nor[b + 2] * bu + nor[c + 2] * bv;
    var l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; nx /= l; ny /= l; nz /= l;
    if (nx * dx + ny * dy + nz * dz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    return { p: [ox + dx * best, oy + dy * best, oz + dz * best], n: [nx, ny, nz] };
  }
  function proj(rf, off, L) {
    var last = null;
    return function (a, b) {
      var rr = rf(a, b), h = cast(rr[0], rr[1], L);
      if (h) { last = [h.p[0] + h.n[0] * off, h.p[1] + h.n[1] * off, h.p[2] + h.n[2] * off]; return last; }
      return last ? last.slice() : rr[0].slice();
    };
  }
  function Acc() { this.p = []; this.u = []; this.i = []; }
  Acc.prototype.grid = function (nu, nv, fn, uvf) {
    var base = this.p.length / 3, a, b, ii, jj;
    for (jj = 0; jj <= nv; jj++) for (ii = 0; ii <= nu; ii++) {
      a = ii / nu; b = jj / nv; var q = fn(a, b); this.p.push(q[0], q[1], q[2]);
      var uv = uvf ? uvf(a, b, q) : [a, b]; this.u.push(uv[0], uv[1]);
    }
    for (jj = 0; jj < nv; jj++) for (ii = 0; ii < nu; ii++) { var A = base + jj * (nu + 1) + ii, B = A + 1, C = A + nu + 1, D = C + 1; this.i.push(A, B, D, A, D, C); }
    return this;
  };
  Acc.prototype.mesh = function (mat, name) {
    var gg = new THREE.BufferGeometry();
    gg.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    gg.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    gg.setIndex(this.i); gg.computeVertexNormals();
    var me = new THREE.Mesh(gg, mat); if (name) me.name = name; body.add(me); return me;
  };
  function sq(s, t, rnd) { var cx = s * Math.sqrt(Math.max(0, 1 - t * t / 2)), cy = t * Math.sqrt(Math.max(0, 1 - s * s / 2)); return [lerp(s, cx, rnd), lerp(t, cy, rnd)]; }
  function perim(a) { a = (a % 1) * 4; var e = Math.floor(a), f = a - e; if (e === 0) return [-1 + 2 * f, -1]; if (e === 1) return [1, -1 + 2 * f]; if (e === 2) return [1 - 2 * f, 1]; return [-1, 1 - 2 * f]; }
  function fr(u, vv) { return [[0, 9.5, -16], [u, vv - 9.5, -16]]; }
  function rr(p, y) { return [[0, 11, 15], [Math.sin(p), (y - 11) / 13.6, Math.cos(p)]]; }
  function rx(x, y) { return rr(Math.atan(x / 15), y); }
  function endR(a, p) { return Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * a - 1), p)), 1 / p); }

  // ---- glass ----
  var gl = new Acc();
  [-1, 1].forEach(function (sx) {
    // side windows
    gl.grid(32, 4, function (a, b) {
      var z = lerp(-16.6, 22.4, a), hi = IR - 0.35;
      var base = IB + 0.3 + 3.35 * Math.pow(clamp((z - 13) / 9.4, 0, 1), 2.4);
      var lo = Math.min(hi, lerp(hi, base, clamp((z + 16.6) / 1.8, 0, 1)));
      return gp(z, lerp(lo, hi, b), 0.3, sx);
    }, function (a, b) {
      var z = lerp(-16.6, 22.4, a), hi = IR - 0.35;
      var base = IB + 0.3 + 3.35 * Math.pow(clamp((z - 13) / 9.4, 0, 1), 2.4);
      var lo = Math.min(hi, lerp(hi, base, clamp((z + 16.6) / 1.8, 0, 1)));
      return [(z + 15) / 38, 0.5 + 0.5 * (lerp(lo, hi, b) - IB) / (IR - IB)];
    });
    // windshield half
    gl.grid(10, 6, function (a, b) {
      var c = Math.max(0, Math.abs(2 * a - 1) - 0.7) / 0.3, lo = IR + 0.35 + 1.2 * c * c;
      return gp(lerp(-17.6, -4.6, a), lerp(lo, IC, b), 0.3, sx);
    }, function (a, b, q) { return [0.5 * clamp(0.5 + q[0] / 25.2, 0, 1), 0.5 * a]; });
    // rear glass half
    gl.grid(8, 6, function (a, b) {
      var c = Math.max(0, Math.abs(2 * a - 1) - 0.7) / 0.3, lo = IR + 0.55 + 1.0 * c * c;
      return gp(lerp(25.9, 22.9, a), lerp(lo, IC, b), 0.3, sx);
    }, function (a, b, q) { return [0.5 + 0.5 * clamp(0.5 + q[0] / 25.2, 0, 1), 0.5 * a]; });
  });
  gl.mesh(M.glass, 'glass');

  // ---- pillars over side glass ----
  var pil = new Acc(), bp = new Acc();
  [-1, 1].forEach(function (sx) {
    pil.grid(2, 6, function (a, b) { return gp(lerp(-10.6, -6.0, b) + (a - 0.5) * 1.1, lerp(IB - 0.05, IR + 0.05, b), 0.6, sx); });
    pil.grid(2, 5, function (a, b) { return gp(lerp(14.4, 15.4, b) + (a - 0.5) * 0.9, lerp(IB - 0.05, IR, b), 0.6, sx); });
    bp.grid(2, 5, function (a, b) { return gp(lerp(2.7, 2.4, b) + (a - 0.5) * 1.2, lerp(IB - 0.05, IR - 0.2, b), 0.6, sx); });
  });
  pil.mesh(M.body, 'pillars'); bp.mesh(M.trim, 'bPillar');

  // ---- front face ----
  var hh = new Acc(), hr = new Acc(), hl = new Acc(), hpu = new Acc(), fs = new Acc();
  [-1, 1].forEach(function (sx) {
    var cu = sx * 9.6, cvv = 11.9, A = 3.9, B = 2.45;
    hh.grid(8, 5, proj(function (a, b) { var p = sq(2 * a - 1, 2 * b - 1, 0.86); return fr(cu + p[0] * A, cvv + p[1] * B); }, 0.25, LF));
    hr.grid(32, 1, proj(function (a, b) { var e = perim(a), p = sq(e[0], e[1], 0.86), tt = lerp(-0.1, 0.42, b); return fr(cu + p[0] * (A + tt), cvv + p[1] * (B + tt)); }, 0.45, LF));
    [-1.55, 1.55].forEach(function (o) {
      hl.grid(5, 5, proj(function (a, b) { var p = sq(2 * a - 1, 2 * b - 1, 1); return fr(cu + o + p[0] * 1.3, cvv - 0.1 + p[1] * 1.3); }, 0.5, LF));
      hpu.grid(3, 3, proj(function (a, b) { var p = sq(2 * a - 1, 2 * b - 1, 1); return fr(cu + o + p[0] * 0.55, cvv - 0.1 + p[1] * 0.55); }, 0.72, LF));
    });
  });
  hh.mesh(M.house, 'headHousing'); hr.mesh(M.glow, 'headRing'); hl.mesh(M.lens, 'headLens'); hpu.mesh(M.glow, 'headPupil');
  fs.grid(10, 1, proj(function (a, b) { var e = endR(a, 4); return fr(lerp(-4.9, 4.9, a), 11.9 + (b - 0.5) * 0.45 * e); }, 0.25, LF));
  fs.grid(12, 2, proj(function (a, b) { var p = sq(2 * a - 1, 2 * b - 1, 0.6); return fr(p[0] * 9.4, 6.2 + p[1] * 1.25); }, 0.25, LF));
  fs.mesh(M.trim, 'frontSlit');

  // ---- rear ----
  function lampH(t) { return lerp(1.6, 1.25, t) * endR(t, 8); }
  function lampRay(sx, t, s) { return rr(sx * lerp(0.36, 0.95, t), 13.9 + s * lampH(t)); }
  var tl = new Acc(), rf2 = new Acc(), sm = new Acc();
  [-1, 1].forEach(function (sx) {
    tl.grid(14, 4, proj(function (a, b) { return lampRay(sx, a, 2 * b - 1); }, 0.25, LRr));
    var ga = new Acc();
    [[0.07, 0.25], [0.30, 0.86]].forEach(function (rg) {
      ga.grid(6, 1, proj(function (a, b) { return lampRay(sx, lerp(rg[0], rg[1], a), lerp(0.42, 0.68, b)); }, 0.45, LRr));
      ga.grid(6, 1, proj(function (a, b) { return lampRay(sx, lerp(rg[0], rg[1], a), lerp(-0.68, -0.42, b)); }, 0.45, LRr));
    });
    ga.grid(1, 4, proj(function (a, b) { return lampRay(sx, lerp(0.83, 0.88, a), lerp(-0.68, 0.68, b)); }, 0.45, LRr));
    ga.mesh(M.tail, 'tail');
    rf2.grid(4, 1, proj(function (a, b) { return rr(sx * lerp(0.6, 0.8, a), 7.0 + (b - 0.5) * 0.45 * endR(a, 4)); }, 0.45, LRr));
    sm.grid(1, 10, proj(function (a, b) { return rx(sx * (7.5 + (a - 0.5) * 0.18), lerp(7.6, 12.2, b)); }, 0.48, LRr));
  });
  tl.mesh(M.tailLens, 'tailLens'); rf2.mesh(M.tailLens, 'reflector');
  sm.grid(8, 1, proj(function (a, b) { return rx(lerp(-3.3, 3.3, a), lerp(13.2, 13.5, b)); }, 0.45, LRr));
  var rec = new Acc(); rec.grid(8, 4, proj(function (a, b) { var p = sq(2 * a - 1, 2 * b - 1, 0.5); return rx(p[0] * 3.7, 10.9 + p[1] * 1.95); }, 0.25, LRr)); rec.mesh(M.recess, 'plateRecess');
  var pl = new Acc(); pl.grid(4, 2, proj(function (a, b) { var p = sq(2 * a - 1, 2 * b - 1, 0.25); return rx(p[0] * 2.9, 10.8 + p[1] * 1.4); }, 0.5, LRr)); pl.mesh(M.plate, 'plate');
  var tr = new Acc();
  tr.grid(20, 3, proj(function (a, b) { var e = endR(a, 6); return rr(lerp(-0.86, 0.86, a), lerp(6.6 - 1.5 * e, 6.6 + 1.5 * e, b)); }, 0.25, LRr));

  // ---- side ----
  function poly(pts, wid, sx, off) {
    var L = [0]; for (var n = 1; n < pts.length; n++) L.push(L[n - 1] + Math.hypot(pts[n][0] - pts[n - 1][0], pts[n][1] - pts[n - 1][1]));
    var tot = L[L.length - 1];
    sm.grid(Math.max(2, Math.ceil(tot / 0.9)), 1, proj(function (a, b) {
      var s = a * tot, kk = 1; while (kk < L.length - 1 && L[kk] < s) kk++;
      var p0 = pts[kk - 1], p1 = pts[kk], f = clamp((s - L[kk - 1]) / ((L[kk] - L[kk - 1]) || 1), 0, 1);
      var tz = p1[0] - p0[0], ty = p1[1] - p0[1], tlen = Math.hypot(tz, ty) || 1;
      var zz = lerp(p0[0], p1[0], f) - ty / tlen * (b - 0.5) * wid, yy = lerp(p0[1], p1[1], f) + tz / tlen * (b - 0.5) * wid;
      return [[0, yy, zz], [sx, 0, 0]];
    }, off, sx > 0 ? LSR : LSL));
  }
  [-1, 1].forEach(function (sx) {
    var LS = sx > 0 ? LSR : LSL;
    tr.grid(14, 2, proj(function (a, b) { var e = endR(a, 8); return [[0, lerp(4.1 - 0.85 * e, 4.1 + 0.85 * e, b), lerp(-10.4, 10.0, a)], [sx, 0, 0]]; }, 0.25, LS));
    poly([[-10.6, 5.1], [-10.7, 10], [-10.2, 15.2]], 0.16, sx, 0.25);
    poly([[2.7, 5.1], [2.45, 15.7]], 0.16, sx, 0.25);
    poly([[10.2, 5.1], [10.6, 9.8], [12.2, 12.8], [13.7, 15.9]], 0.16, sx, 0.25);
  });
  tr.mesh(M.trim, 'blackTrim');
  sm.mesh(M.seam, 'seams');

  // ---- fenders & wheel houses ----
  var a0 = Math.asin(clamp((AY - 2.6) / (AR + 0.25), -1, 1));
  var torG = new THREE.TorusGeometry(AR + 0.25, 0.85, 6, 16, Math.PI + 2 * a0); torG.rotateZ(-a0); torG.rotateY(Math.PI / 2);
  var a1 = Math.asin(clamp((AY - 2.6) / (AR - 0.05), -1, 1));
  var linG = new THREE.CylinderGeometry(AR - 0.05, AR - 0.05, 5.4, 12, 1, true, -a1, Math.PI + 2 * a1); linG.rotateZ(Math.PI / 2);
  var wallG = new THREE.CircleGeometry(AR, 14); wallG.rotateY(Math.PI / 2);
  [-1, 1].forEach(function (sx) {
    WZ.forEach(function (wz) {
      var wx = W(wz);
      var fl = new THREE.Mesh(torG, M.body); fl.scale.set(0.5, 1, 1); fl.position.set(sx * (wx + 0.25), AY, wz); body.add(fl);
      var ln = new THREE.Mesh(linG, M.trim); ln.position.set(sx * (wx - 2.6), AY, wz); body.add(ln);
      var wl = new THREE.Mesh(wallG, M.trim); wl.position.set(sx * (wx - 5.25), AY, wz); body.add(wl);
    });
  });

  // ---- spoiler ----
  var ssh = new THREE.Shape();
  ssh.moveTo(-1.9, 0); ssh.lineTo(1.3, -0.35); ssh.quadraticCurveTo(2.1, -0.32, 2.0, 0.2); ssh.lineTo(-1.2, 0.8); ssh.quadraticCurveTo(-2.1, 0.65, -1.9, 0);
  var swr = WR(21.2, W(21.2)) - 1.8;
  var spg = new THREE.ExtrudeGeometry(ssh, { depth: 2 * swr, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.25, bevelSegments: 2, curveSegments: 4 });
  spg.translate(0, 0, -swr); spg.rotateY(-Math.PI / 2);
  var spo = new THREE.Mesh(spg, M.body); spo.name = 'spoiler'; spo.position.set(0, YT(21.2) - 0.15, 21.2); body.add(spo);

  // ---- mirrors ----
  var mirG = new THREE.SphereGeometry(1, 10, 7), stG = new THREE.CylinderGeometry(0.4, 0.5, 2.2, 8); stG.rotateZ(Math.PI / 2);
  [-1, 1].forEach(function (sx) {
    var mh = new THREE.Mesh(mirG, M.body); mh.scale.set(1.6, 1.15, 1.0); mh.position.set(sx * 15.8, 15.9, -10.3); body.add(mh);
    var st = new THREE.Mesh(stG, M.body); st.position.set(sx * 14.1, 15.2, -10.2); body.add(st);
  });

  // ---- door handles ----
  var hdG = new THREE.CapsuleGeometry(0.42, 2.3, 3, 8); hdG.rotateX(Math.PI / 2);
  [-1, 1].forEach(function (sx) { [0.4, 11.4].forEach(function (hz) { var hd = new THREE.Mesh(hdG, M.recess); hd.position.set(sx * (W(hz) + 0.1), 13.9, hz); body.add(hd); }); });

  // ---- rear wiper ----
  var wp0 = topPt(25.7, 0, 0.6), wp1 = topPt(24.3, -6.0, 0.7);
  var wd = new THREE.Vector3().subVectors(wp1, wp0), wl2 = wd.length() || 1;
  var arm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.25, wl2), M.trim);
  arm.position.copy(wp0).add(wp1).multiplyScalar(0.5);
  arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), wd.clone().divideScalar(wl2));
  body.add(arm);
  var piv = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.5, 8), M.trim);
  piv.position.copy(wp0);
  var pn = topPt(25.7, 0, 1.0).sub(topPt(25.7, 0, 0)); if (pn.lengthSq() > 1e-8) piv.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pn.normalize());
  body.add(piv);

  // ---------------- wheels ----------------
  function V2(a) { return a.map(function (p) { return new THREE.Vector2(p[0], p[1]); }); }
  var tireG = new THREE.LatheGeometry(V2([[4.1, -2.15], [4.85, -2.4], [5.5, -2.35], [5.88, -1.95], [6, -1.1], [6, 1.1], [5.88, 1.95], [5.5, 2.35], [4.85, 2.4], [4.1, 2.15]]), 16);
  tireG.rotateZ(-Math.PI / 2);
  var rimG = new THREE.LatheGeometry(V2([[3.7, 1.05], [4.15, 1.3], [4.3, 0.95], [4.2, -1.7]]), 16); rimG.rotateZ(-Math.PI / 2);
  var discG = new THREE.CircleGeometry(3.9, 16); discG.rotateY(Math.PI / 2); discG.translate(0.1, 0, 0);
  var hubG = new THREE.CylinderGeometry(1.2, 1.35, 0.8, 12); hubG.rotateZ(-Math.PI / 2); hubG.translate(1.05, 0, 0);
  var capG = new THREE.CylinderGeometry(0.5, 0.55, 0.3, 8); capG.rotateZ(-Math.PI / 2); capG.translate(1.55, 0, 0);
  var sp = [], si = [];
  for (var kk = 0; kk < 5; kk++) for (var mm = -1; mm <= 1; mm += 2) {
    var th = kk * Math.PI * 2 / 5, cy = Math.cos(th), cz = Math.sin(th), ty = -cz, tz = cy, of = mm * 0.42;
    var b0 = sp.length / 3;
    var VV = function (rad, o, xx) { sp.push(xx, cy * rad + ty * o, cz * rad + tz * o); };
    VV(1.05, of - 0.36, 1.35); VV(1.05, of + 0.36, 1.35); VV(3.85, of + 0.26, 1.0); VV(3.85, of - 0.26, 1.0);
    VV(1.05, of - 0.36, 0.8); VV(1.05, of + 0.36, 0.8); VV(3.85, of + 0.26, 0.45); VV(3.85, of - 0.26, 0.45);
    [[0, 1, 2, 3], [4, 7, 6, 5], [0, 3, 7, 4], [1, 5, 6, 2], [3, 2, 6, 7], [0, 4, 5, 1]].forEach(function (f) {
      si.push(b0 + f[0], b0 + f[1], b0 + f[2], b0 + f[0], b0 + f[2], b0 + f[3]);
    });
  }
  var spokeG = new THREE.BufferGeometry(); spokeG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); spokeG.setIndex(si);
  spokeG = spokeG.toNonIndexed(); spokeG.computeVertexNormals();
  [['wheelFL', -12.4, -18], ['wheelFR', 12.4, -18], ['wheelRL', -12.4, 18], ['wheelRR', 12.4, 18]].forEach(function (wdef) {
    var wg = new THREE.Group(); wg.name = wdef[0]; wg.position.set(wdef[1], 6, wdef[2]);
    var spin = new THREE.Group(); spin.name = 'spin'; wg.add(spin);
    var hold = new THREE.Group(); if (wdef[1] < 0) hold.scale.x = -1; spin.add(hold);
    hold.add(new THREE.Mesh(tireG, M.tire));
    hold.add(new THREE.Mesh(rimG, M.wheel));
    hold.add(new THREE.Mesh(discG, M.trim));
    hold.add(new THREE.Mesh(spokeG, M.wheel));
    hold.add(new THREE.Mesh(hubG, M.wheel));
    hold.add(new THREE.Mesh(capG, M.trim));
    root.add(wg);
  });

  // ゲームの当たり判定（前後のタイヤの間 32）に合わせる
  var fitted = new THREE.Group(); root.scale.set(1.02, 0.97, 0.9); fitted.add(root);
  return fitted;
};
