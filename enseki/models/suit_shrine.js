window.MODELS = window.MODELS || {};

window.MODELS.suit_shrine = function (THREE) {
  'use strict';

  var group = new THREE.Group();
  group.name = 'suit_shrine';

  // ============================================================
  // 1. Procedural Canvas Textures (3 textures, each 512x512)
  // ============================================================

  function createKariginuTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');

    // Warm ivory-white silk base (avoids blowing out under bright sun)
    ctx.fillStyle = '#f4efe3';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle woven silk horizontal & vertical slub texture
    ctx.lineWidth = 1;
    for (var y = 0; y < 512; y += 4) {
      ctx.strokeStyle = (y % 8 === 0) ? 'rgba(222, 212, 192, 0.32)' : 'rgba(255, 252, 244, 0.30)';
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(512, y + 0.5);
      ctx.stroke();
    }
    for (var x = 0; x < 512; x += 6) {
      ctx.strokeStyle = 'rgba(218, 208, 186, 0.18)';
      ctx.beginPath();
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, 512);
      ctx.stroke();
    }

    // Helper: draw a bold, readable Izumo-style round cloud medallion (marugumo)
    function drawCloudMedallion(cx, cy, r) {
      ctx.save();
      ctx.translate(cx, cy);

      // Soft champagne-gold circular halo
      var grad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
      grad.addColorStop(0, 'rgba(235, 210, 140, 0.36)');
      grad.addColorStop(0.82, 'rgba(218, 188, 108, 0.22)');
      grad.addColorStop(1, 'rgba(218, 188, 108, 0.0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Outer pale-gold circular crest ring
      ctx.strokeStyle = '#c9a34f';
      ctx.lineWidth = Math.max(2.5, r * 0.075);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.90, 0, Math.PI * 2);
      ctx.stroke();

      // Inner delicate ring
      ctx.strokeStyle = '#dfc175';
      ctx.lineWidth = Math.max(1.5, r * 0.035);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.79, 0, Math.PI * 2);
      ctx.stroke();

      // Stylized auspicious swirling cloud (3 plump puffs + sweeping curl)
      ctx.fillStyle = '#dec070';
      ctx.strokeStyle = '#b48c38';
      ctx.lineWidth = Math.max(2.0, r * 0.055);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Main cloud body
      ctx.beginPath();
      ctx.arc(-r * 0.34, r * 0.06, r * 0.24, Math.PI * 0.5, Math.PI * 1.65);
      ctx.arc(-r * 0.02, -r * 0.16, r * 0.30, Math.PI * 1.05, Math.PI * 1.98);
      ctx.arc(r * 0.32, -r * 0.02, r * 0.24, Math.PI * 1.35, Math.PI * 0.55);
      ctx.quadraticCurveTo(r * 0.16, r * 0.26, -r * 0.06, r * 0.24);
      ctx.quadraticCurveTo(-r * 0.24, r * 0.30, -r * 0.34, r * 0.30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lower swirling cloud tail
      ctx.beginPath();
      ctx.arc(r * 0.16, r * 0.36, r * 0.16, Math.PI * 1.4, Math.PI * 0.65);
      ctx.arc(-r * 0.12, r * 0.42, r * 0.14, Math.PI * 0.1, Math.PI * 1.25);
      ctx.quadraticCurveTo(0, r * 0.26, r * 0.16, r * 0.20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner bright cream-gold spiral accents inside cloud puffs
      ctx.strokeStyle = '#f6e7b8';
      ctx.lineWidth = Math.max(1.8, r * 0.048);
      ctx.beginPath();
      ctx.arc(-r * 0.04, -r * 0.14, r * 0.15, Math.PI * 0.8, Math.PI * 2.15);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(-r * 0.32, r * 0.07, r * 0.11, Math.PI * 0.4, Math.PI * 1.75);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(r * 0.30, 0, r * 0.11, Math.PI * 1.2, Math.PI * 0.45);
      ctx.stroke();

      ctx.restore();
    }

    // Small decorative cloud-bead cluster between large medallions
    function drawAccentDots(cx, cy) {
      ctx.fillStyle = '#d8b96a';
      ctx.beginPath();
      ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
      ctx.arc(cx - 10, cy + 5, 3.8, 0, Math.PI * 2);
      ctx.arc(cx + 10, cy + 5, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Front-focused staggered lattice: u=0.5 (x=256) sits dead-center on front (+Z) of torso
    // Places a bold center-chest medallion (y_canvas=352 -> world y~15.5) framed by two upper chest medallions
    var medallions = [
      // Lower/mid row (big center-front medallion + sides/back)
      [256, 352, 56],
      [84, 352, 52],
      [428, 352, 52],
      // Upper chest row (flanking the vermilion collar cleanly on front-left & front-right, plus back)
      [170, 184, 52],
      [342, 184, 52],
      [0, 184, 52],
      [512, 184, 52],
      // Top/bottom wrap accents for sleeves & upper shoulders
      [256, 32, 48],
      [84, 32, 46],
      [428, 32, 46],
      [170, 496, 46],
      [342, 496, 46]
    ];

    for (var i = 0; i < medallions.length; i++) {
      drawCloudMedallion(medallions[i][0], medallions[i][1], medallions[i][2]);
    }

    var dots = [
      [256, 200], [170, 368], [342, 368],
      [0, 352], [512, 352], [84, 184], [428, 184]
    ];
    for (var j = 0; j < dots.length; j++) {
      drawAccentDots(dots[j][0], dots[j][1]);
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createHakamaTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');

    // Deep royal Shinto purple with crisp vertical pleats
    var pleatCount = 16;
    var pw = 512 / pleatCount;
    for (var i = 0; i < pleatCount; i++) {
      var x0 = i * pw;
      var grad = ctx.createLinearGradient(x0, 0, x0 + pw, 0);
      grad.addColorStop(0.00, '#2c154c');
      grad.addColorStop(0.14, '#3e2168');
      grad.addColorStop(0.45, '#603b92');
      grad.addColorStop(0.62, '#714ba4');
      grad.addColorStop(0.84, '#4c2b7a');
      grad.addColorStop(1.00, '#2c154c');
      ctx.fillStyle = grad;
      ctx.fillRect(x0, 0, pw + 1, 512);

      // Crisp vertical fold shadow edge
      ctx.fillStyle = 'rgba(20, 8, 38, 0.45)';
      ctx.fillRect(x0, 0, 2.2, 512);

      // Soft highlight along pleat ridge
      ctx.fillStyle = 'rgba(165, 130, 215, 0.16)';
      ctx.fillRect(x0 + pw * 0.56, 0, 2.2, 512);
    }

    // Subtle fine silk twill texture
    ctx.strokeStyle = 'rgba(255, 240, 255, 0.05)';
    ctx.lineWidth = 1;
    for (var y = 0; y < 512; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(512, y + 0.5);
      ctx.stroke();
    }

    // Subtle horizontal darkening near very top/bottom gather
    var vGrad = ctx.createLinearGradient(0, 0, 0, 512);
    vGrad.addColorStop(0.0, 'rgba(25, 10, 45, 0.30)');
    vGrad.addColorStop(0.14, 'rgba(25, 10, 45, 0.0)');
    vGrad.addColorStop(0.86, 'rgba(25, 10, 45, 0.0)');
    vGrad.addColorStop(1.0, 'rgba(25, 10, 45, 0.32)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, 512, 512);

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  function createEboshiTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');

    // Deep charcoal lacquer-black thin cloth base
    ctx.fillStyle = '#1b1d24';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle traditional pressed cloth ripples (shibo)
    for (var ry = 0; ry < 512; ry += 24) {
      var rg = ctx.createLinearGradient(0, ry, 0, ry + 24);
      rg.addColorStop(0.0, 'rgba(12, 13, 18, 0.45)');
      rg.addColorStop(0.45, 'rgba(54, 58, 74, 0.28)');
      rg.addColorStop(1.0, 'rgba(12, 13, 18, 0.45)');
      ctx.fillStyle = rg;
      ctx.fillRect(0, ry, 512, 24);
    }

    // Crisp traditional mesh/net weave (amime moyo)
    var step = 8;
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = 'rgba(72, 76, 94, 0.58)';
    for (var d = -512; d < 1024; d += step) {
      ctx.beginPath();
      ctx.moveTo(d, 0);
      ctx.lineTo(d + 512, 512);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(d, 512);
      ctx.lineTo(d + 512, 0);
      ctx.stroke();
    }

    // Tiny woven mesh pores for thin translucent-cloth impression
    ctx.fillStyle = 'rgba(8, 9, 13, 0.65)';
    for (var py = 4; py < 512; py += step) {
      for (var px = 4; px < 512; px += step) {
        ctx.fillRect(px - 1, py - 1, 2.2, 2.2);
      }
    }

    // Subtle vertical woven sheen threads
    ctx.strokeStyle = 'rgba(92, 98, 120, 0.16)';
    ctx.lineWidth = 1;
    for (var vx = 0; vx < 512; vx += 16) {
      ctx.beginPath();
      ctx.moveTo(vx + 0.5, 0);
      ctx.lineTo(vx + 0.5, 512);
      ctx.stroke();
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  var kariginuTex = createKariginuTexture();
  var hakamaTex = createHakamaTexture();
  var eboshiTex = createEboshiTexture();

  // ============================================================
  // 2. Materials (12 total <= 14 max, shininess <= 60, dark spec)
  // ============================================================

  var matKariginu = new THREE.MeshPhongMaterial({
    map: kariginuTex,
    color: 0xffffff,
    shininess: 18,
    specular: 0x262420
  });

  var matWhite = new THREE.MeshPhongMaterial({
    color: 0xf4f1e8,
    shininess: 16,
    specular: 0x242424
  });

  var matSleeveCavity = new THREE.MeshPhongMaterial({
    color: 0xbcb5a6,
    shininess: 8,
    specular: 0x141414,
    side: THREE.DoubleSide
  });

  var matVermilion = new THREE.MeshPhongMaterial({
    color: 0xd93829,
    shininess: 22,
    specular: 0x331815
  });

  var matHakama = new THREE.MeshPhongMaterial({
    map: hakamaTex,
    color: 0xffffff,
    shininess: 16,
    specular: 0x221a2e
  });

  var matHakamaTrim = new THREE.MeshPhongMaterial({
    color: 0x3e2266,
    shininess: 14,
    specular: 0x1e1428
  });

  var matAsagutsu = new THREE.MeshPhongMaterial({
    color: 0x1c1d22,
    shininess: 52,
    specular: 0x40424c
  });

  var matStraw = new THREE.MeshPhongMaterial({
    color: 0xd8b15e,
    shininess: 14,
    specular: 0x2c2212
  });

  var matStrawDark = new THREE.MeshPhongMaterial({
    color: 0xb3893b,
    shininess: 12,
    specular: 0x221a0e
  });

  var matShaku = new THREE.MeshPhongMaterial({
    color: 0xddb982,
    shininess: 26,
    specular: 0x2e2418
  });

  var matSkin = new THREE.MeshPhongMaterial({
    color: 0xf2bf99,
    shininess: 20,
    specular: 0x2b1e16
  });

  var matEboshi = new THREE.MeshPhongMaterial({
    map: eboshiTex,
    color: 0xffffff,
    shininess: 36,
    specular: 0x3c404e
  });

  // ============================================================
  // 3. Geometry Helpers (Guaranteed outward normals, zero NaNs)
  // ============================================================

  /**
   * Builds a smooth lofted mesh from an array of rings.
   * Each ring is an array of `segs` points [x, y, z] ordered from angle = PI (-Z)
   * increasing CCW from above (+Y): -Z -> -X -> +Z -> +X -> -Z.
   * UV seam is at -Z (back), so u = 0.5 lands centered on +Z (front).
   */
  function createLoftGeometry(rings, options) {
    options = options || {};
    var uRepeat = options.uRepeat !== undefined ? options.uRepeat : 1;
    var vRepeat = options.vRepeat !== undefined ? options.vRepeat : 1;
    var capBottom = options.capBottom !== undefined ? options.capBottom : true;
    var capTop = options.capTop !== undefined ? options.capTop : true;
    var flipNormals = !!options.flipNormals;

    var numRings = rings.length;
    var segs = rings[0].length;
    var positions = [];
    var uvs = [];
    var indices = [];

    for (var r = 0; r < numRings; r++) {
      var v = (numRings > 1 ? r / (numRings - 1) : 0) * vRepeat;
      var ring = rings[r];
      for (var s = 0; s <= segs; s++) {
        var pt = ring[s % segs];
        positions.push(pt[0], pt[1], pt[2]);
        uvs.push((s / segs) * uRepeat, v);
      }
    }

    var rowLen = segs + 1;
    for (var r2 = 0; r2 < numRings - 1; r2++) {
      for (var s2 = 0; s2 < segs; s2++) {
        var a = r2 * rowLen + s2;
        var b = r2 * rowLen + s2 + 1;
        var c = (r2 + 1) * rowLen + s2;
        var d = (r2 + 1) * rowLen + s2 + 1;
        if (flipNormals) {
          indices.push(a, d, b, a, c, d);
        } else {
          indices.push(a, b, d, a, d, c);
        }
      }
    }

    if (capBottom) {
      var bRing = rings[0];
      var bcx = 0, bcy = 0, bcz = 0;
      for (var bi = 0; bi < segs; bi++) {
        bcx += bRing[bi][0];
        bcy += bRing[bi][1];
        bcz += bRing[bi][2];
      }
      var botCenterIdx = positions.length / 3;
      positions.push(bcx / segs, bcy / segs, bcz / segs);
      uvs.push(0.5 * uRepeat, 0);
      for (var bs = 0; bs < segs; bs++) {
        if (flipNormals) {
          indices.push(botCenterIdx, bs, bs + 1);
        } else {
          indices.push(botCenterIdx, bs + 1, bs);
        }
      }
    }

    if (capTop) {
      var tRing = rings[numRings - 1];
      var tcx = 0, tcy = 0, tcz = 0;
      for (var ti = 0; ti < segs; ti++) {
        tcx += tRing[ti][0];
        tcy += tRing[ti][1];
        tcz += tRing[ti][2];
      }
      var topCenterIdx = positions.length / 3;
      positions.push(tcx / segs, tcy / segs, tcz / segs);
      uvs.push(0.5 * uRepeat, vRepeat);
      var topRowStart = (numRings - 1) * rowLen;
      for (var ts = 0; ts < segs; ts++) {
        if (flipNormals) {
          indices.push(topCenterIdx, topRowStart + ts + 1, topRowStart + ts);
        } else {
          indices.push(topCenterIdx, topRowStart + ts, topRowStart + ts + 1);
        }
      }
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();

    // Stitch UV seam normals smoothly along s = 0 and s = segs
    var normAttr = geom.getAttribute('normal');
    for (var nr = 0; nr < numRings; nr++) {
      var i0 = nr * rowLen;
      var i1 = nr * rowLen + segs;
      var nx = normAttr.getX(i0) + normAttr.getX(i1);
      var ny = normAttr.getY(i0) + normAttr.getY(i1);
      var nz = normAttr.getZ(i0) + normAttr.getZ(i1);
      var len = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (len > 1e-6) {
        nx /= len;
        ny /= len;
        nz /= len;
        normAttr.setXYZ(i0, nx, ny, nz);
        normAttr.setXYZ(i1, nx, ny, nz);
      }
    }
    normAttr.needsUpdate = true;

    return geom;
  }

  /**
   * Builds a smooth tapered tube along a CatmullRomCurve3.
   */
  function createTaperedTube(curve, tubularSegs, radialSegs, radiusFn, closed) {
    var frames = curve.computeFrenetFrames(tubularSegs, !!closed);
    var positions = [];
    var uvs = [];
    var indices = [];

    for (var i = 0; i <= tubularSegs; i++) {
      var t = i / tubularSegs;
      var p = curve.getPointAt(t);
      var N = frames.normals[i];
      var B = frames.binormals[i];
      var rad = Math.max(0.05, radiusFn(t));

      for (var j = 0; j <= radialSegs; j++) {
        var u = j / radialSegs;
        var theta = u * Math.PI * 2;
        var cosT = Math.cos(theta);
        var sinT = Math.sin(theta);
        var vx = p.x + rad * (cosT * N.x + sinT * B.x);
        var vy = p.y + rad * (cosT * N.y + sinT * B.y);
        var vz = p.z + rad * (cosT * N.z + sinT * B.z);
        positions.push(vx, vy, vz);
        uvs.push(u, t * 4);
      }
    }

    var rowLen = radialSegs + 1;
    for (var i2 = 0; i2 < tubularSegs; i2++) {
      for (var j2 = 0; j2 < radialSegs; j2++) {
        var a = i2 * rowLen + j2;
        var b = (i2 + 1) * rowLen + j2;
        var c = i2 * rowLen + j2 + 1;
        var d = (i2 + 1) * rowLen + j2 + 1;
        indices.push(a, c, d, a, d, b);
      }
    }

    if (!closed) {
      var pStart = curve.getPointAt(0);
      var startCenterIdx = positions.length / 3;
      positions.push(pStart.x, pStart.y, pStart.z);
      uvs.push(0.5, 0);
      for (var js = 0; js < radialSegs; js++) {
        indices.push(startCenterIdx, js + 1, js);
      }

      var pEnd = curve.getPointAt(1);
      var endCenterIdx = positions.length / 3;
      positions.push(pEnd.x, pEnd.y, pEnd.z);
      uvs.push(0.5, 1);
      var endRow = tubularSegs * rowLen;
      for (var je = 0; je < radialSegs; je++) {
        indices.push(endCenterIdx, endRow + je, endRow + je + 1);
      }
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  /**
   * Builds a sculpted oval/modulated ring at height y with UV seam at -Z.
   */
  function makeRing(segs, fn) {
    var ring = [];
    for (var s = 0; s < segs; s++) {
      var angle = Math.PI + (s / segs) * Math.PI * 2;
      ring.push(fn(angle, s));
    }
    return ring;
  }

  // ============================================================
  // 4. Group: 'torso' (body, legs, feet, left arm + sleeve, shaku)
  // ============================================================

  var torso = new THREE.Group();
  torso.name = 'torso';
  group.add(torso);

  // ------------------------------------------------------------
  // 4A. Feet: Asagutsu (black lacquered wooden shoes) & Tabi socks
  // ------------------------------------------------------------
  function createAsagutsuFoot(sideSign) {
    var footGroup = new THREE.Group();
    footGroup.position.set(sideSign * 5.4, 0, 0.7);
    footGroup.rotation.y = sideSign * 0.14;

    var shoeSegs = 12;
    var shoeSpec = [
      { y: 0.0, rx: 2.35, rz: 4.10, zOff: 0.0, toeLift: 0.0 },
      { y: 0.7, rx: 2.80, rz: 4.65, zOff: 0.15, toeLift: 0.15 },
      { y: 2.1, rx: 2.85, rz: 4.70, zOff: 0.20, toeLift: 0.55 },
      { y: 3.1, rx: 2.45, rz: 4.15, zOff: 0.05, toeLift: 0.75 }
    ];
    var shoeRings = [];
    for (var i = 0; i < shoeSpec.length; i++) {
      (function (sp) {
        shoeRings.push(makeRing(shoeSegs, function (a) {
          var sinA = Math.sin(a);
          var cosA = Math.cos(a);
          // Canoe/wooden-shoe upturned toe on +Z (cosA > 0)
          var frontFactor = cosA > 0 ? cosA * cosA : 0;
          var rx = sp.rx * (cosA > 0 ? 1.0 - 0.12 * frontFactor : 0.94);
          var y = sp.y + sp.toeLift * frontFactor + (cosA < 0 ? 0.15 * cosA * cosA * (sp.y / 3.1) : 0);
          return [rx * sinA, y, sp.zOff + sp.rz * cosA];
        }));
      })(shoeSpec[i]);
    }
    var shoeMesh = new THREE.Mesh(
      createLoftGeometry(shoeRings, { capBottom: true, capTop: true }),
      matAsagutsu
    );
    footGroup.add(shoeMesh);

    // Subtle vermilion interior rim accent of traditional asagutsu
    var shoeRim = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.26, 4, 10),
      matVermilion
    );
    shoeRim.rotation.x = Math.PI * 0.5;
    shoeRim.scale.set(0.95, 1.35, 1.0);
    shoeRim.position.set(0, 3.25, -0.25);
    footGroup.add(shoeRim);

    // Plump white tabi sock rising smoothly into the hakama ankle
    var tabi = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.55, 3.4, 10, 1, false),
      matWhite
    );
    tabi.position.set(0, 3.6, -0.35);
    footGroup.add(tabi);

    return footGroup;
  }

  torso.add(createAsagutsuFoot(-1));
  torso.add(createAsagutsuFoot(1));

  // ------------------------------------------------------------
  // 4B. Purple Pleated Hakama (sashinuki style, y = 3.6 .. 13.0)
  // ------------------------------------------------------------
  function createHakamaLeg(sideSign) {
    var legSegs = 16;
    var legSpec = [
      { y: 3.7, rx: 2.85, rz: 2.85, pleat: 0.02 },
      { y: 4.8, rx: 4.40, rz: 4.50, pleat: 0.05 },
      { y: 7.2, rx: 6.25, rz: 6.45, pleat: 0.075 },
      { y: 9.6, rx: 6.40, rz: 6.60, pleat: 0.065 },
      { y: 11.4, rx: 5.90, rz: 6.10, pleat: 0.04 }
    ];
    var rings = [];
    for (var i = 0; i < legSpec.length; i++) {
      (function (sp) {
        rings.push(makeRing(legSegs, function (a) {
          var mod = 1.0 + sp.pleat * Math.cos(8 * a);
          return [
            sideSign * 5.25 + sp.rx * mod * Math.sin(a),
            sp.y,
            0.25 + sp.rz * mod * Math.cos(a)
          ];
        }));
      })(legSpec[i]);
    }
    var legMesh = new THREE.Mesh(
      createLoftGeometry(rings, { uRepeat: 1, vRepeat: 1, capBottom: true, capTop: true }),
      matHakama
    );
    return legMesh;
  }

  torso.add(createHakamaLeg(-1));
  torso.add(createHakamaLeg(1));

  // Upper pleated hakama pelvis/waist uniting both trouser legs
  (function () {
    var waistSegs = 20;
    var waistSpec = [
      { y: 8.6, rx: 11.6, rz: 8.9, pleat: 0.045 },
      { y: 10.2, rx: 12.1, rz: 9.4, pleat: 0.05 },
      { y: 11.8, rx: 12.2, rz: 9.5, pleat: 0.035 },
      { y: 13.0, rx: 11.5, rz: 9.0, pleat: 0.02 }
    ];
    var rings = [];
    for (var i = 0; i < waistSpec.length; i++) {
      (function (sp) {
        rings.push(makeRing(waistSegs, function (a) {
          var mod = 1.0 + sp.pleat * Math.cos(10 * a);
          return [
            sp.rx * mod * Math.sin(a),
            sp.y,
            sp.rz * mod * Math.cos(a)
          ];
        }));
      })(waistSpec[i]);
    }
    var upperHakama = new THREE.Mesh(
      createLoftGeometry(rings, { uRepeat: 2, vRepeat: 1, capBottom: true, capTop: true }),
      matHakama
    );
    torso.add(upperHakama);
  })();

  // ------------------------------------------------------------
  // 4C. White Kariginu Torso (y = 10.8 .. 25.0, width ~26.5, depth ~20)
  // ------------------------------------------------------------
  (function () {
    var torsoSegs = 20;
    var torsoSpec = [
      // Lower curved hem draping gently over upper hakama (front/back lower, sides slightly raised)
      { y: 11.2, rx: 12.4, rz: 9.8, sideLift: 0.9 },
      { y: 12.6, rx: 13.3, rz: 10.4, sideLift: 0.3 },
      { y: 15.2, rx: 13.2, rz: 10.2, sideLift: 0.0 },
      { y: 18.4, rx: 12.8, rz: 9.9, sideLift: 0.0 },
      { y: 21.2, rx: 11.9, rz: 9.2, sideLift: 0.0 },
      { y: 23.4, rx: 9.6, rz: 7.8, sideLift: 0.0 },
      { y: 25.0, rx: 7.2, rz: 6.4, sideLift: 0.0 }
    ];
    var rings = [];
    for (var i = 0; i < torsoSpec.length; i++) {
      (function (sp) {
        rings.push(makeRing(torsoSegs, function (a) {
          var sinA = Math.sin(a);
          var cosA = Math.cos(a);
          var y = sp.y + sp.sideLift * (sinA * sinA);
          // Subtle jovial belly roundness on front (+Z)
          var belly = (sp.y >= 12.5 && sp.y <= 19.0 && cosA > 0) ? 0.45 * cosA : 0;
          return [
            sp.rx * sinA,
            y,
            (sp.rz + belly) * cosA
          ];
        }));
      })(torsoSpec[i]);
    }
    var kariginuBody = new THREE.Mesh(
      createLoftGeometry(rings, { uRepeat: 1, vRepeat: 1, capBottom: true, capTop: true }),
      matKariginu
    );
    torso.add(kariginuBody);
  })();

  // ------------------------------------------------------------
  // 4D. Layered White & Vermilion Chest Collars + Round Stand-up Collar
  // ------------------------------------------------------------
  (function () {
    // Round stand-up kariginu collar (marueri) tucked cleanly into head sphere (y = 22.5..24.8)
    var neckCollar = new THREE.Mesh(
      new THREE.TorusGeometry(7.7, 0.95, 5, 12),
      matWhite
    );
    neckCollar.rotation.x = Math.PI * 0.5;
    neckCollar.scale.set(1.0, 0.92, 1.4);
    neckCollar.position.set(0, 23.3, 0.2);
    torso.add(neckCollar);

    // Three clearly layered V/U collars on front upper chest (y = 17.6..22.8, offset >= 0.35 to prevent z-fighting)
    // Outer white kariginu lapel edge
    var outerCollarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-6.4, 22.4, 6.9),
      new THREE.Vector3(-4.2, 19.6, 9.5),
      new THREE.Vector3(0.0, 17.7, 10.75),
      new THREE.Vector3(4.2, 19.6, 9.5),
      new THREE.Vector3(6.4, 22.4, 6.9)
    ]);
    var outerCollar = new THREE.Mesh(
      new THREE.TubeGeometry(outerCollarCurve, 10, 0.62, 5, false),
      matWhite
    );
    torso.add(outerCollar);

    // Prominent vermilion (shuiro) layered middle collar
    var vermilionCollarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-5.5, 22.7, 7.2),
      new THREE.Vector3(-3.3, 20.1, 9.9),
      new THREE.Vector3(0.0, 18.6, 10.95),
      new THREE.Vector3(3.3, 20.1, 9.9),
      new THREE.Vector3(5.5, 22.7, 7.2)
    ]);
    var vermilionCollar = new THREE.Mesh(
      new THREE.TubeGeometry(vermilionCollarCurve, 10, 0.68, 5, false),
      matVermilion
    );
    torso.add(vermilionCollar);

    // Inner crisp white under-collar (juban / hitoe) peeking cleanly above vermilion
    var innerWhiteCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.5, 23.0, 7.5),
      new THREE.Vector3(-2.4, 20.8, 10.1),
      new THREE.Vector3(0.0, 19.6, 10.85),
      new THREE.Vector3(2.4, 20.8, 10.1),
      new THREE.Vector3(4.5, 23.0, 7.5)
    ]);
    var innerWhiteCollar = new THREE.Mesh(
      new THREE.TubeGeometry(innerWhiteCurve, 10, 0.56, 5, false),
      matWhite
    );
    torso.add(innerWhiteCollar);

    // Traditional side neck knot fastener (tonbo) in vermilion/gold accent
    var clasp = new THREE.Mesh(
      new THREE.SphereGeometry(0.68, 8, 6),
      matVermilion
    );
    clasp.scale.set(1.25, 0.9, 0.85);
    clasp.position.set(5.3, 20.9, 8.85);
    torso.add(clasp);
  })();

  // ------------------------------------------------------------
  // 4E. Waist Band, Short Braided Shimenawa & 4 Zigzag Shide
  // ------------------------------------------------------------
  (function () {
    // Purple waist tie band beneath the kariginu blouse
    var beltSegs = 18;
    var beltRings = [
      makeRing(beltSegs, function (a) {
        return [12.9 * Math.sin(a), 11.4, 10.2 * Math.cos(a)];
      }),
      makeRing(beltSegs, function (a) {
        return [13.2 * Math.sin(a), 12.4, 10.45 * Math.cos(a)];
      })
    ];
    var beltMesh = new THREE.Mesh(
      createLoftGeometry(beltRings, { capBottom: false, capTop: false }),
      matHakamaTrim
    );
    torso.add(beltMesh);

    // Short thick Izumo-style braided shimenawa across the front waist (2 intertwined helical strands)
    var ropeSpan = 1.08; // half-angle in radians (~62 deg each side)
    var strandPtsA = [];
    var strandPtsB = [];
    var samples = 16;
    for (var s = 0; s <= samples; s++) {
      var t = s / samples;
      var ang = (t - 0.5) * 2.0 * ropeSpan;
      // Base curve hugging front waist with slight cheerful sag in the middle
      var baseX = 13.75 * Math.sin(ang);
      var baseZ = 11.15 * Math.cos(ang);
      var baseY = 12.05 - 0.45 * Math.cos(ang * 1.4);

      // Helical twist radius tapers toward both ends
      var swell = Math.sin(t * Math.PI);
      var helixR = 0.25 + 0.42 * swell;
      var twistPhase = t * Math.PI * 6.0;
      var nx = Math.sin(ang);
      var nz = Math.cos(ang);

      var offRad = Math.cos(twistPhase) * helixR;
      var offY = Math.sin(twistPhase) * helixR;

      strandPtsA.push(new THREE.Vector3(baseX + nx * offRad, baseY + offY, baseZ + nz * offRad));
      strandPtsB.push(new THREE.Vector3(baseX - nx * offRad, baseY - offY, baseZ - nz * offRad));
    }

    var ropeRadiusFn = function (t) {
      var swell = Math.sin(t * Math.PI);
      return 0.36 + 0.62 * Math.pow(swell, 0.72);
    };

    var strandA = new THREE.Mesh(
      createTaperedTube(new THREE.CatmullRomCurve3(strandPtsA), 18, 5, ropeRadiusFn, false),
      matStraw
    );
    var strandB = new THREE.Mesh(
      createTaperedTube(new THREE.CatmullRomCurve3(strandPtsB), 18, 5, ropeRadiusFn, false),
      matStrawDark
    );
    torso.add(strandA);
    torso.add(strandB);

    // Neat vermilion binding rings at the two tapered ends of the shimenawa
    var endAngles = [-ropeSpan * 0.94, ropeSpan * 0.94];
    for (var ei = 0; ei < endAngles.length; ei++) {
      var ea = endAngles[ei];
      var tieRing = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.62, 0.7, 8, 1, false),
        matVermilion
      );
      tieRing.position.set(
        13.75 * Math.sin(ea),
        12.05 - 0.45 * Math.cos(ea * 1.4),
        11.15 * Math.cos(ea)
      );
      tieRing.rotation.z = Math.PI * 0.5;
      tieRing.rotation.y = -ea;
      torso.add(tieRing);
    }

    // 4 crisp zigzag white paper shide (lightning-fold strips) hanging in front of purple hakama
    function createShideGeometry(dir) {
      var shape = new THREE.Shape();
      shape.moveTo(-0.42 * dir, 0.0);
      shape.lineTo(0.42 * dir, 0.0);
      shape.lineTo(0.62 * dir, -1.35);
      shape.lineTo(0.12 * dir, -1.35);
      shape.lineTo(0.88 * dir, -2.75);
      shape.lineTo(0.28 * dir, -2.75);
      shape.lineTo(0.82 * dir, -4.15);
      shape.lineTo(-0.18 * dir, -4.15);
      shape.lineTo(-0.62 * dir, -2.35);
      shape.lineTo(-0.15 * dir, -2.35);
      shape.closePath();

      var geom = new THREE.ExtrudeGeometry(shape, {
        depth: 0.18,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 1,
        curveSegments: 2
      });
      geom.translate(0, 0, -0.09);
      return geom;
    }

    var shideGeomPos = createShideGeometry(1);
    var shideGeomNeg = createShideGeometry(-1);

    var shideAngles = [-0.54, -0.18, 0.18, 0.54];
    for (var si = 0; si < shideAngles.length; si++) {
      var sa = shideAngles[si];
      var shide = new THREE.Mesh(si % 2 === 1 ? shideGeomNeg : shideGeomPos, matWhite);
      // Offset well outside the hakama surface to prevent any z-fighting
      shide.position.set(
        13.55 * Math.sin(sa),
        11.35 - 0.35 * Math.cos(sa * 1.4),
        11.25 * Math.cos(sa)
      );
      shide.rotation.y = sa;
      shide.rotation.x = -0.12; // gently flare outward over pleated hakama
      torso.add(shide);
    }
  })();

  // ------------------------------------------------------------
  // 4F. Left Arm (hand on hip, x < 0), Big Draped Kariginu Sleeve & Shaku
  // ------------------------------------------------------------
  (function () {
    // Rounded left shoulder transition
    var leftShoulder = new THREE.Mesh(
      new THREE.SphereGeometry(3.6, 10, 6),
      matKariginu
    );
    leftShoulder.position.set(-10.8, 21.6, 0.0);
    torso.add(leftShoulder);

    // Sculpted bent sleeve tube from shoulder -> elbow -> cuff (around wrist)
    var armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-10.6, 21.7, 0.0),
      new THREE.Vector3(-14.6, 19.3, 0.4),
      new THREE.Vector3(-17.0, 16.2, 1.0),
      new THREE.Vector3(-15.7, 14.0, 2.5),
      new THREE.Vector3(-14.3, 13.0, 3.6)
    ]);
    var leftArmSleeve = new THREE.Mesh(
      createTaperedTube(armCurve, 12, 8, function (t) {
        // Plump billowing sleeve tapering gently to the cinched cuff
        return 3.25 + 1.15 * Math.sin(t * Math.PI * 0.85) - 0.55 * Math.pow(t, 2);
      }, false),
      matKariginu
    );
    torso.add(leftArmSleeve);

    // Big voluminous hanging silk sleeve drape (tamoto) hanging down to y = 6.2
    var drapeSegs = 14;
    var drapeSpec = [
      { y: 6.2, cx: -16.4, cz: 0.4, rx: 1.55, rz: 3.6, fold: 0.05 },
      { y: 7.4, cx: -16.6, cz: 0.5, rx: 2.35, rz: 4.5, fold: 0.08 },
      { y: 10.0, cx: -16.8, cz: 0.6, rx: 2.75, rz: 4.8, fold: 0.09 },
      { y: 13.0, cx: -16.6, cz: 0.8, rx: 2.95, rz: 4.6, fold: 0.07 },
      { y: 15.8, cx: -16.1, cz: 0.8, rx: 3.10, rz: 4.1, fold: 0.04 },
      { y: 18.2, cx: -14.6, cz: 0.4, rx: 2.65, rz: 3.3, fold: 0.02 }
    ];
    var drapeRings = [];
    for (var di = 0; di < drapeSpec.length; di++) {
      (function (sp) {
        drapeRings.push(makeRing(drapeSegs, function (a) {
          var mod = 1.0 + sp.fold * Math.sin(3 * a);
          return [
            sp.cx + sp.rx * mod * Math.sin(a),
            sp.y,
            sp.cz + sp.rz * mod * Math.cos(a)
          ];
        }));
      })(drapeSpec[di]);
    }
    var leftDrape = new THREE.Mesh(
      createLoftGeometry(drapeRings, { uRepeat: 1, vRepeat: 1, capBottom: true, capTop: true }),
      matKariginu
    );
    torso.add(leftDrape);

    // Thick rounded cuff rim + recessed dark interior + vermilion sodegukuri cord
    var cuffGroup = new THREE.Group();
    cuffGroup.position.set(-14.3, 13.0, 3.6);
    // Aim local +Y along the forearm exit tangent toward the hip hand
    var cuffAxis = new THREE.Vector3(1.5, -0.75, 1.0).normalize();
    cuffGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), cuffAxis);

    var leftCuffLip = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.56, 5, 12),
      matKariginu
    );
    leftCuffLip.rotation.x = Math.PI * 0.5;
    cuffGroup.add(leftCuffLip);

    var leftCuffCavity = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 1.9, 2.2, 10, 1, true),
      matSleeveCavity
    );
    leftCuffCavity.position.y = -0.95;
    cuffGroup.add(leftCuffCavity);

    // Bright vermilion sleeve cord (sodegukuri) cinched around cuff
    var leftCord = new THREE.Mesh(
      new THREE.TorusGeometry(3.05, 0.28, 5, 12),
      matVermilion
    );
    leftCord.rotation.x = Math.PI * 0.5;
    leftCord.position.y = -0.25;
    cuffGroup.add(leftCord);

    // Two cute dangling vermilion cord ends hanging below the left cuff
    var leftTasselA = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.26, 2.4, 6, 1, false),
      matVermilion
    );
    leftTasselA.position.set(-14.8, 10.7, 4.9);
    leftTasselA.rotation.z = 0.22;
    torso.add(leftTasselA);

    var leftTasselB = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.26, 2.0, 6, 1, false),
      matVermilion
    );
    leftTasselB.position.set(-15.5, 10.9, 4.5);
    leftTasselB.rotation.z = 0.38;
    torso.add(leftTasselB);

    // Left wrist emerging from hollow sleeve cuff
    var leftWrist = new THREE.Mesh(
      new THREE.CylinderGeometry(1.45, 1.55, 2.2, 8, 1, false),
      matSkin
    );
    leftWrist.position.y = 0.35;
    cuffGroup.add(leftWrist);

    torso.add(cuffGroup);

    // Plump round left hand resting confidently on the left hip
    var leftHandGroup = new THREE.Group();
    leftHandGroup.position.set(-12.7, 12.6, 4.7);
    leftHandGroup.rotation.set(0.18, 0.65, -0.22);

    var leftPalm = new THREE.Mesh(
      new THREE.SphereGeometry(2.05, 8, 6),
      matSkin
    );
    leftPalm.scale.set(0.95, 1.0, 0.72);
    leftHandGroup.add(leftPalm);

    // Softly curved mitten fingers pressing against the hip
    var leftFingers = new THREE.Mesh(
      new THREE.SphereGeometry(1.65, 8, 6),
      matSkin
    );
    leftFingers.scale.set(1.1, 0.85, 0.68);
    leftFingers.position.set(1.15, -0.35, 0.25);
    leftHandGroup.add(leftFingers);

    // Cute thumb resting toward the back of the hip
    var leftThumb = new THREE.Mesh(
      new THREE.SphereGeometry(0.92, 6, 5),
      matSkin
    );
    leftThumb.scale.set(1.25, 0.82, 0.82);
    leftThumb.position.set(-0.65, 0.95, -0.75);
    leftHandGroup.add(leftThumb);

    torso.add(leftHandGroup);

    // Wooden Shaku (flat tapered ceremonial baton) tucked neatly under left arm
    var shakuShape = new THREE.Shape();
    shakuShape.moveTo(-0.72, -5.4);
    shakuShape.lineTo(0.72, -5.4);
    shakuShape.quadraticCurveTo(0.88, -5.4, 0.90, -5.15);
    shakuShape.lineTo(1.28, 5.10);
    shakuShape.quadraticCurveTo(1.28, 5.55, 0.85, 5.65);
    shakuShape.quadraticCurveTo(0.0, 5.82, -0.85, 5.65);
    shakuShape.quadraticCurveTo(-1.28, 5.55, -1.28, 5.10);
    shakuShape.lineTo(-0.90, -5.15);
    shakuShape.quadraticCurveTo(-0.88, -5.4, -0.72, -5.4);

    var shakuGeom = new THREE.ExtrudeGeometry(shakuShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 1,
      curveSegments: 3
    });
    shakuGeom.translate(0, 0, -0.21);

    var shakuMesh = new THREE.Mesh(shakuGeom, matShaku);
    // Tucked snugly between left ribs and left arm (flat wood face hugging ribs, broad tip proud in +Z)
    shakuMesh.position.set(-13.5, 16.6, 3.8);
    var shakuYAxis = new THREE.Vector3(0.18, 0.28, 0.94).normalize();
    var shakuZApprox = new THREE.Vector3(-0.94, 0.28, 0.10).normalize();
    var shakuXAxis = new THREE.Vector3().crossVectors(shakuYAxis, shakuZApprox).normalize();
    var shakuZAxis = new THREE.Vector3().crossVectors(shakuXAxis, shakuYAxis).normalize();
    var shakuRotMat = new THREE.Matrix4().makeBasis(shakuXAxis, shakuYAxis, shakuZAxis);
    shakuMesh.quaternion.setFromRotationMatrix(shakuRotMat);
    torso.add(shakuMesh);
  })();

  // ============================================================
  // 5. Group: 'throwArm' (origin at shoulder (11, 22, 0), arm along +Y)
  // ============================================================

  var throwArm = new THREE.Group();
  throwArm.name = 'throwArm';
  throwArm.position.set(11, 22, 0);
  group.add(throwArm);

  (function () {
    // Seamless spherical shoulder dome centered on X-rotation pivot so arm never detaches when swinging
    var shoulderPivot = new THREE.Mesh(
      new THREE.SphereGeometry(3.85, 10, 6),
      matKariginu
    );
    shoulderPivot.position.set(-0.7, 0, 0);
    throwArm.add(shoulderPivot);

    // Compact, sculpted, thick 3D kariginu sleeve along +Y (y = -1.0 .. 11.8)
    // Billows generously toward +X (outer side) while staying trim on -X & Z so it won't block the face when swung
    var rSleeveSegs = 14;
    var rSleeveSpec = [
      { y: -1.0, cx: 1.6, rx: 2.3, rz: 2.7 },
      { y: 1.2, cx: 2.3, rx: 3.8, rz: 3.4 },
      { y: 4.0, cx: 2.4, rx: 4.4, rz: 3.6 },
      { y: 7.0, cx: 1.9, rx: 4.1, rz: 3.5 },
      { y: 9.8, cx: 0.7, rx: 3.3, rz: 3.2 },
      { y: 11.6, cx: 0.0, rx: 2.9, rz: 2.9 }
    ];
    var rRings = [];
    for (var ri = 0; ri < rSleeveSpec.length; ri++) {
      (function (sp) {
        rRings.push(makeRing(rSleeveSegs, function (a) {
          var sinA = Math.sin(a);
          var cosA = Math.cos(a);
          // Trim inner (-X) bulge gently so it stays clear of head/face
          var xScale = sinA < 0 ? Math.min(sp.rx, 2.55) : sp.rx;
          var fold = 1.0 + 0.05 * Math.cos(4 * a) * (sp.y > 0.5 && sp.y < 10.5 ? 1 : 0);
          return [
            sp.cx + xScale * fold * sinA,
            sp.y,
            sp.rz * fold * cosA
          ];
        }));
      })(rSleeveSpec[ri]);
    }
    var rSleeveMesh = new THREE.Mesh(
      createLoftGeometry(rRings, { uRepeat: 1, vRepeat: 1, capBottom: true, capTop: false }),
      matKariginu
    );
    throwArm.add(rSleeveMesh);

    // Thick rounded cloth cuff rim at y = 11.7 + recessed dark sleeve interior
    var rCuffLip = new THREE.Mesh(
      new THREE.TorusGeometry(2.85, 0.55, 5, 12),
      matKariginu
    );
    rCuffLip.rotation.x = Math.PI * 0.5;
    rCuffLip.position.set(0, 11.75, 0);
    throwArm.add(rCuffLip);

    var rCuffCavity = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.0, 2.6, 10, 1, true),
      matSleeveCavity
    );
    rCuffCavity.position.set(0, 10.5, 0);
    throwArm.add(rCuffCavity);

    // Bright vermilion sleeve cord (sodegukuri) cinched cleanly around right cuff
    var rCord = new THREE.Mesh(
      new THREE.TorusGeometry(3.12, 0.28, 5, 12),
      matVermilion
    );
    rCord.rotation.x = Math.PI * 0.5;
    rCord.position.set(0, 11.4, 0);
    throwArm.add(rCord);

    // Short vermilion cord ends on the +X (outer) side of the cuff
    var rTasselA = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.25, 2.0, 6, 1, false),
      matVermilion
    );
    rTasselA.position.set(3.45, 10.3, 0.35);
    rTasselA.rotation.z = 0.22;
    throwArm.add(rTasselA);

    var rTasselB = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.25, 1.7, 6, 1, false),
      matVermilion
    );
    rTasselB.position.set(3.55, 10.5, -0.35);
    rTasselB.rotation.z = 0.34;
    throwArm.add(rTasselB);

    // Straight forearm / wrist extending up to the gripping hand at (0, 17, 0)
    var rWrist = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.85, 5.2, 8, 1, false),
      matSkin
    );
    rWrist.position.set(0, 13.0, 0);
    throwArm.add(rWrist);

    // Round gripping hand centered around (0, 17, 0) ready to hold a beer mug
    var handGroup = new THREE.Group();
    handGroup.position.set(0, 17.0, 0);
    throwArm.add(handGroup);

    // Plump palm mound
    var palm = new THREE.Mesh(
      new THREE.SphereGeometry(2.05, 8, 6),
      matSkin
    );
    palm.scale.set(1.05, 0.98, 0.74);
    palm.position.set(0.0, -0.55, -1.05);
    handGroup.add(palm);

    // Upper & lower curled finger arcs forming a sturdy C-grip around (0, 0, 0.2)
    var upperFingerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.4, 0.55, -0.9),
      new THREE.Vector3(1.95, 0.65, 0.45),
      new THREE.Vector3(0.95, 0.62, 1.75),
      new THREE.Vector3(-0.65, 0.55, 1.65)
    ]);
    var upperFingers = new THREE.Mesh(
      createTaperedTube(upperFingerCurve, 8, 5, function (t) {
        return 0.88 - 0.14 * t;
      }, false),
      matSkin
    );
    handGroup.add(upperFingers);

    var lowerFingerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.35, -0.75, -0.95),
      new THREE.Vector3(1.90, -0.70, 0.40),
      new THREE.Vector3(0.90, -0.72, 1.68),
      new THREE.Vector3(-0.60, -0.72, 1.55)
    ]);
    var lowerFingers = new THREE.Mesh(
      createTaperedTube(lowerFingerCurve, 8, 5, function (t) {
        return 0.86 - 0.14 * t;
      }, false),
      matSkin
    );
    handGroup.add(lowerFingers);

    // Opposing plump thumb closing the grip from the -X side
    var thumbCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.45, -0.65, -0.65),
      new THREE.Vector3(-1.95, 0.25, 0.35),
      new THREE.Vector3(-1.15, 0.95, 1.35)
    ]);
    var thumbMesh = new THREE.Mesh(
      createTaperedTube(thumbCurve, 6, 5, function (t) {
        return 0.82 - 0.12 * t;
      }, false),
      matSkin
    );
    handGroup.add(thumbMesh);
  })();

  // ============================================================
  // 6. Group: 'headgear' (origin at head center (0, 43, 0))
  //    CRITICAL: No geometry at y < +15 where z > 0 and |x| < 21
  // ============================================================

  var headgear = new THREE.Group();
  headgear.name = 'headgear';
  headgear.position.set(0, 43, 0);
  group.add(headgear);

  (function () {
    var headR = 23.0;
    var ebSegs = 18;

    // Exact base rim height: strictly y = +16.2 across entire front half (z >= 0),
    // gently sloping down only on the back half (z < 0) to y = +13.8.
    function eboshiBaseY(angle) {
      var cosA = Math.cos(angle);
      if (cosA >= 0) {
        return 16.2;
      }
      return 16.2 - 2.4 * cosA * cosA;
    }

    // Exact head-hugging radius at any angle with 0.48 clearance over the r=23 head sphere
    function eboshiBaseR(angle) {
      var yb = eboshiBaseY(angle);
      return Math.sqrt(Math.max(0, headR * headR - yb * yb)) + 0.48;
    }

    // Tall sculpted black Tate-eboshi: height = 26.0 (from y = 16.2 in front up to y = 42.2)
    // Includes rolled bottom edge and characteristic tapered mitre silhouette
    var eboshiProfiles = [
      // Rolled thick base edge (keeps all z>=0 strictly >= 16.0)
      { t: 0.00, yOff: 0.0, rAdd: 0.00, useHeadFit: true },
      { t: 0.02, yOff: 0.55, rAdd: 0.32, useHeadFit: true },
      { t: 0.05, yOff: 1.35, rAdd: 0.05, useHeadFit: true },
      // Rising tall body compressing gently side-to-side (X) while keeping noble front-to-back depth (Z)
      { t: 0.18, y: 20.8, rx: 14.6, rz: 16.2, zc: -0.2, pinch: 0.0 },
      { t: 0.38, y: 26.0, rx: 12.2, rz: 14.9, zc: -0.7, pinch: 0.05 },
      { t: 0.60, y: 31.8, rx: 9.3, rz: 13.3, zc: -1.2, pinch: 0.085 },
      { t: 0.80, y: 37.0, rx: 6.4, rz: 10.8, zc: -1.5, pinch: 0.08 },
      { t: 0.94, y: 40.7, rx: 3.4, rz: 6.6, zc: -1.4, pinch: 0.0 },
      { t: 1.00, y: 42.2, rx: 0.65, rz: 1.6, zc: -1.1, pinch: 0.0 }
    ];

    var ebRings = [];
    for (var ei = 0; ei < eboshiProfiles.length; ei++) {
      (function (pr) {
        ebRings.push(makeRing(ebSegs, function (a) {
          var sinA = Math.sin(a);
          var cosA = Math.cos(a);
          if (pr.useHeadFit) {
            var yb = eboshiBaseY(a) + pr.yOff;
            var rb = eboshiBaseR(a) + pr.rAdd;
            return [rb * sinA, yb, rb * cosA];
          }
          // Subtle iconic tate-eboshi crease indentation on upper sides/back
          var sidePinch = 1.0 - pr.pinch * Math.pow(sinA, 2) * (cosA < 0 ? 1.15 : 0.55);
          var backDip = (cosA < 0) ? -0.35 * pr.pinch * cosA * cosA * 10 : 0;
          return [
            pr.rx * sidePinch * sinA,
            pr.y + backDip,
            pr.zc + pr.rz * cosA
          ];
        }));
      })(eboshiProfiles[ei]);
    }

    var eboshiMesh = new THREE.Mesh(
      createLoftGeometry(ebRings, { uRepeat: 2, vRepeat: 1, capBottom: true, capTop: true }),
      matEboshi
    );
    headgear.add(eboshiMesh);

    // Crisp white braided base cord (kakeo) hugging the eboshi base rim
    // Strictly at y = 16.95 across z >= 0 (lowest edge ~16.43, safely > +15.0!)
    var cordPts = [];
    var cordSamples = 18;
    for (var ci = 0; ci < cordSamples; ci++) {
      var ca = Math.PI + (ci / cordSamples) * Math.PI * 2;
      var cy = eboshiBaseY(ca) + 0.75;
      var cr = eboshiBaseR(ca) + 0.56;
      cordPts.push(new THREE.Vector3(cr * Math.sin(ca), cy, cr * Math.cos(ca)));
    }
    var cordCurve = new THREE.CatmullRomCurve3(cordPts, true);
    var eboshiCord = new THREE.Mesh(
      new THREE.TubeGeometry(cordCurve, 18, 0.52, 5, true),
      matWhite
    );
    headgear.add(eboshiCord);

    // Traditional white cord knot + two fluttering short ends strictly on the BACK (z < -18)
    var backKnotZ = -(eboshiBaseR(Math.PI) + 0.85);
    var backKnotY = eboshiBaseY(Math.PI) + 0.75;

    var backKnot = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 8, 6),
      matWhite
    );
    backKnot.scale.set(1.25, 0.9, 0.85);
    backKnot.position.set(0, backKnotY, backKnotZ);
    headgear.add(backKnot);

    // Two graceful white cord tails hanging down the back of the head (strictly z < -18)
    for (var side = -1; side <= 1; side += 2) {
      var tailCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.45, backKnotY - 0.1, backKnotZ),
        new THREE.Vector3(side * 1.45, backKnotY - 2.4, backKnotZ - 0.9),
        new THREE.Vector3(side * 2.15, backKnotY - 5.0, backKnotZ - 1.3)
      ]);
      var tailMesh = new THREE.Mesh(
        createTaperedTube(tailCurve, 6, 4, function (t) {
          return 0.42 - 0.08 * t;
        }, false),
        matWhite
      );
      headgear.add(tailMesh);
    }
  })();

  return group;
};
