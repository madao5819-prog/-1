window.MODELS = window.MODELS || {};

window.MODELS.suit_beach = function (THREE) {
  var group = new THREE.Group();
  group.name = 'suit_beach';

  // =========================================================================
  // 1. Procedural Canvas Textures (2 textures, each 512x512)
  // =========================================================================

  function createAlohaTexture() {
    var size = 512;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');

    // Vibrant vermilion-red base (high contrast against sunset sea & sky)
    ctx.fillStyle = '#e63922';
    ctx.fillRect(0, 0, size, size);

    // Subtle woven cotton micro-texture
    ctx.fillStyle = 'rgba(255, 232, 200, 0.045)';
    for (var y = 0; y < size; y += 4) {
      ctx.fillRect(0, y, size, 1);
    }
    ctx.fillStyle = 'rgba(110, 16, 6, 0.04)';
    for (var x = 0; x < size; x += 4) {
      ctx.fillRect(x, 0, 1, size);
    }

    // Helper: draw seamlessly across tile borders
    function drawWrapped(fn) {
      for (var ox = -1; ox <= 1; ox++) {
        for (var oy = -1; oy <= 1; oy++) {
          ctx.save();
          ctx.translate(ox * size, oy * size);
          fn();
          ctx.restore();
        }
      }
    }

    // Bold tropical palm frond
    function drawPalmFrond(cx, cy, angle, scale, flip) {
      drawWrapped(function () {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.scale(scale * (flip ? -1 : 1), scale);

        // Leaflets along curved central spine
        var numPairs = 8;
        for (var i = 0; i < numPairs; i++) {
          var t = i / (numPairs - 1);
          var sx = t * 115;
          var sy = Math.sin(t * Math.PI * 0.85) * 16;
          var leafLen = (1 - Math.abs(t - 0.42) * 1.15) * 58 + 14;
          var leafW = 10.5 - t * 3.5;

          for (var side = -1; side <= 1; side += 2) {
            ctx.save();
            ctx.translate(sx, sy);
            var a = side * (0.92 - t * 0.42) + 0.14;
            ctx.rotate(a);

            // Soft dark edge for pop against red
            ctx.fillStyle = '#0f5e2c';
            ctx.beginPath();
            ctx.moveTo(0, -leafW * 0.45);
            ctx.quadraticCurveTo(leafLen * 0.52, -leafW * 0.95, leafLen + 2, 0);
            ctx.quadraticCurveTo(leafLen * 0.52, leafW * 0.95, 0, leafW * 0.45);
            ctx.closePath();
            ctx.fill();

            // Lush emerald body
            ctx.fillStyle = side > 0 ? '#27a64c' : '#1d8c3e';
            ctx.beginPath();
            ctx.moveTo(1, -leafW * 0.35);
            ctx.quadraticCurveTo(leafLen * 0.5, -leafW * 0.78, leafLen, 0);
            ctx.quadraticCurveTo(leafLen * 0.5, leafW * 0.78, 1, leafW * 0.35);
            ctx.closePath();
            ctx.fill();

            // Sunlit lime highlight ridge
            ctx.strokeStyle = '#6fd46e';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.moveTo(4, 0);
            ctx.lineTo(leafLen * 0.78, 0);
            ctx.stroke();

            ctx.restore();
          }
        }

        // Central palm stem
        ctx.strokeStyle = '#5ac95e';
        ctx.lineWidth = 4.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-12, -2);
        ctx.quadraticCurveTo(56, 20, 124, 6);
        ctx.stroke();

        ctx.restore();
      });
    }

    // Large bold hibiscus blossom (white or warm cream)
    function drawHibiscus(cx, cy, radius, rot, isCream) {
      drawWrapped(function () {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);

        // Subtle shadow halo so bright petals pop cleanly
        ctx.fillStyle = 'rgba(115, 16, 8, 0.22)';
        for (var s = 0; s < 5; s++) {
          ctx.save();
          ctx.rotate((s * Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(radius * 0.5, 3, radius * 0.56, radius * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 5 overlapping plump hibiscus petals
        var outerCol = isCream ? '#ffefc2' : '#fffef9';
        var midCol = isCream ? '#fff4d4' : '#ffffff';
        var throatCol = isCream ? '#f28750' : '#f27955';

        for (var p = 0; p < 5; p++) {
          ctx.save();
          ctx.rotate((p * Math.PI * 2) / 5);

          var grad = ctx.createRadialGradient(radius * 0.14, 0, radius * 0.05, radius * 0.45, 0, radius * 0.95);
          grad.addColorStop(0.0, throatCol);
          grad.addColorStop(0.28, midCol);
          grad.addColorStop(1.0, outerCol);

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(
            radius * 0.28, -radius * 0.56,
            radius * 0.95, -radius * 0.62,
            radius * 1.0, -radius * 0.14
          );
          ctx.quadraticCurveTo(radius * 1.06, 0, radius * 1.0, radius * 0.14);
          ctx.bezierCurveTo(
            radius * 0.95, radius * 0.62,
            radius * 0.28, radius * 0.56,
            0, 0
          );
          ctx.closePath();
          ctx.fill();

          // Delicate petal veins
          ctx.strokeStyle = isCream ? 'rgba(225, 138, 72, 0.32)' : 'rgba(232, 128, 92, 0.28)';
          ctx.lineWidth = Math.max(1.5, radius * 0.032);
          for (var v = -1; v <= 1; v++) {
            ctx.beginPath();
            ctx.moveTo(radius * 0.12, 0);
            ctx.quadraticCurveTo(radius * 0.48, v * radius * 0.22, radius * 0.78, v * radius * 0.18);
            ctx.stroke();
          }

          ctx.restore();
        }

        // Warm center circle
        ctx.fillStyle = '#e04f26';
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.15, 0, Math.PI * 2);
        ctx.fill();

        // Protruding tropical stamen pistil
        ctx.strokeStyle = '#ffdf4d';
        ctx.lineWidth = Math.max(3, radius * 0.075);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(radius * 0.22, -radius * 0.18, radius * 0.46, -radius * 0.12);
        ctx.stroke();

        // Golden pollen cluster at tip
        var dots = [
          [0.44, -0.14, 0.08],
          [0.52, -0.06, 0.07],
          [0.50, -0.20, 0.07],
          [0.37, -0.20, 0.06],
          [0.42, -0.05, 0.06]
        ];
        for (var d = 0; d < dots.length; d++) {
          ctx.fillStyle = d % 2 === 0 ? '#ffd026' : '#ff9f1c';
          ctx.beginPath();
          ctx.arc(radius * dots[d][0], radius * dots[d][1], radius * dots[d][2], 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      });
    }

    // Small tropical accent blossom
    function drawMiniBlossom(cx, cy, r, rot, isCream) {
      drawWrapped(function () {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rot);
        ctx.fillStyle = isCream ? '#fff0bd' : '#fffdf7';
        for (var i = 0; i < 5; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(r * 0.56, 0, r * 0.52, r * 0.34, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = '#ffcb2b';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.26, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    // Layer 1: Palm fronds across chest, sides, and back
    drawPalmFrond(255, 195, -0.42, 1.08, false);
    drawPalmFrond(225, 315, 2.55, 1.02, true);
    drawPalmFrond(75, 145, 0.58, 1.05, false);
    drawPalmFrond(435, 310, -2.35, 1.04, true);
    drawPalmFrond(45, 425, -0.68, 0.96, false);
    drawPalmFrond(380, 92, 0.85, 0.92, true);

    // Layer 2: Large bold hero hibiscus flowers (u=0.5 is front +Z center)
    drawHibiscus(328, 222, 68, 0.35, false); // Big white hibiscus on front +X chest
    drawHibiscus(178, 340, 66, -0.45, true); // Big cream hibiscus on front -X belly
    drawHibiscus(168, 142, 54, 0.92, false); // White hibiscus on upper -X chest
    drawHibiscus(324, 412, 54, -0.82, true); // Cream hibiscus on lower +X front
    drawHibiscus(58, 255, 64, 0.22, true);   // Big cream hibiscus on -X side
    drawHibiscus(468, 196, 62, 1.15, false); // Big white hibiscus on +X / back
    drawHibiscus(478, 468, 60, -0.25, false);// White hibiscus on back hem

    // Layer 3: Crisp accent blossoms so sleeves, collar & pocket always look lively
    drawMiniBlossom(252, 118, 22, 0.4, true);
    drawMiniBlossom(254, 282, 20, 1.1, false);
    drawMiniBlossom(94, 62, 24, -0.5, false);
    drawMiniBlossom(405, 275, 22, 0.7, true);
    drawMiniBlossom(128, 456, 22, 0.2, false);
    drawMiniBlossom(388, 62, 20, -0.8, true);

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  function createStrawTexture() {
    var size = 512;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');

    // Warm golden honey straw base
    ctx.fillStyle = '#e7c068';
    ctx.fillRect(0, 0, size, size);

    var rows = 28;
    var cols = 22;
    var rowH = size / rows;
    var colW = size / cols;
    var shades = ['#f1d484', '#e5bc61', '#dcaf50', '#eed07b', '#e0b457'];

    for (var r = 0; r < rows; r++) {
      var y0 = r * rowH;
      var offset = (r % 2) * (colW * 0.5);

      // Alternating woven straw segments
      for (var c = -1; c <= cols; c++) {
        var x0 = c * colW + offset;
        var idx = Math.abs(r * 7 + c * 3) % shades.length;
        ctx.fillStyle = shades[idx];
        ctx.fillRect(x0 + 1, y0 + 1.5, colW - 2, rowH - 3);

        // Diagonal woven fiber ridge
        ctx.strokeStyle = 'rgba(255, 245, 205, 0.42)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x0 + 2, y0 + rowH - 3.5);
        ctx.lineTo(x0 + colW - 3, y0 + 3.5);
        ctx.stroke();

        // Subtle stitch groove between adjacent strands
        ctx.strokeStyle = 'rgba(155, 106, 34, 0.46)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x0, y0 + 1);
        ctx.lineTo(x0 + 3.5, y0 + rowH - 1);
        ctx.stroke();
      }

      // Horizontal braid coil shadow & sunlit highlight
      ctx.fillStyle = 'rgba(145, 96, 28, 0.44)';
      ctx.fillRect(0, y0, size, 2.0);
      ctx.fillStyle = 'rgba(255, 244, 200, 0.32)';
      ctx.fillRect(0, y0 + 2.2, size, 1.4);
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  var alohaTex = createAlohaTexture();
  var strawTex = createStrawTexture();

  // =========================================================================
  // 2. Materials (13 total, <= 14; shininess <= 60; dark specular)
  // =========================================================================

  var matAloha = new THREE.MeshPhongMaterial({
    map: alohaTex,
    color: 0xffffff,
    shininess: 12,
    specular: 0x1c1410,
    side: THREE.DoubleSide
  });

  var matSkin = new THREE.MeshPhongMaterial({
    color: 0xe5a676,
    shininess: 18,
    specular: 0x241810
  });

  var matShorts = new THREE.MeshPhongMaterial({
    color: 0xf4f1e8,
    shininess: 10,
    specular: 0x1c1c18,
    side: THREE.DoubleSide
  });

  var matWoodBtn = new THREE.MeshPhongMaterial({
    color: 0x7a4b27,
    shininess: 26,
    specular: 0x261a10
  });

  var matSandalSole = new THREE.MeshPhongMaterial({
    color: 0x1ca5c2,
    shininess: 22,
    specular: 0x182b30
  });

  var matLeiWhite = new THREE.MeshPhongMaterial({
    color: 0xfcf9f0,
    shininess: 14,
    specular: 0x1e1c18
  });

  var matLeiYellow = new THREE.MeshPhongMaterial({
    color: 0xffce29,
    shininess: 16,
    specular: 0x262010
  });

  var matLeiPink = new THREE.MeshPhongMaterial({
    color: 0xff6da3,
    shininess: 14,
    specular: 0x24141c
  });

  var matLeiLeaf = new THREE.MeshPhongMaterial({
    color: 0x2ca048,
    shininess: 16,
    specular: 0x122416
  });

  var matStraw = new THREE.MeshPhongMaterial({
    map: strawTex,
    color: 0xffffff,
    shininess: 8,
    specular: 0x1c160c,
    side: THREE.DoubleSide
  });

  var matRibbon = new THREE.MeshPhongMaterial({
    color: 0xd62420,
    shininess: 20,
    specular: 0x2a1010,
    side: THREE.DoubleSide
  });

  var matGlassFrame = new THREE.MeshPhongMaterial({
    color: 0x22262e,
    shininess: 44,
    specular: 0x303640
  });

  var matGlassLens = new THREE.MeshPhongMaterial({
    color: 0x1a4a63,
    shininess: 56,
    specular: 0x365260,
    side: THREE.DoubleSide
  });

  // =========================================================================
  // 3. Geometry Helpers
  // =========================================================================

  // Scale UVs on ExtrudeGeometry pieces so aloha cloth scale matches torso
  function rescaleUVs(geo, scaleU, scaleV, offU, offV) {
    var uv = geo.attributes.uv;
    if (!uv) return;
    for (var i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * scaleU + offU, uv.getY(i) * scaleV + offV);
    }
    uv.needsUpdate = true;
  }

  // Closed curved capsule along a 3D curve (for fingers, thumb, sandal straps)
  function createCurvedCapsule(curve, radius, tubularSegs, radialSegs) {
    var frames = curve.computeFrenetFrames(tubularSegs, false);
    var positions = [];
    var indices = [];

    // Ring vertices
    for (var i = 0; i <= tubularSegs; i++) {
      var u = i / tubularSegs;
      var p = curve.getPointAt(u);
      var N = frames.normals[i];
      var B = frames.binormals[i];
      for (var j = 0; j < radialSegs; j++) {
        var theta = (j / radialSegs) * Math.PI * 2;
        var c = Math.cos(theta);
        var s = Math.sin(theta);
        positions.push(
          p.x + radius * (c * N.x + s * B.x),
          p.y + radius * (c * N.y + s * B.y),
          p.z + radius * (c * N.z + s * B.z)
        );
      }
    }

    // Pole vertices for rounded closed caps
    var pStart = curve.getPointAt(0);
    var tStart = frames.tangents[0];
    var startPoleIdx = (tubularSegs + 1) * radialSegs;
    positions.push(
      pStart.x - tStart.x * radius * 0.72,
      pStart.y - tStart.y * radius * 0.72,
      pStart.z - tStart.z * radius * 0.72
    );

    var pEnd = curve.getPointAt(1);
    var tEnd = frames.tangents[tubularSegs];
    var endPoleIdx = startPoleIdx + 1;
    positions.push(
      pEnd.x + tEnd.x * radius * 0.72,
      pEnd.y + tEnd.y * radius * 0.72,
      pEnd.z + tEnd.z * radius * 0.72
    );

    // Side quads (outward winding)
    for (var i2 = 0; i2 < tubularSegs; i2++) {
      for (var j2 = 0; j2 < radialSegs; j2++) {
        var jNext = (j2 + 1) % radialSegs;
        var a = i2 * radialSegs + j2;
        var b = i2 * radialSegs + jNext;
        var c2 = (i2 + 1) * radialSegs + jNext;
        var d = (i2 + 1) * radialSegs + j2;
        indices.push(a, b, d);
        indices.push(b, c2, d);
      }
    }

    // Start & end dome caps
    var lastRing = tubularSegs * radialSegs;
    for (var j3 = 0; j3 < radialSegs; j3++) {
      var j3Next = (j3 + 1) % radialSegs;
      indices.push(startPoleIdx, j3Next, j3);
      indices.push(endPoleIdx, lastRing + j3, lastRing + j3Next);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Closed 3D cupped 5-petal lei flower (40 triangles, lush rounded lobes)
  function createLeiFlowerGeometry(radius) {
    var segs = 20; // 4 per petal -> crisp petal peaks, round shoulders, deep valleys
    var positions = [];
    var indices = [];

    // 0: front cupped center, 1: back rounded base
    positions.push(0, 0, -radius * 0.08);
    positions.push(0, 0, -radius * 0.34);

    for (var i = 0; i < segs; i++) {
      var a = (i / segs) * Math.PI * 2;
      var mod = i % 4;
      var rScale = 1.0;
      var zOff = 0.24;
      if (mod === 0) {
        rScale = 1.0;
        zOff = 0.28;
      } else if (mod === 1 || mod === 3) {
        rScale = 0.88;
        zOff = 0.22;
      } else {
        rScale = 0.36;
        zOff = 0.02;
      }
      positions.push(
        Math.cos(a) * radius * rScale,
        Math.sin(a) * radius * rScale,
        radius * zOff
      );
    }

    for (var j = 0; j < segs; j++) {
      var curr = 2 + j;
      var next = 2 + ((j + 1) % segs);
      indices.push(0, curr, next);
      indices.push(1, next, curr);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Tiny raised 6-sided button dome for flower centers (12 triangles)
  function createFlowerCenterGeometry(radius) {
    var segs = 6;
    var positions = [0, 0, radius * 0.85, 0, 0, -radius * 0.15];
    var indices = [];
    for (var i = 0; i < segs; i++) {
      var a = (i / segs) * Math.PI * 2;
      positions.push(Math.cos(a) * radius, Math.sin(a) * radius, 0);
    }
    for (var j = 0; j < segs; j++) {
      var curr = 2 + j;
      var next = 2 + ((j + 1) % segs);
      indices.push(0, curr, next);
      indices.push(1, next, curr);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // 3D plump pointed tropical leaf (8 triangles)
  function createLeiLeafGeometry(length, width) {
    var positions = [
      0, 0, 0,                            // 0: base
      length, 0, length * 0.08,           // 1: tip
      length * 0.45, width * 0.5, 0.12,   // 2: left edge
      length * 0.45, -width * 0.5, 0.12,  // 3: right edge
      length * 0.42, 0, 0.34,             // 4: top ridge
      length * 0.42, 0, -0.18             // 5: bottom ridge
    ];
    var indices = [
      0, 3, 4,  3, 1, 4,  1, 2, 4,  2, 0, 4,
      0, 5, 3,  3, 5, 1,  1, 5, 2,  2, 5, 0
    ];
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Orient an object between two 3D points (local +Y along p2 - p1)
  function placeBetween(mesh, p1, p2) {
    var mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
    var dir = new THREE.Vector3().subVectors(p2, p1);
    var len = dir.length();
    if (len < 1e-5) return;
    dir.divideScalar(len);
    mesh.position.copy(mid);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  }

  // =========================================================================
  // 4. 'torso' Group (body, aloha shirt, lei, shorts, legs, sandals, left arm)
  // =========================================================================

  var torso = new THREE.Group();
  torso.name = 'torso';
  group.add(torso);

  // --- 4a. Aloha Shirt Main Body (width ~26.4, depth ~20.8, y=9.0..24.2) ---
  var shirtPts = [
    new THREE.Vector2(11.2, 9.7),  // inner hem turn-up (cloth thickness)
    new THREE.Vector2(13.4, 9.0),  // flared untucked shirt bottom hem
    new THREE.Vector2(13.1, 10.8), // lower waist slight flare
    new THREE.Vector2(13.2, 13.8), // cheerful round belly
    new THREE.Vector2(12.7, 17.2), // mid chest
    new THREE.Vector2(12.1, 20.2), // upper chest
    new THREE.Vector2(11.1, 22.2), // shoulder curve
    new THREE.Vector2(8.8, 23.6),  // upper shoulder slope
    new THREE.Vector2(6.3, 24.3)   // collar opening base (tucks under head)
  ];
  var shirtGeo = new THREE.LatheGeometry(shirtPts, 22, Math.PI, Math.PI * 2);

  // Sculpt oval depth (~20.5), gentle cheerful belly swell, and breezy hem wave
  var sPos = shirtGeo.attributes.position;
  for (var si = 0; si < sPos.count; si++) {
    var vx = sPos.getX(si);
    var vy = sPos.getY(si);
    var vz = sPos.getZ(si) * 0.77;

    // Gentle forward belly roundness around y=10..19 on +Z front
    if (vz > 0) {
      var bellyT = Math.max(0, 1 - Math.abs(vy - 13.8) / 6.2);
      vz += 0.95 * bellyT * bellyT * (vz / 10.2);
    }

    // Soft breezy cloth ripple along the untucked lower hem
    if (vy < 11.2) {
      var hemT = Math.max(0, (11.2 - vy) / 2.2);
      var ang = Math.atan2(vx, vz);
      var ripple = 1 + 0.026 * hemT * Math.cos(ang * 5);
      vx *= ripple;
      vz *= ripple;
    }

    sPos.setXYZ(si, vx, vy, vz);
  }
  shirtGeo.computeVertexNormals();
  var shirtMesh = new THREE.Mesh(shirtGeo, matAloha);
  torso.add(shirtMesh);

  // Helper: evaluate torso horizontal radius rx at height y
  function shirtRxAt(y) {
    if (y >= 23.6) return 8.8 - ((y - 23.6) / 0.7) * 2.5;
    if (y >= 22.2) return 11.1 - ((y - 22.2) / 1.4) * 2.3;
    if (y >= 20.2) return 12.1 - ((y - 20.2) / 2.0) * 1.0;
    if (y >= 17.2) return 12.7 - ((y - 17.2) / 3.0) * 0.6;
    if (y >= 13.8) return 13.2 - ((y - 13.8) / 3.4) * 0.5;
    if (y >= 10.8) return 13.1 + ((y - 10.8) / 3.0) * 0.1;
    return 13.4 - ((y - 9.0) / 1.8) * 0.3;
  }

  // Helper: evaluate approximate front (+Z) shirt surface Z at given (x, y)
  function shirtFrontZ(x, y) {
    var r = Math.max(0.5, shirtRxAt(y));
    var ratio = Math.min(0.95, Math.abs(x) / r);
    var zBase = Math.sqrt(Math.max(0.01, 1 - ratio * ratio)) * r * 0.77;
    var bellyT = Math.max(0, 1 - Math.abs(y - 13.8) / 6.2);
    var zBelly = 0.95 * bellyT * bellyT * (zBase / 10.2);
    return zBase + zBelly;
  }

  // --- 4b. Neck & Open-Collar Tan Chest-V ---
  var neckGeo = new THREE.CylinderGeometry(5.6, 6.2, 4.4, 14, 1, true);
  var neckMesh = new THREE.Mesh(neckGeo, matSkin);
  neckMesh.position.set(0, 23.4, 0);
  torso.add(neckMesh);

  // Curved tan upper-chest V peeking out of the open aloha collar
  (function buildChestV() {
    var rows = 3;
    var cols = 4;
    var pos = [];
    var idx = [];
    for (var r = 0; r <= rows; r++) {
      var ty = r / rows;
      var y = 19.6 + ty * 4.0;
      var halfW = 0.35 + ty * 3.1;
      for (var c = 0; c <= cols; c++) {
        var tx = (c / cols) * 2 - 1;
        var x = tx * halfW;
        var z = shirtFrontZ(x, y) + 0.28;
        pos.push(x, y, z);
      }
    }
    for (var r2 = 0; r2 < rows; r2++) {
      for (var c2 = 0; c2 < cols; c2++) {
        var a = r2 * (cols + 1) + c2;
        var b = a + 1;
        var d = a + (cols + 1);
        var e = d + 1;
        idx.push(a, b, d);
        idx.push(b, e, d);
      }
    }
    var vGeo = new THREE.BufferGeometry();
    vGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    vGeo.setIndex(idx);
    vGeo.computeVertexNormals();
    torso.add(new THREE.Mesh(vGeo, matSkin));
  })();

  // --- 4c. Front Placket (前立て) & 4 Coconut-Wood Buttons ---
  (function buildPlacketAndButtons() {
    var segs = 7;
    var halfW = 1.25;
    var thick = 0.45;
    var yMin = 9.05;
    var yMax = 19.9;
    var pos = [];
    var uvs = [];
    var idx = [];

    // 4 verts per height ring: back-left, front-left, front-right, back-right
    for (var i = 0; i <= segs; i++) {
      var t = i / segs;
      var y = yMin + t * (yMax - yMin);
      var zSurf = shirtFrontZ(0, y) + 0.08;
      var zOut = zSurf + thick;
      var vCoord = 0.1 + t * 0.6;
      pos.push(
        -halfW, y, zSurf,
        -halfW, y, zOut,
        halfW, y, zOut,
        halfW, y, zSurf
      );
      uvs.push(0.47, vCoord, 0.48, vCoord, 0.52, vCoord, 0.53, vCoord);
    }

    for (var s = 0; s < segs; s++) {
      var b0 = s * 4;
      var b1 = (s + 1) * 4;
      // Left side
      idx.push(b0 + 0, b0 + 1, b1 + 0, b0 + 1, b1 + 1, b1 + 0);
      // Front face
      idx.push(b0 + 1, b0 + 2, b1 + 1, b0 + 2, b1 + 2, b1 + 1);
      // Right side
      idx.push(b0 + 2, b0 + 3, b1 + 2, b0 + 3, b1 + 3, b1 + 2);
    }
    // Bottom & top caps
    var topB = segs * 4;
    idx.push(0, 3, 1, 1, 3, 2);
    idx.push(topB + 0, topB + 1, topB + 3, topB + 1, topB + 2, topB + 3);

    var pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    pGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    pGeo.setIndex(idx);
    pGeo.computeVertexNormals();
    torso.add(new THREE.Mesh(pGeo, matAloha));

    // 4 chunky coconut-shell wood buttons down the front placket
    var btnGeo = new THREE.CylinderGeometry(0.68, 0.72, 0.34, 8, 1);
    var btnYs = [18.5, 15.8, 13.1, 10.5];
    for (var bi = 0; bi < btnYs.length; bi++) {
      var by = btnYs[bi];
      var zCur = shirtFrontZ(0, by);
      var zUp = shirtFrontZ(0, by + 0.5);
      var zDn = shirtFrontZ(0, by - 0.5);
      var slopeX = Math.atan2(zUp - zDn, 1.0);
      var btn = new THREE.Mesh(btnGeo, matWoodBtn);
      btn.position.set(0, by, zCur + thick + 0.24);
      btn.rotation.x = Math.PI * 0.5 - slopeX;
      torso.add(btn);
    }
  })();

  // --- 4d. Open Aloha Camp Collar (えり) ---
  (function buildCollar() {
    // Back collar roll around back & sides of neck
    var backPts = [
      new THREE.Vector2(6.5, 24.4),
      new THREE.Vector2(8.6, 23.8),
      new THREE.Vector2(9.4, 22.8)
    ];
    var backCollarGeo = new THREE.LatheGeometry(backPts, 10, Math.PI * 0.34, Math.PI * 1.32);
    backCollarGeo.scale(1.0, 1.0, 0.84);
    torso.add(new THREE.Mesh(backCollarGeo, matAloha));

    // Two wide laid-flat front camp-collar lapels framing the open V
    var lapelShape = new THREE.Shape();
    lapelShape.moveTo(0, 0);
    lapelShape.quadraticCurveTo(2.4, 0.4, 4.6, -0.5);
    lapelShape.quadraticCurveTo(5.6, -1.0, 4.9, -2.1);
    lapelShape.lineTo(2.2, -4.1);
    lapelShape.quadraticCurveTo(0.8, -4.5, 0.1, -3.4);
    lapelShape.closePath();

    var lapelGeo = new THREE.ExtrudeGeometry(lapelShape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.16,
      bevelSegments: 1,
      curveSegments: 3
    });
    rescaleUVs(lapelGeo, 0.04, 0.04, 0.45, 0.72);

    for (var side = -1; side <= 1; side += 2) {
      var lMesh = new THREE.Mesh(lapelGeo, matAloha);
      if (side < 0) {
        lMesh.scale.x = -1;
      }
      lMesh.position.set(side * 2.2, 23.0, 7.5);
      lMesh.rotation.order = 'YXZ';
      lMesh.rotation.set(-0.62, side * 0.28, side * 0.08);
      torso.add(lMesh);
    }
  })();

  // --- 4e. Chest Pocket (胸ポケット, viewer's left / -X chest) ---
  (function buildChestPocket() {
    var pkShape = new THREE.Shape();
    pkShape.moveTo(-1.75, 1.8);
    pkShape.lineTo(1.75, 1.8);
    pkShape.lineTo(1.75, -0.95);
    pkShape.quadraticCurveTo(1.75, -1.65, 0.9, -1.85);
    pkShape.lineTo(0, -2.05);
    pkShape.lineTo(-0.9, -1.85);
    pkShape.quadraticCurveTo(-1.75, -1.65, -1.75, -0.95);
    pkShape.closePath();

    var pkGeo = new THREE.ExtrudeGeometry(pkShape, {
      depth: 0.38,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 1,
      curveSegments: 2
    });
    rescaleUVs(pkGeo, 0.032, 0.032, 0.34, 0.42);

    var pkGroup = new THREE.Group();
    var pkX = -5.4;
    var pkY = 14.9;
    var pkZ = shirtFrontZ(pkX, pkY) + 0.12;
    pkGroup.position.set(pkX, pkY, pkZ);
    pkGroup.rotation.set(-0.08, -0.44, 0.02);

    var pkMesh = new THREE.Mesh(pkGeo, matAloha);
    pkGroup.add(pkMesh);

    // Rounded top hem fold strip for crisp readable pocket detail
    var hemShape = new THREE.Shape();
    hemShape.moveTo(-1.72, -0.22);
    hemShape.lineTo(1.72, -0.22);
    hemShape.lineTo(1.72, 0.22);
    hemShape.lineTo(-1.72, 0.22);
    hemShape.closePath();
    var hemGeo = new THREE.ExtrudeGeometry(hemShape, {
      depth: 0.16,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 1
    });
    rescaleUVs(hemGeo, 0.04, 0.04, 0.36, 0.48);
    var hemMesh = new THREE.Mesh(hemGeo, matAloha);
    hemMesh.position.set(0, 1.56, 0.56);
    pkGroup.add(hemMesh);

    torso.add(pkGroup);
  })();

  // --- 4f. 3D Flower Lei (white, yellow & pink blossoms, below face range) ---
  (function buildFlowerLei() {
    var leiGroup = new THREE.Group();
    var flowerGeo = createLeiFlowerGeometry(2.25);
    var centerGeo = createFlowerCenterGeometry(0.48);
    var leafGeo = createLeiLeafGeometry(2.6, 1.45);

    var flowerMats = [matLeiWhite, matLeiYellow, matLeiPink];
    var centerMats = [matLeiYellow, matLeiPink, matLeiYellow];
    var numFlowers = 14;

    for (var i = 0; i < numFlowers; i++) {
      var t = (i / numFlowers) * Math.PI * 2; // 0 = front center (+Z)
      var sinT = Math.sin(t);
      var cosT = Math.cos(t);

      // Smooth draped garland: dips gracefully to y=17.4 in front (well below head y=20),
      // rises gently over collar sides, and hugs the outside of the shirt surface cleanly
      var y = 23.75 - 6.35 * Math.pow(Math.max(0, cosT), 1.2) - 2.15 * Math.pow(Math.max(0, -cosT), 1.35);
      var rxSurf = shirtRxAt(y);
      var rzSurf = rxSurf * 0.77;
      var bellyExtra = 0;
      if (cosT > 0) {
        var bT = Math.max(0, 1 - Math.abs(y - 13.8) / 6.2);
        bellyExtra = 0.95 * bT * bT * cosT;
      }
      var x = sinT * (rxSurf + 0.65);
      var z = cosT * (rzSurf + (cosT >= 0 ? 1.15 : 0.75)) + bellyExtra;

      var fHolder = new THREE.Group();
      fHolder.position.set(x, y, z);

      // Face outward along the torso/collar normal
      var outDir = new THREE.Vector3(x * 0.85, (cosT >= 0 ? 3.0 : 2.2), z).normalize();
      fHolder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), outDir);
      fHolder.rotateZ(i * 0.52);

      var matIdx = i % 3;
      var fMesh = new THREE.Mesh(flowerGeo, flowerMats[matIdx]);
      fHolder.add(fMesh);

      var cMesh = new THREE.Mesh(centerGeo, centerMats[matIdx]);
      cMesh.position.z = 0.06;
      fHolder.add(cMesh);

      // Tuck crisp tropical green leaves behind flowers around the garland
      if (i < 12) {
        var leaf = new THREE.Mesh(leafGeo, matLeiLeaf);
        leaf.position.set(0, 0, -0.35);
        leaf.rotation.z = (i % 2 === 0 ? 0.65 : -2.35);
        fHolder.add(leaf);
      }

      leiGroup.add(fHolder);
    }

    torso.add(leiGroup);
  })();

  // --- 4g. Knee-Length White Shorts (y=6.2..11.8) ---
  (function buildShorts() {
    // Plump hip dome tucked under shirt hem
    var hipGeo = new THREE.SphereGeometry(1, 12, 7);
    var hipMesh = new THREE.Mesh(hipGeo, matShorts);
    hipMesh.scale.set(10.6, 3.3, 8.2);
    hipMesh.position.set(0, 9.6, -0.1);
    torso.add(hipMesh);

    // Two relaxed knee-length trouser legs with thick turned-in cuffs
    var legPts = [
      new THREE.Vector2(3.15, 6.75), // inner hem lip
      new THREE.Vector2(3.75, 6.2),  // bottom cuff rim
      new THREE.Vector2(4.05, 6.55), // plump cuff roll
      new THREE.Vector2(4.15, 8.4),  // mid short leg
      new THREE.Vector2(4.7, 10.6)   // merges into hip
    ];
    var legGeo = new THREE.LatheGeometry(legPts, 12);

    for (var side = -1; side <= 1; side += 2) {
      var legMesh = new THREE.Mesh(legGeo, matShorts);
      legMesh.position.set(side * 5.4, 0, -0.1);
      torso.add(legMesh);
    }
  })();

  // --- 4h. Shins, Bare Feet & Turquoise Beach Sandals (y=0..6.8) ---
  (function buildLegsAndSandals() {
    var shinGeo = new THREE.CylinderGeometry(2.55, 2.15, 4.6, 10, 1, true);

    // Foot-shaped rounded beach sandal contour (heel at +3.5, toe at -5.4 so rotateX(-PI/2) puts toe at +Z)
    var soleShape = new THREE.Shape();
    soleShape.moveTo(0.0, 3.5);
    soleShape.bezierCurveTo(1.65, 3.5, 1.95, 2.1, 2.05, 0.6);
    soleShape.bezierCurveTo(2.35, -1.3, 2.4, -3.15, 1.55, -4.35);
    soleShape.bezierCurveTo(0.65, -5.3, -0.95, -5.45, -1.75, -4.65);
    soleShape.bezierCurveTo(-2.45, -3.45, -2.2, -1.3, -1.95, 0.6);
    soleShape.bezierCurveTo(-1.85, 2.1, -1.6, 3.5, 0.0, 3.5);

    var soleGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.64,
      bevelEnabled: true,
      bevelThickness: 0.18,
      bevelSize: 0.18,
      bevelSegments: 1,
      curveSegments: 3
    });
    // Rotate -90 deg around X: y' = z (-0.18..+0.82), z' = -y_2d (heel -3.5, toe +5.4)
    soleGeo.rotateX(-Math.PI * 0.5);
    soleGeo.translate(0, 0.18, 0);

    // Solid white foam footbed sitting cleanly on top of turquoise sole (y=0.92..1.22, zero z-fighting)
    var bedGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.30,
      bevelEnabled: false,
      curveSegments: 3
    });
    bedGeo.rotateX(-Math.PI * 0.5);
    bedGeo.scale(0.88, 1, 0.91);
    bedGeo.translate(0, 0.92, 0);

    // Bare chibi foot dome
    var footGeo = new THREE.SphereGeometry(1, 10, 6);
    var toeGeo = new THREE.SphereGeometry(1, 5, 3);
    var postGeo = new THREE.CylinderGeometry(0.28, 0.28, 1.25, 6, 1);

    for (var side = -1; side <= 1; side += 2) {
      var legUnit = new THREE.Group();
      legUnit.position.set(side * 5.4, 0, -0.1);
      torso.add(legUnit);

      // Shin
      var shin = new THREE.Mesh(shinGeo, matSkin);
      shin.position.set(0, 4.7, 0);
      legUnit.add(shin);

      // Foot & Sandal unit (toed slightly outward)
      var footUnit = new THREE.Group();
      footUnit.position.set(0, 0, 0.55);
      footUnit.rotation.y = side * 0.14;
      legUnit.add(footUnit);

      // Mirror sandal & toes left/right so big toe is always on inner side
      var mirrorX = side; // -1 for left foot (big toe toward +X), +1 for right foot (big toe toward -X)

      var sole = new THREE.Mesh(soleGeo, matSandalSole);
      sole.scale.x = mirrorX;
      footUnit.add(sole);

      var bed = new THREE.Mesh(bedGeo, matShorts);
      bed.scale.x = mirrorX;
      footUnit.add(bed);

      // Plump bare foot resting cleanly on footbed
      var foot = new THREE.Mesh(footGeo, matSkin);
      foot.scale.set(1.95, 1.38, 3.25);
      foot.position.set(0, 2.38, 0.55);
      footUnit.add(foot);

      // 5 cute rounded toes (big toe on inner side)
      var toeSpecs = [
        { x: -1.12, z: 3.78, rx: 0.58, ry: 0.46, rz: 0.64 },
        { x: -0.28, z: 3.92, rx: 0.42, ry: 0.40, rz: 0.54 },
        { x: 0.42,  z: 3.80, rx: 0.39, ry: 0.38, rz: 0.50 },
        { x: 1.04,  z: 3.54, rx: 0.36, ry: 0.35, rz: 0.46 },
        { x: 1.56,  z: 3.16, rx: 0.33, ry: 0.32, rz: 0.42 }
      ];
      for (var ti = 0; ti < toeSpecs.length; ti++) {
        var ts = toeSpecs[ti];
        var toe = new THREE.Mesh(toeGeo, matSkin);
        toe.scale.set(ts.rx, ts.ry, ts.rz);
        toe.position.set(ts.x * mirrorX, 1.72, ts.z);
        footUnit.add(toe);
      }

      // Flip-flop toe post between big toe and 2nd toe
      var postX = -0.72 * mirrorX;
      var post = new THREE.Mesh(postGeo, matLeiYellow);
      post.position.set(postX, 1.82, 3.28);
      footUnit.add(post);

      // Two curved flip-flop Y-straps arching smoothly over instep
      var innerStrapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(postX, 2.48, 3.24),
        new THREE.Vector3(-1.45 * mirrorX, 3.45, 1.65),
        new THREE.Vector3(-1.95 * mirrorX, 2.65, 0.35),
        new THREE.Vector3(-2.05 * mirrorX, 1.15, -0.35)
      ]);
      var outerStrapCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(postX, 2.48, 3.24),
        new THREE.Vector3(0.85 * mirrorX, 3.55, 1.85),
        new THREE.Vector3(2.05 * mirrorX, 2.62, 0.45),
        new THREE.Vector3(2.15 * mirrorX, 1.15, -0.35)
      ]);

      footUnit.add(new THREE.Mesh(createCurvedCapsule(innerStrapCurve, 0.32, 5, 5), matLeiYellow));
      footUnit.add(new THREE.Mesh(createCurvedCapsule(outerStrapCurve, 0.32, 5, 5), matLeiYellow));
    }
  })();

  // --- 4i. Left Arm (-X side, hand planted confidently on hip) ---
  (function buildLeftArm() {
    var pShoulder = new THREE.Vector3(-10.4, 21.5, 0.0);
    var pSleeveEnd = new THREE.Vector3(-14.6, 18.4, 0.25);
    var pElbow = new THREE.Vector3(-17.4, 15.6, 0.35);
    var pWrist = new THREE.Vector3(-13.5, 12.6, 2.65);

    // Short relaxed aloha sleeve (overlaps cleanly into torso)
    var sleevePts = [
      new THREE.Vector2(0.02, -3.2),
      new THREE.Vector2(3.55, -0.8),
      new THREE.Vector2(3.4, 2.4),
      new THREE.Vector2(3.75, 4.9),
      new THREE.Vector2(3.45, 5.1),
      new THREE.Vector2(2.65, 4.1)
    ];
    var sleeveGeo = new THREE.LatheGeometry(sleevePts, 12);
    var sleeve = new THREE.Mesh(sleeveGeo, matAloha);
    var slDir = new THREE.Vector3().subVectors(pSleeveEnd, pShoulder).normalize();
    sleeve.position.copy(pShoulder);
    sleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), slDir);
    torso.add(sleeve);

    // Upper arm
    var upperGeo = new THREE.CapsuleGeometry(2.05, 3.8, 3, 8);
    var upper = new THREE.Mesh(upperGeo, matSkin);
    placeBetween(upper, new THREE.Vector3(-13.4, 19.3, 0.2), pElbow);
    torso.add(upper);

    // Forearm bent inward to waist
    var foreGeo = new THREE.CapsuleGeometry(1.85, 4.0, 3, 8);
    var fore = new THREE.Mesh(foreGeo, matSkin);
    placeBetween(fore, pElbow, pWrist);
    torso.add(fore);

    // Round chibi hand resting firmly on left hip
    var handGroup = new THREE.Group();
    handGroup.position.set(-12.5, 12.0, 3.1);
    handGroup.rotation.set(0.2, -0.35, -0.55);
    torso.add(handGroup);

    var palm = new THREE.Mesh(new THREE.SphereGeometry(2.0, 8, 5), matSkin);
    palm.scale.set(1.0, 0.88, 0.72);
    handGroup.add(palm);

    var thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.68, 1.3, 2, 6), matSkin);
    thumb.position.set(0.45, 0.85, -1.25);
    thumb.rotation.set(1.15, 0.2, -0.45);
    handGroup.add(thumb);

    var fingers = new THREE.Mesh(new THREE.CapsuleGeometry(1.02, 1.5, 2, 6), matSkin);
    fingers.position.set(0.7, -0.8, 0.95);
    fingers.rotation.set(0.65, 0.15, -0.85);
    handGroup.add(fingers);
  })();

  // =========================================================================
  // 5. 'throwArm' Group (+X side, origin at shoulder (11,22,0), +Y length ~17)
  // =========================================================================

  var throwArm = new THREE.Group();
  throwArm.name = 'throwArm';
  throwArm.position.set(11, 22, 0);
  group.add(throwArm);

  // Seamless shoulder ball + flared aloha sleeve along +Y
  // Centered at (0,0,0) with r=3.8 so rotating around X never detaches from torso
  var rSleevePts = [
    new THREE.Vector2(0.02, -3.55), // rounded bottom dome tucked into armpit
    new THREE.Vector2(2.6, -2.7),
    new THREE.Vector2(3.85, -0.7),  // generous shoulder pivot ball
    new THREE.Vector2(3.75, 1.4),
    new THREE.Vector2(3.5, 3.6),
    new THREE.Vector2(3.85, 5.4),   // flared sleeve cuff rim
    new THREE.Vector2(3.55, 5.6),
    new THREE.Vector2(2.7, 4.6)     // inner cuff recess
  ];
  var rSleeveGeo = new THREE.LatheGeometry(rSleevePts, 14);
  throwArm.add(new THREE.Mesh(rSleeveGeo, matAloha));

  // Plump bare throwing arm extending straight up along +Y
  var rArmPts = [
    new THREE.Vector2(2.3, 4.0),   // tucked deep inside sleeve
    new THREE.Vector2(2.25, 7.6),  // bicep
    new THREE.Vector2(2.08, 11.4), // elbow/forearm
    new THREE.Vector2(1.88, 13.9), // lower forearm
    new THREE.Vector2(1.72, 15.6)  // wrist joining palm
  ];
  var rArmGeo = new THREE.LatheGeometry(rArmPts, 12);
  throwArm.add(new THREE.Mesh(rArmGeo, matSkin));

  // Expressive chibi gripping hand right around (0, 17, 0)
  (function buildThrowHand() {
    var hand = new THREE.Group();
    throwArm.add(hand);

    // Plump rounded palm behind the grip center (0, 17, 0)
    var palm = new THREE.Mesh(new THREE.SphereGeometry(2.0, 8, 5), matSkin);
    palm.scale.set(1.08, 0.96, 0.72);
    palm.position.set(0, 16.0, -0.85);
    hand.add(palm);

    // 4 plump curled fingers wrapping forward around (0, 17, 0) to hold a handle
    var fingerXs = [-1.42, -0.48, 0.48, 1.42];
    var fingerTops = [18.25, 18.45, 18.3, 17.95];
    for (var fi = 0; fi < 4; fi++) {
      var fx = fingerXs[fi];
      var fyTop = fingerTops[fi];
      var fCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(fx * 0.92, 16.7, -1.15),
        new THREE.Vector3(fx, fyTop, -0.15),
        new THREE.Vector3(fx, fyTop - 0.18, 1.25),
        new THREE.Vector3(fx * 0.95, 16.9, 1.45),
        new THREE.Vector3(fx * 0.92, 16.15, 0.72)
      ]);
      hand.add(new THREE.Mesh(createCurvedCapsule(fCurve, 0.48, 5, 5), matSkin));
    }

    // Opposing curved thumb wrapping around the inner side of the grip
    var thumbCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.55, 15.6, -0.45),
      new THREE.Vector3(-2.25, 16.25, 0.55),
      new THREE.Vector3(-1.55, 16.85, 1.45),
      new THREE.Vector3(-0.65, 16.8, 1.55)
    ]);
    hand.add(new THREE.Mesh(createCurvedCapsule(thumbCurve, 0.56, 4, 5), matSkin));
  })();

  // =========================================================================
  // 6. 'headgear' Group (origin at head center (0,43,0), R_head=23)
  //    Face clearance: NO parts in z>0 & y<15; front brim strictly y >= 16!
  // =========================================================================

  var headgear = new THREE.Group();
  headgear.name = 'headgear';
  headgear.position.set(0, 43, 0);
  group.add(headgear);

  // Subtle jaunty backward tilt around head center (front +Z rises higher, back hugs head)
  var hatTilt = new THREE.Group();
  hatTilt.rotation.x = -0.14;
  headgear.add(hatTilt);

  // --- 6a. Woven Straw Hat (round dome crown + wide slightly upturned brim) ---
  // Every point in z'>0 stays at y' >= 15.9, and front brim stays at y' >= 18.1!
  var hatPts = [
    new THREE.Vector2(15.4, 15.8),  // tucked inside R=23 head sphere (zero gap)
    new THREE.Vector2(16.6, 16.0),  // inner brim meets head sphere cleanly
    new THREE.Vector2(22.4, 16.3),  // brim underside mid (slight upward curve)
    new THREE.Vector2(27.6, 17.1),  // brim underside outer
    new THREE.Vector2(28.7, 17.7),  // plump rounded brim outer lip
    new THREE.Vector2(27.6, 18.3),  // brim topside outer
    new THREE.Vector2(22.4, 17.3),  // brim topside mid
    new THREE.Vector2(16.8, 16.9),  // brim-crown junction
    new THREE.Vector2(16.6, 19.7),  // lower crown wall (under ribbon)
    new THREE.Vector2(15.4, 22.6),  // mid crown dome
    new THREE.Vector2(12.4, 25.4),  // upper crown dome
    new THREE.Vector2(7.8, 27.6),   // crown shoulder
    new THREE.Vector2(0.02, 28.8)   // rounded dome apex
  ];
  var hatGeo = new THREE.LatheGeometry(hatPts, 24);
  // Tile straw weave cleanly around circumference
  rescaleUVs(hatGeo, 2.0, 1.35, 0, 0);
  hatTilt.add(new THREE.Mesh(hatGeo, matStraw));

  // --- 6b. Festive Red Ribbon & Side Bow ---
  var ribPts = [
    new THREE.Vector2(17.1, 17.05),
    new THREE.Vector2(16.95, 19.75)
  ];
  var ribGeo = new THREE.LatheGeometry(ribPts, 24);
  hatTilt.add(new THREE.Mesh(ribGeo, matRibbon));

  // Folded ribbon bow perched on the back-left (-X, -Z) side of the band
  (function buildRibbonBow() {
    var bowGroup = new THREE.Group();
    var bowAng = -2.05; // back-left side of crown
    bowGroup.position.set(Math.sin(bowAng) * 17.2, 18.35, Math.cos(bowAng) * 17.2);
    bowGroup.rotation.y = bowAng;
    hatTilt.add(bowGroup);

    var loopGeo = new THREE.SphereGeometry(1, 6, 4);
    var tailShape = new THREE.Shape();
    tailShape.moveTo(-0.46, 0.0);
    tailShape.lineTo(0.46, 0.0);
    tailShape.lineTo(0.60, -2.6);
    tailShape.lineTo(0.0, -2.1);
    tailShape.lineTo(-0.60, -2.6);
    tailShape.closePath();
    var tailGeo = new THREE.ExtrudeGeometry(tailShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 1
    });

    for (var s = -1; s <= 1; s += 2) {
      var loop = new THREE.Mesh(loopGeo, matRibbon);
      loop.scale.set(1.75, 0.95, 0.55);
      loop.position.set(s * 1.65, 0.15, 0.42);
      loop.rotation.z = s * 0.18;
      bowGroup.add(loop);

      // Short fluttering notched ribbon tail resting cleanly above the brim
      var tail = new THREE.Mesh(tailGeo, matRibbon);
      tail.position.set(s * 0.65, -0.1, 0.55);
      tail.rotation.set(-1.32, 0, s * 0.34);
      bowGroup.add(tail);
    }

    var knot = new THREE.Mesh(new THREE.SphereGeometry(0.78, 6, 4), matRibbon);
    knot.scale.set(0.95, 1.15, 0.8);
    knot.position.set(0, 0.05, 0.55);
    bowGroup.add(knot);
  })();

  // --- 6c. Sunglasses Perched on the Side of the Straw Hat (+X side) ---
  // Positioned at y_local >= 17.3 on the +X brim/ribbon -> strictly above y'=16!
  (function buildHatSunglasses() {
    var sg = new THREE.Group();
    var sgAng = 1.24; // +X right side, angled slightly forward for crisp silhouette
    var sgR = 19.7;
    sg.position.set(Math.sin(sgAng) * sgR, 19.55, Math.cos(sgAng) * sgR);
    sg.rotation.order = 'YXZ';
    sg.rotation.y = sgAng;
    sg.rotation.x = -0.34; // leans naturally back against the hat crown
    sg.rotation.z = -0.05;
    hatTilt.add(sg);

    var rimGeo = new THREE.TorusGeometry(2.2, 0.4, 4, 10);
    var lensGeo = new THREE.CircleGeometry(2.05, 10);
    var armGeo = new THREE.CylinderGeometry(0.24, 0.20, 4.2, 5);
    var hingeGeo = new THREE.SphereGeometry(0.36, 4, 3);

    for (var s = -1; s <= 1; s += 2) {
      var lx = s * 2.75;

      // Chunky oval frame rim
      var rim = new THREE.Mesh(rimGeo, matGlassFrame);
      rim.scale.set(1.12, 0.86, 1.0);
      rim.position.set(lx, 0, 0);
      sg.add(rim);

      // Tinted ocean-smoke lens
      var lens = new THREE.Mesh(lensGeo, matGlassLens);
      lens.scale.set(1.12, 0.86, 1.0);
      lens.position.set(lx, 0, 0.06);
      sg.add(lens);

      // Outer temple hinge accent
      var hinge = new THREE.Mesh(hingeGeo, matGlassFrame);
      hinge.position.set(s * 5.25, 0.52, -0.2);
      sg.add(hinge);

      // Temple arm hugging back along the ribbon/crown side
      var arm = new THREE.Mesh(armGeo, matGlassFrame);
      arm.position.set(s * 4.95, 0.35, -2.05);
      arm.rotation.set(Math.PI * 0.5 + 0.05, 0, s * 0.14);
      sg.add(arm);
    }

    // Nose bridge connecting the two rims
    var bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.45, 6), matGlassFrame);
    bridge.rotation.z = Math.PI * 0.5;
    bridge.position.set(0, 0.42, 0.05);
    sg.add(bridge);
  })();

  return group;
};
