(function () {
  'use strict';

  window.MODELS = window.MODELS || {};

  // ============================================================================
  // Shared Deterministic RNG & Math Helpers
  // ============================================================================
  function createRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6d2b79f5) >>> 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // ============================================================================
  // Procedural Canvas Textures (Total: 3 textures, each <= 512px)
  // ============================================================================
  var cachedTHREE = null;
  var cachedTextures = null;

  function getTextures(THREE) {
    if (cachedTHREE === THREE && cachedTextures) {
      return cachedTextures;
    }
    cachedTHREE = THREE;
    cachedTextures = {
      roof: createPalaceRoofTexture(THREE),
      window: createPalaceWindowTexture(THREE),
      rock: createMoonRockTexture(THREE)
    };
    return cachedTextures;
  }

  // Texture 1 (512x512): Golden traditional curved roof tiles (Kawara) + eave medallions
  function createPalaceRoofTexture(THREE) {
    var size = 512;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rng = createRng(104729);

    // Warm golden base gradient from top ridge to lower eave
    var baseGrad = ctx.createLinearGradient(0, 0, 0, size);
    baseGrad.addColorStop(0, '#f0c95e');
    baseGrad.addColorStop(0.55, '#e2b246');
    baseGrad.addColorStop(1, '#c8922c');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    var cols = 16;
    var rows = 12;
    var colW = size / cols;
    var rowH = (size - 48) / rows;

    // Flat concave tiles (Hiragawara) with subtle per-tile tint & overlap shadows
    for (var r = 0; r < rows; r++) {
      var y0 = r * rowH;
      for (var c = 0; c < cols; c++) {
        var x0 = c * colW;
        var shade = (rng() - 0.5) * 16;
        var rr = clamp(Math.round(234 + shade), 190, 250);
        var gg = clamp(Math.round(188 + shade * 0.85), 145, 222);
        var bb = clamp(Math.round(82 + shade * 0.5), 50, 120);
        ctx.fillStyle = 'rgb(' + rr + ',' + gg + ',' + bb + ')';
        ctx.fillRect(x0 + 3, y0 + 2, colW - 6, rowH - 3);
      }
      // Horizontal overlapping shadow under each tile course
      var rowShadow = ctx.createLinearGradient(0, y0 + rowH - 9, 0, y0 + rowH + 3);
      rowShadow.addColorStop(0, 'rgba(110, 68, 12, 0)');
      rowShadow.addColorStop(0.75, 'rgba(110, 68, 12, 0.42)');
      rowShadow.addColorStop(1, 'rgba(255, 236, 164, 0.35)');
      ctx.fillStyle = rowShadow;
      ctx.fillRect(0, y0 + rowH - 9, size, 12);
    }

    // Raised cylindrical rib tiles (Marugawara)
    for (var i = 0; i <= cols; i++) {
      var cx = i * colW;
      var ribW = colW * 0.34;
      var ribGrad = ctx.createLinearGradient(cx - ribW, 0, cx + ribW, 0);
      ribGrad.addColorStop(0, 'rgba(120, 74, 14, 0.45)');
      ribGrad.addColorStop(0.32, '#f8dc82');
      ribGrad.addColorStop(0.55, '#ffeaa4');
      ribGrad.addColorStop(0.82, '#c9932e');
      ribGrad.addColorStop(1, 'rgba(110, 66, 12, 0.5)');
      ctx.fillStyle = ribGrad;
      ctx.fillRect(cx - ribW, 0, ribW * 2, size - 40);
    }

    // Ornate eave-end band at the bottom (v = 0 in Three.js UV)
    var bandY = size - 48;
    ctx.fillStyle = '#9c6a1c';
    ctx.fillRect(0, bandY, size, 48);
    ctx.fillStyle = '#d9a438';
    ctx.fillRect(0, bandY + 4, size, 40);

    // Circular eave-end medallions (Nokimarugawara)
    for (var m = 0; m <= cols; m++) {
      var mx = m * colW;
      var my = bandY + 24;
      ctx.beginPath();
      ctx.arc(mx, my, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#8f5e16';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(mx, my, 10.5, 0, Math.PI * 2);
      ctx.fillStyle = '#f6d674';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(mx, my, 6.2, 0, Math.PI * 2);
      ctx.fillStyle = '#c48d28';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = '#fff0b0';
      ctx.fill();
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  // Texture 2 (256x256): Softly glowing aqua-cyan lattice window (Koushi)
  function createPalaceWindowTexture(THREE) {
    var size = 256;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');

    // Soft luminous aqua-cyan interior glow
    var radGrad = ctx.createRadialGradient(
      size * 0.5, size * 0.48, 12,
      size * 0.5, size * 0.5, size * 0.65
    );
    radGrad.addColorStop(0, '#dcfcff');
    radGrad.addColorStop(0.45, '#96ecff');
    radGrad.addColorStop(0.85, '#59c9ea');
    radGrad.addColorStop(1, '#3da8cf');
    ctx.fillStyle = radGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle soft horizontal paper-screen glow bands
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(16, 42, size - 32, 34);
    ctx.fillRect(16, 124, size - 32, 24);

    // Fine traditional kumiko lattice bars (muntins)
    var pad = 16;
    var inner = size - pad * 2;
    var gridX = 4;
    var gridY = 4;

    ctx.lineCap = 'square';
    // Soft teal drop edge behind lattice
    ctx.strokeStyle = 'rgba(38, 98, 126, 0.45)';
    ctx.lineWidth = 8;
    for (var ix = 1; ix < gridX; ix++) {
      var lx = pad + (inner * ix) / gridX;
      ctx.beginPath();
      ctx.moveTo(lx, pad);
      ctx.lineTo(lx, size - pad);
      ctx.stroke();
    }
    for (var iy = 1; iy < gridY; iy++) {
      var ly = pad + (inner * iy) / gridY;
      ctx.beginPath();
      ctx.moveTo(pad, ly);
      ctx.lineTo(size - pad, ly);
      ctx.stroke();
    }

    // Warm golden wood lattice bars
    ctx.strokeStyle = '#c89b46';
    ctx.lineWidth = 5;
    for (var jx = 1; jx < gridX; jx++) {
      var gx = pad + (inner * jx) / gridX;
      ctx.beginPath();
      ctx.moveTo(gx, pad);
      ctx.lineTo(gx, size - pad);
      ctx.stroke();
    }
    for (var jy = 1; jy < gridY; jy++) {
      var gy = pad + (inner * jy) / gridY;
      ctx.beginPath();
      ctx.moveTo(pad, gy);
      ctx.lineTo(size - pad, gy);
      ctx.stroke();
    }

    // Subtle decorative central moon-ring kumiko accent
    ctx.strokeStyle = '#d4a952';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.5, 42, 0, Math.PI * 2);
    ctx.stroke();

    // Outer lacquered gold-wood frame
    ctx.strokeStyle = '#9a6e28';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, size - 18, size - 18);
    ctx.strokeStyle = '#e2b658';
    ctx.lineWidth = 7;
    ctx.strokeRect(13, 13, size - 26, size - 26);

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  // Texture 3 (256x256): Silvery lunar stone & soft regolith micro-craters
  function createMoonRockTexture(THREE) {
    var size = 256;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rng = createRng(918273);

    // Light neutral silver-gray base so vertexColors drive top-bright shading cleanly
    ctx.fillStyle = '#dadfe8';
    ctx.fillRect(0, 0, size, size);

    // Tileable mottled patches (drawn with wrap copies at +-size)
    for (var i = 0; i < 65; i++) {
      var x = rng() * size;
      var y = rng() * size;
      var r = 10 + rng() * 28;
      var bright = rng() > 0.45;
      var col = bright ? 'rgba(246, 250, 255, 0.22)' : 'rgba(130, 146, 174, 0.18)';
      for (var ox = -1; ox <= 1; ox++) {
        for (var oy = -1; oy <= 1; oy++) {
          var cx = x + ox * size;
          var cy = y + oy * size;
          if (cx + r < 0 || cx - r > size || cy + r < 0 || cy - r > size) continue;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.fill();
        }
      }
    }

    // Soft lunar micro-craters (dimple + light rim)
    for (var k = 0; k < 28; k++) {
      var px = rng() * size;
      var py = rng() * size;
      var pr = 4 + rng() * 11;
      for (var dx = -1; dx <= 1; dx++) {
        for (var dy = -1; dy <= 1; dy++) {
          var ex = px + dx * size;
          var ey = py + dy * size;
          if (ex + pr + 4 < 0 || ex - pr - 4 > size || ey + pr + 4 < 0 || ey - pr - 4 > size) continue;
          // Subtle bright outer halo
          ctx.beginPath();
          ctx.arc(ex - pr * 0.12, ey - pr * 0.12, pr * 1.12, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(248, 252, 255, 0.26)';
          ctx.fill();
          // Recessed inner dimple
          ctx.beginPath();
          ctx.arc(ex + pr * 0.08, ey + pr * 0.08, pr * 0.82, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(128, 142, 168, 0.28)';
          ctx.fill();
        }
      }
    }

    // Subtle fine mineral speckles
    for (var s = 0; s < 140; s++) {
      var sx = rng() * size;
      var sy = rng() * size;
      var sr = 1 + rng() * 2.2;
      ctx.fillStyle = rng() > 0.5 ? 'rgba(255,255,255,0.28)' : 'rgba(105,120,148,0.22)';
      ctx.fillRect(sx, sy, sr, sr);
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  // ============================================================================
  // Shared Geometry Helpers
  // ============================================================================

  // Apply vertex colors blending bottom -> side -> bright top using height + normal.y
  function applyShadedVertexColors(THREE, geo, topHex, midHex, botHex) {
    geo.computeBoundingBox();
    geo.computeVertexNormals();
    var pos = geo.attributes.position;
    var norm = geo.attributes.normal;
    var count = pos.count;
    var colors = new Float32Array(count * 3);

    var cTop = new THREE.Color(topHex);
    var cMid = new THREE.Color(midHex);
    var cBot = new THREE.Color(botHex);
    var tmp = new THREE.Color();

    var minY = geo.boundingBox ? geo.boundingBox.min.y : 0;
    var maxY = geo.boundingBox ? geo.boundingBox.max.y : 1;
    var spanY = Math.max(0.001, maxY - minY);

    for (var i = 0; i < count; i++) {
      var y = pos.getY(i);
      var ny = norm ? norm.getY(i) : 0;
      var hFrac = clamp((y - minY) / spanY, 0, 1);
      var topWeight = clamp(ny * 0.55 + hFrac * 0.55, 0, 1);

      if (topWeight >= 0.5) {
        tmp.copy(cMid).lerp(cTop, (topWeight - 0.5) * 2);
      } else {
        tmp.copy(cBot).lerp(cMid, topWeight * 2);
      }
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }

  // Sculpt a grounded lunar rock from a SphereGeometry (flat base at y=0, bright faceted top)
  function createLunarRockGeo(THREE, rx, ry, rz, segW, segH, seed, opts) {
    var o = opts || {};
    var geo = new THREE.SphereGeometry(1, segW, segH);
    var pos = geo.attributes.position;
    var uv = geo.attributes.uv;
    var rng = createRng(seed);

    var p1 = rng() * Math.PI * 2;
    var p2 = rng() * Math.PI * 2;
    var p3 = rng() * Math.PI * 2;
    var rugged = o.rugged !== undefined ? o.rugged : 0.16;
    var flatTop = o.flatTop !== undefined ? o.flatTop : 0.2;
    var uvScale = o.uvScale !== undefined ? o.uvScale : 0.045;

    var minY = Infinity;
    var maxY = -Infinity;
    var count = pos.count;

    // First pass: organic craggy displacement
    for (var i = 0; i < count; i++) {
      var vx = pos.getX(i);
      var vy = pos.getY(i);
      var vz = pos.getZ(i);

      var n1 = Math.sin(vx * 3.1 + p1) * Math.cos(vz * 2.9 + p2);
      var n2 = Math.sin(vy * 3.7 + vz * 2.4 + p3);
      var n3 = Math.cos((vx - vz) * 4.2 + p1 * 0.7);
      var disp = 1 + rugged * (0.55 * n1 + 0.3 * n2 + 0.15 * n3);

      // Slight stepping / plateau flattening near top
      var yVal = vy;
      if (flatTop > 0 && yVal > 0.35) {
        var excess = yVal - 0.35;
        yVal = 0.35 + excess * (1 - flatTop);
      }
      // Flatten underside smoothly so rock rests firmly on ground
      if (yVal < -0.45) {
        yVal = -0.45 + (yVal + 0.45) * 0.22;
      }

      var nx = vx * disp * rx;
      var ny = yVal * (1 + rugged * 0.35 * n1) * ry;
      var nz = vz * disp * rz;

      // Slight taper toward top for chunky grounded stance
      var hApprox = clamp((yVal + 0.6) / 1.5, 0, 1);
      var taper = lerp(1.06, o.topTaper !== undefined ? o.topTaper : 0.78, hApprox);
      nx *= taper;
      nz *= taper;

      pos.setXYZ(i, nx, ny, nz);
      if (ny < minY) minY = ny;
      if (ny > maxY) maxY = ny;
    }

    // Second pass: normalize height exactly to [0, ry] and assign seamless slanted-planar UVs
    var curSpan = Math.max(0.001, maxY - minY);
    for (var j = 0; j < count; j++) {
      var px = pos.getX(j);
      var py = ((pos.getY(j) - minY) / curSpan) * ry;
      var pz = pos.getZ(j);
      pos.setXYZ(j, px, py, pz);
      uv.setXY(j, (px + py * 0.32) * uvScale, (pz + py * 0.32) * uvScale);
    }

    pos.needsUpdate = true;
    uv.needsUpdate = true;
    applyShadedVertexColors(THREE, geo, 0xf0f5ff, 0xa8b6cf, 0x6f7e9c);
    return geo;
  }

  // Create a centered rounded-corner 2D rectangle shape
  function createRoundedRectShape(THREE, w, h, r) {
    var hw = w * 0.5;
    var hh = h * 0.5;
    var cr = Math.min(r, hw * 0.48, hh * 0.48);
    var shape = new THREE.Shape();
    shape.moveTo(-hw + cr, -hh);
    shape.lineTo(hw - cr, -hh);
    shape.quadraticCurveTo(hw, -hh, hw, -hh + cr);
    shape.lineTo(hw, hh - cr);
    shape.quadraticCurveTo(hw, hh, hw - cr, hh);
    shape.lineTo(-hw + cr, hh);
    shape.quadraticCurveTo(-hw, hh, -hw, hh - cr);
    shape.lineTo(-hw, -hh + cr);
    shape.quadraticCurveTo(-hw, -hh, -hw + cr, -hh);
    return shape;
  }

  // Extruded chamfered/rounded vertical block resting on y = 0 (height along +Y)
  function createRoundedBlockGeo(THREE, w, h, d, cornerR, bevel) {
    var useBevel = !!bevel;
    var bv = useBevel ? (typeof bevel === 'number' ? bevel : 0.45) : 0;
    var innerW = Math.max(0.5, w - bv * 2);
    var innerD = Math.max(0.5, d - bv * 2);
    var innerH = Math.max(0.2, h - bv * 2);
    var shape = createRoundedRectShape(THREE, innerW, innerD, cornerR);
    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: innerH,
      bevelEnabled: useBevel,
      bevelThickness: bv,
      bevelSize: bv,
      bevelSegments: 1,
      curveSegments: 1,
      steps: 1
    });
    // Rotate so extrusion goes upward along +Y, bottom sits at y = 0
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, bv, 0);
    geo.computeVertexNormals();
    return geo;
  }

  // Authentic curved Japanese pagoda hipped roof with upturned corners & tile UVs
  function createCurvedPagodaRoofGeo(THREE, opts) {
    var baseW = opts.baseW;
    var baseD = opts.baseD;
    var topW = opts.topW;
    var topD = opts.topD;
    var height = opts.height;
    var droop = opts.droop !== undefined ? opts.droop : 0.16;
    var cornerLift = opts.cornerLift !== undefined ? opts.cornerLift : 3.0;
    var thickness = opts.thickness !== undefined ? opts.thickness : 1.5;
    var uSegs = opts.uSegs || 4;
    var vSegs = opts.vSegs || 3;
    var tileScale = opts.tileScale || 0.045;

    var positions = [];
    var uvs = [];
    var indices = [];

    function addVert(x, y, z, u, v) {
      var idx = positions.length / 3;
      positions.push(x, y, z);
      uvs.push(u, v);
      return idx;
    }

    function addQuad(a, b, c, d) {
      indices.push(a, b, c, a, c, d);
    }

    // 4 base corners in CCW order when viewed from +Y: FL, FR, BR, BL
    var bCorners = [
      [-baseW * 0.5, baseD * 0.5],
      [baseW * 0.5, baseD * 0.5],
      [baseW * 0.5, -baseD * 0.5],
      [-baseW * 0.5, -baseD * 0.5]
    ];
    var tCorners = [
      [-topW * 0.5, topD * 0.5],
      [topW * 0.5, topD * 0.5],
      [topW * 0.5, -topD * 0.5],
      [-topW * 0.5, -topD * 0.5]
    ];

    function evalPoint(sideIdx, u, v) {
      var b0 = bCorners[sideIdx];
      var b1 = bCorners[(sideIdx + 1) & 3];
      var t0 = tCorners[sideIdx];
      var t1 = tCorners[(sideIdx + 1) & 3];

      var bx = lerp(b0[0], b1[0], u);
      var bz = lerp(b0[1], b1[1], u);
      var tx = lerp(t0[0], t1[0], u);
      var tz = lerp(t0[1], t1[1], u);

      var uSym = u * 2 - 1;
      var cFactor = uSym * uSym;
      var flare = 1 + 0.045 * cFactor * Math.pow(1 - v, 2);

      var x = lerp(bx, tx, v) * flare;
      var z = lerp(bz, tz, v) * flare;

      var ySlope = height * (v - droop * Math.sin(Math.PI * v));
      var yLift = cornerLift * cFactor * Math.pow(Math.max(0, 1 - v), 1.65);
      return [x, ySlope + yLift, z];
    }

    // Underside center vertex for low-poly soffit closing
    var soffitCenterIdx = addVert(0, -thickness * 0.4, 0, 0.5, 0.5);

    for (var s = 0; s < 4; s++) {
      var edgeLen = (s % 2 === 0) ? baseW : baseD;
      var uRep = Math.max(1, Math.round(edgeLen * tileScale));

      // Build sloped top grid for this side
      var grid = [];
      for (var iv = 0; iv <= vSegs; iv++) {
        var row = [];
        var vf = iv / vSegs;
        for (var iu = 0; iu <= uSegs; iu++) {
          var uf = iu / uSegs;
          var pt = evalPoint(s, uf, vf);
          row.push(addVert(pt[0], pt[1], pt[2], uf * uRep, vf));
        }
        grid.push(row);
      }

      for (var rv = 0; rv < vSegs; rv++) {
        for (var ru = 0; ru < uSegs; ru++) {
          addQuad(
            grid[rv][ru],
            grid[rv][ru + 1],
            grid[rv + 1][ru + 1],
            grid[rv + 1][ru]
          );
        }
      }

      // Eave vertical rim (fascia) + underside soffit triangle fan
      var botRow = [];
      var topRow = [];
      for (var eu = 0; eu <= uSegs; eu++) {
        var euf = eu / uSegs;
        var ep = evalPoint(s, euf, 0);
        var uSym = euf * 2 - 1;
        var localThick = thickness * lerp(1.0, 0.78, uSym * uSym);
        topRow.push(addVert(ep[0], ep[1], ep[2], euf * uRep, 0.08));
        botRow.push(addVert(ep[0], ep[1] - localThick, ep[2], euf * uRep, 0.0));
      }
      for (var fu = 0; fu < uSegs; fu++) {
        // Outward-facing fascia quad
        addQuad(botRow[fu], botRow[fu + 1], topRow[fu + 1], topRow[fu]);
        // Downward-facing soffit triangle
        indices.push(botRow[fu], soffitCenterIdx, botRow[fu + 1]);
      }
    }

    // Flat top ridge cap (facing +Y)
    if (topW > 0.05 && topD > 0.05) {
      var c0 = addVert(-topW * 0.5, height, topD * 0.5, 0, 1);
      var c1 = addVert(topW * 0.5, height, topD * 0.5, 1, 1);
      var c2 = addVert(topW * 0.5, height, -topD * 0.5, 1, 0.85);
      var c3 = addVert(-topW * 0.5, height, -topD * 0.5, 0, 0.85);
      addQuad(c0, c1, c2, c3);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Faceted crystal prism helper (grounded at y = 0, rising to height along +Y)
  function createCrystalShardGeo(THREE, radius, height, tipHeight, sides, tipOffX, tipOffZ) {
    var s = sides || 6;
    var shaftH = Math.max(0.5, height - tipHeight);
    var topR = radius * 0.84;
    var positions = [];
    var indices = [];

    // Bottom ring (0..s-1), Upper ring (s..2s-1), Tip (2s), Bottom center (2s+1)
    for (var i = 0; i < s; i++) {
      var a = (i / s) * Math.PI * 2;
      positions.push(Math.cos(a) * radius, 0, Math.sin(a) * radius);
    }
    for (var j = 0; j < s; j++) {
      var a2 = (j / s) * Math.PI * 2;
      positions.push(Math.cos(a2) * topR, shaftH, Math.sin(a2) * topR);
    }
    var tipIdx = s * 2;
    positions.push(tipOffX || 0, height, tipOffZ || 0);
    var botIdx = s * 2 + 1;
    positions.push(0, 0, 0);

    for (var k = 0; k < s; k++) {
      var nxt = (k + 1) % s;
      // Outer shaft faces (CCW viewed from outside: a=k, b=nxt going +angle in XZ is CW from +Y,
      // so (k, s+k, s+nxt) faces strictly outward!)
      indices.push(k, s + k, s + nxt);
      indices.push(k, s + nxt, nxt);
      // Pointed tip face (outward & upward)
      indices.push(s + k, tipIdx, s + nxt);
      // Bottom cap (facing -Y)
      indices.push(k, nxt, botIdx);
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    // Non-indexed for crisp faceted crystal shading
    var faceted = geo.toNonIndexed();
    geo.dispose();
    faceted.computeVertexNormals();
    return faceted;
  }

  // ============================================================================
  // 1. moon_rock_a — Rugged Lunar Boulder (Width ~30, Height ~26, <= 250 tris)
  // ============================================================================
  window.MODELS.moon_rock_a = function (THREE) {
    var group = new THREE.Group();
    var tex = getTextures(THREE);

    var rockMat = new THREE.MeshPhongMaterial({
      color: 0xdce5f4,
      map: tex.rock,
      vertexColors: true,
      shininess: 18,
      specular: 0x263246
    });

    // Main craggy lunar boulder (~100 tris)
    var mainGeo = createLunarRockGeo(THREE, 13.5, 26.0, 12.2, 10, 6, 101, {
      rugged: 0.2,
      flatTop: 0.22,
      topTaper: 0.72,
      uvScale: 0.042
    });
    var mainRock = new THREE.Mesh(mainGeo, rockMat);
    mainRock.position.set(-1.0, 0, -0.5);
    group.add(mainRock);

    // Front-right leaning shoulder boulder (~64 tris)
    var sideGeo = createLunarRockGeo(THREE, 7.8, 13.8, 7.2, 8, 5, 207, {
      rugged: 0.18,
      flatTop: 0.26,
      topTaper: 0.76,
      uvScale: 0.05
    });
    var sideRock = new THREE.Mesh(sideGeo, rockMat);
    sideRock.position.set(7.4, 0, 4.6);
    sideRock.rotation.y = 0.65;
    group.add(sideRock);

    // Back-left stabilizing outcrop (~36 tris)
    var backGeo = createLunarRockGeo(THREE, 6.2, 9.6, 5.8, 6, 4, 319, {
      rugged: 0.17,
      flatTop: 0.24,
      topTaper: 0.8,
      uvScale: 0.055
    });
    var backRock = new THREE.Mesh(backGeo, rockMat);
    backRock.position.set(-8.6, 0, -4.4);
    backRock.rotation.y = -0.8;
    group.add(backRock);

    // Small foreground lunar stone (~20 tris)
    var pebbleGeo = new THREE.IcosahedronGeometry(3.1, 0);
    pebbleGeo.scale(1.15, 0.72, 0.95);
    pebbleGeo.computeBoundingBox();
    pebbleGeo.translate(0, -pebbleGeo.boundingBox.min.y, 0);
    var pPos = pebbleGeo.attributes.position;
    var pUv = new Float32Array(pPos.count * 2);
    for (var i = 0; i < pPos.count; i++) {
      pUv[i * 2] = pPos.getX(i) * 0.08;
      pUv[i * 2 + 1] = pPos.getZ(i) * 0.08;
    }
    pebbleGeo.setAttribute('uv', new THREE.BufferAttribute(pUv, 2));
    applyShadedVertexColors(THREE, pebbleGeo, 0xeef4ff, 0xa8b6cf, 0x6f7e9c);
    var pebble = new THREE.Mesh(pebbleGeo, rockMat);
    pebble.position.set(-6.5, 0, 8.2);
    pebble.rotation.y = 0.4;
    group.add(pebble);

    return group;
  };

  // ============================================================================
  // 2. moon_rock_b — Stacked Flat Lunar Rocks (Width ~44, Height ~16, <= 250 tris)
  // ============================================================================
  window.MODELS.moon_rock_b = function (THREE) {
    var group = new THREE.Group();
    var tex = getTextures(THREE);

    var rockMat = new THREE.MeshPhongMaterial({
      color: 0xdce5f4,
      map: tex.rock,
      vertexColors: true,
      shininess: 18,
      specular: 0x263246
    });

    // Wide terraced base slab (Width ~44, Height ~7.8, ~80 tris)
    var baseGeo = createLunarRockGeo(THREE, 20.2, 7.8, 14.8, 10, 5, 405, {
      rugged: 0.11,
      flatTop: 0.62,
      topTaper: 0.88,
      uvScale: 0.036
    });
    var baseSlab = new THREE.Mesh(baseGeo, rockMat);
    baseSlab.position.set(0, 0, 0);
    group.add(baseSlab);

    // Middle layered plateau slab (y = 4.4..12.2, ~48 tris)
    var midGeo = createLunarRockGeo(THREE, 14.2, 7.8, 11.2, 8, 4, 512, {
      rugged: 0.1,
      flatTop: 0.68,
      topTaper: 0.88,
      uvScale: 0.042
    });
    var midSlab = new THREE.Mesh(midGeo, rockMat);
    midSlab.position.set(-4.6, 4.4, -1.2);
    midSlab.rotation.y = 0.18;
    group.add(midSlab);

    // Top bright cap slab (y = 9.4..16.0, ~48 tris)
    var topGeo = createLunarRockGeo(THREE, 8.8, 6.6, 7.2, 8, 4, 623, {
      rugged: 0.09,
      flatTop: 0.72,
      topTaper: 0.86,
      uvScale: 0.048
    });
    var topSlab = new THREE.Mesh(topGeo, rockMat);
    topSlab.position.set(-2.4, 9.4, 0.8);
    topSlab.rotation.y = -0.22;
    group.add(topSlab);

    // Right-side stepped companion slab (y = 0..9.2, ~36 tris)
    var rightGeo = createLunarRockGeo(THREE, 8.8, 9.2, 7.4, 6, 4, 734, {
      rugged: 0.12,
      flatTop: 0.62,
      topTaper: 0.86,
      uvScale: 0.048
    });
    var rightSlab = new THREE.Mesh(rightGeo, rockMat);
    rightSlab.position.set(12.2, 0, 2.8);
    rightSlab.rotation.y = -0.35;
    group.add(rightSlab);

    return group;
  };

  // ============================================================================
  // 3. moon_crater — Lunar Crater (Diameter 90, Height 7, y >= 0, <= 400 tris)
  // ============================================================================
  window.MODELS.moon_crater = function (THREE) {
    var group = new THREE.Group();
    var tex = getTextures(THREE);

    var craterMat = new THREE.MeshPhongMaterial({
      color: 0xdce5f4,
      map: tex.rock,
      vertexColors: true,
      shininess: 16,
      specular: 0x243044
    });

    // Radial profile rings: radius, baseY, colorHex
    // Interior floor stays at y = 0.35 (never below ground, avoids z-fighting at y=0)
    var radialSegs = 24;
    var rings = [
      { r: 20.5, y: 0.35, wobbleR: 0.6, wobbleY: 0.0, col: 0x5d6b88 },
      { r: 28.5, y: 3.1,  wobbleR: 0.8, wobbleY: 0.35, col: 0x8292b0 },
      { r: 34.2, y: 6.45, wobbleR: 1.0, wobbleY: 0.55, col: 0xf0f6ff },
      { r: 40.2, y: 2.55, wobbleR: 0.8, wobbleY: 0.25, col: 0xb0bed6 },
      { r: 44.6, y: 0.0,  wobbleR: 0.4, wobbleY: 0.0,  col: 0x8c9ab6 }
    ];

    var positions = [];
    var uvs = [];
    var colors = [];
    var indices = [];

    var cCenter = new THREE.Color(0x52607c);
    var cTmp = new THREE.Color();

    // Vertex 0: center of crater floor
    positions.push(0, 0.32, 0);
    uvs.push(0, 0);
    colors.push(cCenter.r, cCenter.g, cCenter.b);

    // Ring vertices
    for (var ri = 0; ri < rings.length; ri++) {
      var ring = rings[ri];
      cTmp.setHex(ring.col);
      for (var si = 0; si < radialSegs; si++) {
        var ang = (si / radialSegs) * Math.PI * 2;
        var wave = Math.sin(ang * 2 + 0.5) * 0.45 + Math.cos(ang * 3 - 0.8) * 0.35 + Math.sin(ang * 5 + 1.1) * 0.2;
        var rr = ring.r + ring.wobbleR * wave;
        var yy = clamp(ring.y + ring.wobbleY * wave, 0, 7.0);
        var px = Math.cos(ang) * rr;
        var pz = Math.sin(ang) * rr;
        positions.push(px, yy, pz);
        uvs.push(px * 0.028, pz * 0.028);

        // Extra subtle crest highlight variation
        var shade = 1 + 0.04 * wave;
        colors.push(
          clamp(cTmp.r * shade, 0, 1),
          clamp(cTmp.g * shade, 0, 1),
          clamp(cTmp.b * shade, 0, 1)
        );
      }
    }

    // Center fan (Ring 0) - CCW viewed from +Y -> (0, nxt, cur) since +ang is CW from +Y
    for (var ci = 0; ci < radialSegs; ci++) {
      var cur = 1 + ci;
      var nxt = 1 + ((ci + 1) % radialSegs);
      indices.push(0, nxt, cur);
    }

    // Concentric quads between rings (4 bands * 24 * 2 = 192 tris; +24 = 216 tris)
    for (var b = 0; b < rings.length - 1; b++) {
      var startA = 1 + b * radialSegs;
      var startB = 1 + (b + 1) * radialSegs;
      for (var q = 0; q < radialSegs; q++) {
        var qn = (q + 1) % radialSegs;
        var a0 = startA + q;
        var a1 = startA + qn;
        var b0 = startB + q;
        var b1 = startB + qn;
        indices.push(a0, a1, b1);
        indices.push(a0, b1, b0);
      }
    }

    var craterGeo = new THREE.BufferGeometry();
    craterGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    craterGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    craterGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    craterGeo.setIndex(indices);
    craterGeo.computeVertexNormals();
    group.add(new THREE.Mesh(craterGeo, craterMat));

    // 4 small scattered ejecta boulders along rim/skirt (20 tris each = 80 tris -> total 296 tris)
    var stones = [
      { ang: 0.45, dist: 37.8, r: 2.8, sy: 0.68, y: 2.1 },
      { ang: 2.25, dist: 36.2, r: 2.4, sy: 0.62, y: 3.1 },
      { ang: 4.10, dist: 39.2, r: 3.0, sy: 0.62, y: 1.4 },
      { ang: 5.40, dist: 24.5, r: 2.2, sy: 0.55, y: 0.3 }
    ];
    for (var k = 0; k < stones.length; k++) {
      var st = stones[k];
      var sGeo = new THREE.IcosahedronGeometry(st.r, 0);
      sGeo.scale(1.15, st.sy, 0.92);
      sGeo.computeBoundingBox();
      sGeo.translate(0, -sGeo.boundingBox.min.y, 0);
      var sp = sGeo.attributes.position;
      var suv = new Float32Array(sp.count * 2);
      for (var vi = 0; vi < sp.count; vi++) {
        suv[vi * 2] = sp.getX(vi) * 0.08;
        suv[vi * 2 + 1] = sp.getZ(vi) * 0.08;
      }
      sGeo.setAttribute('uv', new THREE.BufferAttribute(suv, 2));
      applyShadedVertexColors(THREE, sGeo, 0xf0f6ff, 0xa8b6cf, 0x6f7e9c);
      var stone = new THREE.Mesh(sGeo, craterMat);
      stone.position.set(Math.cos(st.ang) * st.dist, st.y, Math.sin(st.ang) * st.dist);
      stone.rotation.y = st.ang * 1.7;
      group.add(stone);
    }

    return group;
  };

  // ============================================================================
  // 4. moon_rabbit — White Mochi-Pounding Rabbit (Height 34, front +Z, <= 1100 tris)
  // ============================================================================
  window.MODELS.moon_rabbit = function (THREE) {
    var group = new THREE.Group();

    // 6 materials max
    var furMat = new THREE.MeshPhongMaterial({
      color: 0xf4f1ea,
      shininess: 16,
      specular: 0x262422
    });
    var pinkMat = new THREE.MeshPhongMaterial({
      color: 0xf298a8,
      shininess: 22,
      specular: 0x342024
    });
    var eyeMat = new THREE.MeshPhongMaterial({
      color: 0x241c20,
      shininess: 56,
      specular: 0x484448
    });
    var obiMat = new THREE.MeshPhongMaterial({
      color: 0xd6363c,
      shininess: 26,
      specular: 0x3c181a
    });
    var woodMat = new THREE.MeshPhongMaterial({
      color: 0xdcb07c,
      vertexColors: true,
      shininess: 22,
      specular: 0x322214
    });
    var mochiMat = new THREE.MeshPhongMaterial({
      color: 0xfffcf2,
      shininess: 36,
      specular: 0x38342c
    });

    // ---- Rabbit Group (positioned slightly back toward -Z, facing +Z) ----
    var rabbit = new THREE.Group();
    rabbit.position.set(0, 0, -5.8);
    group.add(rabbit);

    // Plump pear-shaped body (100 tris)
    var bodyGeo = new THREE.SphereGeometry(5.6, 10, 6);
    var bPos = bodyGeo.attributes.position;
    for (var bi = 0; bi < bPos.count; bi++) {
      var bx = bPos.getX(bi);
      var by = bPos.getY(bi);
      var bz = bPos.getZ(bi);
      var hFrac = clamp((by + 5.6) / 11.2, 0, 1);
      var taper = lerp(1.08, 0.78, hFrac);
      bPos.setXYZ(bi, bx * taper, by * 1.24, bz * taper * 0.94);
    }
    bodyGeo.computeVertexNormals();
    var body = new THREE.Mesh(bodyGeo, furMat);
    body.position.set(0, 8.6, 0);
    rabbit.add(body);

    // Feet grounded cleanly at y = 0 (36 * 2 = 72 tris)
    var footGeo = new THREE.SphereGeometry(1, 6, 4);
    footGeo.scale(2.35, 1.45, 3.25);
    var footL = new THREE.Mesh(footGeo, furMat);
    footL.position.set(-2.9, 1.45, 1.1);
    footL.rotation.y = 0.22;
    rabbit.add(footL);

    var footR = new THREE.Mesh(footGeo, furMat);
    footR.position.set(2.9, 1.45, 1.1);
    footR.rotation.y = -0.22;
    rabbit.add(footR);

    // Fluffy round tail on back -Z (36 tris)
    var tailGeo = new THREE.SphereGeometry(2.35, 6, 4);
    var tail = new THREE.Mesh(tailGeo, furMat);
    tail.position.set(0, 4.2, -5.8);
    rabbit.add(tail);

    // Red festive obi belt around waist (48 tris, offset > 0.35 outside torso)
    var obiPts = [
      new THREE.Vector2(5.75, -1.75),
      new THREE.Vector2(6.15, -1.25),
      new THREE.Vector2(6.05, 1.25),
      new THREE.Vector2(5.55, 1.75)
    ];
    var obiGeo = new THREE.LatheGeometry(obiPts, 8);
    obiGeo.scale(1.0, 1.0, 0.95);
    var obi = new THREE.Mesh(obiGeo, obiMat);
    obi.position.set(0, 8.5, 0);
    rabbit.add(obi);

    // Cute red obi bow knot on the back -Z (20 + 40 = 60 tris)
    var knotGeo = new THREE.SphereGeometry(1.35, 5, 3);
    var knot = new THREE.Mesh(knotGeo, obiMat);
    knot.position.set(0, 8.7, -6.1);
    rabbit.add(knot);

    var wingGeo = new THREE.SphereGeometry(1, 5, 3);
    wingGeo.scale(2.2, 1.35, 0.9);
    var wingL = new THREE.Mesh(wingGeo, obiMat);
    wingL.position.set(-2.1, 9.0, -6.3);
    wingL.rotation.set(0.15, 0.35, 0.25);
    rabbit.add(wingL);

    var wingR = new THREE.Mesh(wingGeo, obiMat);
    wingR.position.set(2.1, 9.0, -6.3);
    wingR.rotation.set(0.15, -0.35, -0.25);
    rabbit.add(wingR);

    // Big adorable head tilted slightly forward toward the mochi (100 tris)
    var headGroup = new THREE.Group();
    headGroup.position.set(0, 18.8, 0.6);
    headGroup.rotation.x = 0.14;
    rabbit.add(headGroup);

    var headGeo = new THREE.SphereGeometry(5.35, 10, 6);
    headGeo.scale(1.06, 0.94, 0.98);
    var head = new THREE.Mesh(headGeo, furMat);
    headGroup.add(head);

    // Glossy dark eyes (20 * 2 = 40 tris)
    var eyeGeo = new THREE.SphereGeometry(0.76, 5, 3);
    var eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-2.15, 0.55, 4.75);
    headGroup.add(eyeL);

    var eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set(2.15, 0.55, 4.75);
    headGroup.add(eyeR);

    // Tiny pink nose (20 tris)
    var noseGeo = new THREE.SphereGeometry(0.62, 5, 3);
    noseGeo.scale(1.2, 0.85, 0.85);
    var nose = new THREE.Mesh(noseGeo, pinkMat);
    nose.position.set(0, -0.25, 5.18);
    headGroup.add(nose);

    // Soft rosy cheeks (20 * 2 = 40 tris)
    var cheekGeo = new THREE.SphereGeometry(0.95, 5, 3);
    cheekGeo.scale(1.15, 0.72, 0.45);
    var cheekL = new THREE.Mesh(cheekGeo, pinkMat);
    cheekL.position.set(-3.15, -0.55, 4.25);
    cheekL.rotation.y = -0.5;
    headGroup.add(cheekL);

    var cheekR = new THREE.Mesh(cheekGeo, pinkMat);
    cheekR.position.set(3.15, -0.55, 4.25);
    cheekR.rotation.y = 0.5;
    headGroup.add(cheekR);

    // Long upright rounded ears reaching total height = 34.0 (48 * 2 + 20 * 2 = 136 tris)
    var earOuterGeo = new THREE.SphereGeometry(1, 6, 5);
    earOuterGeo.scale(1.65, 5.8, 1.12);
    var earInnerGeo = new THREE.SphereGeometry(1, 5, 3);
    earInnerGeo.scale(0.95, 4.1, 0.45);

    // Right ear upright to exact peak y = 34.0
    var earRGroup = new THREE.Group();
    earRGroup.position.set(2.1, 4.3, -0.3);
    earRGroup.rotation.set(-0.14, 0, -0.08);
    headGroup.add(earRGroup);

    var earROuter = new THREE.Mesh(earOuterGeo, furMat);
    earROuter.position.set(0, 5.1, 0);
    earRGroup.add(earROuter);

    var earRInner = new THREE.Mesh(earInnerGeo, pinkMat);
    earRInner.position.set(0, 4.9, 0.92);
    earRGroup.add(earRInner);

    // Left ear playfully tilted slightly outward
    var earLGroup = new THREE.Group();
    earLGroup.position.set(-2.1, 4.2, -0.3);
    earLGroup.rotation.set(-0.1, 0, 0.24);
    headGroup.add(earLGroup);

    var earLOuter = new THREE.Mesh(earOuterGeo, furMat);
    earLOuter.position.set(0, 5.1, 0);
    earLGroup.add(earLOuter);

    var earLInner = new THREE.Mesh(earInnerGeo, pinkMat);
    earLInner.position.set(0, 4.9, 0.92);
    earLGroup.add(earLInner);

    // Plump arms reaching forward to grip the kine mallet (36 * 2 = 72 tris)
    var armGeo = new THREE.SphereGeometry(1, 6, 4);
    armGeo.scale(1.45, 1.45, 3.85);

    var armL = new THREE.Mesh(armGeo, furMat);
    armL.position.set(-2.5, 13.0, 3.8);
    armL.rotation.set(-0.22, 0.58, 0.14);
    rabbit.add(armL);

    var armR = new THREE.Mesh(armGeo, furMat);
    armR.position.set(2.5, 14.0, 4.4);
    armR.rotation.set(-0.28, -0.58, -0.14);
    rabbit.add(armR);

    // ---- Wooden Kine (Mallet) raised in paws above the mochi (24 + 56 = 80 tris) ----
    var kineGroup = new THREE.Group();
    kineGroup.position.set(0, 14.8, 0.8);
    kineGroup.rotation.set(-0.34, 0, 0.06);
    group.add(kineGroup);

    var handleGeo = new THREE.CylinderGeometry(0.68, 0.76, 12.2, 6);
    handleGeo.rotateX(Math.PI / 2);
    applyShadedVertexColors(THREE, handleGeo, 0xf2cfa0, 0xd8a870, 0xb2804a);
    var handle = new THREE.Mesh(handleGeo, woodMat);
    handle.position.set(0, 0, -0.1);
    kineGroup.add(handle);

    // Rounded chunky mallet head poised cleanly above mochi (5 pts -> 56 tris)
    var malletPts = [
      new THREE.Vector2(0.01, -3.55),
      new THREE.Vector2(1.95, -3.3),
      new THREE.Vector2(2.25, 0.0),
      new THREE.Vector2(1.95, 3.3),
      new THREE.Vector2(0.01, 3.55)
    ];
    var malletGeo = new THREE.LatheGeometry(malletPts, 7);
    applyShadedVertexColors(THREE, malletGeo, 0xf0ca96, 0xcf9b62, 0xa87440);
    var malletHead = new THREE.Mesh(malletGeo, woodMat);
    malletHead.position.set(0, 0, 5.4);
    kineGroup.add(malletHead);

    // ---- Wooden Usu (Mortar) in front at +Z (5 bands * 10 segs * 2 = 100 tris) ----
    var usuPts = [
      new THREE.Vector2(5.6, 0.0),
      new THREE.Vector2(4.45, 4.4),
      new THREE.Vector2(6.35, 9.8),
      new THREE.Vector2(6.05, 11.4),
      new THREE.Vector2(4.65, 11.4),
      new THREE.Vector2(0.01, 8.8)
    ];
    var usuGeo = new THREE.LatheGeometry(usuPts, 10);
    applyShadedVertexColors(THREE, usuGeo, 0xdba46c, 0xb57542, 0x824f28);
    var usu = new THREE.Mesh(usuGeo, woodMat);
    usu.position.set(0, 0, 6.4);
    group.add(usu);

    // ---- Plump White Mochi resting inside the Usu (42 tris) ----
    var mochiGeo = new THREE.SphereGeometry(1, 7, 4);
    mochiGeo.scale(4.65, 2.35, 4.65);
    var mochi = new THREE.Mesh(mochiGeo, mochiMat);
    mochi.position.set(0, 10.6, 6.4);
    group.add(mochi);

    return group;
  };

  // ============================================================================
  // 5. moon_palace — Moon Palace (W 120 x D 80 x H 110, front +Z, <= 2600 tris)
  // ============================================================================
  window.MODELS.moon_palace = function (THREE) {
    var group = new THREE.Group();
    var tex = getTextures(THREE);

    // 6 materials exact
    var roofMat = new THREE.MeshPhongMaterial({
      color: 0xf4cc62,
      map: tex.roof,
      shininess: 46,
      specular: 0x463818
    });
    var wallMat = new THREE.MeshPhongMaterial({
      color: 0xf0ede4,
      shininess: 14,
      specular: 0x222224
    });
    var vermilionMat = new THREE.MeshPhongMaterial({
      color: 0xd14640,
      shininess: 26,
      specular: 0x3a1c1a
    });
    var goldMat = new THREE.MeshPhongMaterial({
      color: 0xe8ba4a,
      shininess: 54,
      specular: 0x4a3c1a
    });
    var windowMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      map: tex.window
    });
    var cloudMat = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      vertexColors: true,
      shininess: 16,
      specular: 0x262c3a
    });

    // ---- 1. Fluffy Cloud Pedestal (y = 0..14, Width 120 x Depth 80) ----
    var cloudBaseGeo = new THREE.CylinderGeometry(44, 48, 12.5, 12);
    cloudBaseGeo.scale(1.04, 1.0, 0.56);
    cloudBaseGeo.translate(0, 6.25, 0);
    applyShadedVertexColors(THREE, cloudBaseGeo, 0xf7f9ff, 0xd8e2f6, 0xa8bae2);
    group.add(new THREE.Mesh(cloudBaseGeo, cloudMat));

    // 11 plump perimeter cloud puffs grounded cleanly at y = 0 (36 * 11 = 396 tris)
    var puffBaseGeo = new THREE.SphereGeometry(1, 6, 4);
    applyShadedVertexColors(THREE, puffBaseGeo, 0xf8faff, 0xdbe5f8, 0xaabbe4);
    var puffs = [
      { x: -46, z:  16, rx: 14.0, ry: 7.4, rz: 12.5 },
      { x: -47, z: -15, rx: 13.0, ry: 7.0, rz: 12.0 },
      { x: -48, z:   0, rx: 12.0, ry: 7.2, rz: 12.0 },
      { x:  46, z:  16, rx: 14.0, ry: 7.4, rz: 12.5 },
      { x:  47, z: -15, rx: 13.0, ry: 7.0, rz: 12.0 },
      { x:  48, z:   0, rx: 12.0, ry: 7.2, rz: 12.0 },
      { x: -24, z:  28, rx: 15.0, ry: 6.8, rz: 12.0 },
      { x:  24, z:  28, rx: 15.0, ry: 6.8, rz: 12.0 },
      { x: -22, z: -28, rx: 15.5, ry: 7.2, rz: 12.0 },
      { x:  22, z: -28, rx: 15.5, ry: 7.2, rz: 12.0 },
      { x:   0, z: -30, rx: 16.0, ry: 7.6, rz: 10.0 }
    ];
    for (var pi = 0; pi < puffs.length; pi++) {
      var pf = puffs[pi];
      var puff = new THREE.Mesh(puffBaseGeo, cloudMat);
      puff.scale.set(pf.rx, pf.ry, pf.rz);
      puff.position.set(pf.x, pf.ry, pf.z);
      group.add(puff);
    }

    // ---- 2. Palace Plinth, Ceremonial Front Stairs & Veranda Railings ----
    var plinthGeo = createRoundedBlockGeo(THREE, 86, 4.5, 48, 3.2, 0.55);
    var plinth = new THREE.Mesh(plinthGeo, wallMat);
    plinth.position.set(0, 12.5, 0);
    group.add(plinth);

    // Front ceremonial stairs descending from plinth (+Z) to ground y = 0
    for (var st = 0; st < 3; st++) {
      var stepW = 16 + st * 2.2;
      var stepH = 12.5 - st * 4.0;
      var stepD = 5.2;
      var step = new THREE.Mesh(new THREE.BoxGeometry(stepW, stepH, stepD), wallMat);
      step.position.set(0, stepH * 0.5, 25.2 + st * 4.4);
      group.add(step);
    }
    // Golden stair balustrades
    var balGeo = new THREE.BoxGeometry(1.4, 2.2, 16.5);
    for (var bs = -1; bs <= 1; bs += 2) {
      var bal = new THREE.Mesh(balGeo, goldMat);
      bal.position.set(bs * 9.8, 7.6, 30.2);
      bal.rotation.x = 0.66;
      group.add(bal);
    }

    // Helper for veranda railings around a rectangular perimeter
    function addRailingRing(yBase, w, d, frontGap) {
      var railH = 1.1;
      var postH = 3.6;
      var railY = yBase + postH - 0.55;
      var hw = w * 0.5;
      var hd = d * 0.5;

      // Back, Left, Right rails
      var backRail = new THREE.Mesh(new THREE.BoxGeometry(w, railH, 0.9), vermilionMat);
      backRail.position.set(0, railY, -hd);
      group.add(backRail);

      var sideRailGeo = new THREE.BoxGeometry(0.9, railH, d);
      var leftRail = new THREE.Mesh(sideRailGeo, vermilionMat);
      leftRail.position.set(-hw, railY, 0);
      group.add(leftRail);

      var rightRail = new THREE.Mesh(sideRailGeo, vermilionMat);
      rightRail.position.set(hw, railY, 0);
      group.add(rightRail);

      // Front rail (optional center opening for entrance stairs)
      if (frontGap > 0) {
        var segW = (w - frontGap) * 0.5;
        var fGeo = new THREE.BoxGeometry(segW, railH, 0.9);
        var fL = new THREE.Mesh(fGeo, vermilionMat);
        fL.position.set(-(frontGap * 0.5 + segW * 0.5), railY, hd);
        group.add(fL);
        var fR = new THREE.Mesh(fGeo, vermilionMat);
        fR.position.set(frontGap * 0.5 + segW * 0.5, railY, hd);
        group.add(fR);
      } else {
        var fFull = new THREE.Mesh(new THREE.BoxGeometry(w, railH, 0.9), vermilionMat);
        fFull.position.set(0, railY, hd);
        group.add(fFull);
      }

      // 4 Golden corner posts
      var postGeo = new THREE.BoxGeometry(1.4, postH + 0.6, 1.4);
      var corners = [[-hw, -hd], [hw, -hd], [-hw, hd], [hw, hd]];
      for (var c = 0; c < 4; c++) {
        var post = new THREE.Mesh(postGeo, goldMat);
        post.position.set(corners[c][0], yBase + (postH + 0.6) * 0.5, corners[c][1]);
        group.add(post);
      }
    }

    addRailingRing(17.0, 82, 44, 18);

    // Helper for 4 vermilion corner pillars around a pavilion
    function addCornerPillars(cx, yBase, h, spanX, spanZ, rad) {
      var pGeo = new THREE.CylinderGeometry(rad, rad * 1.08, h, 6, 1, true);
      var hx = spanX * 0.5;
      var hz = spanZ * 0.5;
      var coords = [[-hx, -hz], [hx, -hz], [-hx, hz], [hx, hz]];
      for (var i = 0; i < 4; i++) {
        var p = new THREE.Mesh(pGeo, vermilionMat);
        p.position.set(cx + coords[i][0], yBase + h * 0.5, coords[i][1]);
        group.add(p);
      }
    }

    // Helper to place a glowing aqua-cyan lattice window panel (offset >= 0.35 from wall)
    function addWindow(w, h, x, y, z, rotY) {
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), windowMat);
      mesh.position.set(x, y, z);
      mesh.rotation.y = rotY;
      group.add(mesh);
    }

    // ---- 3. Tier 1: Main Hall + Symmetric East/West Wing Pavilions (y = 17..37) ----
    var t1Wall = new THREE.Mesh(createRoundedBlockGeo(THREE, 46, 20, 32, 2.0, false), wallMat);
    t1Wall.position.set(0, 17.0, 0);
    group.add(t1Wall);
    addCornerPillars(0, 17.0, 20.0, 46.2, 32.2, 1.45);

    // Gold decorative eaves frieze band on Tier 1
    var t1Band = new THREE.Mesh(new THREE.BoxGeometry(47.2, 1.4, 33.2), goldMat);
    t1Band.position.set(0, 35.2, 0);
    group.add(t1Band);

    // Tier 1 glowing windows (front +Z, back -Z, sides +-X)
    addWindow(9.2, 11.5, 0, 24.5, 16.4, 0);           // Grand central entrance glow
    addWindow(7.5, 8.2, -13.5, 26.5, 16.4, 0);        // Front left
    addWindow(7.5, 8.2,  13.5, 26.5, 16.4, 0);        // Front right
    addWindow(9.0, 9.0, 0, 26.5, -16.4, Math.PI);     // Back center
    addWindow(7.5, 8.2, -13.5, 26.5, -16.4, Math.PI); // Back left
    addWindow(7.5, 8.2,  13.5, 26.5, -16.4, Math.PI); // Back right

    // Symmetric Side Wing Pavilions (East -X & West +X) + Connecting Corridors
    var wingWallGeo = createRoundedBlockGeo(THREE, 20, 17.5, 22, 1.6, false);
    var corrGeo = new THREE.BoxGeometry(10, 13.5, 14);
    var wingRoofGeo = createCurvedPagodaRoofGeo(THREE, {
      baseW: 32, baseD: 34, topW: 4.5, topD: 5.5,
      height: 14.5, droop: 0.16, cornerLift: 3.4, thickness: 1.4, uSegs: 4, vSegs: 2, tileScale: 0.055
    });
    var corrRoofGeo = new THREE.CylinderGeometry(0.1, 10.5, 5.2, 4);
    corrRoofGeo.rotateY(Math.PI / 4);
    corrRoofGeo.scale(1.0, 1.0, 1.35);

    for (var side = -1; side <= 1; side += 2) {
      var wx = side * 36;
      var wMesh = new THREE.Mesh(wingWallGeo, wallMat);
      wMesh.position.set(wx, 17.0, 0);
      group.add(wMesh);
      addCornerPillars(wx, 17.0, 17.5, 20.2, 22.2, 1.15);

      // Connecting corridor
      var corr = new THREE.Mesh(corrGeo, wallMat);
      corr.position.set(side * 25, 17.0 + 6.75, 0);
      group.add(corr);

      var cRoof = new THREE.Mesh(corrRoofGeo, roofMat);
      cRoof.position.set(side * 25, 32.8, 0);
      group.add(cRoof);

      // Wing glowing windows on front, back, and outer side
      addWindow(7.4, 7.6, wx, 25.5,  11.4, 0);
      addWindow(7.4, 7.6, wx, 25.5, -11.4, Math.PI);
      addWindow(7.8, 7.6, wx + side * 10.4, 25.5, 0, side > 0 ? Math.PI / 2 : -Math.PI / 2);

      // Wing upturned golden roof
      var wRoof = new THREE.Mesh(wingRoofGeo, roofMat);
      wRoof.position.set(wx, 34.0, 0);
      group.add(wRoof);

      // Wing roof finial jewel
      var wfBase = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 2.2, 2.0, 6), goldMat);
      wfBase.position.set(wx, 49.4, 0);
      group.add(wfBase);
      var wfOrb = new THREE.Mesh(new THREE.OctahedronGeometry(1.65, 0), goldMat);
      wfOrb.position.set(wx, 51.6, 0);
      group.add(wfOrb);
    }

    // Main Tier 1 Grand Upturned Golden Roof (y = 35.8..52.5)
    var t1RoofGeo = createCurvedPagodaRoofGeo(THREE, {
      baseW: 68, baseD: 50, topW: 36, topD: 24,
      height: 16.5, droop: 0.17, cornerLift: 4.4, thickness: 1.8, uSegs: 4, vSegs: 3, tileScale: 0.045
    });
    var t1Roof = new THREE.Mesh(t1RoofGeo, roofMat);
    t1Roof.position.set(0, 35.8, 0);
    group.add(t1Roof);

    // Front Entrance Portico Mini-Roof (+Z)
    var porchRoofGeo = createCurvedPagodaRoofGeo(THREE, {
      baseW: 20, baseD: 12, topW: 10, topD: 4,
      height: 5.5, droop: 0.14, cornerLift: 1.6, thickness: 1.0, uSegs: 2, vSegs: 2, tileScale: 0.06
    });
    var porchRoof = new THREE.Mesh(porchRoofGeo, roofMat);
    porchRoof.position.set(0, 31.8, 18.0);
    group.add(porchRoof);

    // ---- 4. Tier 2: Celestial Gallery (y = 51.5..68.0) ----
    addRailingRing(51.8, 40, 29, 0);

    var t2Wall = new THREE.Mesh(createRoundedBlockGeo(THREE, 33, 16.5, 24, 1.8, false), wallMat);
    t2Wall.position.set(0, 51.5, 0);
    group.add(t2Wall);
    addCornerPillars(0, 51.5, 16.5, 33.2, 24.2, 1.2);

    var t2Band = new THREE.Mesh(new THREE.BoxGeometry(34.2, 1.2, 25.2), goldMat);
    t2Band.position.set(0, 66.8, 0);
    group.add(t2Band);

    // Tier 2 glowing windows on all 4 sides
    addWindow(7.2, 7.6, -7.2, 59.8,  12.4, 0);
    addWindow(7.2, 7.6,  7.2, 59.8,  12.4, 0);
    addWindow(7.2, 7.6, -7.2, 59.8, -12.4, Math.PI);
    addWindow(7.2, 7.6,  7.2, 59.8, -12.4, Math.PI);
    addWindow(8.4, 7.6, -16.9, 59.8, 0, -Math.PI / 2);
    addWindow(8.4, 7.6,  16.9, 59.8, 0,  Math.PI / 2);

    // Tier 2 Upturned Golden Roof (y = 66.8..81.5)
    var t2RoofGeo = createCurvedPagodaRoofGeo(THREE, {
      baseW: 54, baseD: 40, topW: 22, topD: 16,
      height: 14.5, droop: 0.17, cornerLift: 4.0, thickness: 1.6, uSegs: 4, vSegs: 3, tileScale: 0.048
    });
    var t2Roof = new THREE.Mesh(t2RoofGeo, roofMat);
    t2Roof.position.set(0, 66.8, 0);
    group.add(t2Roof);

    // ---- 5. Tier 3: Top Moon-Viewing Belvedere & Golden Spire (y = 80.5..110.0) ----
    var t3Wall = new THREE.Mesh(createRoundedBlockGeo(THREE, 20, 12.0, 16, 1.4, false), wallMat);
    t3Wall.position.set(0, 80.5, 0);
    group.add(t3Wall);
    addCornerPillars(0, 80.5, 12.0, 20.2, 16.2, 0.95);

    // Tier 3 glowing windows on all 4 sides
    addWindow(7.8, 6.4, 0, 86.4,  8.4, 0);
    addWindow(7.8, 6.4, 0, 86.4, -8.4, Math.PI);
    addWindow(6.4, 6.4, -10.4, 86.4, 0, -Math.PI / 2);
    addWindow(6.4, 6.4,  10.4, 86.4, 0,  Math.PI / 2);

    // Tier 3 Crown Upturned Golden Roof (y = 91.2..102.2)
    var t3RoofGeo = createCurvedPagodaRoofGeo(THREE, {
      baseW: 36, baseD: 29, topW: 7.5, topD: 3.5,
      height: 11.2, droop: 0.16, cornerLift: 3.6, thickness: 1.4, uSegs: 4, vSegs: 3, tileScale: 0.055
    });
    var t3Roof = new THREE.Mesh(t3RoofGeo, roofMat);
    t3Roof.position.set(0, 91.2, 0);
    group.add(t3Roof);

    // Golden Roof Ridge Beam + Upturned Shibi Ends
    var ridgeBeam = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.6, 2.2), goldMat);
    ridgeBeam.position.set(0, 102.8, 0);
    group.add(ridgeBeam);

    var shibiGeo = new THREE.BoxGeometry(1.6, 3.0, 2.0);
    for (var sh = -1; sh <= 1; sh += 2) {
      var shibi = new THREE.Mesh(shibiGeo, goldMat);
      shibi.position.set(sh * 4.5, 104.2, 0);
      shibi.rotation.z = -sh * 0.24;
      group.add(shibi);
    }

    // Celestial Pagoda Finial Spire (Sohrin / Hoju) reaching exact height y = 110.0
    var spireBase = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3.0, 2.2, 8), goldMat);
    spireBase.position.set(0, 104.2, 0);
    group.add(spireBase);

    var spireRod = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.85, 4.6, 6), goldMat);
    spireRod.position.set(0, 107.0, 0);
    group.add(spireRod);

    var ringGeo = new THREE.CylinderGeometry(1.45, 1.45, 0.45, 6);
    var ring1 = new THREE.Mesh(ringGeo, goldMat);
    ring1.position.set(0, 106.0, 0);
    group.add(ring1);
    var ring2 = new THREE.Mesh(ringGeo, goldMat);
    ring2.scale.set(0.82, 1.0, 0.82);
    ring2.position.set(0, 107.3, 0);
    group.add(ring2);

    var finialJewel = new THREE.Mesh(new THREE.SphereGeometry(1.25, 6, 4), goldMat);
    finialJewel.scale.set(1.0, 1.2, 1.0);
    finialJewel.position.set(0, 108.5, 0); // top at 108.5 + 1.5 = 110.0
    group.add(finialJewel);

    return group;
  };

  // ============================================================================
  // 6. moon_crystal — Glowing Pale-Blue Crystal Cluster (Height 40, <= 300 tris)
  // ============================================================================
  window.MODELS.moon_crystal = function (THREE) {
    var group = new THREE.Group();
    var tex = getTextures(THREE);

    // 3 materials
    var crystalMainMat = new THREE.MeshPhongMaterial({
      color: 0x76d6ff,
      emissive: 0x2c7ea8,
      emissiveIntensity: 0.46,
      shininess: 58,
      specular: 0x425666,
      flatShading: true
    });
    var crystalPaleMat = new THREE.MeshPhongMaterial({
      color: 0xb6eeff,
      emissive: 0x4aa8d6,
      emissiveIntensity: 0.56,
      shininess: 60,
      specular: 0x485c6a,
      flatShading: true
    });
    var baseRockMat = new THREE.MeshPhongMaterial({
      color: 0xb8c8e2,
      map: tex.rock,
      vertexColors: true,
      shininess: 16,
      specular: 0x263246
    });

    // Grounded lunar rock cluster bed at y = 0 (42 tris)
    var bedGeo = createLunarRockGeo(THREE, 12.8, 5.4, 11.8, 7, 4, 808, {
      rugged: 0.16,
      flatTop: 0.35,
      topTaper: 0.84,
      uvScale: 0.055
    });
    group.add(new THREE.Mesh(bedGeo, baseRockMat));

    // Crystal cluster definitions (total = 24*3 + 20*7 = 212 tris; +42 bed = 254 <= 300 tris)
    var shards = [
      // Hero central crystal reaching exact height 40.0
      { r: 4.3, h: 39.3, tip: 8.8, s: 6, x:  0.0, y: 0.8, z:  0.0, rx:  0.05, rz: -0.06, ry: 0.2, pale: true,  tx:  0.3, tz: -0.2 },
      // Tall flanking crystals
      { r: 3.4, h: 28.5, tip: 6.8, s: 6, x: -4.2, y: 1.6, z:  2.2, rx:  0.22, rz:  0.28, ry: 0.9, pale: false, tx: -0.2, tz:  0.2 },
      { r: 3.2, h: 25.5, tip: 6.2, s: 6, x:  4.5, y: 1.6, z: -2.0, rx: -0.24, rz: -0.30, ry: 1.8, pale: false, tx:  0.2, tz: -0.2 },
      // Medium radiating crystals covering all 4 directions
      { r: 2.6, h: 19.5, tip: 5.0, s: 5, x:  3.6, y: 1.8, z:  4.4, rx:  0.36, rz: -0.28, ry: 0.5, pale: true,  tx:  0.1, tz:  0.1 },
      { r: 2.5, h: 18.0, tip: 4.6, s: 5, x: -4.8, y: 1.8, z: -4.0, rx: -0.34, rz:  0.34, ry: 2.4, pale: true,  tx: -0.1, tz: -0.1 },
      { r: 2.3, h: 16.0, tip: 4.2, s: 5, x: -6.2, y: 1.8, z:  0.8, rx:  0.10, rz:  0.50, ry: 1.3, pale: false, tx:  0.0, tz:  0.0 },
      { r: 2.3, h: 15.2, tip: 4.0, s: 5, x:  6.0, y: 1.8, z:  1.2, rx:  0.14, rz: -0.48, ry: 2.9, pale: false, tx:  0.0, tz:  0.0 },
      // Small accent shards around perimeter
      { r: 1.8, h: 11.2, tip: 3.2, s: 5, x:  0.4, y: 1.5, z:  6.4, rx:  0.58, rz:  0.06, ry: 0.4, pale: false, tx:  0.0, tz:  0.0 },
      { r: 1.8, h: 10.6, tip: 3.0, s: 5, x: -0.8, y: 1.5, z: -6.2, rx: -0.56, rz: -0.08, ry: 1.7, pale: false, tx:  0.0, tz:  0.0 },
      { r: 1.6, h:  8.8, tip: 2.6, s: 5, x:  4.2, y: 1.5, z: -5.4, rx: -0.52, rz: -0.42, ry: 2.1, pale: true,  tx:  0.0, tz:  0.0 }
    ];

    for (var i = 0; i < shards.length; i++) {
      var sh = shards[i];
      var geo = createCrystalShardGeo(THREE, sh.r, sh.h, sh.tip, sh.s, sh.tx, sh.tz);
      var mesh = new THREE.Mesh(geo, sh.pale ? crystalPaleMat : crystalMainMat);
      mesh.position.set(sh.x, sh.y, sh.z);
      mesh.rotation.set(sh.rx, sh.ry, sh.rz);
      group.add(mesh);
    }

    return group;
  };
})();
