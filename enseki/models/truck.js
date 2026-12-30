window.MODELS = window.MODELS || {};
window.MODELS.truck = function (THREE) {
  'use strict';

  var group = new THREE.Group();
  group.name = 'truck';

  var body = new THREE.Group();
  body.name = 'body';
  group.add(body);

  var wheels = new THREE.Group();
  wheels.name = 'wheels';
  group.add(wheels);

  // ---------------------------------------------------------------------------
  // Procedural Canvas Textures (3 textures, each <= 512px, default colorSpace)
  // ---------------------------------------------------------------------------

  // 1. Wood grain texture for truck bed floor (512x512)
  function createWoodTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');

    var plankCount = 8;
    var plankW = canvas.width / plankCount;
    var baseColors = [
      '#c89254', '#bf874a', '#ce995d', '#b87f43',
      '#c69052', '#cc965a', '#bc8448', '#c58e51'
    ];

    // Deterministic pseudo-random helper
    var seed = 4219;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    }

    for (var i = 0; i < plankCount; i++) {
      var x0 = i * plankW;
      ctx.fillStyle = baseColors[i % baseColors.length];
      ctx.fillRect(x0, 0, plankW, canvas.height);

      // Subtle lengthwise color variation
      var grad = ctx.createLinearGradient(x0, 0, x0 + plankW, 0);
      grad.addColorStop(0, 'rgba(90, 48, 16, 0.14)');
      grad.addColorStop(0.25, 'rgba(255, 224, 178, 0.08)');
      grad.addColorStop(0.75, 'rgba(255, 224, 178, 0.05)');
      grad.addColorStop(1, 'rgba(80, 42, 14, 0.18)');
      ctx.fillStyle = grad;
      ctx.fillRect(x0, 0, plankW, canvas.height);

      // Fine wood grain lines
      for (var g = 0; g < 18; g++) {
        var gx = x0 + 4 + rand() * (plankW - 8);
        var amp = 1.5 + rand() * 3.0;
        var freq = 0.012 + rand() * 0.02;
        var phase = rand() * Math.PI * 2;
        ctx.beginPath();
        for (var y = 0; y <= canvas.height; y += 16) {
          var wx = gx + Math.sin(y * freq + phase) * amp;
          if (y === 0) ctx.moveTo(wx, y);
          else ctx.lineTo(wx, y);
        }
        ctx.strokeStyle = rand() > 0.4
          ? 'rgba(105, 58, 22, 0.16)'
          : 'rgba(240, 200, 140, 0.12)';
        ctx.lineWidth = 1 + rand() * 1.6;
        ctx.stroke();
      }

      // Plank seam groove
      ctx.fillStyle = '#6b421f';
      ctx.fillRect(x0, 0, 2.5, canvas.height);
      ctx.fillStyle = 'rgba(245, 212, 164, 0.28)';
      ctx.fillRect(x0 + 2.5, 0, 1.5, canvas.height);
    }
    ctx.fillStyle = '#6b421f';
    ctx.fillRect(canvas.width - 2.5, 0, 2.5, canvas.height);

    // Subtle cross-beam bolt/nail heads along 3 lines
    var nailRows = [64, 256, 448];
    for (var r = 0; r < nailRows.length; r++) {
      for (var p = 0; p < plankCount; p++) {
        var nx = p * plankW + plankW * 0.5;
        var ny = nailRows[r];
        ctx.fillStyle = 'rgba(72, 46, 26, 0.55)';
        ctx.beginPath();
        ctx.arc(nx - 10, ny, 2.6, 0, Math.PI * 2);
        ctx.arc(nx + 10, ny, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft perimeter shading so floor sits naturally inside bed walls
    var edgeV = ctx.createLinearGradient(0, 0, 0, canvas.height);
    edgeV.addColorStop(0, 'rgba(60, 32, 12, 0.22)');
    edgeV.addColorStop(0.08, 'rgba(60, 32, 12, 0)');
    edgeV.addColorStop(0.92, 'rgba(60, 32, 12, 0)');
    edgeV.addColorStop(1, 'rgba(60, 32, 12, 0.22)');
    ctx.fillStyle = edgeV;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    return new THREE.CanvasTexture(canvas);
  }

  // 2. Red paper lantern texture with vertical "ビール" (512x256)
  function createLanternTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    var ctx = canvas.getContext('2d');

    // Warm luminous red-orange vertical gradient
    var bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0.0, '#b91b12');
    bg.addColorStop(0.16, '#e22a18');
    bg.addColorStop(0.5, '#ff4d28');
    bg.addColorStop(0.84, '#e22a18');
    bg.addColorStop(1.0, '#b91b12');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle soft glowing oval centers at u=0.25 (back) and u=0.75 (front)
    var centers = [128, 384];
    for (var c = 0; c < centers.length; c++) {
      var glow = ctx.createRadialGradient(centers[c], 128, 12, centers[c], 128, 92);
      glow.addColorStop(0, 'rgba(255, 224, 165, 0.42)');
      glow.addColorStop(0.55, 'rgba(255, 130, 68, 0.16)');
      glow.addColorStop(1, 'rgba(255, 70, 30, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(centers[c] - 96, 16, 192, 224);
    }

    // Horizontal bamboo pleat ribs across lantern
    var ribCount = 8;
    for (var r = 1; r < ribCount; r++) {
      var ry = (r / ribCount) * canvas.height;
      ctx.fillStyle = 'rgba(110, 12, 6, 0.34)';
      ctx.fillRect(0, ry - 1.5, canvas.width, 3);
      ctx.fillStyle = 'rgba(255, 180, 120, 0.16)';
      ctx.fillRect(0, ry + 1.5, canvas.width, 2);
    }

    // Draw bold, crisp vertical brush-style "ビール" at both rear and front faces
    function drawBeerText(cx) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      function traceStrokes() {
        // 「ビ」 centered around y = 62
        var by = 60;
        // Horizontal cross-stroke
        ctx.beginPath();
        ctx.moveTo(cx - 14, by - 4);
        ctx.lineTo(cx + 16, by - 11);
        ctx.stroke();

        // Main vertical stem curving smoothly right
        ctx.beginPath();
        ctx.moveTo(cx - 14, by - 22);
        ctx.lineTo(cx - 14, by + 13);
        ctx.quadraticCurveTo(cx - 14, by + 22, cx - 3, by + 22);
        ctx.lineTo(cx + 18, by + 20);
        ctx.stroke();

        // Dakuten (゛) two crisp short diagonal ticks
        ctx.beginPath();
        ctx.moveTo(cx + 14, by - 26);
        ctx.lineTo(cx + 19, by - 18);
        ctx.moveTo(cx + 23, by - 24);
        ctx.lineTo(cx + 28, by - 16);
        ctx.stroke();

        // 「ー」 vertical prolonged sound mark centered around y = 128
        ctx.beginPath();
        ctx.moveTo(cx, 106);
        ctx.lineTo(cx, 148);
        ctx.stroke();

        // 「ル」 centered around y = 194
        var ry = 192;
        // Left sweep stroke
        ctx.beginPath();
        ctx.moveTo(cx - 11, ry - 20);
        ctx.quadraticCurveTo(cx - 12, ry + 4, cx - 23, ry + 22);
        ctx.stroke();

        // Right vertical then upward hook stroke
        ctx.beginPath();
        ctx.moveTo(cx + 3, ry - 22);
        ctx.lineTo(cx + 3, ry + 19);
        ctx.quadraticCurveTo(cx + 3, ry + 22, cx + 8, ry + 19);
        ctx.quadraticCurveTo(cx + 19, ry + 12, cx + 25, ry + 2);
        ctx.stroke();
      }

      // Soft warm cream halo for readability on mobile screens
      ctx.strokeStyle = 'rgba(255, 228, 175, 0.52)';
      ctx.lineWidth = 12;
      traceStrokes();

      // Bold sumi ink lettering
      ctx.strokeStyle = '#1b0907';
      ctx.lineWidth = 7.2;
      traceStrokes();

      ctx.restore();
    }

    drawBeerText(128);
    drawBeerText(384);

    return new THREE.CanvasTexture(canvas);
  }

  // 3. Pop toy window sheen texture (256x256)
  function createGlassTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    var ctx = canvas.getContext('2d');

    var grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#5a829c');
    grad.addColorStop(0.45, '#3e627a');
    grad.addColorStop(1.0, '#274052');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);

    // Clean diagonal toy-car specular streaks
    ctx.fillStyle = 'rgba(232, 248, 255, 0.28)';
    ctx.beginPath();
    ctx.moveTo(30, 0);
    ctx.lineTo(78, 0);
    ctx.lineTo(0, 120);
    ctx.lineTo(0, 62);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(232, 248, 255, 0.16)';
    ctx.beginPath();
    ctx.moveTo(96, 0);
    ctx.lineTo(116, 0);
    ctx.lineTo(0, 174);
    ctx.lineTo(0, 146);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(232, 248, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(215, 0);
    ctx.lineTo(256, 0);
    ctx.lineTo(118, 256);
    ctx.lineTo(78, 256);
    ctx.closePath();
    ctx.fill();

    // Subtle dark vignette at border
    ctx.strokeStyle = 'rgba(18, 30, 40, 0.35)';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 242, 242);

    return new THREE.CanvasTexture(canvas);
  }

  var woodTex = createWoodTexture();
  var lanternTex = createLanternTexture();
  var glassTex = createGlassTexture();

  // ---------------------------------------------------------------------------
  // Shared Materials (13 total, <= 14 limit, modest shininess <= 60)
  // ---------------------------------------------------------------------------
  var matBodyWhite = new THREE.MeshPhongMaterial({
    color: 0xf2eee5,
    specular: 0x2a2a28,
    shininess: 36
  });

  var matDarkTrim = new THREE.MeshPhongMaterial({
    color: 0x2e333a,
    specular: 0x22252a,
    shininess: 18
  });

  var matTireRubber = new THREE.MeshLambertMaterial({
    color: 0x26282c
  });

  var matSilverMetal = new THREE.MeshPhongMaterial({
    color: 0xcdd4dc,
    specular: 0x444b52,
    shininess: 54
  });

  var matGlass = new THREE.MeshPhongMaterial({
    color: 0xffffff,
    map: glassTex,
    specular: 0x3b4a56,
    shininess: 52
  });

  var matWoodFloor = new THREE.MeshLambertMaterial({
    color: 0xffffff,
    map: woodTex
  });

  var matLanternRed = new THREE.MeshPhongMaterial({
    color: 0xffd8cc,
    map: lanternTex,
    emissive: 0xc82b14,
    emissiveMap: lanternTex,
    emissiveIntensity: 0.65,
    specular: 0x221010,
    shininess: 10
  });

  var matCrateYellow = new THREE.MeshPhongMaterial({
    color: 0xf0b624,
    specular: 0x382e14,
    shininess: 34
  });

  var matBottleBrown = new THREE.MeshPhongMaterial({
    color: 0x6c3312,
    specular: 0x443020,
    shininess: 56
  });

  var matHeadlight = new THREE.MeshBasicMaterial({
    color: 0xfff4d4
  });

  var matTailRed = new THREE.MeshBasicMaterial({
    color: 0xee2e24
  });

  var matAmberLight = new THREE.MeshBasicMaterial({
    color: 0xffa018
  });

  var matCabInterior = new THREE.MeshLambertMaterial({
    color: 0x23272d
  });

  // ---------------------------------------------------------------------------
  // Geometry Helpers
  // ---------------------------------------------------------------------------

  function roundedRectShape(w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var cr = Math.max(0.05, Math.min(r, hw * 0.85, hh * 0.85));
    var s = new THREE.Shape();
    s.moveTo(-hw + cr, -hh);
    s.lineTo(hw - cr, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + cr);
    s.lineTo(hw, hh - cr);
    s.quadraticCurveTo(hw, hh, hw - cr, hh);
    s.lineTo(-hw + cr, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - cr);
    s.lineTo(-hw, -hh + cr);
    s.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
    return s;
  }

  // Creates a centered rounded-bevel box with exact outer dimensions (w, h, d)
  function makeRoundedBoxGeo(w, h, d, r, bevel, curveSegs, bevelSegs) {
    var b = bevel || 0;
    var innerW = Math.max(0.1, w - b * 2);
    var innerH = Math.max(0.1, h - b * 2);
    var innerD = Math.max(0.05, d - b * 2);
    var innerR = Math.max(0.05, r - b);
    var shape = roundedRectShape(innerW, innerH, innerR);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: innerD,
      bevelEnabled: b > 0,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: bevelSegs || 1,
      curveSegments: curveSegs || 2
    });
    geo.translate(0, 0, -innerD * 0.5);
    return geo;
  }

  // Normalize XY planar UVs to [0..1] for extruded glass panes
  function normalizePlanarUVs(geo) {
    geo.computeBoundingBox();
    var bb = geo.boundingBox;
    var dx = Math.max(0.001, bb.max.x - bb.min.x);
    var dy = Math.max(0.001, bb.max.y - bb.min.y);
    var pos = geo.attributes.position;
    var uv = geo.attributes.uv;
    for (var i = 0; i < pos.count; i++) {
      var u = (pos.getX(i) - bb.min.x) / dx;
      var v = (pos.getY(i) - bb.min.y) / dy;
      uv.setXY(i, u, v);
    }
    uv.needsUpdate = true;
    return geo;
  }

  function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx;
    if (ry) m.rotation.y = ry;
    if (rz) m.rotation.z = rz;
    parent.add(m);
    return m;
  }

  // ---------------------------------------------------------------------------
  // 1. CABIN (z: -50..-22, x: -23..+23, y: 10.5..46.0)
  // ---------------------------------------------------------------------------
  (function buildCabin() {
    // Side silhouette extruded along X (localX = -worldZ, localY = worldY)
    // Bevel = 1.6 expands shape outward by 1.6 in all directions
    var cabBevel = 1.6;
    var cabDepth = 46.0 - cabBevel * 2; // Final width = 46 (-23..+23)

    var s = new THREE.Shape();
    // Rear bottom (final z=-22.0, y=10.5)
    s.moveTo(23.6, 12.1);
    s.lineTo(25.8, 12.1);
    // Front wheel arch cutout (clears front tire at z=-35, y=0..13.0)
    s.quadraticCurveTo(27.2, 15.6, 35.0, 16.4);
    s.quadraticCurveTo(42.8, 15.6, 44.2, 12.4);
    // Front lower chin -> rounded nose (final front z=-49.4)
    s.lineTo(46.0, 12.6);
    s.quadraticCurveTo(47.8, 13.0, 47.8, 16.8);
    s.lineTo(47.3, 26.2);
    // Rounded beltline into sloped windshield
    s.quadraticCurveTo(47.1, 28.0, 46.6, 29.8);
    s.lineTo(43.2, 41.2);
    // Rounded cute roof brow & softly crowned roof (mid peak 44.1 + 1.6 = 45.7)
    s.quadraticCurveTo(42.4, 43.6, 39.2, 43.9);
    s.quadraticCurveTo(33.0, 44.3, 26.2, 43.9);
    // Rear roof shoulder down to rear wall (final z=-22.0)
    s.quadraticCurveTo(23.8, 43.7, 23.6, 41.2);
    s.lineTo(23.6, 12.1);

    var cabGeo = new THREE.ExtrudeGeometry(s, {
      depth: cabDepth,
      bevelEnabled: true,
      bevelThickness: cabBevel,
      bevelSize: cabBevel,
      bevelSegments: 2,
      curveSegments: 4
    });
    cabGeo.translate(0, 0, -cabDepth * 0.5);
    addMesh(body, cabGeo, matBodyWhite, 0, 0, 0, 0, Math.PI * 0.5, 0);

    // Subtle stamped lengthwise roof beads (top at exact cabin height y = 46.0)
    var roofBeadGeo = new THREE.BoxGeometry(2.4, 0.6, 13.0);
    addMesh(body, roofBeadGeo, matBodyWhite, -11.5, 45.7, -33.0);
    addMesh(body, roofBeadGeo, matBodyWhite, 11.5, 45.7, -33.0);

    // Dark inner wheel-well backing walls inboard of front tires (no tire clipping)
    var innerWellGeo = new THREE.BoxGeometry(0.8, 8.0, 15.6);
    addMesh(body, innerWellGeo, matCabInterior, -16.2, 10.8, -35.0);
    addMesh(body, innerWellGeo, matCabInterior, 16.2, 10.8, -35.0);

    // --- Rear Window (hero detail at z = -22.0 facing +Z) ---
    // Cab back face = -22.0; gasket front = -21.65; glass front = -21.35 (>= 0.30 offset)
    var rwGasketGeo = makeRoundedBoxGeo(33.4, 12.0, 0.7, 2.2, 0, 2, 1);
    addMesh(body, rwGasketGeo, matDarkTrim, 0, 35.2, -22.0);

    var rwGlassGeo = normalizePlanarUVs(makeRoundedBoxGeo(31.0, 9.8, 0.5, 1.6, 0, 2, 1));
    addMesh(body, rwGlassGeo, matGlass, 0, 35.2, -21.60);

    // --- Front Windshield (sloped along front face) ---
    var wsTilt = Math.atan2(3.4, 11.4); // ~0.2898 rad
    var wsNy = Math.sin(wsTilt);  // +0.2858
    var wsNz = -Math.cos(wsTilt); // -0.9583
    // Midpoint on beveled windshield surface: z = -46.43, y = 35.96
    var wsGasketGeo = makeRoundedBoxGeo(37.6, 12.2, 0.7, 2.4, 0, 2, 1);
    addMesh(body, wsGasketGeo, matDarkTrim,
      0, 35.96 + wsNy * 0.05, -46.43 + wsNz * 0.05, wsTilt, 0, 0);

    var wsGlassGeo = normalizePlanarUVs(makeRoundedBoxGeo(35.0, 10.0, 0.5, 1.8, 0, 2, 1));
    addMesh(body, wsGlassGeo, matGlass,
      0, 35.96 + wsNy * 0.42, -46.43 + wsNz * 0.42, wsTilt, 0, 0);

    // Cute windshield wipers mounted flush in front of windshield glass
    var wiperGroup = new THREE.Group();
    wiperGroup.position.set(0, 35.96 + wsNy * 0.92, -46.43 + wsNz * 0.92);
    wiperGroup.rotation.x = wsTilt;
    body.add(wiperGroup);
    var wiperArmGeo = new THREE.BoxGeometry(0.45, 4.6, 0.35);
    var wiperBladeGeo = new THREE.BoxGeometry(6.0, 0.45, 0.38);
    addMesh(wiperGroup, wiperArmGeo, matDarkTrim, -8.0, -4.4, 0, 0, 0, -0.82);
    addMesh(wiperGroup, wiperBladeGeo, matDarkTrim, -5.8, -3.5, 0, 0, 0, 0.12);
    addMesh(wiperGroup, wiperArmGeo, matDarkTrim, 4.2, -4.4, 0, 0, 0, -0.82);
    addMesh(wiperGroup, wiperBladeGeo, matDarkTrim, 6.4, -3.5, 0, 0, 0, 0.12);

    // --- Left & Right Side Windows, Vent Bars, Door Seams & Handles ---
    // Custom rounded trapezoid side window shape in (z, y) centered at z=-34, y=35.3
    function makeSideWindowShape(inset) {
      var sw = new THREE.Shape();
      var zRear = -25.4 - inset;
      var zFrontBot = -42.4 + inset;
      var zFrontTop = -39.8 + inset;
      var yBot = 29.8 + inset;
      var yTop = 40.8 - inset;
      var cr = Math.max(0.4, 1.8 - inset * 0.3);

      sw.moveTo(zFrontBot + cr, yBot);
      sw.lineTo(zRear - cr, yBot);
      sw.quadraticCurveTo(zRear, yBot, zRear, yBot + cr);
      sw.lineTo(zRear, yTop - cr);
      sw.quadraticCurveTo(zRear, yTop, zRear - cr, yTop);
      sw.lineTo(zFrontTop + cr, yTop);
      sw.quadraticCurveTo(zFrontTop, yTop, zFrontTop - 0.4, yTop - cr);
      sw.lineTo(zFrontBot + 0.3, yBot + cr);
      sw.quadraticCurveTo(zFrontBot, yBot, zFrontBot + cr, yBot);
      return sw;
    }

    var sideGasketGeo = new THREE.ExtrudeGeometry(makeSideWindowShape(0), {
      depth: 0.7,
      bevelEnabled: false,
      curveSegments: 2
    });
    sideGasketGeo.translate(0, 0, -0.35);

    var sideGlassGeo = normalizePlanarUVs(new THREE.ExtrudeGeometry(makeSideWindowShape(1.05), {
      depth: 0.5,
      bevelEnabled: false,
      curveSegments: 2
    }));
    sideGlassGeo.translate(0, 0, -0.25);

    var ventBarGeo = new THREE.BoxGeometry(0.4, 9.2, 0.55);
    var doorSeamRearGeo = new THREE.BoxGeometry(0.35, 28.0, 0.35);
    var doorSeamFrontGeo = new THREE.BoxGeometry(0.35, 13.5, 0.35);
    var doorSeamBotGeo = new THREE.BoxGeometry(0.35, 0.35, 5.2);
    var doorHandleGeo = new THREE.BoxGeometry(0.75, 1.1, 3.6);
    var stalkBaseGeo = new THREE.CylinderGeometry(0.45, 0.55, 1.4, 6);
    var stalkArmGeo = new THREE.CylinderGeometry(0.32, 0.32, 2.2, 6);
    var mirrorCaseGeo = makeRoundedBoxGeo(1.4, 4.6, 2.4, 0.5, 0, 2, 1);
    var mirrorFaceGeo = new THREE.BoxGeometry(1.0, 3.8, 0.3);

    for (var side = -1; side <= 1; side += 2) {
      // Side window gasket (outer face at +/-23.35) & glass (outer face at +/-23.65)
      addMesh(body, sideGasketGeo, matDarkTrim, side * 23.0, 0, 0, 0, -Math.PI * 0.5, 0);
      addMesh(body, sideGlassGeo, matGlass, side * 23.40, 0, 0, 0, -Math.PI * 0.5, 0);

      // Quarter-window vent divider bar
      addMesh(body, ventBarGeo, matDarkTrim, side * 23.75, 35.3, -37.5);

      // Door seams (subtle dark panel lines)
      addMesh(body, doorSeamRearGeo, matDarkTrim, side * 23.12, 27.6, -24.2);
      addMesh(body, doorSeamFrontGeo, matDarkTrim, side * 23.12, 22.8, -43.5);
      addMesh(body, doorSeamBotGeo, matDarkTrim, side * 23.12, 13.8, -26.7);

      // Door pull handle
      addMesh(body, doorHandleGeo, matDarkTrim, side * 23.35, 25.0, -26.8);

      // --- Retro Side Mirrors (outer edge <= +/-24.85, strictly within width 50) ---
      addMesh(body, stalkBaseGeo, matDarkTrim, side * 23.0, 29.5, -43.2, 0, 0, Math.PI * 0.5);
      addMesh(body, stalkArmGeo, matDarkTrim, side * 23.65, 30.2, -43.2, 0, 0, -side * 0.55);

      var mirrorHead = new THREE.Group();
      mirrorHead.position.set(side * 23.95, 32.8, -43.2);
      mirrorHead.rotation.y = -side * 0.15;
      body.add(mirrorHead);
      addMesh(mirrorHead, mirrorCaseGeo, matDarkTrim, 0, 0, 0);
      addMesh(mirrorHead, mirrorFaceGeo, matGlass, 0, 0, 1.38);
    }

    // --- Front Face: Round Headlights, Turn Signals, Grille, Bumper ---
    var bezelGeo = new THREE.CylinderGeometry(3.6, 3.8, 1.3, 12);
    var lensGeo = new THREE.CylinderGeometry(2.9, 3.0, 0.65, 12);
    var turnGeo = makeRoundedBoxGeo(2.8, 1.7, 0.8, 0.6, 0, 2, 1);

    for (var s2 = -1; s2 <= 1; s2 += 2) {
      // Round retro headlight
      addMesh(body, bezelGeo, matSilverMetal, s2 * 14.8, 19.6, -49.1, Math.PI * 0.5, 0, 0);
      addMesh(body, lensGeo, matHeadlight, s2 * 14.8, 19.6, -49.62, Math.PI * 0.5, 0, 0);
      // Small amber turn signal beside headlight
      addMesh(body, turnGeo, matAmberLight, s2 * 19.6, 23.0, -49.0);
    }

    // Simple retro front air intake grille (no logo/emblem)
    var grilleRecessGeo = makeRoundedBoxGeo(17.4, 3.6, 0.6, 1.2, 0, 2, 1);
    addMesh(body, grilleRecessGeo, matDarkTrim, 0, 19.6, -49.3);
    var grilleBarGeo = new THREE.BoxGeometry(15.2, 0.45, 0.45);
    addMesh(body, grilleBarGeo, matSilverMetal, 0, 20.4, -49.65);
    addMesh(body, grilleBarGeo, matSilverMetal, 0, 18.8, -49.65);

    // Cute rounded front bumper (frontmost edge at EXACT z = -50.0!)
    var frontBumperGeo = makeRoundedBoxGeo(44.8, 3.4, 2.4, 1.1, 0.45, 2, 1);
    addMesh(body, frontBumperGeo, matDarkTrim, 0, 11.4, -48.8);
  })();

  // ---------------------------------------------------------------------------
  // 2. TRUCK BED, AORI, RIBS, HINGES, LATCHES & REAR END
  //    Bed floor y = 15.0, Aori top y = 25.0, Inner x = -22..22, z = -20..35
  // ---------------------------------------------------------------------------
  (function buildBedAndRear() {
    // Sub-deck metal base beneath bed floor (y: 12.8..14.6)
    var subDeckGeo = new THREE.BoxGeometry(47.2, 1.8, 58.0);
    addMesh(body, subDeckGeo, matBodyWhite, 0, 13.7, 7.6);

    // Wooden bed floor (top surface at EXACT y = 15.0, inner area x:-22..22, z:-20..35)
    var woodFloorGeo = new THREE.BoxGeometry(44.8, 0.45, 55.8);
    addMesh(body, woodFloorGeo, matWoodFloor, 0, 14.775, 7.5);

    // --- Bed Front Bulkhead (z: -21.8..-20.0, y: 13.4..25.0) ---
    var frontWallGeo = makeRoundedBoxGeo(47.6, 11.6, 1.8, 0.7, 0.25, 2, 1);
    addMesh(body, frontWallGeo, matBodyWhite, 0, 19.2, -20.9);

    // --- Left & Right Side Walls (Aori: inner x = +/-22.25, outer x = +/-24.05, y: 13.4..25.0) ---
    var sideWallGeo = makeRoundedBoxGeo(1.8, 11.6, 57.6, 0.7, 0.25, 2, 1);
    var sideOuterRibGeo = new THREE.BoxGeometry(0.55, 1.15, 52.8);
    var sideInnerRibGeo = new THREE.BoxGeometry(0.5, 7.2, 1.4);
    var hingeBarrelGeo = new THREE.CylinderGeometry(0.52, 0.52, 2.2, 6);
    var ropeHookGeo = new THREE.BoxGeometry(0.6, 0.9, 1.2);
    var frontLatchGeo = new THREE.BoxGeometry(0.7, 3.2, 0.9);

    var sideHingeZs = [-12.0, 8.0, 28.0];
    var sideInnerRibZs = [-14.0, -3.0, 8.0, 19.0, 30.0];
    var hookZs = [-15.0, 0.0, 15.0, 30.0];

    for (var side = -1; side <= 1; side += 2) {
      addMesh(body, sideWallGeo, matBodyWhite, side * 23.15, 19.2, 8.0);

      // Outer horizontal stamped ribs (protrude cleanly 0.30 past outer wall)
      addMesh(body, sideOuterRibGeo, matBodyWhite, side * 24.08, 21.6, 8.0);
      addMesh(body, sideOuterRibGeo, matBodyWhite, side * 24.08, 17.4, 8.0);

      // Inner vertical stamped ribs (protrude 0.25 to exact +/-22.00 inner clearance)
      for (var ir = 0; ir < sideInnerRibZs.length; ir++) {
        addMesh(body, sideInnerRibGeo, matBodyWhite, side * 22.25, 19.6, sideInnerRibZs[ir]);
      }

      // 3 Side hinges along lower edge
      for (var h = 0; h < sideHingeZs.length; h++) {
        addMesh(body, hingeBarrelGeo, matSilverMetal, side * 24.25, 13.7, sideHingeZs[h], Math.PI * 0.5, 0, 0);
      }

      // 4 Tie-down rope hooks along under-rail
      for (var k = 0; k < hookZs.length; k++) {
        addMesh(body, ropeHookGeo, matDarkTrim, side * 23.5, 12.4, hookZs[k]);
      }

      // Front side-wall latch handle (at z = -19.8)
      addMesh(body, frontLatchGeo, matSilverMetal, side * 24.3, 22.4, -19.8);
    }

    // --- Rear Tailgate (inner z = +35.25, outer z = +37.05, y: 13.4..25.0) ---
    var tailgateGeo = makeRoundedBoxGeo(47.6, 11.6, 1.8, 0.7, 0.25, 2, 1);
    addMesh(body, tailgateGeo, matBodyWhite, 0, 19.2, 36.15);

    // Tailgate outer horizontal ribs (protrude cleanly 0.30 to z = +37.35)
    var tailOuterRibGeo = new THREE.BoxGeometry(41.6, 1.15, 0.55);
    addMesh(body, tailOuterRibGeo, matBodyWhite, 0, 21.6, 37.08);
    addMesh(body, tailOuterRibGeo, matBodyWhite, 0, 17.4, 37.08);

    // Tailgate inner vertical ribs (protrude 0.25 to exact z = +35.00 inner clearance)
    var tailInnerRibGeo = new THREE.BoxGeometry(1.6, 7.2, 0.5);
    addMesh(body, tailInnerRibGeo, matBodyWhite, -12.0, 19.6, 35.25);
    addMesh(body, tailInnerRibGeo, matBodyWhite, 0.0, 19.6, 35.25);
    addMesh(body, tailInnerRibGeo, matBodyWhite, 12.0, 19.6, 35.25);

    // 3 Rear tailgate hinges along bottom edge (y = 13.7, z = 37.25)
    var tailHingeXs = [-14.5, 0.0, 14.5];
    for (var th = 0; th < tailHingeXs.length; th++) {
      addMesh(body, hingeBarrelGeo, matSilverMetal, tailHingeXs[th], 13.7, 37.25, 0, 0, Math.PI * 0.5);
    }

    // Rear corner latches (留め具: vertical lever + side catch bracket)
    var latchLeverGeo = new THREE.BoxGeometry(0.85, 3.6, 0.7);
    var latchKnobGeo = new THREE.BoxGeometry(1.1, 0.9, 0.9);
    var latchCatchGeo = new THREE.BoxGeometry(0.7, 1.4, 1.6);
    for (var ls = -1; ls <= 1; ls += 2) {
      addMesh(body, latchLeverGeo, matSilverMetal, ls * 22.8, 22.2, 37.45);
      addMesh(body, latchKnobGeo, matDarkTrim, ls * 22.8, 24.1, 37.50);
      addMesh(body, latchCatchGeo, matSilverMetal, ls * 24.3, 22.6, 36.2);
    }

    // --- Rear Under-Tailgate Apron, Vertical Tail Lamps & Plain White Plate ---
    // Structural rear crossmember / bumper beam (rear face at z = 37.2)
    var rearBeamGeo = makeRoundedBoxGeo(45.6, 6.2, 2.8, 0.9, 0.3, 2, 1);
    addMesh(body, rearBeamGeo, matDarkTrim, 0, 9.8, 35.8);

    // Protective rear bumper corner end-pads (rearmost edge at EXACT z = 38.0!)
    var cornerPadGeo = makeRoundedBoxGeo(4.8, 3.4, 1.6, 0.6, 0, 2, 1);
    addMesh(body, cornerPadGeo, matDarkTrim, -20.8, 8.2, 37.2);
    addMesh(body, cornerPadGeo, matDarkTrim, 20.8, 8.2, 37.2);

    // Vertical Tail Lamps (縦長のテールランプ: Amber top, Red middle, White bottom)
    var lampBoxGeo = makeRoundedBoxGeo(3.2, 5.8, 1.1, 0.65, 0, 2, 1);
    var lampAmberGeo = new THREE.BoxGeometry(2.2, 1.35, 0.45);
    var lampRedGeo = new THREE.BoxGeometry(2.2, 2.0, 0.45);
    var lampWhiteGeo = new THREE.BoxGeometry(2.2, 1.25, 0.45);

    for (var ts = -1; ts <= 1; ts += 2) {
      addMesh(body, lampBoxGeo, matDarkTrim, ts * 16.4, 10.1, 37.05);
      addMesh(body, lampAmberGeo, matAmberLight, ts * 16.4, 11.9, 37.65);
      addMesh(body, lampRedGeo, matTailRed, ts * 16.4, 10.05, 37.65);
      addMesh(body, lampWhiteGeo, matHeadlight, ts * 16.4, 8.25, 37.65);
    }

    // Plain White License Plate (ナンバー：白い板だけ — strictly no text!)
    var plateGeo = makeRoundedBoxGeo(9.6, 5.0, 0.4, 0.45, 0, 2, 1);
    addMesh(body, plateGeo, matBodyWhite, 0, 9.7, 37.55);

    // Small dark license-plate light hood above plate
    var plateHoodGeo = new THREE.BoxGeometry(3.4, 0.7, 1.0);
    addMesh(body, plateHoodGeo, matDarkTrim, 0, 12.6, 37.45);

    // --- Mudflaps (泥よけ: rear & front) ---
    var rearFlapGeo = makeRoundedBoxGeo(6.8, 8.8, 0.55, 0.8, 0, 2, 1);
    var flapRidgeGeo = new THREE.BoxGeometry(5.6, 0.7, 0.35);
    var frontFlapGeo = makeRoundedBoxGeo(6.2, 6.8, 0.5, 0.7, 0, 2, 1);
    for (var ms = -1; ms <= 1; ms += 2) {
      // Rear mudflaps behind rear wheels (z = +27.6, y: 3.4..12.2)
      addMesh(body, rearFlapGeo, matDarkTrim, ms * 19.6, 7.8, 27.6, -0.10, 0, 0);
      addMesh(body, flapRidgeGeo, matSilverMetal, ms * 19.6, 4.6, 28.20, -0.10, 0, 0);

      // Front mudflaps behind front wheels (z = -26.8, y: 3.8..10.6)
      addMesh(body, frontFlapGeo, matDarkTrim, ms * 19.6, 7.2, -26.8, -0.08, 0, 0);
    }

    // --- Underbody Chassis Frame, Axles, Diff, Fuel Tank & Exhaust ---
    var railGeo = new THREE.BoxGeometry(2.6, 3.0, 81.0);
    addMesh(body, railGeo, matDarkTrim, -10.5, 11.2, -5.5);
    addMesh(body, railGeo, matDarkTrim, 10.5, 11.2, -5.5);

    // Central dark belly pan under cabin
    var bellyGeo = new THREE.BoxGeometry(28.0, 2.4, 24.0);
    addMesh(body, bellyGeo, matCabInterior, 0, 11.6, -35.0);

    // Front & Rear solid axles (aligning at wheel axle y = 6.5)
    var axleGeo = new THREE.CylinderGeometry(1.15, 1.15, 36.0, 6);
    addMesh(body, axleGeo, matDarkTrim, 0, 6.5, -35.0, 0, 0, Math.PI * 0.5);
    addMesh(body, axleGeo, matDarkTrim, 0, 6.5, 19.0, 0, 0, Math.PI * 0.5);

    // Rear differential housing pumpkin
    var diffGeo = new THREE.SphereGeometry(2.6, 8, 6);
    addMesh(body, diffGeo, matDarkTrim, 0, 6.5, 19.0);

    // Side fuel tank box (right underside)
    var tankGeo = new THREE.BoxGeometry(4.8, 4.0, 12.0);
    addMesh(body, tankGeo, matDarkTrim, 14.2, 9.6, -5.0);

    // Silver muffler & tailpipe peeking out at left rear
    var mufflerGeo = new THREE.CylinderGeometry(1.5, 1.5, 8.0, 8);
    addMesh(body, mufflerGeo, matSilverMetal, -11.8, 8.2, 28.0, Math.PI * 0.5, 0, 0);
    var tailPipeGeo = new THREE.CylinderGeometry(0.65, 0.65, 5.2, 6);
    addMesh(body, tailPipeGeo, matSilverMetal, -11.8, 7.6, 33.8, Math.PI * 0.5, 0, 0);
  })();

  // ---------------------------------------------------------------------------
  // 3. TORII (鳥居) & 5 RED LANTERNS ("ビール", y = 46..56)
  // ---------------------------------------------------------------------------
  (function buildToriiAndLanterns() {
    var zTorii = -20.7;

    // Outer side posts (slight inward lean near top matching cute cab shoulders)
    var postGeo = new THREE.CylinderGeometry(0.72, 0.78, 20.6, 6);
    var topEarGeo = new THREE.CylinderGeometry(0.62, 0.72, 1.6, 6);
    var innerBarGeo = new THREE.CylinderGeometry(0.42, 0.42, 20.0, 6);
    var gussetGeo = new THREE.BoxGeometry(0.75, 4.2, 0.75);

    for (var s = -1; s <= 1; s += 2) {
      addMesh(body, postGeo, matBodyWhite, s * 21.8, 35.0, zTorii, 0, 0, s * 0.04);
      // Small side load-stop ear at top corner
      addMesh(body, topEarGeo, matBodyWhite, s * 21.4, 45.6, zTorii);
      // Slender protective vertical guard bar (keeps rear window center clear)
      addMesh(body, innerBarGeo, matBodyWhite, s * 14.2, 35.0, zTorii);
      // Diagonal top corner gusset
      addMesh(body, gussetGeo, matBodyWhite, s * 19.6, 43.2, zTorii, 0, 0, -s * 0.78);
    }

    // Top horizontal crossbar (y = 45.0, cleanly clearing lanterns above)
    var topBarGeo = new THREE.CylinderGeometry(0.68, 0.68, 43.6, 6);
    addMesh(body, topBarGeo, matBodyWhite, 0, 45.0, zTorii, 0, 0, Math.PI * 0.5);

    // Lower horizontal crossbar just below rear window (y = 27.6)
    var lowBarGeo = new THREE.CylinderGeometry(0.55, 0.55, 43.8, 6);
    addMesh(body, lowBarGeo, matBodyWhite, 0, 27.6, zTorii, 0, 0, Math.PI * 0.5);

    // --- Lantern Support Poles (rising from torii corners, top <= y = 55.8) ---
    var poleGeo = new THREE.CylinderGeometry(0.4, 0.45, 10.2, 6);
    var finialGeo = new THREE.SphereGeometry(0.65, 6, 5);
    for (var ps = -1; ps <= 1; ps += 2) {
      addMesh(body, poleGeo, matDarkTrim, ps * 21.4, 50.0, zTorii);
      addMesh(body, finialGeo, matDarkTrim, ps * 21.4, 55.1, zTorii);
    }

    // Gentle catenary festival cord connecting the 5 lanterns (y: 54.55..55.20)
    function ropeY(x) {
      var t = x / 21.4;
      return 54.55 + 0.65 * t * t;
    }
    var ropePts = [];
    for (var ri = 0; ri <= 8; ri++) {
      var rx = -21.4 + (42.8 * ri) / 8;
      ropePts.push(new THREE.Vector3(rx, ropeY(rx), zTorii));
    }
    var ropeCurve = new THREE.CatmullRomCurve3(ropePts);
    var ropeGeo = new THREE.TubeGeometry(ropeCurve, 10, 0.24, 5, false);
    addMesh(body, ropeGeo, matDarkTrim, 0, 0, 0);

    // --- 5 Red Lanterns (赤ちょうちん, "ビール", y = 46.6..55.2) ---
    // LatheGeometry bottom-to-top, phiStart = -PI/2 puts u=0.25 at rear (+Z) and u=0.75 at front (-Z)
    var lanPts = [
      new THREE.Vector2(1.45, -3.4),
      new THREE.Vector2(2.45, -2.55),
      new THREE.Vector2(2.98, -1.1),
      new THREE.Vector2(2.98, 1.1),
      new THREE.Vector2(2.45, 2.55),
      new THREE.Vector2(1.45, 3.4)
    ];
    var lanBodyGeo = new THREE.LatheGeometry(lanPts, 12, -Math.PI * 0.5, Math.PI * 2);
    var lanCapGeo = new THREE.CylinderGeometry(1.62, 1.62, 0.48, 6);
    var lanHookGeo = new THREE.BoxGeometry(0.28, 0.65, 0.28);

    var lanXs = [-16.0, -8.0, 0.0, 8.0, 16.0];
    for (var li = 0; li < lanXs.length; li++) {
      var lx = lanXs[li];
      var ryVal = ropeY(lx);
      var centerY = ryVal - 4.1; // Bottom cap bottom >= 46.66, top <= 55.20

      addMesh(body, lanHookGeo, matDarkTrim, lx, ryVal - 0.3, zTorii);
      addMesh(body, lanCapGeo, matDarkTrim, lx, centerY + 3.55, zTorii);
      addMesh(body, lanBodyGeo, matLanternRed, lx, centerY, zTorii);
      addMesh(body, lanCapGeo, matDarkTrim, lx, centerY - 3.55, zTorii);
    }
  })();

  // ---------------------------------------------------------------------------
  // 4. CARGO IN BED (Strictly z = -18..-6 zone; z = -4..35 completely clear!)
  //    2 Silver Beer Kegs (x = +/-14, dia = 14, h = 17) + 1 Yellow Beer Crate
  // ---------------------------------------------------------------------------
  (function buildCargo() {
    var floorY = 15.0;
    var cargoZ = -12.0;

    // --- 2 Silver Beer Kegs (x = +/-14, diameter = 14 -> radius 7, height = 17) ---
    var kegPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(6.65, 0.0),
      new THREE.Vector2(6.65, 2.0),
      new THREE.Vector2(7.0, 5.2),   // Lower rolling hoop (exact dia 14)
      new THREE.Vector2(6.65, 8.5),  // Waist
      new THREE.Vector2(7.0, 11.8),  // Upper rolling hoop (exact dia 14)
      new THREE.Vector2(6.65, 15.0),
      new THREE.Vector2(6.72, 17.0), // Exact height 17
      new THREE.Vector2(6.15, 17.0),
      new THREE.Vector2(6.05, 15.6), // Recessed top deck
      new THREE.Vector2(0.0, 15.6)
    ];
    var kegGeo = new THREE.LatheGeometry(kegPts, 12);
    var valveGeo = new THREE.CylinderGeometry(1.15, 1.25, 0.85, 6);
    var gripSlotGeo = new THREE.BoxGeometry(2.4, 0.7, 0.55);

    for (var ks = -1; ks <= 1; ks += 2) {
      var kx = ks * 14.0;
      addMesh(body, kegGeo, matSilverMetal, kx, floorY, cargoZ);
      addMesh(body, valveGeo, matDarkTrim, kx, floorY + 16.05, cargoZ);
      // Small dark hand-grip pads on top chime (proud 0.25 of 6.72 chime)
      addMesh(body, gripSlotGeo, matDarkTrim, kx, floorY + 16.1, cargoZ + 6.70);
      addMesh(body, gripSlotGeo, matDarkTrim, kx, floorY + 16.1, cargoZ - 6.70);
    }

    // --- 1 Yellow Beer Crate (x = 0, z: -17.4..-6.6, y: 15.0..25.6) ---
    var crateW = 11.6;
    var crateD = 10.8;
    var crateH = 10.6;
    var crateGroup = new THREE.Group();
    crateGroup.position.set(0, floorY, cargoZ);
    body.add(crateGroup);

    // Bottom base plate
    addMesh(crateGroup, new THREE.BoxGeometry(crateW - 0.8, 0.9, crateD - 0.8), matCrateYellow, 0, 0.45, 0);

    // 4 Rounded corner posts
    var cornerGeo = new THREE.CylinderGeometry(0.75, 0.75, crateH, 6);
    var cxOff = crateW * 0.5 - 0.75;
    var czOff = crateD * 0.5 - 0.75;
    addMesh(crateGroup, cornerGeo, matCrateYellow, -cxOff, crateH * 0.5, -czOff);
    addMesh(crateGroup, cornerGeo, matCrateYellow, cxOff, crateH * 0.5, -czOff);
    addMesh(crateGroup, cornerGeo, matCrateYellow, -cxOff, crateH * 0.5, czOff);
    addMesh(crateGroup, cornerGeo, matCrateYellow, cxOff, crateH * 0.5, czOff);

    // Horizontal side bands recessed 0.275 behind rounded corner posts (zero coplanar faces)
    var fbRimGeo = new THREE.BoxGeometry(crateW - 1.5, 1.35, 0.75);
    var fbMidGeo = new THREE.BoxGeometry(crateW - 1.5, 2.2, 0.75);
    var fbLowGeo = new THREE.BoxGeometry(crateW - 1.5, 2.6, 0.75);

    var lrRimGeo = new THREE.BoxGeometry(0.75, 1.35, crateD - 1.5);
    var lrMidGeo = new THREE.BoxGeometry(0.75, 2.2, crateD - 1.5);
    var lrLowGeo = new THREE.BoxGeometry(0.75, 2.6, crateD - 1.5);

    for (var cs = -1; cs <= 1; cs += 2) {
      addMesh(crateGroup, fbRimGeo, matCrateYellow, 0, crateH - 0.675, cs * (crateD * 0.5 - 0.65));
      addMesh(crateGroup, fbMidGeo, matCrateYellow, 0, 5.4, cs * (crateD * 0.5 - 0.65));
      addMesh(crateGroup, fbLowGeo, matCrateYellow, 0, 1.8, cs * (crateD * 0.5 - 0.65));

      addMesh(crateGroup, lrRimGeo, matCrateYellow, cs * (crateW * 0.5 - 0.65), crateH - 0.675, 0);
      addMesh(crateGroup, lrMidGeo, matCrateYellow, cs * (crateW * 0.5 - 0.65), 5.4, 0);
      addMesh(crateGroup, lrLowGeo, matCrateYellow, cs * (crateW * 0.5 - 0.65), 1.8, 0);
    }

    // Internal 3x3 bottle divider grid
    var divXGeo = new THREE.BoxGeometry(crateW - 1.6, 4.6, 0.32);
    var divZGeo = new THREE.BoxGeometry(0.32, 4.6, crateD - 1.6);
    addMesh(crateGroup, divXGeo, matCrateYellow, 0, 6.2, -1.65);
    addMesh(crateGroup, divXGeo, matCrateYellow, 0, 6.2, 1.65);
    addMesh(crateGroup, divZGeo, matCrateYellow, -1.75, 6.2, 0);
    addMesh(crateGroup, divZGeo, matCrateYellow, 1.75, 6.2, 0);

    // 9 Brown Beer Bottles peeking cleanly above the crate (y = 25.6..27.3)
    var bottlePts = [
      new THREE.Vector2(1.18, 4.2),
      new THREE.Vector2(1.16, 7.6),
      new THREE.Vector2(0.56, 9.8),
      new THREE.Vector2(0.48, 11.75),
      new THREE.Vector2(0.56, 11.95)
    ];
    var bottleGeo = new THREE.LatheGeometry(bottlePts, 6);
    var capGeo = new THREE.CylinderGeometry(0.56, 0.54, 0.34, 6);

    var bxList = [-3.4, 0.0, 3.4];
    var bzList = [-3.15, 0.0, 3.15];
    for (var bi = 0; bi < 3; bi++) {
      for (var bj = 0; bj < 3; bj++) {
        addMesh(crateGroup, bottleGeo, matBottleBrown, bxList[bi], 0, bzList[bj]);
        addMesh(crateGroup, capGeo, matSilverMetal, bxList[bi], 12.12, bzList[bj]);
      }
    }
  })();

  // ---------------------------------------------------------------------------
  // 5. FOUR WHEELS ('wheels' Group, each centered at axle, rolls around X axis)
  // ---------------------------------------------------------------------------
  (function buildWheels() {
    var wheelR = 6.5;

    // Plump toy-like tire profile (LatheGeometry around Y, rotated onto X axle)
    var tirePts = [
      new THREE.Vector2(3.65, -2.1),
      new THREE.Vector2(5.75, -2.65),
      new THREE.Vector2(6.5, -1.75),
      new THREE.Vector2(6.5, 1.75),
      new THREE.Vector2(5.75, 2.65),
      new THREE.Vector2(3.65, 2.1)
    ];
    var tireGeo = new THREE.LatheGeometry(tirePts, 14);

    // Classic steelie dish wheel rim + domed center hubcap (+Y faces outward)
    var rimPts = [
      new THREE.Vector2(0.0, -1.4),
      new THREE.Vector2(3.75, -1.4),
      new THREE.Vector2(3.75, 2.2),
      new THREE.Vector2(2.6, 1.25),
      new THREE.Vector2(1.4, 2.25),
      new THREE.Vector2(0.0, 2.55)
    ];
    var rimGeo = new THREE.LatheGeometry(rimPts, 12);

    var lugGeo = new THREE.BoxGeometry(0.45, 0.62, 0.62);

    var wheelSpecs = [
      { name: 'wheel_fl', x: -19.8, z: -35.0, side: -1 },
      { name: 'wheel_fr', x: 19.8, z: -35.0, side: 1 },
      { name: 'wheel_rl', x: -19.8, z: 19.0, side: -1 },
      { name: 'wheel_rr', x: 19.8, z: 19.0, side: 1 }
    ];

    for (var wi = 0; wi < wheelSpecs.length; wi++) {
      var spec = wheelSpecs[wi];
      var wg = new THREE.Group();
      wg.name = spec.name;
      wg.position.set(spec.x, wheelR, spec.z);

      // Tire centered on X axis
      addMesh(wg, tireGeo, matTireRubber, 0, 0, 0, 0, 0, Math.PI * 0.5);

      // Rim facing outward (side=+1 -> -PI/2 maps +Y to +X; side=-1 -> +PI/2 maps +Y to -X)
      addMesh(wg, rimGeo, matSilverMetal, 0, 0, 0, 0, 0, -spec.side * Math.PI * 0.5);

      // 4 Lug nuts so X-axis wheel rotation is clearly visible
      for (var ln = 0; ln < 4; ln++) {
        var ang = (ln * Math.PI) * 0.5 + Math.PI * 0.25;
        var ly = Math.cos(ang) * 2.05;
        var lz = Math.sin(ang) * 2.05;
        addMesh(wg, lugGeo, matDarkTrim, spec.side * 1.68, ly, lz, ang, 0, 0);
      }

      wheels.add(wg);
    }
  })();

  return group;
};
