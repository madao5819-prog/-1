(function () {
  var T = null;
  var TEX = null;

  // ---------- 手続き的テクスチャ（合計3枚・各256px、全モデルで共有） ----------
  function texs() {
    if (TEX) return TEX;
    function cv() { var c = document.createElement('canvas'); c.width = 256; c.height = 256; return c; }
    var seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }

    // 1) 瓦・ブロック（段ちがいの目地）
    var c1 = cv(), x1 = c1.getContext('2d');
    for (var r = 0; r < 8; r++) {
      var y0 = r * 32;
      var g1 = x1.createLinearGradient(0, y0, 0, y0 + 32);
      g1.addColorStop(0, '#ffffff'); g1.addColorStop(0.65, '#f2f2f2'); g1.addColorStop(1, '#c6c6c6');
      x1.fillStyle = g1; x1.fillRect(0, y0, 256, 32);
      x1.fillStyle = '#b4b4b4'; x1.fillRect(0, y0 + 30, 256, 2);
      var off = (r % 2) * 16;
      for (var k = -1; k < 9; k++) {
        x1.fillStyle = '#cdcdcd'; x1.fillRect(off + k * 32 - 1, y0, 2, 30);
        x1.fillStyle = 'rgba(255,255,255,0.7)'; x1.fillRect(off + k * 32 + 1, y0 + 2, 2, 26);
      }
    }

    // 2) 板張り・木目
    var c2 = cv(), x2 = c2.getContext('2d');
    for (var b = 0; b < 8; b++) {
      var yb = b * 32;
      var g2 = x2.createLinearGradient(0, yb, 0, yb + 32);
      g2.addColorStop(0, '#ffffff'); g2.addColorStop(1, '#e9e9e9');
      x2.fillStyle = g2; x2.fillRect(0, yb, 256, 32);
      x2.lineWidth = 1.5;
      for (var q = 0; q < 6; q++) {
        x2.strokeStyle = 'rgba(140,105,70,' + (0.08 + rnd() * 0.1).toFixed(3) + ')';
        var yy = yb + 4 + rnd() * 22;
        x2.beginPath(); x2.moveTo(0, yy);
        x2.bezierCurveTo(85, yy + rnd() * 6 - 3, 170, yy + rnd() * 6 - 3, 256, yy);
        x2.stroke();
      }
      x2.fillStyle = '#b9b9b9'; x2.fillRect(0, yb + 29, 256, 3);
      x2.fillStyle = 'rgba(255,255,255,0.9)'; x2.fillRect(0, yb, 256, 1);
    }

    // 3) 窓ガラス（空の映り込み＋カーテン）
    var c3 = cv(), x3 = c3.getContext('2d');
    var g3 = x3.createLinearGradient(0, 0, 0, 256);
    g3.addColorStop(0, '#6cbde8'); g3.addColorStop(0.6, '#bde5f8'); g3.addColorStop(1, '#e4f5fd');
    x3.fillStyle = g3; x3.fillRect(0, 0, 256, 256);
    x3.fillStyle = 'rgba(255,255,255,0.8)';
    var cl = [[78, 62, 40, 13], [118, 72, 28, 11], [196, 44, 32, 11]];
    for (var e = 0; e < cl.length; e++) { x3.beginPath(); x3.ellipse(cl[e][0], cl[e][1], cl[e][2], cl[e][3], 0, 0, Math.PI * 2); x3.fill(); }
    x3.fillStyle = 'rgba(255,255,255,0.35)';
    x3.beginPath(); x3.moveTo(150, 0); x3.lineTo(200, 0); x3.lineTo(110, 256); x3.lineTo(60, 256); x3.closePath(); x3.fill();
    x3.fillStyle = 'rgba(255,255,255,0.25)';
    x3.beginPath(); x3.moveTo(214, 0); x3.lineTo(230, 0); x3.lineTo(140, 256); x3.lineTo(124, 256); x3.closePath(); x3.fill();
    function curtain(x0, d) {
      x3.fillStyle = '#fff2da';
      x3.beginPath(); x3.moveTo(x0, 10); x3.lineTo(x0 + d * 58, 10);
      x3.quadraticCurveTo(x0 + d * 20, 140, x0 + d * 34, 256); x3.lineTo(x0, 256); x3.closePath(); x3.fill();
      x3.strokeStyle = 'rgba(200,150,100,0.45)'; x3.lineWidth = 3;
      for (var p = 1; p < 4; p++) {
        x3.beginPath(); x3.moveTo(x0 + d * p * 13, 12);
        x3.quadraticCurveTo(x0 + d * p * 6, 140, x0 + d * p * 8, 256); x3.stroke();
      }
    }
    curtain(0, 1); curtain(256, -1);
    x3.fillStyle = '#d6bf9b'; x3.fillRect(0, 4, 256, 8);
    x3.fillStyle = '#f2f2ee'; x3.fillRect(123, 0, 10, 256);
    x3.fillStyle = 'rgba(0,0,0,0.12)'; x3.fillRect(133, 0, 3, 256);
    x3.strokeStyle = 'rgba(40,60,80,0.35)'; x3.lineWidth = 6; x3.strokeRect(3, 3, 250, 250);

    var t1 = new T.CanvasTexture(c1), t2 = new T.CanvasTexture(c2), t3 = new T.CanvasTexture(c3);
    t1.wrapS = t1.wrapT = T.RepeatWrapping;
    t2.wrapS = t2.wrapT = T.RepeatWrapping;
    TEX = { tile: t1, board: t2, win: t3 };
    return TEX;
  }

  // ---------- マテリアル（1軒につき6個） ----------
  function mats(o) {
    var t = texs();
    function ph(c, map, ds) {
      var m = new T.MeshPhongMaterial({ color: c, specular: 0x161616, shininess: 24 });
      if (map) m.map = map;
      if (ds) m.side = T.DoubleSide;
      return m;
    }
    function la(c, map) { var m = new T.MeshLambertMaterial({ color: c }); if (map) m.map = map; return m; }
    return {
      roof: ph(o.roof, o.roofBoard ? t.board : t.tile, true),
      wall: la(o.wall, o.wallBoard ? t.board : null),
      trim: ph(o.trim),
      glass: new T.MeshPhongMaterial({ color: 0xffffff, map: t.win, specular: 0x333333, shininess: 50, emissive: 0x262626 }),
      wood: la(o.wood, t.board),
      green: la(o.green)
    };
  }

  // ---------- 形状ヘルパー ----------
  function wuv(g, s) {
    var p = g.attributes.position, n = g.attributes.normal, c = p.count, a = new Float32Array(c * 2);
    for (var i = 0; i < c; i++) {
      var nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i));
      var x = p.getX(i), y = p.getY(i), z = p.getZ(i), u, v;
      if (ny >= nx && ny >= nz) { if (nx > nz) { u = z; v = x; } else { u = x; v = z; } }
      else if (nx >= nz) { u = z; v = y; }
      else { u = x; v = y; }
      a[i * 2] = u * s; a[i * 2 + 1] = v * s;
    }
    g.setAttribute('uv', new T.BufferAttribute(a, 2));
    return g;
  }
  // 面取りした箱
  function rb(w, h, d, b, seg, s) {
    b = Math.max(0.02, Math.min(b, w * 0.45, h * 0.45, d * 0.45));
    var hw = w / 2 - b, hh = h / 2 - b, sh = new T.Shape();
    sh.moveTo(-hw, -hh); sh.lineTo(hw, -hh); sh.lineTo(hw, hh); sh.lineTo(-hw, hh);
    var dp = d - 2 * b;
    var g = new T.ExtrudeGeometry(sh, { depth: dp, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: 0, bevelSegments: seg || 1, curveSegments: 1, steps: 1 });
    g.translate(0, 0, -dp / 2);
    return wuv(g, s || 1 / 14);
  }
  function box(w, h, d, s) { return wuv(new T.BoxGeometry(w, h, d), s || 1 / 14); }
  // 断面(u,y)を軸方向に押し出す。axis 'x' なら u→z、'z' なら u→x
  function prism(pts, len, axis, b, s) {
    var sh = new T.Shape();
    sh.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
    var dp = len - 2 * b;
    var g = new T.ExtrudeGeometry(sh, { depth: dp, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: 0, bevelSegments: 1, curveSegments: 1, steps: 1 });
    g.translate(0, 0, -dp / 2);
    if (axis === 'x') g.rotateY(-Math.PI / 2);
    return wuv(g, s || 1 / 14);
  }
  // 厚みのある寄棟屋根（棟は x 方向）
  function hip(a, b, r, e, top, t) {
    var E = [[-a, e, b], [a, e, b], [a, e, -b], [-a, e, -b]], R = [[-r, top, 0], [r, top, 0]];
    var e2 = e - t, t2 = top - t * 1.3;
    var F = [[-a, e2, b], [a, e2, b], [a, e2, -b], [-a, e2, -b]], Q = [[-r, t2, 0], [r, t2, 0]];
    var P = [];
    function tri(p, q, s) { P.push(p[0], p[1], p[2], q[0], q[1], q[2], s[0], s[1], s[2]); }
    tri(E[0], E[1], R[1]); tri(E[0], R[1], R[0]);
    tri(E[2], E[3], R[0]); tri(E[2], R[0], R[1]);
    tri(E[1], E[2], R[1]); tri(E[3], E[0], R[0]);
    tri(F[0], Q[1], F[1]); tri(F[0], Q[0], Q[1]);
    tri(F[2], Q[0], F[3]); tri(F[2], Q[1], Q[0]);
    tri(F[1], Q[1], F[2]); tri(F[3], Q[0], F[0]);
    for (var i = 0; i < 4; i++) { var j = (i + 1) % 4; tri(F[i], F[j], E[j]); tri(F[i], E[j], E[i]); }
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    g.computeVertexNormals();
    return g;
  }
  function put(g, geo, mat, x, y, z, ry) {
    var m = new T.Mesh(geo, mat);
    m.position.set(x, y, z);
    if (ry) m.rotation.y = ry;
    g.add(m);
    return m;
  }
  function rod(g, a, b, r, mat, seg) {
    var p1 = new T.Vector3(a[0], a[1], a[2]), p2 = new T.Vector3(b[0], b[1], b[2]);
    var v = new T.Vector3().subVectors(p2, p1), L = v.length();
    var m = new T.Mesh(new T.CylinderGeometry(r, r, L, seg || 6, 1, true), mat);
    m.position.copy(p1).addScaledVector(v, 0.5);
    m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
    g.add(m);
    return m;
  }
  function ridgeX(g, x, y, z, len, r, mat) {
    var c = new T.CylinderGeometry(r, r, len, 8, 1, false); c.rotateZ(Math.PI / 2);
    put(g, wuv(c, 1 / 18), mat, x, y, z);
  }
  function ridgeZ(g, x, y, z, len, r, mat) {
    var c = new T.CylinderGeometry(r, r, len, 8, 1, false); c.rotateX(Math.PI / 2);
    put(g, wuv(c, 1 / 18), mat, x, y, z);
  }

  // ---------- 部品 ----------
  function win(g, m, x, y, z, ry, w, h) {
    var s = new T.Group();
    put(s, rb(w + 1.6, h + 1.6, 0.8, 0.3, 1), m.trim, 0, 0, 0.4);
    var gl = new T.Mesh(new T.PlaneGeometry(w, h), m.glass);
    gl.position.z = 1.05; s.add(gl);
    put(s, box(w + 3, 0.8, 2), m.trim, 0, -h / 2 - 1.0, 1.0);
    s.position.set(x, y, z); s.rotation.y = ry || 0;
    g.add(s);
  }
  function door(g, m, x, zf, w, h, fm, lm, cm, sm) {
    var b = 2;
    put(g, rb(w + 2, h + 1.2, 0.8, 0.3, 1), fm, x, b + h / 2 + 0.1, zf + 0.4);
    put(g, rb(w, h, 0.8, 0.25, 1), lm, x, b + h / 2, zf + 1.0);
    var gl = new T.Mesh(new T.PlaneGeometry(w * 0.22, h * 0.6), m.glass);
    gl.position.set(x + w * 0.25, b + h * 0.55, zf + 1.65); g.add(gl);
    put(g, box(0.5, 1.6, 0.6), fm, x - w * 0.3, b + h * 0.45, zf + 1.6);
    put(g, rb(w + 6, 0.9, 4.5, 0.35, 1), cm, x, b + h + 2.2, zf + 2.25);
    put(g, rb(w + 6, 2, 4.5, 0.3, 1), sm, x, 1, zf + 2.25);
    put(g, rb(w + 8, 1, 7, 0.3, 1), sm, x, 0.5, zf + 3.5);
  }
  function balcony(g, cx, zf, yt, w, d, style, sm, rm) {
    put(g, rb(w, 1.2, d, 0.3, 1), sm, cx, yt - 0.6, zf + d / 2);
    var zr = zf + d - 0.45, hx = w / 2 - 0.45;
    if (style === 'bars') {
      put(g, box(w, 0.7, 0.9), rm, cx, yt + 5.6, zr);
      put(g, box(0.9, 0.7, d - 0.9), rm, cx - hx, yt + 5.6, zf + (d - 0.9) / 2);
      put(g, box(0.9, 0.7, d - 0.9), rm, cx + hx, yt + 5.6, zf + (d - 0.9) / 2);
      var n = Math.max(2, Math.round(w / 3) + 1);
      for (var i = 0; i < n; i++) put(g, box(0.45, 5.3, 0.45), rm, cx - hx + 2 * hx * i / (n - 1), yt + 2.65, zr);
      put(g, box(0.45, 5.3, 0.45), rm, cx - hx, yt + 2.65, zf + d / 2 - 0.2);
      put(g, box(0.45, 5.3, 0.45), rm, cx + hx, yt + 2.65, zf + d / 2 - 0.2);
      put(g, box(w - 0.4, 0.5, 0.6), rm, cx, yt + 1.0, zr);
    } else {
      put(g, rb(w, 5.6, 0.8, 0.3, 1), rm, cx, yt + 2.8, zf + d - 0.4);
      put(g, rb(0.8, 5.6, d - 0.8, 0.3, 1), rm, cx - w / 2 + 0.4, yt + 2.8, zf + (d - 0.8) / 2);
      put(g, rb(0.8, 5.6, d - 0.8, 0.3, 1), rm, cx + w / 2 - 0.4, yt + 2.8, zf + (d - 0.8) / 2);
    }
  }
  function ac(g, x, z, ry, bm, fm) {
    var s = new T.Group();
    put(s, rb(7, 5, 2.6, 0.4, 1), bm, 0, 3.1, 1.5);
    var f = new T.Mesh(new T.CylinderGeometry(1.6, 1.6, 0.3, 10, 1), fm);
    f.rotation.x = Math.PI / 2; f.position.set(-1.1, 3.1, 3.0); s.add(f);
    put(s, box(0.6, 0.6, 2), fm, -2.6, 0.3, 1.5);
    put(s, box(0.6, 0.6, 2), fm, 2.6, 0.3, 1.5);
    s.position.set(x, 0, z); s.rotation.y = ry;
    g.add(s);
  }
  function pot(g, x, z, pm, gm, s) {
    s = s || 1;
    put(g, new T.CylinderGeometry(1.3 * s, 0.95 * s, 2 * s, 7), pm, x, s, z);
    var b = put(g, new T.SphereGeometry(1.75 * s, 7, 5), gm, x, 3.1 * s, z);
    b.scale.y = 0.85;
  }
  // 敷地まわりの塀（または生け垣）と門柱。gx0,gx1 は門柱の中心 x
  function perimeter(g, gx0, gx1, h, mat, postM, capM, plateM, hedge) {
    var zf = 23.4, d = hedge ? 2.4 : 1.4;
    var sx = 27 - d / 2 - 0.2, bz = -(25 - d / 2 - 0.2);
    function seg(w, hh, dd) { return hedge ? rb(w, hh, dd, 0.9, 1) : rb(w, hh, dd, 0.3, 1); }
    put(g, seg(gx0 + sx, h, d), mat, (gx0 - sx) / 2, h / 2, zf);
    put(g, seg(sx - gx1, h, d), mat, (gx1 + sx) / 2, h / 2, zf);
    var sl = zf - bz, sc = (zf + bz) / 2;
    put(g, hedge ? seg(d, h, sl) : box(d, h, sl), mat, -sx, h / 2, sc);
    put(g, hedge ? seg(d, h, sl) : box(d, h, sl), mat, sx, h / 2, sc);
    put(g, hedge ? seg(2 * sx, h, d) : box(2 * sx, h, d), mat, 0, h / 2, bz);
    var gx = [gx0, gx1];
    for (var i = 0; i < 2; i++) {
      put(g, rb(2.6, 6.5, 2.6, 0.4, 1), postM, gx[i], 3.25, zf);
      put(g, rb(3.2, 0.8, 3.2, 0.3, 1), capM, gx[i], 6.8, zf);
    }
    put(g, box(1.6, 1.0, 0.3), plateM, gx1, 4.8, zf + 1.45);
  }

  window.MODELS = window.MODELS || {};

  // ===== house_a：オレンジ瓦の切妻＋クリーム壁の洋風（布団・洗濯物） =====
  window.MODELS.house_a = function (THREE) {
    T = THREE;
    var m = mats({ roof: 0xee8838, wall: 0xf8e6c0, trim: 0xf1efe8, wood: 0x9a6440, green: 0x6abd4e });
    var g = new THREE.Group(); g.name = 'house_a';
    // 本体（x -21..21, z -20..10, 高さ34）
    put(g, rb(42, 34, 30, 1.0, 2), m.wall, 0, 17, -5);
    put(g, rb(42.6, 1, 30.6, 0.3, 1), m.trim, 0, 17, -5);
    put(g, prism([[-19.8, 33.4], [9.8, 33.4], [-5, 52]], 41.6, 'x', 0), m.wall, 0, 0, 0);
    // 切妻屋根（軒の出3）
    put(g, prism([[-24, 32.15], [-5, 54], [14, 32.15], [14, 30.35], [-5, 52.2], [-24, 30.35]], 48, 'x', 0.4, 1 / 18), m.roof, 0, 0, 0);
    ridgeX(g, 0, 54.6, -5, 49, 1.3, m.roof);
    rod(g, [-24, 31.0, 13.9], [24, 31.0, 13.9], 0.7, m.trim, 6);
    rod(g, [-24, 31.0, -23.9], [24, 31.0, -23.9], 0.7, m.trim, 6);
    rod(g, [20, 31, 13.9], [21.8, 28, 10.8], 0.45, m.trim);
    rod(g, [21.8, 28, 10.8], [21.8, 0, 10.8], 0.45, m.trim);
    rod(g, [-20, 31, -23.9], [-21.8, 28, -20.8], 0.45, m.trim);
    rod(g, [-21.8, 28, -20.8], [-21.8, 0, -20.8], 0.45, m.trim);
    // 玄関
    door(g, m, -12, 10, 6, 11, m.trim, m.wood, m.trim, m.trim);
    // 窓
    win(g, m, 6, 9, 10, 0, 14, 10);
    win(g, m, -12, 25, 10, 0, 8, 8);
    win(g, m, 9, 24, 10, 0, 14, 9);
    win(g, m, 21, 9, -5, Math.PI / 2, 10, 8);
    win(g, m, 21, 25, -5, Math.PI / 2, 8, 8);
    win(g, m, -21, 25, -5, -Math.PI / 2, 8, 8);
    win(g, m, -8, 9, -20, Math.PI, 10, 8);
    win(g, m, 8, 25, -20, Math.PI, 8, 8);
    // ベランダ＋布団＋洗濯物
    balcony(g, 9, 10, 18.2, 20, 5, 'bars', m.trim, m.trim);
    put(g, rb(9, 0.8, 2.2, 0.3, 1), m.roof, 4.5, 24.4, 14.55);
    put(g, rb(9, 5.6, 0.6, 0.25, 1), m.roof, 4.5, 21.6, 15.35);
    rod(g, [11, 31.2, 10.2], [11, 28, 12.4], 0.25, m.trim, 4);
    rod(g, [18, 31.2, 10.2], [18, 28, 12.4], 0.25, m.trim, 4);
    rod(g, [10.5, 28, 12.4], [18.5, 28, 12.4], 0.3, m.trim, 6);
    put(g, box(2.6, 3.2, 0.35), m.trim, 12.6, 26.2, 12.4);
    put(g, box(2.6, 3.0, 0.35), m.green, 15.1, 26.3, 12.4);
    put(g, box(1.6, 3.6, 0.3), m.roof, 17.3, 26.0, 12.4);
    // 室外機・植木鉢
    ac(g, 21, 0, Math.PI / 2, m.trim, m.wood);
    pot(g, -20.5, 12.5, m.roof, m.green, 1);
    pot(g, -3, 13, m.roof, m.green, 1);
    // ブロック塀と門柱
    perimeter(g, -17.6, -6.4, 4.5, m.trim, m.wall, m.trim, m.wood, false);
    return g;
  };

  // ===== house_b：濃い青の寄棟＋白壁＋木の格子の和モダン =====
  window.MODELS.house_b = function (THREE) {
    T = THREE;
    var m = mats({ roof: 0x2f4b85, wall: 0xeeece6, trim: 0x4b5059, wood: 0xc8915a, green: 0x4f9f48 });
    var g = new THREE.Group(); g.name = 'house_b';
    // 2階建ての母屋（x -22..12, z -19..7）と平屋の棟（x 11..23, z -15..9）
    put(g, rb(34, 34, 26, 0.8, 2), m.wall, -5, 17, -6);
    put(g, rb(12, 14, 24, 0.6, 2), m.wall, 17, 7, -3);
    put(g, rb(34.6, 1.6, 26.6, 0.3, 1), m.trim, -5, 0.8, -6);
    // 寄棟屋根
    var h1 = hip(20, 16, 4, 33.5, 53, 1.6); h1.translate(-5, 0, -6);
    put(g, wuv(h1, 1 / 18), m.roof, 0, 0, 0);
    var c1 = new THREE.CylinderGeometry(1.1, 1.1, 9, 6, 1, false); c1.rotateZ(Math.PI / 2);
    put(g, wuv(c1, 1 / 18), m.roof, -5, 53.1, -6);
    rod(g, [-25, 33.9, 10], [-9, 53.2, -6], 0.7, m.roof);
    rod(g, [15, 33.9, 10], [-1, 53.2, -6], 0.7, m.roof);
    rod(g, [15, 33.9, -22], [-1, 53.2, -6], 0.7, m.roof);
    rod(g, [-25, 33.9, -22], [-9, 53.2, -6], 0.7, m.roof);
    var h2 = hip(14, 8, 6, 13.8, 20, 1.2); h2.rotateY(Math.PI / 2); h2.translate(17, 0, -3);
    put(g, wuv(h2, 1 / 18), m.roof, 0, 0, 0);
    var c2 = new THREE.CylinderGeometry(0.9, 0.9, 13, 6, 1, false); c2.rotateX(Math.PI / 2);
    put(g, wuv(c2, 1 / 18), m.roof, 17, 20.1, -3);
    rod(g, [-25, 33.1, 10.2], [15, 33.1, 10.2], 0.7, m.trim);
    rod(g, [-25, 33.1, -22.2], [15, 33.1, -22.2], 0.7, m.trim);
    rod(g, [9, 13.4, 11.2], [25, 13.4, 11.2], 0.6, m.trim);
    rod(g, [-24, 33, 10.2], [-22.7, 30, 7.7], 0.45, m.trim);
    rod(g, [-22.7, 30, 7.7], [-22.7, 0, 7.7], 0.45, m.trim);
    // 木の格子（2階正面）
    put(g, box(15, 0.8, 2.8), m.wood, -13, 19, 8.4);
    put(g, box(15, 0.8, 2.8), m.wood, -13, 32, 8.4);
    for (var i = 0; i < 9; i++) put(g, box(0.8, 13, 1), m.wood, -20 + i * 1.75, 25.5, 9.4);
    // 窓
    win(g, m, -13, 25.5, 7, 0, 10, 9);
    win(g, m, 3, 23.5, 7, 0, 10, 9);
    win(g, m, -13, 9, 7, 0, 12, 8);
    win(g, m, 3, 9, 7, 0, 6, 7);
    win(g, m, -22, 25, -6, -Math.PI / 2, 8, 8);
    win(g, m, -22, 9, -10, -Math.PI / 2, 8, 7);
    win(g, m, -12, 25, -19, Math.PI, 8, 8);
    win(g, m, 2, 9, -19, Math.PI, 10, 7);
    win(g, m, 23, 7, -3, Math.PI / 2, 8, 6);
    // ベランダ（木の腰壁）
    balcony(g, 3, 7, 17.6, 14, 4.5, 'panel', m.wall, m.wood);
    // 玄関（平屋の棟）
    door(g, m, 17, 9, 6, 10, m.trim, m.wood, m.wood, m.trim);
    // 室外機・鉢・植栽
    ac(g, -22, 2, -Math.PI / 2, m.wall, m.trim);
    pot(g, 8.5, 12, m.trim, m.green, 1);
    var sb = put(g, new THREE.SphereGeometry(3, 7, 5), m.green, -18, 2.6, 18); sb.scale.y = 0.8;
    // 生け垣と門柱
    perimeter(g, 12, 22, 4.6, m.green, m.trim, m.wood, m.wood, true);
    return g;
  };

  // ===== house_c：赤茶の屋根＋うすい緑の板壁、出窓と小さな煙突 =====
  window.MODELS.house_c = function (THREE) {
    T = THREE;
    var m = mats({ roof: 0xa44f38, wall: 0xbde2b6, wallBoard: true, trim: 0xf2f0e9, wood: 0x7d5236, green: 0x62b84c });
    var g = new THREE.Group(); g.name = 'house_c';
    // 本体（x -19..19, z -19..9, 高さ33）妻面が正面
    put(g, rb(38, 33, 28, 0.8, 2), m.wall, 0, 16.5, -5);
    put(g, prism([[-18.8, 32.4], [18.8, 32.4], [0, 53.8]], 27.6, 'z', 0), m.wall, 0, 0, -5);
    put(g, rb(38.6, 1.6, 28.6, 0.3, 1), m.trim, 0, 0.8, -5);
    // 切妻屋根（棟は前後方向）
    put(g, prism([[-22, 31.8], [0, 56], [22, 31.8], [22, 30], [0, 54.2], [-22, 30]], 34, 'z', 0.4, 1 / 18), m.roof, 0, 0, -5);
    ridgeZ(g, 0, 56.5, -5, 35, 1.2, m.roof);
    rod(g, [21.9, 30.2, -22], [21.9, 30.2, 12], 0.7, m.trim);
    rod(g, [-21.9, 30.2, -22], [-21.9, 30.2, 12], 0.7, m.trim);
    rod(g, [21.9, 30, 11.5], [19.7, 27, 9.7], 0.45, m.trim);
    rod(g, [19.7, 27, 9.7], [19.7, 0, 9.7], 0.45, m.trim);
    // 煙突
    put(g, rb(4.5, 12, 4.5, 0.4, 1, 1 / 10), m.roof, 11, 46, -11);
    put(g, rb(5.6, 1, 5.6, 0.3, 1), m.trim, 11, 52.3, -11);
    // 出窓
    var bay = new THREE.Group();
    var s1 = new THREE.Shape(); s1.moveTo(-8, 0); s1.lineTo(8, 0); s1.lineTo(5, -3.5); s1.lineTo(-5, -3.5);
    var bg = new THREE.ExtrudeGeometry(s1, { depth: 7, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 1, curveSegments: 1, steps: 1 });
    bg.rotateX(-Math.PI / 2); bg.translate(0, 3, 0);
    put(bay, wuv(bg, 1 / 14), m.trim, 0, 0, 0);
    var s2 = new THREE.Shape(); s2.moveTo(-9, 0); s2.lineTo(9, 0); s2.lineTo(5.8, -4.6); s2.lineTo(-5.8, -4.6);
    var rg = new THREE.ExtrudeGeometry(s2, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.3, bevelSegments: 1, curveSegments: 1, steps: 1 });
    rg.rotateX(-Math.PI / 2); rg.translate(0, 10.9, 0);
    put(bay, wuv(rg, 1 / 18), m.roof, 0, 0, 0);
    var gf = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 5.5), m.glass); gf.position.set(0, 6.5, 4.05); bay.add(gf);
    var ang = Math.atan2(3.5, 3), nx = Math.sin(ang), nz = Math.cos(ang);
    var gr = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.5), m.glass);
    gr.position.set(6.5 + nx * 0.55, 6.5, 1.75 + nz * 0.55); gr.rotation.y = ang; bay.add(gr);
    var gl = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.5), m.glass);
    gl.position.set(-6.5 - nx * 0.55, 6.5, 1.75 + nz * 0.55); gl.rotation.y = -ang; bay.add(gl);
    bay.position.set(8, 0, 9); g.add(bay);
    // 玄関
    door(g, m, -9, 9, 6, 10, m.trim, m.wood, m.roof, m.trim);
    // 窓
    win(g, m, -9, 23.5, 9, 0, 7, 8);
    win(g, m, 8, 25, 9, 0, 8, 8);
    win(g, m, 0, 41, 8.8, 0, 4, 4);
    win(g, m, 19, 9, -5, Math.PI / 2, 8, 7);
    win(g, m, 19, 25, -5, Math.PI / 2, 8, 8);
    win(g, m, -19, 25, -8, -Math.PI / 2, 8, 8);
    win(g, m, -8, 9, -19, Math.PI, 8, 7);
    win(g, m, 8, 25, -19, Math.PI, 8, 8);
    // ベランダ
    balcony(g, -9, 9, 17.6, 10, 4, 'bars', m.trim, m.trim);
    // 室外機・鉢・植栽
    ac(g, -19, -2, -Math.PI / 2, m.trim, m.wood);
    pot(g, -17.5, 12, m.roof, m.green, 1);
    pot(g, -0.5, 12, m.roof, m.green, 1);
    var b1 = put(g, new THREE.SphereGeometry(2.6, 7, 5), m.green, 16, 2.2, 19); b1.scale.y = 0.85;
    var b2 = put(g, new THREE.SphereGeometry(2.2, 7, 5), m.green, 20.5, 1.9, 19.5); b2.scale.y = 0.85;
    // ブロック塀と門柱
    perimeter(g, -14.6, -3.4, 4.5, m.trim, m.trim, m.roof, m.wood, false);
    return g;
  };

  // ===== house_d：グレーの片流れ屋根＋白箱と木目箱、屋上に太陽光パネル =====
  window.MODELS.house_d = function (THREE) {
    T = THREE;
    var m = mats({ roof: 0x8c939c, roofBoard: true, wall: 0xeeeee9, trim: 0x363c4c, wood: 0xc99459, green: 0x66b84f });
    var g = new THREE.Group(); g.name = 'house_d';
    // 白い箱（x -23..7, z -20..8, 高さ36）
    put(g, rb(30, 36, 28, 1.0, 2), m.wall, -8, 18, -6);
    put(g, prism([[7.8, 35.6], [7.8, 36.5], [-19.8, 48.6], [-19.8, 35.6]], 29.6, 'x', 0), m.wall, -8, 0, 0);
    // 片流れ屋根（前が低く、後ろが高い）
    put(g, prism([[11, 37], [-23, 52], [-23, 50.6], [11, 35.6]], 36, 'x', 0.4, 1 / 14), m.roof, -8, 0, 0);
    rod(g, [-26, 35.2, 11.6], [10, 35.2, 11.6], 0.7, m.trim);
    rod(g, [-23.6, 35.2, 11.6], [-23.6, 33, 8.6], 0.45, m.trim);
    rod(g, [-23.6, 33, 8.6], [-23.6, 0, 8.6], 0.45, m.trim);
    // 太陽光パネル
    var sp = new THREE.Group();
    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 3; c++) {
        put(sp, box(7.6, 0.4, 5.6), m.trim, -8.2 + c * 8.2, 0.25, r === 0 ? -3 : 3);
        put(sp, box(0.25, 0.3, 5.6), m.wall, -8.2 + c * 8.2, 0.5, r === 0 ? -3 : 3);
      }
    }
    sp.position.set(-8, 45.0, -6); sp.rotation.x = Math.atan(15 / 34);
    g.add(sp);
    // 木目の箱（x 6..23, z -16..10, 高さ24）
    put(g, rb(17, 24, 26, 0.8, 2), m.wood, 14.5, 12, -3);
    put(g, rb(17.8, 1.2, 26.8, 0.4, 1), m.trim, 14.5, 24.2, -3);
    // 玄関
    door(g, m, 14.5, 10, 6, 11, m.trim, m.wall, m.trim, m.wall);
    // 窓
    win(g, m, -10, 9, 8, 0, 16, 9);
    win(g, m, -9, 23.5, 8, 0, 14, 8);
    win(g, m, 14.5, 19, 10, 0, 10, 3.5);
    win(g, m, -23, 9, -6, -Math.PI / 2, 10, 7);
    win(g, m, -23, 26, -6, -Math.PI / 2, 8, 8);
    win(g, m, -8, 26, -20, Math.PI, 12, 7);
    win(g, m, -8, 9, -20, Math.PI, 10, 7);
    win(g, m, 23, 13, -3, Math.PI / 2, 4, 12);
    // ベランダ
    balcony(g, -9, 8, 17.6, 22, 4.5, 'bars', m.wall, m.trim);
    // 室外機・鉢・シンボルツリー
    ac(g, 23, -11, Math.PI / 2, m.wall, m.trim);
    pot(g, 5, 13, m.trim, m.green, 1);
    put(g, new THREE.CylinderGeometry(0.6, 0.8, 7, 6), m.wood, -20, 3.5, 16);
    var tr = put(g, new THREE.SphereGeometry(4, 8, 6), m.green, -20, 9.8, 16); tr.scale.y = 0.9;
    // 塀と門柱
    perimeter(g, 9, 20, 4.5, m.wall, m.trim, m.wood, m.wood, false);
    return g;
  };
})();
