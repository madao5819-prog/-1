window.MODELS = window.MODELS || {};
window.MODELS.suit_road = function (THREE) {
  'use strict';

  var root = new THREE.Group();
  root.name = 'suit_road';

  // =========================================================
  // 1. Procedural Canvas Textures (3 textures, <= 512px each)
  // =========================================================

  function makeVestTexture() {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    var ctx = c.getContext('2d');

    // Base fluorescent yellow (#e6f23a)
    ctx.fillStyle = '#e6f23a';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle breathable mesh / woven dot texture
    ctx.fillStyle = 'rgba(170, 185, 22, 0.22)';
    for (var y = 0; y < 512; y += 8) {
      var off = ((y / 8) % 2) * 4;
      for (var x = off; x < 512; x += 8) {
        ctx.fillRect(x, y, 3, 3);
      }
    }

    // Subtle stitched side seam lines (u = 0.25 and u = 0.75)
    ctx.strokeStyle = 'rgba(165, 175, 25, 0.45)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(128, 120);
    ctx.lineTo(128, 495);
    ctx.moveTo(384, 120);
    ctx.lineTo(384, 495);
    ctx.stroke();
    ctx.setLineDash([]);

    // Bottom orange hem band (v = 0..0.06 -> y = 480..512)
    ctx.fillStyle = '#ff6818';
    ctx.fillRect(0, 478, 512, 34);

    // Top neck collar trim area (y = 0..22)
    ctx.fillStyle = '#ff6818';
    ctx.fillRect(0, 0, 512, 22);

    // Front V-neck cutout showing navy work shirt underneath (centered at u = 0.5 -> x = 256)
    ctx.fillStyle = '#ff6818';
    ctx.beginPath();
    ctx.moveTo(212, 0);
    ctx.lineTo(300, 0);
    ctx.lineTo(266, 152);
    ctx.lineTo(246, 152);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#253b5e';
    ctx.beginPath();
    ctx.moveTo(222, 0);
    ctx.lineTo(290, 0);
    ctx.lineTo(256, 134);
    ctx.closePath();
    ctx.fill();

    // Front center zipper panel (x = 256, from y = 136 to bottom)
    ctx.fillStyle = '#ff6818';
    ctx.fillRect(243, 134, 26, 378);

    ctx.fillStyle = '#262b33';
    ctx.fillRect(249, 134, 14, 378);

    // Metallic zipper teeth down center
    ctx.fillStyle = '#c8d2dc';
    for (var zy = 142; zy < 504; zy += 9) {
      ctx.fillRect(252, zy, 3, 4);
      ctx.fillRect(257, zy + 4, 3, 4);
    }

    // Subtle armhole dark edge shading (around u = 0.25 and 0.75, upper vest)
    ctx.strokeStyle = '#ff6818';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(128, 128, 66, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(384, 128, 66, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  function makeHazardTexture() {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    var ctx = c.getContext('2d');

    // Bright safety yellow base
    ctx.fillStyle = '#f5d018';
    ctx.fillRect(0, 0, 512, 128);

    // Bold diagonal black hazard stripes
    ctx.fillStyle = '#1e2126';
    var stripeW = 36;
    var period = 74;
    for (var x = -160; x < 680; x += period) {
      ctx.beginPath();
      ctx.moveTo(x, 128);
      ctx.lineTo(x + stripeW, 128);
      ctx.lineTo(x + stripeW + 96, 0);
      ctx.lineTo(x + 96, 0);
      ctx.closePath();
      ctx.fill();
    }

    // Crisp top & bottom framing borders
    ctx.fillStyle = '#1e2126';
    ctx.fillRect(0, 0, 512, 10);
    ctx.fillRect(0, 118, 512, 10);

    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  function makeReflectiveTexture() {
    var c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    var ctx = c.getContext('2d');

    // Bright metallic silver base
    ctx.fillStyle = '#e2ebf4';
    ctx.fillRect(0, 0, 256, 128);

    // Subtle micro-prism diagonal diamond shimmer
    ctx.strokeStyle = 'rgba(155, 172, 190, 0.35)';
    ctx.lineWidth = 2;
    for (var x = -128; x < 384; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 128, 128);
      ctx.moveTo(x + 128, 0);
      ctx.lineTo(x, 128);
      ctx.stroke();
    }

    // Crisp stitched dark-silver top & bottom edges
    ctx.fillStyle = '#8b99a8';
    ctx.fillRect(0, 0, 256, 9);
    ctx.fillRect(0, 119, 256, 9);

    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  var vestTex = makeVestTexture();
  var hazardTex = makeHazardTexture();
  var reflectTex = makeReflectiveTexture();

  // =========================================================
  // 2. Shared Materials (13 total, <= 14 limit, shininess <= 60)
  // =========================================================

  var matNavy = new THREE.MeshPhongMaterial({
    color: 0x253b5e,
    specular: 0x1e2836,
    shininess: 18
  });

  var matVest = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    map: vestTex,
    specular: 0x2c2e14,
    shininess: 16
  });

  var matReflect = new THREE.MeshPhongMaterial({
    color: 0xe6eff8,
    map: reflectTex,
    emissive: 0x506072,
    emissiveIntensity: 0.72,
    specular: 0x48525c,
    shininess: 52
  });

  var matOrange = new THREE.MeshPhongMaterial({
    color: 0xff6818,
    specular: 0x382010,
    shininess: 26
  });

  var matBelt = new THREE.MeshPhongMaterial({
    color: 0x2a2d33,
    specular: 0x24262b,
    shininess: 24
  });

  var matBoot = new THREE.MeshPhongMaterial({
    color: 0x3c414a,
    specular: 0x262a30,
    shininess: 28
  });

  var matMetal = new THREE.MeshPhongMaterial({
    color: 0xbac4ce,
    specular: 0x444a52,
    shininess: 55
  });

  var matGlove = new THREE.MeshPhongMaterial({
    color: 0xeae6dc,
    specular: 0x1c1c18,
    shininess: 10
  });

  var matBatonGlow = new THREE.MeshPhongMaterial({
    color: 0xff2824,
    emissive: 0xd81814,
    emissiveIntensity: 0.78,
    specular: 0x481a18,
    shininess: 46
  });

  var matHelmet = new THREE.MeshPhongMaterial({
    color: 0xf0f2f5,
    specular: 0x383c42,
    shininess: 50
  });

  var matHazard = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    map: hazardTex,
    specular: 0x2a2a22,
    shininess: 34
  });

  var matStrap = new THREE.MeshPhongMaterial({
    color: 0xcbd2da,
    specular: 0x1c1e22,
    shininess: 14
  });

  var matYellowAccent = new THREE.MeshPhongMaterial({
    color: 0xf2c824,
    specular: 0x302810,
    shininess: 30
  });

  // =========================================================
  // 3. Geometry Helpers
  // =========================================================

  function createRoundedRectShape(w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var rad = Math.min(r, hw * 0.9, hh * 0.9);
    var s = new THREE.Shape();
    s.moveTo(-hw + rad, -hh);
    s.lineTo(hw - rad, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
    s.lineTo(hw, hh - rad);
    s.quadraticCurveTo(hw, hh, hw - rad, hh);
    s.lineTo(-hw + rad, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
    s.lineTo(-hw, -hh + rad);
    s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
    return s;
  }

  function createRoundedBox(w, h, d, r, bevel) {
    var b = bevel !== undefined ? bevel : Math.min(r * 0.5, d * 0.25);
    var coreD = Math.max(0.05, d - 2 * b);
    var shape = createRoundedRectShape(w - 2 * b, h - 2 * b, Math.max(0.05, r - b));
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: coreD,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 1,
      curveSegments: 1
    });
    geo.translate(0, 0, -coreD * 0.5);
    return geo;
  }

  // Smooth oval-section loft (rings ordered bottom-to-top -> outward normals).
  // Default phiStart = PI puts u=0 at back (-Z) and u=0.5 at front (+Z).
  function createOvalLoft(rings, radialSegs, phiStart, phiLength) {
    var pStart = phiStart !== undefined ? phiStart : Math.PI;
    var pLen = phiLength !== undefined ? phiLength : Math.PI * 2;
    var numRings = rings.length;
    var stride = radialSegs + 1;
    var positions = [];
    var uvs = [];
    var indices = [];

    for (var j = 0; j < numRings; j++) {
      var ring = rings[j];
      var v = ring.v !== undefined ? ring.v : (j / (numRings - 1));
      for (var i = 0; i <= radialSegs; i++) {
        var u = i / radialSegs;
        var phi = pStart + u * pLen;
        var x = -Math.sin(phi) * ring.rx;
        var z = Math.cos(phi) * ring.rz;
        positions.push(x, ring.y, z);
        uvs.push(u, v);
      }
    }

    for (var r = 0; r < numRings - 1; r++) {
      for (var s = 0; s < radialSegs; s++) {
        var a = r * stride + s;
        var b = r * stride + (s + 1);
        var c = (r + 1) * stride + (s + 1);
        var d = (r + 1) * stride + s;
        indices.push(b, a, d, c, b, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Reference torso cross-section radii (rx, rz) at any y in [9.0, 25.4]
  var torsoProfile = [
    { y: 9.0,  rx: 7.4,  rz: 6.2 },
    { y: 10.4, rx: 11.1, rz: 8.7 },
    { y: 12.2, rx: 11.7, rz: 9.3 },
    { y: 15.0, rx: 12.3, rz: 9.8 },
    { y: 18.0, rx: 12.2, rz: 9.6 },
    { y: 20.8, rx: 11.5, rz: 8.9 },
    { y: 22.8, rx: 10.1, rz: 7.9 },
    { y: 24.0, rx: 7.5,  rz: 6.6 },
    { y: 25.4, rx: 7.9,  rz: 7.1 }
  ];

  function sampleTorso(y) {
    if (y <= torsoProfile[0].y) {
      return { rx: torsoProfile[0].rx, rz: torsoProfile[0].rz };
    }
    var last = torsoProfile[torsoProfile.length - 1];
    if (y >= last.y) {
      return { rx: last.rx, rz: last.rz };
    }
    for (var i = 0; i < torsoProfile.length - 1; i++) {
      var p0 = torsoProfile[i];
      var p1 = torsoProfile[i + 1];
      if (y >= p0.y && y <= p1.y) {
        var t = (y - p0.y) / (p1.y - p0.y);
        return {
          rx: p0.rx + (p1.rx - p0.rx) * t,
          rz: p0.rz + (p1.rz - p0.rz) * t
        };
      }
    }
    return { rx: 11.0, rz: 9.0 };
  }

  // Create a 3D raised ribbon following an array of { p: Vector3, n: Vector3 } center points
  function createRaisedRibbon(samples, halfWidth, thickness) {
    var nPts = samples.length;
    var positions = [];
    var uvs = [];
    var indices = [];
    var crossCount = 4; // left-base, left-top, right-top, right-base

    for (var i = 0; i < nPts; i++) {
      var cur = samples[i];
      var prev = samples[Math.max(0, i - 1)].p;
      var next = samples[Math.min(nPts - 1, i + 1)].p;
      var tangent = new THREE.Vector3().subVectors(next, prev).normalize();
      var normal = cur.n.clone().normalize();
      var side = new THREE.Vector3().crossVectors(tangent, normal).normalize();

      var u = i / (nPts - 1);
      var pLB = cur.p.clone().addScaledVector(side, -halfWidth);
      var pLT = cur.p.clone().addScaledVector(side, -halfWidth * 0.92).addScaledVector(normal, thickness);
      var pRT = cur.p.clone().addScaledVector(side, halfWidth * 0.92).addScaledVector(normal, thickness);
      var pRB = cur.p.clone().addScaledVector(side, halfWidth);

      positions.push(
        pLB.x, pLB.y, pLB.z,
        pLT.x, pLT.y, pLT.z,
        pRT.x, pRT.y, pRT.z,
        pRB.x, pRB.y, pRB.z
      );
      uvs.push(u, 0.0, u, 0.08, u, 0.92, u, 1.0);
    }

    for (var j = 0; j < nPts - 1; j++) {
      for (var k = 0; k < crossCount - 1; k++) {
        var a = j * crossCount + k;
        var b = j * crossCount + k + 1;
        var c = (j + 1) * crossCount + k + 1;
        var d = (j + 1) * crossCount + k;
        indices.push(a, b, d, b, c, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // =========================================================
  // 4. TORSO GROUP ('torso': body, vest, belt, legs, left arm, baton)
  // =========================================================

  var torso = new THREE.Group();
  torso.name = 'torso';
  root.add(torso);

  // 4a. Navy Work Shirt & Trousers Core (with seamless collar at y=24..25.4)
  var torsoRings = [
    { y: 8.6,  rx: 0.05, rz: 0.05 },
    { y: 9.6,  rx: 9.6,  rz: 7.8  },
    { y: 12.2, rx: 11.7, rz: 9.3  },
    { y: 15.0, rx: 12.3, rz: 9.8  },
    { y: 18.2, rx: 12.2, rz: 9.6  },
    { y: 21.4, rx: 11.2, rz: 8.7  },
    { y: 23.8, rx: 7.9,  rz: 6.8  },
    { y: 25.4, rx: 7.9,  rz: 7.1  },
    { y: 24.6, rx: 0.05, rz: 0.05 }
  ];
  var torsoMesh = new THREE.Mesh(createOvalLoft(torsoRings, 18), matNavy);
  torso.add(torsoMesh);

  // 4b. High-Visibility Fluorescent Yellow Safety Vest (y = 12.6 .. 24.3)
  var vestYs = [12.6, 15.0, 18.0, 20.8, 22.9, 24.2];
  var vestRings = [];
  for (var vi = 0; vi < vestYs.length; vi++) {
    var vy = vestYs[vi];
    var vr = sampleTorso(vy);
    var extra = vi === vestYs.length - 1 ? 0.35 : 0.56;
    vestRings.push({
      y: vy,
      rx: vr.rx + extra,
      rz: vr.rz + extra,
      v: (vy - 12.6) / (24.2 - 12.6)
    });
  }
  var vestMesh = new THREE.Mesh(createOvalLoft(vestRings, 18), matVest);
  torso.add(vestMesh);

  // Bottom orange piping around vest hem (y = 12.65)
  var hemR = sampleTorso(12.65);
  var hemPts = [];
  for (var hi = 0; hi < 18; hi++) {
    var ha = (hi / 18) * Math.PI * 2;
    hemPts.push(new THREE.Vector3(Math.cos(ha) * (hemR.rx + 0.65), 12.65, Math.sin(ha) * (hemR.rz + 0.65)));
  }
  var hemCurve = new THREE.CatmullRomCurve3(hemPts, true);
  var hemMesh = new THREE.Mesh(new THREE.TubeGeometry(hemCurve, 18, 0.34, 4, true), matOrange);
  torso.add(hemMesh);

  // Front V-neck orange piping (left & right sides)
  for (var sideSign = -1; sideSign <= 1; sideSign += 2) {
    var vPts = [];
    var vSteps = [
      { y: 12.9, x: sideSign * 0.72 },
      { y: 16.5, x: sideSign * 0.72 },
      { y: 20.8, x: sideSign * 0.80 },
      { y: 22.5, x: sideSign * 2.25 },
      { y: 24.1, x: sideSign * 4.10 }
    ];
    for (var vs = 0; vs < vSteps.length; vs++) {
      var st = vSteps[vs];
      var tr = sampleTorso(st.y);
      var rxV = tr.rx + 0.68;
      var rzV = tr.rz + 0.68;
      var ratio = Math.min(0.95, Math.abs(st.x) / rxV);
      var zPos = rzV * Math.sqrt(1 - ratio * ratio);
      vPts.push(new THREE.Vector3(st.x, st.y, zPos));
    }
    var vCurve = new THREE.CatmullRomCurve3(vPts);
    var vTrim = new THREE.Mesh(new THREE.TubeGeometry(vCurve, 8, 0.25, 4, false), matOrange);
    torso.add(vTrim);
  }

  // Orange armhole trim rings (left & right sides of vest)
  for (var ahSide = -1; ahSide <= 1; ahSide += 2) {
    var armhole = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.30, 4, 10), matOrange);
    armhole.position.set(ahSide * 10.6, 21.8, 0.0);
    armhole.rotation.y = Math.PI * 0.5;
    armhole.rotation.x = ahSide * -0.18;
    torso.add(armhole);
  }

  // 4c. Thick Silver Reflective Tapes (2 horizontal + 2 vertical shoulder bands, subtly glowing)
  function addHorizontalReflectiveBand(yCenter, bandHeight) {
    var yBot = yCenter - bandHeight * 0.5;
    var yTop = yCenter + bandHeight * 0.5;
    var rBot = sampleTorso(yBot);
    var rMid = sampleTorso(yCenter);
    var rTop = sampleTorso(yTop);
    var offInner = 0.60;
    var offOuter = 0.86;
    var rings = [
      { y: yBot, rx: rBot.rx + offInner, rz: rBot.rz + offInner, v: 0.0 },
      { y: yBot + 0.14, rx: rBot.rx + offOuter, rz: rBot.rz + offOuter, v: 0.12 },
      { y: yTop - 0.14, rx: rTop.rx + offOuter, rz: rTop.rz + offOuter, v: 0.88 },
      { y: yTop, rx: rTop.rx + offInner, rz: rTop.rz + offInner, v: 1.0 }
    ];
    // Split cleanly around the front center zipper (gap ~ 0.16 rad at front +Z)
    var gap = 0.09;
    var phiStart = Math.PI;
    var rightGeo = createOvalLoft(rings, 9, phiStart, Math.PI - gap);
    var leftGeo = createOvalLoft(rings, 9, Math.PI * 2 + gap, Math.PI - gap);
    // Remap U slightly for clean micro-prism tiling
    var mR = new THREE.Mesh(rightGeo, matReflect);
    var mL = new THREE.Mesh(leftGeo, matReflect);
    torso.add(mR, mL);
  }

  addHorizontalReflectiveBand(14.5, 1.55);
  addHorizontalReflectiveBand(17.7, 1.55);

  // 2 Vertical Shoulder Reflective Bands (from back y=18.4, over shoulder top, down front to y=18.4)
  for (var rs = -1; rs <= 1; rs += 2) {
    var strapSamples = [];
    // Front ascending from y=18.45 to y=23.7, over shoulder crest at y=24.45, down back to y=18.45
    var arcPts = [
      { y: 18.45, x: rs * 6.5, sgnZ: 1 },
      { y: 19.8,  x: rs * 6.5, sgnZ: 1 },
      { y: 21.2,  x: rs * 6.4, sgnZ: 1 },
      { y: 22.5,  x: rs * 6.2, sgnZ: 1 },
      { y: 23.6,  x: rs * 5.9, sgnZ: 1 },
      { y: 24.32, x: rs * 5.7, sgnZ: 0.35 },
      { y: 24.45, x: rs * 5.6, sgnZ: 0 },
      { y: 24.32, x: rs * 5.7, sgnZ: -0.35 },
      { y: 23.6,  x: rs * 5.9, sgnZ: -1 },
      { y: 22.5,  x: rs * 6.2, sgnZ: -1 },
      { y: 21.2,  x: rs * 6.4, sgnZ: -1 },
      { y: 19.8,  x: rs * 6.5, sgnZ: -1 },
      { y: 18.45, x: rs * 6.5, sgnZ: -1 }
    ];
    for (var ai = 0; ai < arcPts.length; ai++) {
      var ap = arcPts[ai];
      var trS = sampleTorso(Math.min(24.1, ap.y));
      var rxV = trS.rx + 0.58;
      var rzV = trS.rz + 0.58;
      var zCoord, norm;
      if (Math.abs(ap.sgnZ) === 1) {
        var frac = Math.min(0.92, Math.abs(ap.x) / rxV);
        zCoord = ap.sgnZ * rzV * Math.sqrt(1 - frac * frac);
        norm = new THREE.Vector3(ap.x / (rxV * rxV), (ap.y > 22.0 ? 0.04 : 0.0), zCoord / (rzV * rzV)).normalize();
      } else {
        zCoord = ap.sgnZ * 4.8;
        norm = new THREE.Vector3(rs * 0.2, 0.95, ap.sgnZ * 0.4).normalize();
      }
      strapSamples.push({
        p: new THREE.Vector3(ap.x, ap.y, zCoord),
        n: norm
      });
    }
    var vStrapGeo = createRaisedRibbon(strapSamples, 0.92, 0.28);
    torso.add(new THREE.Mesh(vStrapGeo, matReflect));
  }

  // 4d. Front Zipper Slider & Pull Tab
  var zipR = sampleTorso(20.6);
  var zipGroup = new THREE.Group();
  zipGroup.position.set(0, 20.6, zipR.rz + 0.88);
  var zipSlider = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.35, 1, 6), matMetal);
  zipGroup.add(zipSlider);
  var zipTab = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.72, 1, 6), matMetal);
  zipTab.position.set(0, -0.78, 0.22);
  zipTab.rotation.x = -0.25;
  zipGroup.add(zipTab);
  torso.add(zipGroup);

  // 4e. Chest Pocket (on viewer's left chest, x < 0) + Mic Tab (right chest, x > 0)
  var pocketGroup = new THREE.Group();
  var pckR = sampleTorso(20.5);
  var pckX = -3.15;
  var pckFrac = Math.abs(pckX) / (pckR.rx + 0.65);
  var pckZ = (pckR.rz + 0.65) * Math.sqrt(1 - pckFrac * pckFrac);
  pocketGroup.position.set(pckX, 20.5, pckZ + 0.28);
  pocketGroup.rotation.y = -0.24;
  pocketGroup.rotation.x = -0.14;

  var pocketBody = new THREE.Mesh(createRoundedBox(3.1, 2.75, 0.72, 0.55, 0.18), matNavy);
  pocketGroup.add(pocketBody);

  var pocketFlap = new THREE.Mesh(createRoundedBox(3.22, 1.05, 0.82, 0.38, 0.16), matOrange);
  pocketFlap.position.set(0, 0.92, 0.16);
  pocketGroup.add(pocketFlap);

  var pocketSnap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 6), matMetal);
  pocketSnap.rotation.x = Math.PI * 0.5;
  pocketSnap.position.set(0, 0.78, 0.58);
  pocketGroup.add(pocketSnap);

  // Little yellow marker pen clipped in chest pocket
  var pen = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.2, 6), matYellowAccent);
  pen.position.set(0.85, 1.55, 0.12);
  pen.rotation.z = -0.14;
  pocketGroup.add(pen);
  torso.add(pocketGroup);

  // Right chest badge / radio-mic clip tab
  var tabGroup = new THREE.Group();
  tabGroup.position.set(3.2, 20.8, pckZ + 0.28);
  tabGroup.rotation.y = 0.24;
  tabGroup.rotation.x = -0.14;
  var micTab = new THREE.Mesh(createRoundedBox(2.2, 0.95, 0.55, 0.32, 0.14), matOrange);
  tabGroup.add(micTab);
  var micClip = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.62, 1, 6), matBelt);
  micClip.position.set(0, 0.05, 0.22);
  tabGroup.add(micClip);
  torso.add(tabGroup);

  // 4f. Tool Belt, Buckle, Walkie-Talkie, and Tool Pouch
  var beltR1 = sampleTorso(10.35);
  var beltR2 = sampleTorso(11.4);
  var beltR3 = sampleTorso(12.35);
  var beltRings = [
    { y: 10.35, rx: beltR1.rx + 0.45, rz: beltR1.rz + 0.45 },
    { y: 10.65, rx: beltR1.rx + 0.85, rz: beltR1.rz + 0.85 },
    { y: 12.05, rx: beltR3.rx + 0.85, rz: beltR3.rz + 0.85 },
    { y: 12.35, rx: beltR3.rx + 0.45, rz: beltR3.rz + 0.45 }
  ];
  torso.add(new THREE.Mesh(createOvalLoft(beltRings, 18), matBelt));

  // Belt buckle at center front (+Z)
  var buckleGroup = new THREE.Group();
  buckleGroup.position.set(0, 11.35, beltR2.rz + 1.05);
  var buckleFrame = new THREE.Mesh(createRoundedBox(3.4, 2.35, 0.65, 0.5, 0.16), matMetal);
  buckleGroup.add(buckleFrame);
  var buckleInner = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.20, 0.72), matBelt);
  buckleInner.position.z = 0.08;
  buckleGroup.add(buckleInner);
  var buckleProng = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.4, 6), matMetal);
  buckleProng.rotation.z = Math.PI * 0.5;
  buckleProng.position.set(-0.25, 0, 0.42);
  buckleGroup.add(buckleProng);
  torso.add(buckleGroup);

  // Walkie-Talkie / Radio on front-right waist (x > 0, clearly visible from front)
  var radioGroup = new THREE.Group();
  radioGroup.position.set(8.3, 12.0, 7.6);
  radioGroup.rotation.y = 0.68;
  radioGroup.rotation.z = -0.06;

  var radioBody = new THREE.Mesh(createRoundedBox(3.0, 4.4, 1.9, 0.65, 0.24), matBelt);
  radioGroup.add(radioBody);

  var radioGrille = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.35, 0.28), matYellowAccent);
  radioGrille.position.set(0, 0.85, 0.94);
  radioGroup.add(radioGrille);

  var radioBtn = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.58, 0.28), matOrange);
  radioBtn.position.set(0, -0.65, 0.94);
  radioGroup.add(radioBtn);

  var radioKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.75, 6), matMetal);
  radioKnob.position.set(-0.65, 2.45, 0.0);
  radioGroup.add(radioKnob);

  var antennaShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.32, 4.4, 6), matBelt);
  antennaShaft.position.set(0.75, 4.2, 0.0);
  radioGroup.add(antennaShaft);

  var antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 6, 4), matOrange);
  antennaTip.position.set(0.75, 6.45, 0.0);
  radioGroup.add(antennaTip);
  torso.add(radioGroup);

  // Tool Pouch with screwdriver & wrench on back-right hip
  var pouchGroup = new THREE.Group();
  pouchGroup.position.set(10.8, 10.6, -4.4);
  pouchGroup.rotation.y = 1.92;

  var pouchBody = new THREE.Mesh(createRoundedBox(3.6, 4.0, 1.8, 0.75, 0.24), matBelt);
  pouchGroup.add(pouchBody);

  var pouchFlapTrim = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 2.9, 1, 6), matOrange);
  pouchFlapTrim.rotation.z = Math.PI * 0.5;
  pouchFlapTrim.position.set(0, 1.65, 0.65);
  pouchGroup.add(pouchFlapTrim);

  // Screwdriver handle sticking up from pouch
  var sdHandle = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.5, 1, 6), matOrange);
  sdHandle.position.set(-0.8, 2.7, 0.0);
  sdHandle.rotation.z = 0.14;
  pouchGroup.add(sdHandle);

  // Silver wrench sticking up from pouch
  var wrenchShaft = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.4, 0.32), matMetal);
  wrenchShaft.position.set(0.75, 2.5, 0.0);
  wrenchShaft.rotation.z = -0.16;
  pouchGroup.add(wrenchShaft);

  var wrenchHead = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.24, 4, 6, Math.PI * 1.45), matMetal);
  wrenchHead.position.set(0.95, 3.85, 0.0);
  wrenchHead.rotation.z = 0.5;
  pouchGroup.add(wrenchHead);
  torso.add(pouchGroup);

  // 4g. Short Sturdy Legs, Knee Pads, and Safety Boots (Left & Right)
  for (var legSide = -1; legSide <= 1; legSide += 2) {
    var legGroup = new THREE.Group();
    legGroup.position.set(legSide * 5.2, 0, 0);
    torso.add(legGroup);

    // Navy work trouser leg (y = 3.5 .. 10.6)
    var legRings = [
      { y: 3.4,  rx: 3.25, rz: 3.35 },
      { y: 4.5,  rx: 3.65, rz: 3.75 },
      { y: 7.2,  rx: 4.05, rz: 4.15 },
      { y: 9.8,  rx: 4.65, rz: 4.75 },
      { y: 10.8, rx: 4.40, rz: 4.50 }
    ];
    legGroup.add(new THREE.Mesh(createOvalLoft(legRings, 12), matNavy));

    // Knee pad (ひざ当て) on front (+Z) of leg around y = 6.9
    var kneePad = new THREE.Mesh(new THREE.SphereGeometry(2.35, 8, 5), matBelt);
    kneePad.scale.set(1.05, 1.02, 0.55);
    kneePad.position.set(0, 6.9, 3.65);
    legGroup.add(kneePad);

    // Knee pad orange top/bottom straps wrapping leg
    for (var ks = -1; ks <= 1; ks += 2) {
      var strap = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 4.15, 0.52, 10, 1, true), matOrange);
      strap.scale.set(1.0, 1.0, 1.03);
      strap.position.set(0, 6.9 + ks * 1.15, 0);
      legGroup.add(strap);
    }

    // Safety Boot (安全靴) sitting squarely on ground y = 0
    var bootGroup = new THREE.Group();
    bootGroup.rotation.y = legSide * 0.14;
    legGroup.add(bootGroup);

    // Thick rounded rubber sole (y = 0.0 .. 1.15)
    var soleShape = createRoundedRectShape(6.2, 9.6, 2.5);
    var soleGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.75,
      bevelEnabled: true,
      bevelThickness: 0.20,
      bevelSize: 0.22,
      bevelSegments: 1,
      curveSegments: 1
    });
    soleGeo.rotateX(Math.PI * 0.5);
    var soleMesh = new THREE.Mesh(soleGeo, matBelt);
    soleMesh.position.set(0, 0.95, 1.25); // Bottom lies cleanly at y = 0.0
    bootGroup.add(soleMesh);

    // Boot vamp & rounded main upper body (strictly above y = 0.35)
    var bootUpper = new THREE.Mesh(new THREE.SphereGeometry(3.05, 9, 5), matBoot);
    bootUpper.scale.set(0.96, 0.72, 1.44);
    bootUpper.position.set(0, 2.55, 1.35);
    bootGroup.add(bootUpper);

    // Reinforced steel-toe dark bumper cap at front of boot (strictly above y = 0.39)
    var toeCap = new THREE.Mesh(new THREE.SphereGeometry(2.95, 8, 4, 0, Math.PI * 2, 0, Math.PI * 0.54), matBelt);
    toeCap.rotation.x = Math.PI * 0.5;
    toeCap.scale.set(0.98, 0.76, 0.68);
    toeCap.position.set(0, 2.40, 3.45);
    bootGroup.add(toeCap);

    // Boot ankle shaft & padded collar
    var bootAnkle = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.05, 2.6, 8), matBoot);
    bootAnkle.position.set(0, 3.1, -0.35);
    bootGroup.add(bootAnkle);

    var bootCuff = new THREE.Mesh(new THREE.TorusGeometry(2.82, 0.42, 4, 8), matBelt);
    bootCuff.rotation.x = Math.PI * 0.5;
    bootCuff.position.set(0, 4.15, -0.35);
    bootGroup.add(bootCuff);

    // Bright orange boot lace accent bar
    var laceBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 1.7, 1, 6), matOrange);
    laceBar.rotation.z = Math.PI * 0.5;
    laceBar.position.set(0, 3.65, 2.25);
    bootGroup.add(laceBar);
  }

  // 4h. Left Arm (x < 0, akimbo hand on hip) + Work Glove + Red Traffic Baton
  var leftShoulder = new THREE.Mesh(new THREE.SphereGeometry(3.25, 8, 6), matNavy);
  leftShoulder.position.set(-10.8, 22.0, 0.0);
  torso.add(leftShoulder);

  var leftArmCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-10.8, 22.0, 0.0),
    new THREE.Vector3(-15.5, 19.6, 0.35),
    new THREE.Vector3(-18.2, 17.5, 0.65),
    new THREE.Vector3(-15.4, 14.6, 1.85),
    new THREE.Vector3(-12.8, 12.7, 2.75)
  ]);
  var leftSleeve = new THREE.Mesh(new THREE.TubeGeometry(leftArmCurve, 10, 2.35, 7, false), matNavy);
  torso.add(leftSleeve);

  // Left glove (軍手) resting jauntily on left hip
  var leftGloveGroup = new THREE.Group();
  leftGloveGroup.position.set(-12.4, 12.4, 2.95);
  leftGloveGroup.rotation.set(0.32, 0.55, 0.72);

  var lCuff = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 2.15, 1.7, 8), matGlove);
  lCuff.position.y = 0.6;
  leftGloveGroup.add(lCuff);

  var lCuffStripe = new THREE.Mesh(new THREE.CylinderGeometry(2.24, 2.24, 0.45, 8, 1, true), matOrange);
  lCuffStripe.position.y = 0.95;
  leftGloveGroup.add(lCuffStripe);

  var lPalm = new THREE.Mesh(new THREE.SphereGeometry(2.15, 8, 5), matGlove);
  lPalm.scale.set(1.05, 0.92, 0.78);
  lPalm.position.set(0, -0.9, 0.15);
  leftGloveGroup.add(lPalm);

  var lFingers = new THREE.Mesh(new THREE.CapsuleGeometry(1.08, 1.35, 1, 6), matGlove);
  lFingers.rotation.z = Math.PI * 0.5;
  lFingers.position.set(0.15, -2.15, 0.55);
  leftGloveGroup.add(lFingers);

  var lThumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.78, 1.05, 1, 6), matGlove);
  lThumb.position.set(1.65, -0.65, 0.65);
  lThumb.rotation.z = -0.65;
  leftGloveGroup.add(lThumb);
  torso.add(leftGloveGroup);

  // Red Traffic Baton (赤い誘導灯) tucked snugly under the left arm
  var batonGroup = new THREE.Group();
  batonGroup.position.set(-14.6, 16.5, 2.4);
  batonGroup.rotation.set(Math.PI * 0.5 + 0.15, -0.06, 0.0);

  // Black handle at rear (-Z in world, -Y in baton local)
  var batonHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.82, 4.8, 8), matBelt);
  batonHandle.position.y = -4.6;
  batonGroup.add(batonHandle);

  // Flared handguard collar between handle and red glowing rod
  var batonCollar = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.15, 0.95, 8), matBelt);
  batonCollar.position.y = -1.95;
  batonGroup.add(batonCollar);

  // Rear end cap
  var batonCap = new THREE.Mesh(new THREE.SphereGeometry(0.84, 6, 4), matMetal);
  batonCap.position.y = -7.0;
  batonGroup.add(batonCap);

  // Glowing red traffic light rod sticking forward (+Z in world, +Y in baton local)
  var batonRod = new THREE.Mesh(new THREE.CapsuleGeometry(1.02, 8.8, 2, 8), matBatonGlow);
  batonRod.position.y = 3.2;
  batonGroup.add(batonRod);

  // Subtle decorative collar ring on baton
  var batonRing = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.42, 8, 1, true), matMetal);
  batonRing.position.y = -1.35;
  batonGroup.add(batonRing);

  torso.add(batonGroup);

  // =========================================================
  // 5. THROW ARM GROUP ('throwArm', origin at shoulder (11, 22, 0))
  // =========================================================

  var throwArm = new THREE.Group();
  throwArm.name = 'throwArm';
  throwArm.position.set(11, 22, 0);
  root.add(throwArm);

  // Seamless rounded shoulder ball extending slightly into torso (-X) so X-rotation never leaves a gap
  var rightShoulder = new THREE.Mesh(new THREE.SphereGeometry(3.45, 9, 6), matNavy);
  rightShoulder.position.set(-0.55, -0.15, 0);
  throwArm.add(rightShoulder);

  // Straight sleeve extending along +Y (y = 0 .. 11.4)
  var sleeveRings = [
    { y: 0.0,  rx: 3.15, rz: 3.15 },
    { y: 3.8,  rx: 2.95, rz: 2.95 },
    { y: 7.8,  rx: 2.70, rz: 2.70 },
    { y: 10.7, rx: 2.60, rz: 2.60 },
    { y: 11.4, rx: 2.30, rz: 2.30 }
  ];
  throwArm.add(new THREE.Mesh(createOvalLoft(sleeveRings, 10), matNavy));

  // Reflective sleeve accent band
  var sleeveBand = new THREE.Mesh(new THREE.CylinderGeometry(2.90, 2.94, 0.95, 10, 1, true), matReflect);
  sleeveBand.position.y = 8.8;
  throwArm.add(sleeveBand);

  // Right Work Glove (軍手) gripping around (0, 17, 0)
  var rCuff = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.32, 1.9, 8), matGlove);
  rCuff.position.y = 12.1;
  throwArm.add(rCuff);

  var rCuffStripe = new THREE.Mesh(new THREE.CylinderGeometry(2.48, 2.48, 0.48, 8, 1, true), matOrange);
  rCuffStripe.position.y = 11.75;
  throwArm.add(rCuffStripe);

  // Rounded palm base (y = 13.0 .. 16.5)
  var rPalm = new THREE.Mesh(new THREE.SphereGeometry(2.35, 8, 6), matGlove);
  rPalm.scale.set(1.06, 0.96, 0.80);
  rPalm.position.set(0.0, 14.8, -0.35);
  throwArm.add(rPalm);

  // Curled gripping fingers wrapping forward (+Z) around grip cavity at (0, 16.8, +0.25)
  var gripFingerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 15.6, -1.25),
    new THREE.Vector3(0.0, 17.7, -0.85),
    new THREE.Vector3(0.0, 18.2, 0.55),
    new THREE.Vector3(0.0, 17.2, 1.65),
    new THREE.Vector3(0.0, 16.0, 1.45)
  ]);
  var rFingers = new THREE.Mesh(new THREE.TubeGeometry(gripFingerCurve, 7, 1.10, 6, false), matGlove);
  rFingers.scale.set(1.78, 1.0, 1.0);
  throwArm.add(rFingers);

  // Rounded tip cap for curled fingers
  var rFingerTip = new THREE.Mesh(new THREE.SphereGeometry(1.08, 6, 4), matGlove);
  rFingerTip.scale.set(1.78, 0.95, 0.95);
  rFingerTip.position.set(0.0, 16.0, 1.45);
  throwArm.add(rFingerTip);

  // Chunky opposable thumb curving from inner (-X) side around front of grip
  var thumbCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.85, 14.6, 0.15),
    new THREE.Vector3(-2.30, 15.8, 1.25),
    new THREE.Vector3(-1.45, 16.7, 1.95),
    new THREE.Vector3(-0.35, 16.8, 1.95)
  ]);
  var rThumb = new THREE.Mesh(new THREE.TubeGeometry(thumbCurve, 5, 0.85, 6, false), matGlove);
  throwArm.add(rThumb);

  var rThumbTip = new THREE.Mesh(new THREE.SphereGeometry(0.84, 6, 4), matGlove);
  rThumbTip.position.set(-0.35, 16.8, 1.95);
  throwArm.add(rThumbTip);

  // =========================================================
  // 6. HEADGEAR GROUP ('headgear', origin at head center (0, 43, 0))
  //    CRITICAL RULE: Nothing in { y < +15, z > 0, |x| < 21 }.
  // =========================================================

  var headgear = new THREE.Group();
  headgear.name = 'headgear';
  headgear.position.set(0, 43, 0);
  root.add(headgear);

  // Helmet rim height by azimuth phi (phi=0 is +Z front, phi=PI is -Z back)
  // Strictly >= 15.8 whenever z >= 0; drops smoothly to 8.6 at the back (-Z).
  function helmetRimY(phi) {
    var c = Math.cos(phi);
    if (c >= -0.05) {
      return 15.8;
    }
    var t = (-c - 0.05) / 0.95;
    var s = t * t * (3 - 2 * t);
    return 15.8 - 7.2 * s;
  }

  // Evaluate outer dome surface point & outward normal at (phi, t in [0..1], extraOffset)
  function helmetDomePoint(phi, t, extraOffset) {
    var off = extraOffset || 0;
    var R_BASE = 24.45;
    var yRim = helmetRimY(phi);
    var thetaRim = Math.acos(Math.min(0.99, yRim / R_BASE));
    var theta = thetaRim * (1 - t);
    var rSph = (R_BASE + off) * Math.sin(theta);
    var yVal = (R_BASE + off) * Math.cos(theta) + 1.65 * t * t;
    var xVal = -rSph * Math.sin(phi);
    var zVal = rSph * Math.cos(phi);
    var nx = -Math.sin(theta) * Math.sin(phi);
    var ny = Math.cos(theta);
    var nz = Math.sin(theta) * Math.cos(phi);
    return {
      p: new THREE.Vector3(xVal, yVal, zVal),
      n: new THREE.Vector3(nx, ny, nz).normalize()
    };
  }

  // 6a. Sculpted White Construction Helmet Shell (closed thickness: inner skirt + rolled lip + outer dome)
  (function buildHelmetShell() {
    var radSegs = 22;
    var outerTs = [0.0, 0.14, 0.30, 0.48, 0.66, 0.84, 1.0];
    // Profile rings ordered: inner-up -> inner-rim -> lip-outer -> outerTs[0..6]
    // This ordering ensures outward normals on inner skirt, bottom lip, AND outer dome!
    var numRings = 3 + outerTs.length;
    var stride = radSegs + 1;
    var positions = [];
    var indices = [];

    for (var j = 0; j < numRings; j++) {
      for (var i = 0; i <= radSegs; i++) {
        var phi = (i / radSegs) * Math.PI * 2;
        var yRim = helmetRimY(phi);
        var x, y, z;

        if (j === 0) {
          // Inner lining slightly up inside dome (R = 23.35)
          var yInTop = Math.min(22.2, yRim + 4.2);
          var rInTop = Math.sqrt(Math.max(0.01, 23.35 * 23.35 - yInTop * yInTop));
          x = -rInTop * Math.sin(phi);
          y = yInTop;
          z = rInTop * Math.cos(phi);
        } else if (j === 1) {
          // Inner rim edge (R = 23.35)
          var rIn = Math.sqrt(Math.max(0.01, 23.35 * 23.35 - yRim * yRim));
          x = -rIn * Math.sin(phi);
          y = yRim;
          z = rIn * Math.cos(phi);
        } else if (j === 2) {
          // Rolled outer rain-gutter lip (drops only 0.25 -> min y = 15.55 in front > 15.0)
          var yLip = yRim - 0.25;
          var rLip = Math.sqrt(Math.max(0.01, 24.45 * 24.45 - yRim * yRim)) + 0.52;
          x = -rLip * Math.sin(phi);
          y = yLip;
          z = rLip * Math.cos(phi);
        } else {
          var t = outerTs[j - 3];
          var pt = helmetDomePoint(phi, t, 0);
          x = pt.p.x;
          y = pt.p.y;
          z = pt.p.z;
        }
        positions.push(x, y, z);
      }
    }

    for (var r = 0; r < numRings - 1; r++) {
      for (var s = 0; s < radSegs; s++) {
        var a = r * stride + s;
        var b = r * stride + (s + 1);
        var c = (r + 1) * stride + (s + 1);
        var d = (r + 1) * stride + s;
        indices.push(b, a, d, c, b, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    headgear.add(new THREE.Mesh(geo, matHelmet));
  })();

  // 6b. Short Curved Front Visor / Brim (strictly y >= 15.55, never enters y < 15!)
  (function buildHelmetBrim() {
    var segs = 12;
    var maxPhi = 0.88; // +-50 degrees around +Z front
    var positions = [];
    var indices = [];
    var ringPts = 5; // inner-bot, tip-bot, tip-nose, tip-top, inner-top

    for (var i = 0; i <= segs; i++) {
      var u = i / segs;
      var phi = -maxPhi + u * (2 * maxPhi);
      var env = Math.pow(Math.max(0, Math.cos((phi / maxPhi) * Math.PI * 0.5)), 0.72);
      var protrude = 4.15 * env;
      var yBase = 15.8; // helmetRimY(phi) is 15.8 across all front angles
      var rBase = Math.sqrt(24.45 * 24.45 - yBase * yBase) - 0.15;

      var sx = -Math.sin(phi);
      var sz = Math.cos(phi);

      var r0 = rBase;
      var r1 = rBase + protrude * 0.85;
      var r2 = rBase + protrude + 0.35 * env;

      var pts = [
        [sx * r0, yBase - 0.22, sz * r0],                       // 0: inner bottom (y = 15.58)
        [sx * r1, yBase - 0.12 + 0.12 * env, sz * r1],          // 1: outer bottom (y >= 15.68)
        [sx * r2, yBase + 0.22 + 0.10 * env, sz * r2],          // 2: rounded front nose (y >= 16.02)
        [sx * r1, yBase + 0.62, sz * r1],                       // 3: outer top (y = 16.42)
        [sx * r0, yBase + 0.92, sz * r0]                        // 4: inner top (y = 16.72)
      ];
      for (var k = 0; k < ringPts; k++) {
        positions.push(pts[k][0], pts[k][1], pts[k][2]);
      }
    }

    for (var s = 0; s < segs; s++) {
      for (var k2 = 0; k2 < ringPts - 1; k2++) {
        var a = s * ringPts + k2;
        var b = (s + 1) * ringPts + k2;
        var c = (s + 1) * ringPts + (k2 + 1);
        var d = s * ringPts + (k2 + 1);
        indices.push(b, a, d, c, b, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    headgear.add(new THREE.Mesh(geo, matHelmet));
  })();

  // 6c. Vertical Dome Ribs (1 central ridge + 2 flanking ribs, starting cleanly above front hazard band)
  (function buildHelmetRibs() {
    // Center rib along x = 0 from above hazard band (t=0.36, y~20.5) over crown to back (t=0.14, y~11.2)
    var centerSamples = [];
    var frontTs = [0.36, 0.56, 0.78];
    for (var i = 0; i < frontTs.length; i++) {
      centerSamples.push(helmetDomePoint(0, frontTs[i], 0.05));
    }
    centerSamples.push({ p: new THREE.Vector3(0, 26.15, 0), n: new THREE.Vector3(0, 1, 0) });
    var backTs = [0.82, 0.62, 0.42, 0.24, 0.12];
    for (var j = 0; j < backTs.length; j++) {
      centerSamples.push(helmetDomePoint(Math.PI, backTs[j], 0.05));
    }
    headgear.add(new THREE.Mesh(createRaisedRibbon(centerSamples, 1.38, 0.92), matHelmet));

    // 2 Flanking side ribs running front-to-back symmetrically at x = +-5.2 (starting cleanly above hazard band)
    for (var side = -1; side <= 1; side += 2) {
      var sideSamples = [];
      var zList = [11.6, 8.0, 3.8, -0.5, -5.8, -11.4, -16.8];
      for (var k = 0; k < zList.length; k++) {
        var zTarget = zList[k];
        var xTarget = side * 5.2;
        var phi = Math.atan2(-xTarget, zTarget);
        var rHoriz = Math.sqrt(xTarget * xTarget + zTarget * zTarget);
        var yRim = helmetRimY(phi);
        var thetaRim = Math.acos(Math.min(0.99, yRim / 24.45));
        var theta = Math.asin(Math.min(0.95, rHoriz / 24.45));
        var t = Math.max(0.14, Math.min(1.0, 1 - theta / thetaRim));
        sideSamples.push(helmetDomePoint(phi, t, 0.02));
      }
      headgear.add(new THREE.Mesh(createRaisedRibbon(sideSamples, 0.85, 0.56), matHelmet));
    }
  })();

  // 6d. Front Yellow-and-Black Hazard Stripe Band (replaces green cross; strictly y >= 16.7)
  (function buildHazardBand() {
    var segs = 14;
    var maxPhi = 1.04; // +-60 degrees across front of helmet
    var tLevels = [
      { t: 0.08, off: 0.06, v: 0.0 },
      { t: 0.10, off: 0.32, v: 0.08 },
      { t: 0.34, off: 0.32, v: 0.92 },
      { t: 0.36, off: 0.06, v: 1.0 }
    ];
    var numRings = tLevels.length;
    var stride = segs + 1;
    var positions = [];
    var uvs = [];
    var indices = [];

    for (var j = 0; j < numRings; j++) {
      var lv = tLevels[j];
      for (var i = 0; i <= segs; i++) {
        var u = i / segs;
        var phi = -maxPhi + u * (2 * maxPhi);
        var pt = helmetDomePoint(phi, lv.t, lv.off);
        positions.push(pt.p.x, pt.p.y, pt.p.z);
        uvs.push(u, lv.v);
      }
    }

    for (var r = 0; r < numRings - 1; r++) {
      for (var s = 0; s < segs; s++) {
        var a = r * stride + s;
        var b = r * stride + (s + 1);
        var c = (r + 1) * stride + (s + 1);
        var d = (r + 1) * stride + s;
        indices.push(b, a, d, c, b, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    headgear.add(new THREE.Mesh(geo, matHazard));
  })();

  // 6e. Side-Only Chinstraps (あごひもは頭の横だけ: strictly z <= -1.2, outside R=23 head sphere)
  function normToSphere(x, y, z, radius) {
    return new THREE.Vector3(x, y, z).normalize().multiplyScalar(radius);
  }

  for (var cs = -1; cs <= 1; cs += 2) {
    var R_STRAP = 23.62;
    // Continuous front Y-branch down past ear buckle to side of jaw (all z <= -1.5)
    var mainStrapCurve = new THREE.CatmullRomCurve3([
      normToSphere(cs * 17.6, 15.5, -1.6, R_STRAP - 0.12),
      normToSphere(cs * 21.2, 9.6, -2.2, R_STRAP),
      normToSphere(cs * 23.1, 2.2, -3.2, R_STRAP),
      normToSphere(cs * 22.5, -4.8, -3.4, R_STRAP),
      normToSphere(cs * 19.9, -11.4, -3.4, R_STRAP)
    ]);
    headgear.add(new THREE.Mesh(new THREE.TubeGeometry(mainStrapCurve, 8, 0.36, 4, false), matStrap));

    // Rear Y-branch connecting back rim to ear buckle
    var rearStrapCurve = new THREE.CatmullRomCurve3([
      normToSphere(cs * 16.5, 13.0, -10.8, R_STRAP - 0.12),
      normToSphere(cs * 20.8, 7.6, -7.4, R_STRAP),
      normToSphere(cs * 23.1, 2.2, -3.2, R_STRAP)
    ]);
    headgear.add(new THREE.Mesh(new THREE.TubeGeometry(rearStrapCurve, 4, 0.36, 4, false), matStrap));

    // Small ear-level Y-junction buckle clip
    var clipPos = normToSphere(cs * 23.1, 2.2, -3.2, R_STRAP + 0.18);
    var clip = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.85, 1, 6), matBelt);
    clip.position.copy(clipPos);
    clip.rotation.y = cs * 0.15;
    headgear.add(clip);
  }

  return root;
};
