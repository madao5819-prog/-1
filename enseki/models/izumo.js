(function () {
  'use strict';

  window.MODELS = window.MODELS || {};

  // =========================================================================
  // Deterministic PRNG & Shared Procedural Textures (3 x 512x512 max)
  // =========================================================================

  function createRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  var sharedTextures = null;

  function makeStoneTexture(THREE) {
    var size = 512;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rand = createRng(104729);

    ctx.fillStyle = '#e2dfd8';
    ctx.fillRect(0, 0, size, size);

    // Soft seamless blotches for granite & foliage mottling
    var i, x, y, r, v, alpha;
    for (i = 0; i < 260; i++) {
      x = rand() * size;
      y = rand() * size;
      r = 14 + rand() * 44;
      v = rand() > 0.5 ? 242 : 196;
      alpha = 0.08 + rand() * 0.1;
      ctx.fillStyle = 'rgba(' + v + ',' + (v - 2) + ',' + (v - 6) + ',' + alpha.toFixed(3) + ')';
      // Wrap at edges for seamless tiling
      var ox, oy;
      for (ox = -1; ox <= 1; ox++) {
        for (oy = -1; oy <= 1; oy++) {
          var cx = x + ox * size;
          var cy = y + oy * size;
          if (cx + r >= 0 && cx - r <= size && cy + r >= 0 && cy - r <= size) {
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // Fine mineral flecks & subtle stone chiseling
    for (i = 0; i < 2400; i++) {
      x = rand() * size;
      y = rand() * size;
      var w = 1.5 + rand() * 4.5;
      var h = 1.0 + rand() * 2.5;
      var shade = rand();
      if (shade < 0.45) {
        ctx.fillStyle = 'rgba(135,132,125,0.22)';
      } else if (shade < 0.8) {
        ctx.fillStyle = 'rgba(250,248,242,0.28)';
      } else {
        ctx.fillStyle = 'rgba(110,108,102,0.25)';
      }
      ctx.fillRect(x, y, w, h);
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeFiberTexture(THREE) {
    var size = 512;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rand = createRng(224737);

    ctx.fillStyle = '#ddd7ce';
    ctx.fillRect(0, 0, size, size);

    // Layered horizontal bark/thatch courses
    var rows = 16;
    var rowH = size / rows;
    var r, i;
    for (r = 0; r < rows; r++) {
      var y0 = r * rowH;
      var grad = ctx.createLinearGradient(0, y0, 0, y0 + rowH);
      grad.addColorStop(0.0, 'rgba(250,246,240,0.22)');
      grad.addColorStop(0.72, 'rgba(215,208,198,0.05)');
      grad.addColorStop(0.92, 'rgba(128,118,108,0.28)');
      grad.addColorStop(1.0, 'rgba(112,102,92,0.34)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, y0, size, rowH);
    }

    // Fine organic horizontal fibers (thatch, bark, straw)
    for (i = 0; i < 1800; i++) {
      var fx = rand() * size;
      var fy = rand() * size;
      var fw = 16 + rand() * 72;
      var fh = 1 + rand() * 2.2;
      var bright = rand() > 0.48;
      ctx.fillStyle = bright
        ? 'rgba(252,248,242,0.20)'
        : 'rgba(122,112,100,0.20)';
      ctx.fillRect(fx, fy, fw, fh);
      if (fx + fw > size) {
        ctx.fillRect(fx - size, fy, fw, fh);
      }
    }

    // Subtle vertical overlap joints for shingle/tile feel
    for (r = 0; r < rows; r++) {
      var offset = (r % 2) * 32;
      for (i = 0; i < 8; i++) {
        var jx = (i * 64 + offset + Math.floor(rand() * 8)) % size;
        ctx.fillStyle = 'rgba(115,105,96,0.16)';
        ctx.fillRect(jx, r * rowH, 2, rowH);
      }
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeShrineWallTexture(THREE) {
    var size = 512;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');
    var rand = createRng(350377);

    // Base crisp warm shikkui plaster
    ctx.fillStyle = '#f5f1e8';
    ctx.fillRect(0, 0, size, size);

    // Subtle plaster variation (keep pure clean zone around x=80..176, y=250..360 for white shide!)
    var i;
    for (i = 0; i < 320; i++) {
      var px = rand() * size;
      var py = rand() * size;
      if (px > 70 && px < 185 && py > 240 && py < 370) continue;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,253,248,0.35)' : 'rgba(232,224,210,0.22)';
      ctx.fillRect(px, py, 8 + rand() * 24, 4 + rand() * 14);
    }

    // Top eaves shadow & hinoki bracket band (y = 0..112)
    var eavesGrad = ctx.createLinearGradient(0, 0, 0, 128);
    eavesGrad.addColorStop(0.0, 'rgba(90,65,45,0.42)');
    eavesGrad.addColorStop(0.65, 'rgba(115,86,62,0.16)');
    eavesGrad.addColorStop(1.0, 'rgba(115,86,62,0.0)');
    ctx.fillStyle = eavesGrad;
    ctx.fillRect(0, 0, size, 128);

    // Top horizontal wooden header beams
    ctx.fillStyle = '#a87d4e';
    ctx.fillRect(0, 0, size, 28);
    ctx.fillStyle = '#c49862';
    ctx.fillRect(0, 28, size, 12);
    ctx.fillStyle = '#8b633c';
    ctx.fillRect(0, 40, size, 5);

    // Decorative rafter ends (taruki) along top frieze
    for (i = 0; i < 16; i++) {
      var rx = i * 32 + 9;
      ctx.fillStyle = '#8f6740';
      ctx.fillRect(rx, 46, 14, 30);
      ctx.fillStyle = '#d4aa72';
      ctx.fillRect(rx + 2, 48, 10, 24);
    }

    // Upper tie beam (nageshi)
    ctx.fillStyle = '#b98d58';
    ctx.fillRect(0, 96, size, 26);
    ctx.fillStyle = '#875f38';
    ctx.fillRect(0, 96, size, 4);
    ctx.fillRect(0, 120, size, 5);

    // Lower timber wainscot (koshikabe, y = 394..512)
    ctx.fillStyle = '#be935e';
    ctx.fillRect(0, 394, size, 118);
    for (i = 0; i < 32; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(128,92,55,0.22)' : 'rgba(240,214,172,0.16)';
      ctx.fillRect(i * 16, 408, 15, 104);
    }
    ctx.fillStyle = '#8c643c';
    ctx.fillRect(0, 392, size, 16);
    ctx.fillStyle = '#d4aa72';
    ctx.fillRect(0, 396, size, 5);

    // Three vertical timber pillars (left, center, right)
    var pillarXs = [0, 244, 488];
    var p;
    for (p = 0; p < pillarXs.length; p++) {
      var x0 = pillarXs[p];
      ctx.fillStyle = '#b48752';
      ctx.fillRect(x0, 28, 24, 484);
      ctx.fillStyle = '#d2a76f';
      ctx.fillRect(x0 + 4, 28, 6, 484);
      ctx.fillStyle = '#845d36';
      ctx.fillRect(x0 + 20, 28, 4, 484);
    }

    // Traditional wooden koshi lattice panel in right bay (x = 296..456, y = 148..356)
    // and subtle decorative lattice window in upper left bay (x = 58..214, y = 144..228)
    function drawLattice(lx, ly, lw, lh, cols, rows) {
      ctx.fillStyle = '#5c412c';
      ctx.fillRect(lx, ly, lw, lh);
      // Warm glowing paper-screen depth
      var g = ctx.createLinearGradient(lx, ly, lx, ly + lh);
      g.addColorStop(0, '#78563a');
      g.addColorStop(1, '#9a714c');
      ctx.fillStyle = g;
      ctx.fillRect(lx + 6, ly + 6, lw - 12, lh - 12);

      // Vertical & horizontal wooden slats
      ctx.fillStyle = '#c89e68';
      var c, r;
      for (c = 1; c < cols; c++) {
        ctx.fillRect(lx + (lw * c) / cols - 2, ly + 4, 4, lh - 8);
      }
      for (r = 1; r < rows; r++) {
        ctx.fillRect(lx + 4, ly + (lh * r) / rows - 2, lw - 8, 4);
      }
      // Outer frame
      ctx.strokeStyle = '#8c633b';
      ctx.lineWidth = 8;
      ctx.strokeRect(lx + 4, ly + 4, lw - 8, lh - 8);
    }

    drawLattice(296, 150, 160, 206, 8, 6);
    drawLattice(56, 148, 160, 76, 8, 3);

    // Gold decorative nail covers (kugikakushi) on the nageshi tie beam
    var studs = [12, 134, 256, 378, 500];
    for (i = 0; i < studs.length; i++) {
      ctx.fillStyle = '#e5b84c';
      ctx.beginPath();
      ctx.arc(studs[i], 109, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a67b24';
      ctx.beginPath();
      ctx.arc(studs[i], 109, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function getTextures(THREE) {
    if (!sharedTextures) {
      sharedTextures = {
        stone: makeStoneTexture(THREE),
        fiber: makeFiberTexture(THREE),
        shrineWall: makeShrineWallTexture(THREE)
      };
    }
    return sharedTextures;
  }

  // =========================================================================
  // Shared Geometry Utilities (guaranteed outward normals, zero NaN)
  // =========================================================================

  function transformUVs(geom, su, sv, rotRad, ou, ov) {
    var uv = geom.attributes.uv;
    if (!uv) return geom;
    var cos = Math.cos(rotRad || 0);
    var sin = Math.sin(rotRad || 0);
    var offU = ou || 0;
    var offV = ov || 0;
    for (var i = 0; i < uv.count; i++) {
      var u = uv.getX(i) * su;
      var v = uv.getY(i) * sv;
      uv.setXY(i, u * cos - v * sin + offU, u * sin + v * cos + offV);
    }
    uv.needsUpdate = true;
    return geom;
  }

  // Build an 8-vertex chamfered rounded rectangle in XZ plane (CCW from +Y)
  function roundedRectRing(w, d, y, r) {
    var hw = w * 0.5;
    var hd = d * 0.5;
    var cr = Math.min(r, hw * 0.45, hd * 0.45);
    return [
      [hw, y, hd - cr],
      [hw, y, -hd + cr],
      [hw - cr, y, -hd],
      [-hw + cr, y, -hd],
      [-hw, y, -hd + cr],
      [-hw, y, hd - cr],
      [-hw + cr, y, hd],
      [hw - cr, y, hd]
    ];
  }

  // Loft a closed stack of rings (each ring: array of [x, y, z] CCW from +Y)
  // Rings go bottom-to-top so side faces point outward.
  function buildLoft(THREE, rings, capBottom, capTop, uvScaleU, uvScaleV) {
    var numRings = rings.length;
    var n = rings[0].length;
    var su = uvScaleU || 1;
    var sv = uvScaleV || 1;

    var positions = [];
    var uvs = [];
    var indices = [];

    var i, j;
    // Precompute ring arc-lengths for clean UVs
    var ringU = [];
    var totalLen = 0;
    ringU.push(0);
    for (j = 0; j < n; j++) {
      var p0 = rings[0][j];
      var p1 = rings[0][(j + 1) % n];
      var dx = p1[0] - p0[0];
      var dy = p1[1] - p0[1];
      var dz = p1[2] - p0[2];
      totalLen += Math.sqrt(dx * dx + dy * dy + dz * dz);
      ringU.push(totalLen);
    }
    if (totalLen < 1e-6) totalLen = 1;

    for (i = 0; i < numRings; i++) {
      var vCoord = (i / Math.max(1, numRings - 1)) * sv;
      for (j = 0; j <= n; j++) {
        var pt = rings[i][j % n];
        positions.push(pt[0], pt[1], pt[2]);
        uvs.push((ringU[j] / totalLen) * su, vCoord);
      }
    }

    var stride = n + 1;
    for (i = 0; i < numRings - 1; i++) {
      for (j = 0; j < n; j++) {
        var a = i * stride + j;
        var b = i * stride + j + 1;
        var c = (i + 1) * stride + j + 1;
        var d = (i + 1) * stride + j;
        indices.push(a, b, c, a, c, d);
      }
    }

    if (capBottom) {
      var cx = 0, cy = 0, cz = 0;
      for (j = 0; j < n; j++) {
        cx += rings[0][j][0];
        cy += rings[0][j][1];
        cz += rings[0][j][2];
      }
      cx /= n; cy /= n; cz /= n;
      var centerIdx = positions.length / 3;
      positions.push(cx, cy, cz);
      uvs.push(0.5, 0.5);
      var baseStart = positions.length / 3;
      for (j = 0; j < n; j++) {
        var bp = rings[0][j];
        positions.push(bp[0], bp[1], bp[2]);
        uvs.push(0.5 + (bp[0] - cx) * 0.05, 0.5 + (bp[2] - cz) * 0.05);
      }
      for (j = 0; j < n; j++) {
        indices.push(centerIdx, baseStart + ((j + 1) % n), baseStart + j);
      }
    }

    if (capTop) {
      var topRing = rings[numRings - 1];
      var tx = 0, ty = 0, tz = 0;
      for (j = 0; j < n; j++) {
        tx += topRing[j][0];
        ty += topRing[j][1];
        tz += topRing[j][2];
      }
      tx /= n; ty /= n; tz /= n;
      var topCenter = positions.length / 3;
      positions.push(tx, ty, tz);
      uvs.push(0.5, 0.5);
      var topStart = positions.length / 3;
      for (j = 0; j < n; j++) {
        var tp = topRing[j];
        positions.push(tp[0], tp[1], tp[2]);
        uvs.push(0.5 + (tp[0] - tx) * 0.05, 0.5 + (tp[2] - tz) * 0.05);
      }
      for (j = 0; j < n; j++) {
        indices.push(topCenter, topStart + j, topStart + ((j + 1) % n));
      }
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Chamfered & beveled rounded box centered at (0, h/2, 0), resting on y=0 (64 tris)
  function createBevelBox(THREE, w, h, d, r, bevelH, uvU, uvV) {
    var bh = Math.min(bevelH || r * 0.5, h * 0.28);
    var br = Math.min(r, w * 0.22, d * 0.22);
    var rings = [
      roundedRectRing(w - bh * 1.4, d - bh * 1.4, 0, Math.max(0.15, br * 0.7)),
      roundedRectRing(w, d, bh, br),
      roundedRectRing(w, d, h - bh, br),
      roundedRectRing(w - bh * 1.4, d - bh * 1.4, h, Math.max(0.15, br * 0.7))
    ];
    return buildLoft(THREE, rings, true, true, uvU || 1, uvV || 1);
  }

  // Compact chamfered block resting on y=0 (32 tris) for trim accents
  function createChamferBlock(THREE, w, h, d, r, uvU, uvV) {
    var br = Math.min(r, w * 0.22, d * 0.22);
    var rings = [
      roundedRectRing(w, d, 0, br),
      roundedRectRing(w, d, h, br)
    ];
    return buildLoft(THREE, rings, true, true, uvU || 1, uvV || 1);
  }

  // Watertight thick curved shell (for sweeping shrine roofs & awnings) with zero concave-cap bugs.
  // upperSlices[i][j] and lowerSlices[i][j]: i = 0..M along sweep T, j = 0..K across arch.
  // Ensure (upper[i][j+1]-upper[i][j]) x (upper[i+1][j]-upper[i][j]) points UPWARD (outward).
  function buildThickShell(THREE, upperSlices, lowerSlices, uvU, uvV) {
    var m = upperSlices.length;
    var k = upperSlices[0].length;
    var su = uvU || 1;
    var sv = uvV || 1;
    var positions = [];
    var uvs = [];
    var indices = [];

    function addQuad(a, b, c, d, ua, va, ub, vb, uc, vc, ud, vd) {
      var base = positions.length / 3;
      positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
      uvs.push(ua, va, ub, vb, uc, vc, ud, vd);
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }

    var i, j;
    for (i = 0; i < m - 1; i++) {
      var u0 = (i / (m - 1)) * su;
      var u1 = ((i + 1) / (m - 1)) * su;
      for (j = 0; j < k - 1; j++) {
        var v0 = (j / (k - 1)) * sv;
        var v1 = ((j + 1) / (k - 1)) * sv;
        // Upper roof surface (outward up)
        addQuad(
          upperSlices[i][j], upperSlices[i][j + 1], upperSlices[i + 1][j + 1], upperSlices[i + 1][j],
          u0, v0, u0, v1, u1, v1, u1, v0
        );
        // Lower underside surface (outward down)
        addQuad(
          lowerSlices[i][j], lowerSlices[i + 1][j], lowerSlices[i + 1][j + 1], lowerSlices[i][j + 1],
          u0, v0, u1, v0, u1, v1, u0, v1
        );
      }
      // Side edge j = 0 (outward right)
      addQuad(
        lowerSlices[i][0], upperSlices[i][0], upperSlices[i + 1][0], lowerSlices[i + 1][0],
        u0, 0, u0, 0.25, u1, 0.25, u1, 0
      );
      // Side edge j = k - 1 (outward left)
      addQuad(
        upperSlices[i][k - 1], lowerSlices[i][k - 1], lowerSlices[i + 1][k - 1], upperSlices[i + 1][k - 1],
        u0, 0.25, u0, 0, u1, 0, u1, 0.25
      );
    }

    // Start fascia cap (i = 0, outward -T)
    for (j = 0; j < k - 1; j++) {
      var fv0 = (j / (k - 1)) * sv;
      var fv1 = ((j + 1) / (k - 1)) * sv;
      addQuad(
        lowerSlices[0][j], lowerSlices[0][j + 1], upperSlices[0][j + 1], upperSlices[0][j],
        0, fv0, 0, fv1, 0.25, fv1, 0.25, fv0
      );
    }
    // End fascia cap (i = m - 1, outward +T)
    var last = m - 1;
    for (j = 0; j < k - 1; j++) {
      var ev0 = (j / (k - 1)) * sv;
      var ev1 = ((j + 1) / (k - 1)) * sv;
      addQuad(
        lowerSlices[last][j], upperSlices[last][j], upperSlices[last][j + 1], lowerSlices[last][j + 1],
        0, ev0, 0.25, ev0, 0.25, ev1, 0, ev1
      );
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Build swept geometry from an array of 3D closed cross-section rings.
  // Each ring[i] must go CCW around the forward sweep direction T so (b-a)x(d-a) points outward.
  function buildSweptRings(THREE, rings, capStart, capEnd, uvU, uvV) {
    var m = rings.length;
    var n = rings[0].length;
    var su = uvU || 1;
    var sv = uvV || 1;

    var positions = [];
    var uvs = [];
    var indices = [];
    var i, j;

    for (i = 0; i < m; i++) {
      var uCoord = (i / Math.max(1, m - 1)) * su;
      for (j = 0; j <= n; j++) {
        var pt = rings[i][j % n];
        positions.push(pt[0], pt[1], pt[2]);
        uvs.push(uCoord, (j / n) * sv);
      }
    }

    var stride = n + 1;
    for (i = 0; i < m - 1; i++) {
      for (j = 0; j < n; j++) {
        var a = i * stride + j;
        var b = i * stride + j + 1;
        var c = (i + 1) * stride + j + 1;
        var d = (i + 1) * stride + j;
        indices.push(a, b, c, a, c, d);
      }
    }

    function addCap(ring, flip) {
      var cx = 0, cy = 0, cz = 0;
      for (j = 0; j < n; j++) {
        cx += ring[j][0];
        cy += ring[j][1];
        cz += ring[j][2];
      }
      cx /= n; cy /= n; cz /= n;
      var cIdx = positions.length / 3;
      positions.push(cx, cy, cz);
      uvs.push(0.5, 0.5);
      var sIdx = positions.length / 3;
      for (j = 0; j < n; j++) {
        positions.push(ring[j][0], ring[j][1], ring[j][2]);
        uvs.push(0.5, 0.5);
      }
      for (j = 0; j < n; j++) {
        var jn = (j + 1) % n;
        if (flip) {
          indices.push(cIdx, sIdx + jn, sIdx + j);
        } else {
          indices.push(cIdx, sIdx + j, sIdx + jn);
        }
      }
    }

    if (capStart) addCap(rings[0], true);
    if (capEnd) addCap(rings[m - 1], false);

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Tapered organic tube along a 3D CatmullRomCurve3 using parallel transport (zero gimbal flip)
  function createTaperedTube(THREE, points, tubularSegs, radialSegs, radiusFn, capStart, capEnd, twistUV, isClosed) {
    var curve = new THREE.CatmullRomCurve3(points, !!isClosed);
    var rings = [];
    var prevU = null;

    for (var i = 0; i <= tubularSegs; i++) {
      var t = i / tubularSegs;
      var pos = curve.getPoint(t);
      var tan = curve.getTangent(t).normalize();

      var U = new THREE.Vector3();
      if (!prevU) {
        var ref = Math.abs(tan.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
        U.crossVectors(ref, tan).normalize();
      } else {
        // Parallel transport
        U.copy(prevU).addScaledVector(tan, -prevU.dot(tan));
        if (U.lengthSq() < 1e-6) {
          var alt = Math.abs(tan.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(0, 0, 1);
          U.crossVectors(alt, tan);
        }
        U.normalize();
      }
      prevU = U.clone();

      // V = T x U guarantees U x V = T (outward normals)
      var V = new THREE.Vector3().crossVectors(tan, U).normalize();

      var rad = Math.max(0.05, radiusFn(t));
      var ring = [];
      for (var j = 0; j < radialSegs; j++) {
        var a = (j / radialSegs) * Math.PI * 2;
        var ca = Math.cos(a) * rad;
        var sa = Math.sin(a) * rad;
        ring.push([
          pos.x + U.x * ca + V.x * sa,
          pos.y + U.y * ca + V.y * sa,
          pos.z + U.z * ca + V.z * sa
        ]);
      }
      rings.push(ring);
    }

    var geom = buildSweptRings(THREE, rings, capStart, capEnd, 2.0, 1.5);
    if (twistUV) {
      transformUVs(geom, 1.4, 1.4, twistUV, 0, 0);
    }
    return geom;
  }

  // Sculpted Lathe from [radius, y] pairs (bottom to top, never zero-length segments)
  function createLathe(THREE, profile, segs, uvU, uvV) {
    var pts = [];
    for (var i = 0; i < profile.length; i++) {
      pts.push(new THREE.Vector2(Math.max(0.001, profile[i][0]), profile[i][1]));
    }
    var geom = new THREE.LatheGeometry(pts, segs);
    if (uvU || uvV) {
      transformUVs(geom, uvU || 1, uvV || 1, 0, 0, 0);
    }
    geom.computeVertexNormals();
    return geom;
  }

  // Crisp 3D folded Japanese white paper shide (zigzag streamer), DoubleSide-ready, ~10 tris!
  function createShideGeometry(THREE, width, height, uvConst) {
    var w = width;
    var h = height;
    // 4 stepped angled folds forming a classic lightning/zigzag shide hanging down from y=0 to y=-h
    var quads = [
      // Top tab
      [[-w * 0.28, 0, 0.0], [w * 0.28, 0, 0.0], [w * 0.34, -h * 0.28, 0.35], [-w * 0.34, -h * 0.28, 0.35]],
      // Step 2 offset right
      [[-w * 0.16, -h * 0.24, 0.35], [w * 0.56, -h * 0.24, 0.35], [w * 0.44, -h * 0.54, -0.2], [-w * 0.24, -h * 0.54, -0.2]],
      // Step 3 offset left
      [[-w * 0.52, -h * 0.50, -0.2], [w * 0.24, -h * 0.50, -0.2], [w * 0.16, -h * 0.78, 0.3], [-w * 0.44, -h * 0.78, 0.3]],
      // Bottom tip
      [[-w * 0.18, -h * 0.74, 0.3], [w * 0.40, -h * 0.74, 0.3], [w * 0.16, -h, -0.1], [-w * 0.26, -h, -0.1]]
    ];

    var positions = [];
    var uvs = [];
    var indices = [];
    var u0 = uvConst ? uvConst[0] : 0.5;
    var v0 = uvConst ? uvConst[1] : 0.5;

    for (var i = 0; i < quads.length; i++) {
      var q = quads[i];
      var base = i * 4;
      for (var k = 0; k < 4; k++) {
        positions.push(q[k][0], q[k][1], q[k][2]);
        uvs.push(u0, v0);
      }
      indices.push(base, base + 2, base + 1, base, base + 3, base + 2);
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Cute organic moss cushion dome (flattened hemisphere, ~15-30 tris)
  function createMossCushion(THREE, rx, ry, rz, wSegs, hSegs) {
    var geom = new THREE.SphereGeometry(1, wSegs || 6, hSegs || 3, 0, Math.PI * 2, 0, Math.PI * 0.62);
    var pos = geom.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var x = pos.getX(i);
      var y = pos.getY(i);
      var z = pos.getZ(i);
      var ang = Math.atan2(z, x);
      var wobble = 1.0 + 0.12 * Math.sin(ang * 3.0 + 0.5);
      pos.setXYZ(i, x * rx * wobble, Math.max(0, y) * ry, z * rz * wobble);
    }
    geom.computeVertexNormals();
    return geom;
  }

  // =========================================================================
  // 1. TORII — Grand Vermilion Road-Spanning Izumo Torii
  //    Pillar centers: x = +/-100, height = 128, front = +Z
  //    Hierarchy: 'legs' and 'beams' Groups
  //    Materials: 6 (<= 6), Triangles: ~1720 (<= 2600)
  // =========================================================================

  window.MODELS.torii = function (THREE) {
    var tex = getTextures(THREE);
    var root = new THREE.Group();

    // 6 shared materials
    var matVermilion = new THREE.MeshPhongMaterial({
      color: 0xd93822,
      shininess: 42,
      specular: 0x331914
    });
    var matDark = new THREE.MeshPhongMaterial({
      color: 0x262a32,
      shininess: 32,
      specular: 0x262930,
      map: tex.fiber
    });
    var matStone = new THREE.MeshPhongMaterial({
      color: 0xa29d94,
      shininess: 10,
      specular: 0x1a1a18,
      map: tex.stone
    });
    var matGold = new THREE.MeshPhongMaterial({
      color: 0xe2b144,
      shininess: 55,
      specular: 0x423318
    });
    var matStraw = new THREE.MeshLambertMaterial({
      color: 0xd6b16a,
      map: tex.fiber
    });
    var matPaper = new THREE.MeshLambertMaterial({
      color: 0xf6f3eb,
      side: THREE.DoubleSide
    });

    // --- GROUP 1: 'legs' ---
    var legs = new THREE.Group();
    legs.name = 'legs';
    root.add(legs);

    // Shared geometries for left/right pillars
    var pedestalGeom = createLathe(THREE, [
      [11.8, 0.0],
      [11.6, 2.8],
      [10.4, 3.6],
      [10.1, 7.6],
      [8.8, 9.2],
      [6.0, 9.2]
    ], 10, 2, 1);

    var nemakiGeom = createLathe(THREE, [
      [8.9, 8.6],
      [8.4, 12.0],
      [7.6, 23.8],
      [6.2, 25.0]
    ], 10, 2, 1);

    var nemakiBandGeom = createLathe(THREE, [
      [7.9, 23.2],
      [8.3, 24.2],
      [7.6, 25.4]
    ], 10, 1, 1);

    var pillarGeom = createLathe(THREE, [
      [6.8, 24.0],
      [6.4, 66.0],
      [5.9, 108.5],
      [4.5, 110.5]
    ], 12, 2, 3);

    var daiwaGeom = createLathe(THREE, [
      [6.2, 105.5],
      [7.4, 106.8],
      [7.5, 110.5],
      [6.5, 112.0]
    ], 10, 1, 1);

    // Nuki pass-through wedges (kusabi) on each pillar at y = 84.1..92.3 (proud >= 0.9 of nuki!)
    var wedgeGeom = createBevelBox(THREE, 17.6, 8.2, 8.0, 1.4, 0.8, 1, 1);

    var sides = [-100, 100];
    for (var s = 0; s < 2; s++) {
      var px = sides[s];

      var ped = new THREE.Mesh(pedestalGeom, matStone);
      ped.position.set(px, 0, 0);
      legs.add(ped);

      var nemaki = new THREE.Mesh(nemakiGeom, matDark);
      nemaki.position.set(px, 0, 0);
      legs.add(nemaki);

      var nemBand = new THREE.Mesh(nemakiBandGeom, matGold);
      nemBand.position.set(px, 0, 0);
      legs.add(nemBand);

      var pillar = new THREE.Mesh(pillarGeom, matVermilion);
      pillar.position.set(px, 0, 0);
      legs.add(pillar);

      var daiwa = new THREE.Mesh(daiwaGeom, matDark);
      daiwa.position.set(px, 0, 0);
      legs.add(daiwa);

      // Black through-wedge locking the nuki beam into each pillar
      var wedge = new THREE.Mesh(wedgeGeom, matDark);
      wedge.position.set(px, 84.1, 0);
      legs.add(wedge);
    }

    // --- GROUP 2: 'beams' ---
    var beams = new THREE.Group();
    beams.name = 'beams';
    root.add(beams);

    // 1. Nuki (lower horizontal vermilion tie-beam) at y = 85.0..91.4
    var nukiGeom = createBevelBox(THREE, 250, 6.4, 6.0, 1.4, 0.9, 4, 1);
    var nuki = new THREE.Mesh(nukiGeom, matVermilion);
    nuki.position.set(0, 85.0, 0);
    beams.add(nuki);

    // Gold ornamental end caps on nuki tips
    var nukiTipGeom = createChamferBlock(THREE, 4.4, 7.4, 7.0, 1.1, 1, 1);
    for (s = -1; s <= 1; s += 2) {
      var tip = new THREE.Mesh(nukiTipGeom, matGold);
      tip.position.set(s * 124.2, 84.5, 0);
      beams.add(tip);
    }

    // 2. Shimaki (sweeping upturned vermilion upper lintel)
    // Sweep along +X: frame U = -Z, V = +Y, so U x V = +X (outward normals)
    var shimakiRings = [];
    var kSegs = 12;
    var i, u, x, curveY;
    // CCW profile in (U=-Z, V=+Y) plane
    var shimakiProf = [
      [-6.6, -2.8],
      [6.6, -2.8],
      [7.8, 0.4],
      [7.2, 3.0],
      [-7.2, 3.0],
      [-7.8, 0.4]
    ];
    for (i = 0; i <= kSegs; i++) {
      u = (i / kSegs) * 2 - 1; // -1..+1
      x = u * 133;
      curveY = 113.2 + 5.8 * Math.pow(Math.abs(u), 2.6);
      var tilt = Math.sign(u) * 0.14 * Math.pow(Math.abs(u), 1.8);
      var ring = [];
      for (var p = 0; p < shimakiProf.length; p++) {
        var pz = -shimakiProf[p][0]; // U = -Z
        var py = shimakiProf[p][1];
        ring.push([x - py * Math.sin(tilt), curveY + py * Math.cos(tilt), pz]);
      }
      shimakiRings.push(ring);
    }
    var shimakiGeom = buildSweptRings(THREE, shimakiRings, true, true, 4, 1);
    var shimaki = new THREE.Mesh(shimakiGeom, matVermilion);
    beams.add(shimaki);

    // 3. Kasagi (upturned curved cap with black roof tiles & central ridge peaking at y = 128)
    var kasagiRings = [];
    // 8-point roofed profile in (U=-Z, V=+Y), CCW: eaves + sloped tiled roof + peaked ridge
    var kasagiProf = [
      [-10.4, -1.0],
      [10.4, -1.0],
      [11.2, 0.6],
      [3.6, 3.6],
      [2.2, 5.6],
      [-2.2, 5.6],
      [-3.6, 3.6],
      [-11.2, 0.6]
    ];
    for (i = 0; i <= kSegs; i++) {
      u = (i / kSegs) * 2 - 1;
      x = u * 140;
      // At u = 0: top is 116.2 + 5.6 = 121.8; at |u| = 1: top is 122.4 + 5.6 = 128.0 exact!
      curveY = 116.2 + 6.2 * Math.pow(Math.abs(u), 2.5);
      var kTilt = Math.sign(u) * 0.16 * Math.pow(Math.abs(u), 1.7);
      var kRing = [];
      for (var kp = 0; kp < kasagiProf.length; kp++) {
        var kz = -kasagiProf[kp][0];
        var ky = kasagiProf[kp][1];
        kRing.push([x - ky * Math.sin(kTilt), curveY + ky * Math.cos(kTilt), kz]);
      }
      kasagiRings.push(kRing);
    }
    var kasagiGeom = buildSweptRings(THREE, kasagiRings, true, true, 6, 2);
    var kasagi = new THREE.Mesh(kasagiGeom, matDark);
    beams.add(kasagi);

    // Gold ridge crest end-caps (onigawara-style accents) on kasagi tips
    var ridgeCapGeom = createChamferBlock(THREE, 4.0, 4.4, 6.2, 0.9, 1, 1);
    for (s = -1; s <= 1; s += 2) {
      var rCap = new THREE.Mesh(ridgeCapGeom, matGold);
      rCap.position.set(s * 139.0, 122.4, 0);
      rCap.rotation.z = s * 0.14;
      beams.add(rCap);
    }

    // 4. Gakuzuka (central vertical strut between nuki and shimaki)
    var gakuzukaGeom = createBevelBox(THREE, 12.0, 22.0, 6.8, 1.6, 0.8, 1, 1);
    var gakuzuka = new THREE.Mesh(gakuzukaGeom, matVermilion);
    gakuzuka.position.set(0, 90.0, 0);
    beams.add(gakuzuka);

    // 5. Gold-framed Central Plaque (額) mounted proudly on +Z
    var plaqueFrameGeom = createBevelBox(THREE, 18.6, 22.4, 3.6, 2.0, 0.9, 1, 1);
    var plaqueFrame = new THREE.Mesh(plaqueFrameGeom, matGold);
    plaqueFrame.position.set(0, 89.2, 4.6);
    beams.add(plaqueFrame);

    // Dark lacquered inner tablet, proud +0.5 in Z so zero Z-fighting
    var plaqueBoardGeom = createChamferBlock(THREE, 13.8, 17.6, 1.6, 1.2, 1, 1);
    var plaqueBoard = new THREE.Mesh(plaqueBoardGeom, matDark);
    plaqueBoard.position.set(0, 91.6, 6.1);
    beams.add(plaqueBoard);

    // Centered sacred geometric gold diamond accent on plaque (no text!)
    var plaqueGemGeom = createChamferBlock(THREE, 4.2, 4.2, 1.0, 0.8, 1, 1);
    plaqueGemGeom.translate(0, -2.1, 0);
    var plaqueGem = new THREE.Mesh(plaqueGemGeom, matGold);
    plaqueGem.position.set(0, 100.4, 6.9);
    plaqueGem.rotation.z = Math.PI * 0.25;
    beams.add(plaqueGem);

    // 6. Thick Izumo-style Shimenawa & White Paper Shide suspended below nuki
    var ropePts = [
      new THREE.Vector3(-84, 83.2, 0.5),
      new THREE.Vector3(-48, 76.2, 1.4),
      new THREE.Vector3(0, 73.2, 1.8),
      new THREE.Vector3(48, 76.2, 1.4),
      new THREE.Vector3(84, 83.2, 0.5)
    ];
    var ropeGeom = createTaperedTube(
      THREE,
      ropePts,
      14,
      8,
      function (tt) {
        var mid = Math.sin(tt * Math.PI);
        return 1.6 + 4.4 * Math.pow(mid, 0.72);
      },
      true,
      true,
      0.65,
      false
    );
    var shimenawa = new THREE.Mesh(ropeGeom, matStraw);
    beams.add(shimenawa);

    // Red tie bands near ends of shimenawa
    var tieRingGeom = createLathe(THREE, [
      [3.8, -1.2],
      [4.5, 0.0],
      [3.8, 1.2]
    ], 8, 1, 1);
    for (s = -1; s <= 1; s += 2) {
      var tie = new THREE.Mesh(tieRingGeom, matVermilion);
      tie.position.set(s * 68, 79.2, 1.0);
      tie.rotation.z = Math.PI * 0.5 - s * 0.22;
      beams.add(tie);
    }

    // 3 plump hanging braided straw tassels (sagari) beneath shimenawa
    var tasselGeom = createLathe(THREE, [
      [0.6, 0.0],
      [1.8, 2.5],
      [2.6, 6.2],
      [1.6, 8.8]
    ], 7, 1, 1);
    transformUVs(tasselGeom, 1.5, 1.5, 0.55, 0, 0);
    var tasselXs = [-32, 0, 32];
    var tasselYs = [66.2, 63.8, 66.2];
    for (i = 0; i < 3; i++) {
      var tas = new THREE.Mesh(tasselGeom, matStraw);
      tas.position.set(tasselXs[i], tasselYs[i], 2.0);
      beams.add(tas);
    }

    // 4 crisp white paper shide hanging proud in front (+Z) of shimenawa
    var shideGeom = createShideGeometry(THREE, 5.4, 11.2);
    var shideXs = [-50, -16, 16, 50];
    var shideYs = [73.4, 70.0, 70.0, 73.4];
    var shideZs = [6.4, 7.8, 7.8, 6.4];
    for (i = 0; i < 4; i++) {
      var sh = new THREE.Mesh(shideGeom, matPaper);
      sh.position.set(shideXs[i], shideYs[i], shideZs[i]);
      beams.add(sh);
    }

    return root;
  };

  // =========================================================================
  // 2. LANTERN — Carved Stone Lantern (Toro)
  //    Height = 34, hexagonal cap + moss + glowing orange firebox, front = +Z
  //    Materials: 4 (<= 6), Triangles: ~382 (<= 450)
  // =========================================================================

  window.MODELS.lantern = function (THREE) {
    var tex = getTextures(THREE);
    var group = new THREE.Group();

    var matStone = new THREE.MeshPhongMaterial({
      color: 0xa6a197,
      shininess: 10,
      specular: 0x1a1a18,
      map: tex.stone
    });
    var matStoneDark = new THREE.MeshPhongMaterial({
      color: 0x7c7870,
      shininess: 12,
      specular: 0x161614,
      map: tex.stone
    });
    var matMoss = new THREE.MeshLambertMaterial({
      color: 0x5c8c3e,
      map: tex.stone
    });
    var matGlow = new THREE.MeshBasicMaterial({
      color: 0xff9f33
    });

    // 1. Hexagonal stepped stone base (kiso, y = 0..4.2)
    var baseGeom = createLathe(THREE, [
      [7.6, 0.0],
      [7.4, 1.8],
      [6.1, 2.4],
      [5.4, 4.2],
      [3.0, 4.2]
    ], 6, 2, 1);
    var base = new THREE.Mesh(baseGeom, matStone);
    base.rotation.y = Math.PI / 6;
    group.add(base);

    // 2. Rounded stone shaft (sao, y = 4.0..16.8) with subtle mid-ring
    var shaftGeom = createLathe(THREE, [
      [3.2, 4.0],
      [2.6, 8.8],
      [3.15, 10.4],
      [2.55, 12.0],
      [3.0, 16.8]
    ], 8, 2, 2);
    var shaft = new THREE.Mesh(shaftGeom, matStone);
    group.add(shaft);

    // 3. Flared hexagonal middle platform (chudai, y = 16.5..20.2)
    var chudaiGeom = createLathe(THREE, [
      [3.0, 16.5],
      [5.8, 17.8],
      [6.9, 19.2],
      [6.4, 20.2],
      [3.2, 20.2]
    ], 6, 2, 1);
    var chudai = new THREE.Mesh(chudaiGeom, matStone);
    chudai.rotation.y = Math.PI / 6;
    group.add(chudai);

    // 4. Glowing orange firebox core (hibukuro, y = 20.0..26.0)
    var glowGeom = new THREE.CylinderGeometry(3.45, 3.45, 5.8, 6, 1, true);
    var glow = new THREE.Mesh(glowGeom, matGlow);
    glow.position.y = 23.0;
    glow.rotation.y = Math.PI / 6;
    group.add(glow);

    // 6 slender carved stone mullions framing the glowing windows
    var mullionGeom = new THREE.CylinderGeometry(0.62, 0.72, 6.0, 4, 1, true);
    for (var i = 0; i < 6; i++) {
      var ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
      var mul = new THREE.Mesh(mullionGeom, matStoneDark);
      mul.position.set(Math.cos(ang) * 4.55, 23.0, Math.sin(ang) * 4.55);
      mul.rotation.y = -ang;
      group.add(mul);
    }

    // 5. Sweeping hexagonal roof cap (kasa, y = 25.5..31.0)
    var kasaGeom = createLathe(THREE, [
      [3.8, 25.6],
      [9.4, 25.8],
      [10.0, 27.1],
      [6.8, 28.6],
      [3.6, 30.8],
      [2.2, 30.9]
    ], 6, 2, 1);
    var kasa = new THREE.Mesh(kasaGeom, matStone);
    kasa.rotation.y = Math.PI / 6;
    group.add(kasa);

    // 6. Sculpted lotus-bud finial (hoju, y = 30.6..34.0 exact!)
    var hojuGeom = createLathe(THREE, [
      [2.5, 30.6],
      [2.7, 31.5],
      [1.8, 32.5],
      [0.75, 33.4],
      [0.05, 34.0]
    ], 6, 1, 1);
    var hoju = new THREE.Mesh(hojuGeom, matStoneDark);
    group.add(hoju);

    // 7. Plump sculpted moss cushions nestled on the hexagonal roof slopes & chudai ledge
    var mossSpecs = [
      { pos: [2.6, 29.1, 4.5], rot: [0.52, 0.52, -0.28], r: [3.0, 1.15, 2.4] },
      { pos: [-5.4, 28.9, 0.0], rot: [0.0, 0.0, 0.58], r: [2.7, 1.1, 2.5] },
      { pos: [2.5, 29.2, -4.3], rot: [-0.52, -0.52, -0.28], r: [2.6, 1.05, 2.2] },
      { pos: [-3.2, 20.1, 3.9], rot: [0.04, 0.6, 0.04], r: [1.85, 0.72, 1.5] }
    ];
    for (i = 0; i < mossSpecs.length; i++) {
      var ms = mossSpecs[i];
      var mGeom = createMossCushion(THREE, ms.r[0], ms.r[1], ms.r[2], 5, 2);
      var moss = new THREE.Mesh(mGeom, matMoss);
      moss.position.set(ms.pos[0], ms.pos[1], ms.pos[2]);
      moss.rotation.set(ms.rot[0], ms.rot[1], ms.rot[2]);
      group.add(moss);
    }

    return group;
  };

  // =========================================================================
  // 3. KOMAINU — Stylized Guardian Lion-Dog on Stepped Stone Pedestal
  //    Height = 32, facing +Z
  //    Materials: 5 (<= 6), Triangles: ~790 (<= 900)
  // =========================================================================

  window.MODELS.komainu = function (THREE) {
    var tex = getTextures(THREE);
    var group = new THREE.Group();

    var matBody = new THREE.MeshPhongMaterial({
      color: 0xb6b1a6,
      shininess: 14,
      specular: 0x22201d,
      map: tex.stone
    });
    var matPedestal = new THREE.MeshPhongMaterial({
      color: 0x8d8981,
      shininess: 10,
      specular: 0x181816,
      map: tex.stone
    });
    var matDark = new THREE.MeshPhongMaterial({
      color: 0x353330,
      shininess: 26,
      specular: 0x242422
    });
    var matBib = new THREE.MeshLambertMaterial({
      color: 0xd93826,
      side: THREE.DoubleSide
    });
    var matMoss = new THREE.MeshLambertMaterial({
      color: 0x5c8c3e,
      map: tex.stone
    });

    // 1. Stepped beveled stone pedestal (y = 0..10.0) in 1 clean lofted mesh (92 tris)
    var pedRings = [
      roundedRectRing(17.6, 20.6, 0.0, 2.2),
      roundedRectRing(17.2, 20.2, 3.0, 2.2),
      roundedRectRing(14.0, 17.0, 3.8, 1.8),
      roundedRectRing(13.8, 16.8, 7.8, 1.8),
      roundedRectRing(16.0, 19.0, 8.6, 2.0),
      roundedRectRing(15.6, 18.6, 10.0, 2.0)
    ];
    var pedGeom = buildLoft(THREE, pedRings, true, true, 2, 1);
    var pedestal = new THREE.Mesh(pedGeom, matPedestal);
    group.add(pedestal);

    // Subtle moss tuft on back-left pedestal corner
    var pedMoss = new THREE.Mesh(createMossCushion(THREE, 2.4, 0.75, 2.0, 5, 2), matMoss);
    pedMoss.position.set(-5.0, 10.1, -6.2);
    group.add(pedMoss);

    // 2. Seated Komainu Body (facing +Z, y = 10..32)
    // Proud puffed chest
    var chest = new THREE.Mesh(new THREE.SphereGeometry(4.6, 8, 5), matBody);
    chest.scale.set(1.06, 1.12, 1.02);
    chest.position.set(0, 18.6, 1.8);
    group.add(chest);

    // Seated haunches / rump
    var rump = new THREE.Mesh(new THREE.SphereGeometry(4.4, 7, 5), matBody);
    rump.scale.set(1.12, 0.94, 1.14);
    rump.position.set(0, 13.8, -2.0);
    group.add(rump);

    // Front straight sturdy legs & rounded paws
    var legGeom = new THREE.CylinderGeometry(1.35, 1.65, 7.6, 6, 1, true);
    var pawGeom = new THREE.SphereGeometry(1.85, 5, 4);
    for (var s = -1; s <= 1; s += 2) {
      var leg = new THREE.Mesh(legGeom, matBody);
      leg.position.set(s * 2.8, 14.3, 4.1);
      leg.rotation.x = 0.08;
      group.add(leg);

      var paw = new THREE.Mesh(pawGeom, matBody);
      paw.scale.set(1.0, 0.68, 1.25);
      paw.position.set(s * 2.85, 10.9, 5.1);
      group.add(paw);

      // Folded muscular hind thighs seated firmly on pedestal
      var thigh = new THREE.Mesh(new THREE.SphereGeometry(2.8, 6, 4), matBody);
      thigh.scale.set(0.82, 1.08, 1.32);
      thigh.position.set(s * 3.85, 12.7, -1.6);
      group.add(thigh);
    }

    // 3. Expressive Lion Head & Broad Snout
    var head = new THREE.Mesh(new THREE.SphereGeometry(4.3, 8, 5), matBody);
    head.scale.set(1.06, 1.0, 1.0);
    head.position.set(0, 25.8, 3.0);
    group.add(head);

    var snout = new THREE.Mesh(new THREE.SphereGeometry(2.4, 6, 4), matBody);
    snout.scale.set(1.3, 0.84, 1.05);
    snout.position.set(0, 24.7, 6.2);
    group.add(snout);

    // Open mouth chin ("A-gyo" guardian expression)
    var chin = new THREE.Mesh(new THREE.SphereGeometry(1.9, 6, 3), matBody);
    chin.scale.set(1.15, 0.72, 1.05);
    chin.position.set(0, 22.8, 5.8);
    group.add(chin);

    // Nose & expressive dark eyes
    var nose = new THREE.Mesh(new THREE.SphereGeometry(0.95, 4, 3), matDark);
    nose.scale.set(1.25, 0.85, 0.9);
    nose.position.set(0, 25.6, 8.3);
    group.add(nose);

    var eyeGeom = new THREE.SphereGeometry(0.68, 4, 3);
    for (s = -1; s <= 1; s += 2) {
      var eye = new THREE.Mesh(eyeGeom, matDark);
      eye.position.set(s * 1.9, 26.8, 6.45);
      group.add(eye);
    }

    // 2 sculpted upright ears / crown tufts peaking at y = 32.0 exact!
    var earGeom = createLathe(THREE, [
      [1.45, 0.0],
      [1.2, 1.6],
      [0.45, 3.1],
      [0.05, 3.5]
    ], 5, 1, 1);
    for (s = -1; s <= 1; s += 2) {
      var ear = new THREE.Mesh(earGeom, matBody);
      ear.position.set(s * 2.7, 28.6, 2.4);
      ear.rotation.z = -s * 0.22;
      ear.rotation.x = 0.14;
      group.add(ear);
    }

    // 4. Sculpted Curly Lion Mane Collar (1 continuous seamless scalloped ring, 90 tris)
    var manePts = [];
    var mCount = 9;
    for (var m = 0; m < mCount; m++) {
      var a = (m / mCount) * Math.PI * 2;
      manePts.push(new THREE.Vector3(
        Math.sin(a) * 4.4,
        22.9 + Math.cos(a) * 1.1,
        1.7 + Math.cos(a) * 3.1
      ));
    }
    var maneGeom = createTaperedTube(
      THREE,
      manePts,
      9,
      5,
      function (tt) {
        return 1.65 + 0.52 * Math.sin(tt * Math.PI * 10.0);
      },
      false,
      false,
      0,
      true
    );
    var mane = new THREE.Mesh(maneGeom, matBody);
    group.add(mane);

    // 5. Iconic Upright Sweeping Flame-Curly Tail (y up to 24.5)
    var tailPts = [
      new THREE.Vector3(0, 12.6, -5.2),
      new THREE.Vector3(0, 15.8, -7.8),
      new THREE.Vector3(0, 20.6, -7.6),
      new THREE.Vector3(0, 24.4, -5.6),
      new THREE.Vector3(0, 23.0, -3.6)
    ];
    var tailGeom = createTaperedTube(
      THREE,
      tailPts,
      8,
      5,
      function (tt) {
        var swell = Math.sin(tt * Math.PI);
        return 0.85 + 1.55 * swell;
      },
      true,
      true,
      0,
      false
    );
    var tail = new THREE.Mesh(tailGeom, matBody);
    group.add(tail);

    // 6. Sacred Red Cloth Bib (yodarekake) draped cleanly proud of chest (+Z)
    var bibPos = [
      -2.6, 21.1, 6.2,
      0.0, 21.2, 6.7,
      2.6, 21.1, 6.2,
      2.2, 18.0, 6.9,
      -2.2, 18.0, 6.9,
      0.0, 15.6, 6.8
    ];
    var bibUV = [0, 1, 0.5, 1, 1, 1, 1, 0.5, 0, 0.5, 0.5, 0];
    var bibIdx = [0, 4, 1, 1, 4, 3, 1, 3, 2, 4, 5, 3];
    var bibGeom = new THREE.BufferGeometry();
    bibGeom.setAttribute('position', new THREE.Float32BufferAttribute(bibPos, 3));
    bibGeom.setAttribute('uv', new THREE.Float32BufferAttribute(bibUV, 2));
    bibGeom.setIndex(bibIdx);
    bibGeom.computeVertexNormals();
    var bib = new THREE.Mesh(bibGeom, matBib);
    group.add(bib);

    return group;
  };

  // =========================================================================
  // 4. SHRINE — Grand Izumo-Style Shrine Hall (Taisha-zukuri)
  //    Width = 130 (x: -65..+65), Depth = 100 (z: -50..+50), Height = 96 (y: 0..96)
  //    Front = +Z
  //    Materials: 6 (<= 6), Triangles: ~2250 (<= 2800)
  // =========================================================================

  window.MODELS.shrine = function (THREE) {
    var tex = getTextures(THREE);
    var group = new THREE.Group();

    // 6 shared materials
    var matRoof = new THREE.MeshPhongMaterial({
      color: 0x583e31,
      shininess: 14,
      specular: 0x221914,
      map: tex.fiber
    });
    var matWall = new THREE.MeshLambertMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      map: tex.shrineWall
    });
    var matWoodStraw = new THREE.MeshPhongMaterial({
      color: 0xd4aa68,
      shininess: 16,
      specular: 0x282014,
      map: tex.fiber
    });
    var matVermilion = new THREE.MeshPhongMaterial({
      color: 0xd93822,
      shininess: 40,
      specular: 0x301612
    });
    var matGold = new THREE.MeshPhongMaterial({
      color: 0xe2b144,
      shininess: 55,
      specular: 0x423318
    });
    var matStone = new THREE.MeshPhongMaterial({
      color: 0x9c9890,
      shininess: 10,
      specular: 0x181816,
      map: tex.stone
    });

    // 1. Stepped Granite Stone Foundation (kidan, y = 0..10)
    var foundRings = [
      roundedRectRing(96, 76, 0.0, 2.4),
      roundedRectRing(94, 74, 2.5, 2.4),
      roundedRectRing(90, 70, 3.5, 2.2),
      roundedRectRing(88, 68, 10.0, 2.2)
    ];
    var foundation = new THREE.Mesh(buildLoft(THREE, foundRings, true, true, 4, 1), matStone);
    foundation.position.z = -4.0; // z: -42..+34
    group.add(foundation);

    // 2. Elevated Wooden Veranda Deck (engawa, y = 10..13)
    var deckGeom = createBevelBox(THREE, 98, 3.0, 76, 2.2, 0.6, 3, 2);
    var deck = new THREE.Mesh(deckGeom, matWoodStraw);
    deck.position.set(0, 10.0, -4.0); // x: -49..+49, z: -42..+34
    group.add(deck);

    // 3. Main Shrine Sanctuary Walls (honden, x: -36..+36, z: -32..+22, y: 13..45)
    var wallGeom = createBevelBox(THREE, 72, 32, 54, 1.4, 0.4, 4, 1);
    var walls = new THREE.Mesh(wallGeom, matWall);
    walls.position.set(0, 13.0, -5.0);
    group.add(walls);

    // Front & back gable tympanum walls (tsumakabe) filling the roof peak cleanly
    var gableShape = new THREE.Shape();
    gableShape.moveTo(-36, 44);
    gableShape.lineTo(36, 44);
    gableShape.lineTo(0, 73);
    gableShape.closePath();
    var gableGeom = new THREE.ExtrudeGeometry(gableShape, {
      depth: 50,
      bevelEnabled: false,
      curveSegments: 1
    });
    transformUVs(gableGeom, 0.025, 0.025, 0, 0.5, 0.15);
    var gable = new THREE.Mesh(gableGeom, matWall);
    gable.position.set(0, 0, -30.0);
    group.add(gable);

    // Front decorative vermilion & gold entrance door frame (offset +0.6 on +Z face)
    var doorFrameGeom = createChamferBlock(THREE, 24, 24, 2.0, 1.0, 1, 1);
    var doorFrame = new THREE.Mesh(doorFrameGeom, matVermilion);
    doorFrame.position.set(0, 13.2, 22.4);
    group.add(doorFrame);

    var doorInnerGeom = createChamferBlock(THREE, 18.6, 20.4, 1.4, 0.6, 1, 1);
    var doorInner = new THREE.Mesh(doorInnerGeom, matWoodStraw);
    doorInner.position.set(0, 13.6, 23.2);
    group.add(doorInner);

    // 4. Sturdy Rounded Pillars (4 corner wall pillars + 2 front porch kohai pillars)
    var wallPillarGeom = new THREE.CylinderGeometry(2.3, 2.6, 33, 8, 1, true);
    var wpCoords = [
      [-36.2, -32.2], [36.2, -32.2],
      [-36.2, 22.2], [36.2, 22.2]
    ];
    var i;
    for (i = 0; i < wpCoords.length; i++) {
      var wp = new THREE.Mesh(wallPillarGeom, matWoodStraw);
      wp.position.set(wpCoords[i][0], 29.5, wpCoords[i][1]);
      group.add(wp);
    }

    // 2 front porch pillars supporting the front canopy roof & giant shimenawa
    var porchPillarGeom = new THREE.CylinderGeometry(2.2, 2.5, 29, 8, 1, true);
    var ppBaseGeom = createChamferBlock(THREE, 7.6, 13.0, 7.6, 1.4, 1, 1);
    for (var s = -1; s <= 1; s += 2) {
      var pp = new THREE.Mesh(porchPillarGeom, matVermilion);
      pp.position.set(s * 24.5, 27.5, 38.5);
      group.add(pp);

      var ppBase = new THREE.Mesh(ppBaseGeom, matStone);
      ppBase.position.set(s * 24.5, 0, 38.5);
      group.add(ppBase);
    }

    // 5. Sweeping Curved Hiwada-buki Main Roof (x: -65..+65, z: -50..+36)
    // Watertight thick shell: j goes right (+65) -> ridge (0) -> left (-65), i goes -50 -> +36 (+Z)
    var roofTopProf = [
      [65.0, 42.8],
      [48.0, 46.2],
      [30.0, 53.8],
      [14.0, 65.0],
      [0.0, 77.6],
      [-14.0, 65.0],
      [-30.0, 53.8],
      [-48.0, 46.2],
      [-65.0, 42.8]
    ];
    var roofBotProf = [
      [65.0, 39.2],
      [48.0, 42.4],
      [30.0, 49.4],
      [14.0, 60.2],
      [0.0, 71.8],
      [-14.0, 60.2],
      [-30.0, 49.4],
      [-48.0, 42.4],
      [-65.0, 39.2]
    ];
    var zSegs = 5;
    var roofUpper = [];
    var roofLower = [];
    for (i = 0; i <= zSegs; i++) {
      var frac = i / zSegs;
      var zPos = -50.0 + frac * 86.0; // -50 .. +36
      var endU = frac * 2 - 1;
      var lift = 2.6 * endU * endU;
      var uRow = [];
      var lRow = [];
      for (var rp = 0; rp < roofTopProf.length; rp++) {
        uRow.push([roofTopProf[rp][0], roofTopProf[rp][1] + lift, zPos]);
        lRow.push([roofBotProf[rp][0], roofBotProf[rp][1] + lift, zPos]);
      }
      roofUpper.push(uRow);
      roofLower.push(lRow);
    }
    var mainRoofGeom = buildThickShell(THREE, roofUpper, roofLower, 4, 4);
    var mainRoof = new THREE.Mesh(mainRoofGeom, matRoof);
    group.add(mainRoof);

    // 6. Front Entrance Porch Canopy Roof (kohai, x: -30..+30, z: +21..+50 exact!)
    // Sweep i along +X (-30..+30), j goes back (+21) -> front (+50) so (j+1-j) x (i+1-i) = (+Z) x (+X) = +Y (UP!)
    var canTopProf = [
      [21.0, 47.2],
      [28.0, 45.2],
      [35.0, 42.4],
      [43.0, 40.0],
      [50.0, 38.6]
    ];
    var canBotProf = [
      [21.0, 44.4],
      [28.0, 42.4],
      [35.0, 39.6],
      [43.0, 37.2],
      [50.0, 35.8]
    ];
    var cSegs = 4;
    var canUpper = [];
    var canLower = [];
    for (i = 0; i <= cSegs; i++) {
      var cu = (i / cSegs) * 2 - 1;
      var cx = cu * 30.0;
      var cLift = 1.1 * cu * cu;
      var cuRow = [];
      var clRow = [];
      for (var cp = 0; cp < canTopProf.length; cp++) {
        cuRow.push([cx, canTopProf[cp][1] + cLift, canTopProf[cp][0]]);
        clRow.push([cx, canBotProf[cp][1] + cLift, canBotProf[cp][0]]);
      }
      canUpper.push(cuRow);
      canLower.push(clRow);
    }
    var canopyGeom = buildThickShell(THREE, canUpper, canLower, 3, 2);
    var canopy = new THREE.Mesh(canopyGeom, matRoof);
    group.add(canopy);

    // 7. Grand Ridge Beam (omune) & Gold End Ornaments
    var ridgeGeom = createBevelBox(THREE, 9.4, 6.2, 82.0, 1.8, 1.0, 1, 3);
    var ridge = new THREE.Mesh(ridgeGeom, matRoof);
    ridge.position.set(0, 75.6, -7.0);
    group.add(ridge);

    var ridgeTrimGeom = createChamferBlock(THREE, 10.6, 5.4, 5.4, 1.2, 1, 1);
    var ridgeZs = [-46.5, 32.5];
    for (i = 0; i < 2; i++) {
      var rt = new THREE.Mesh(ridgeTrimGeom, matGold);
      rt.position.set(0, 76.4, ridgeZs[i]);
      group.add(rt);
    }

    // 8. 3 Plump Katsuogi (horizontal sacred roof billets with gold end caps)
    var katsuBodyGeom = createLathe(THREE, [
      [2.1, -9.2],
      [2.9, 0.0],
      [2.1, 9.2]
    ], 7, 1, 1);
    var katsuCapGeom = new THREE.CylinderGeometry(2.2, 2.2, 1.8, 6);
    var katsuZs = [-25.0, -7.0, 11.0];
    for (i = 0; i < 3; i++) {
      var kb = new THREE.Mesh(katsuBodyGeom, matWoodStraw);
      kb.rotation.z = Math.PI * 0.5;
      kb.position.set(0, 83.4, katsuZs[i]);
      group.add(kb);

      for (s = -1; s <= 1; s += 2) {
        var kc = new THREE.Mesh(katsuCapGeom, matGold);
        kc.rotation.z = Math.PI * 0.5;
        kc.position.set(s * 9.5, 83.4, katsuZs[i]);
        group.add(kc);
      }
    }

    // 9. Crossed Chigi (soaring gable horns at front & back, peaking at y = 96.0 exact!)
    var chigiGeom = new THREE.CylinderGeometry(1.5, 1.5, 29.0, 6);
    chigiGeom.scale(1.1, 1.0, 0.72);
    chigiGeom.translate(0, 14.5, 0);
    var chigiGoldGeom = new THREE.CylinderGeometry(1.72, 1.72, 4.2, 6, 1, false);
    chigiGoldGeom.scale(1.1, 1.0, 0.74);
    chigiGoldGeom.translate(0, 2.1, 0);
    var chigiZs = [-38.0, 24.0];
    for (i = 0; i < 2; i++) {
      for (s = -1; s <= 1; s += 2) {
        var chGroup = new THREE.Group();
        // Offset crossed pair in Z by +/-0.35 so zero coplanar Z-fighting at crossing
        chGroup.position.set(0, 77.6, chigiZs[i] + s * 0.35);
        chGroup.rotation.z = s * 0.56;
        var chBeam = new THREE.Mesh(chigiGeom, matWoodStraw);
        // Local top at +20.8 -> world tip Y = 77.6 + 1.65*sin(0.56) + 20.8*cos(0.56) = 96.0 exact!
        chBeam.position.set(0, -8.2, 0);
        chGroup.add(chBeam);

        var chTip = new THREE.Mesh(chigiGoldGeom, matGold);
        chTip.position.set(0, 16.5, 0);
        chGroup.add(chTip);
        group.add(chGroup);
      }
    }

    // 10. Grand Front Wooden Staircase (z = +32..+50, y = 13..0) — 1 continuous stepped mesh
    var stepShape = new THREE.Shape();
    var numSteps = 7;
    var stZ0 = 32.0;
    var stZ1 = 50.0;
    var stY0 = 13.0;
    stepShape.moveTo(stZ0, 0);
    stepShape.lineTo(stZ0, stY0);
    for (i = 0; i < numSteps; i++) {
      var za = stZ0 + ((stZ1 - stZ0) * (i + 1)) / numSteps;
      var yb = stY0 * (1 - (i + 1) / numSteps);
      stepShape.lineTo(za, stY0 * (1 - i / numSteps));
      stepShape.lineTo(za, yb);
    }
    stepShape.closePath();

    var stairsGeom = new THREE.ExtrudeGeometry(stepShape, {
      depth: 26.0,
      bevelEnabled: false,
      curveSegments: 1
    });
    stairsGeom.translate(0, 0, -13.0);
    stairsGeom.rotateY(-Math.PI * 0.5);
    transformUVs(stairsGeom, 0.08, 0.08, 0, 0, 0);
    var stairs = new THREE.Mesh(stairsGeom, matWoodStraw);
    group.add(stairs);

    // 2 Sloping Rounded Vermilion Stair Balustrades + Gold-capped Newel Posts
    var stairRailGeom = new THREE.CylinderGeometry(0.95, 0.95, 20.8, 6, 1, true);
    stairRailGeom.rotateX(Math.PI * 0.5);
    var stairMidGeom = new THREE.CylinderGeometry(0.7, 0.7, 20.4, 6, 1, true);
    stairMidGeom.rotateX(Math.PI * 0.5);
    var giboshiGeom = createLathe(THREE, [
      [1.35, 0.0],
      [1.55, 1.0],
      [0.9, 2.3],
      [0.05, 3.3]
    ], 6, 1, 1);
    var footPostGeom = new THREE.CylinderGeometry(1.3, 1.4, 8.2, 6, 1, true);

    for (s = -1; s <= 1; s += 2) {
      var sRail = new THREE.Mesh(stairRailGeom, matVermilion);
      sRail.position.set(s * 14.0, 14.4, 40.4);
      sRail.rotation.x = 0.647;
      group.add(sRail);

      var sMid = new THREE.Mesh(stairMidGeom, matVermilion);
      sMid.position.set(s * 14.0, 10.6, 40.4);
      sMid.rotation.x = 0.647;
      group.add(sMid);

      var footPost = new THREE.Mesh(footPostGeom, matVermilion);
      footPost.position.set(s * 14.0, 4.1, 48.6);
      group.add(footPost);

      var footCap = new THREE.Mesh(giboshiGeom, matGold);
      footCap.position.set(s * 14.0, 8.2, 48.6);
      group.add(footCap);
    }

    // 11. Rounded Vermilion Veranda Railings (朱の欄干) around all 4 sides + gold giboshi finials
    var railSpans = [
      // [cx, cz, len, isXAxis]
      [-30.5, 32.2, 33.0, true],  // front left
      [30.5, 32.2, 33.0, true],   // front right
      [0.0, -40.2, 94.0, true],   // back
      [-47.0, -4.0, 72.4, false], // left side
      [47.0, -4.0, 72.4, false]   // right side
    ];
    for (i = 0; i < railSpans.length; i++) {
      var sp = railSpans[i];
      var topBarGeom = new THREE.CylinderGeometry(0.95, 0.95, sp[2], 6, 1, true);
      var midBarGeom = new THREE.CylinderGeometry(0.68, 0.68, sp[2], 6, 1, true);
      if (sp[3]) {
        topBarGeom.rotateZ(Math.PI * 0.5);
        midBarGeom.rotateZ(Math.PI * 0.5);
      } else {
        topBarGeom.rotateX(Math.PI * 0.5);
        midBarGeom.rotateX(Math.PI * 0.5);
      }
      var topBar = new THREE.Mesh(topBarGeom, matVermilion);
      topBar.position.set(sp[0], 20.6, sp[1]);
      group.add(topBar);

      var midBar = new THREE.Mesh(midBarGeom, matVermilion);
      midBar.position.set(sp[0], 16.4, sp[1]);
      group.add(midBar);
    }

    var postGeom = new THREE.CylinderGeometry(1.15, 1.25, 8.6, 6, 1, true);
    var postCoords = [
      [-14.0, 32.2], [14.0, 32.2],
      [-47.0, 32.2], [47.0, 32.2],
      [-47.0, -4.0], [47.0, -4.0],
      [-47.0, -40.2], [47.0, -40.2]
    ];
    for (i = 0; i < postCoords.length; i++) {
      var post = new THREE.Mesh(postGeom, matVermilion);
      post.position.set(postCoords[i][0], 17.3, postCoords[i][1]);
      group.add(post);

      var cap = new THREE.Mesh(giboshiGeom, matGold);
      cap.position.set(postCoords[i][0], 21.6, postCoords[i][1]);
      group.add(cap);
    }

    // 12. Iconic Giant Front Izumo Shimenawa + Braided Tassels + White Shide (+Z, tucked inside z <= 50)
    var sRopePts = [
      new THREE.Vector3(-25.0, 37.8, 41.0),
      new THREE.Vector3(-14.0, 32.8, 42.2),
      new THREE.Vector3(0.0, 30.8, 42.6),
      new THREE.Vector3(14.0, 32.8, 42.2),
      new THREE.Vector3(25.0, 37.8, 41.0)
    ];
    var sRopeGeom = createTaperedTube(
      THREE,
      sRopePts,
      12,
      7,
      function (tt) {
        var mid = Math.sin(tt * Math.PI);
        return 1.5 + 3.9 * Math.pow(mid, 0.7);
      },
      true,
      true,
      0.7,
      false
    );
    var bigShimenawa = new THREE.Mesh(sRopeGeom, matWoodStraw);
    group.add(bigShimenawa);

    // Vermilion rope-tie collars
    var sTieGeom = createLathe(THREE, [
      [3.0, -0.9],
      [3.6, 0.0],
      [3.0, 0.9]
    ], 7, 1, 1);
    for (s = -1; s <= 1; s += 2) {
      var stie = new THREE.Mesh(sTieGeom, matVermilion);
      stie.position.set(s * 19.5, 35.0, 41.6);
      stie.rotation.z = Math.PI * 0.5 - s * 0.36;
      group.add(stie);
    }

    // 3 plump braided straw tassels hanging from giant shimenawa
    var sTasselGeom = createLathe(THREE, [
      [0.5, 0.0],
      [2.1, 4.2],
      [1.4, 7.0]
    ], 6, 1, 1);
    transformUVs(sTasselGeom, 1.5, 1.5, 0.55, 0, 0);
    var stXs = [-11.5, 0.0, 11.5];
    var stYs = [25.2, 23.2, 25.2];
    for (i = 0; i < 3; i++) {
      var stas = new THREE.Mesh(sTasselGeom, matWoodStraw);
      stas.position.set(stXs[i], stYs[i], 42.6);
      group.add(stas);
    }

    // 4 crisp white folded paper shide proud of shimenawa front (sampling white plaster patch of tex.shrineWall)
    var sShideGeom = createShideGeometry(THREE, 4.0, 8.2, [0.25, 0.40]);
    var shXs = [-16.5, -5.8, 5.8, 16.5];
    var shYs = [31.6, 28.4, 28.4, 31.6];
    var shZs = [46.6, 48.2, 48.2, 46.6];
    for (i = 0; i < 4; i++) {
      var sShide = new THREE.Mesh(sShideGeom, matWall);
      sShide.position.set(shXs[i], shYs[i], shZs[i]);
      group.add(sShide);
    }

    return group;
  };

  // =========================================================================
  // 5. ROPE_PINE — Sacred Pine Tree with Shimenawa & Layered Branch Tiers
  //    Height = 80, front = +Z
  //    Materials: 6 (<= 6), Triangles: ~715 (<= 800)
  // =========================================================================

  window.MODELS.rope_pine = function (THREE) {
    var tex = getTextures(THREE);
    var group = new THREE.Group();

    // 6 shared materials
    var matBark = new THREE.MeshPhongMaterial({
      color: 0x6c4c38,
      shininess: 10,
      specular: 0x1a1410,
      map: tex.fiber
    });
    var matNeedleDeep = new THREE.MeshLambertMaterial({
      color: 0x2f6438,
      map: tex.stone
    });
    var matNeedleLight = new THREE.MeshLambertMaterial({
      color: 0x478246,
      map: tex.stone
    });
    var matStraw = new THREE.MeshLambertMaterial({
      color: 0xd8b46d,
      map: tex.fiber
    });
    var matPaper = new THREE.MeshLambertMaterial({
      color: 0xf6f3eb,
      side: THREE.DoubleSide
    });
    var matKnot = new THREE.MeshPhongMaterial({
      color: 0xd93822,
      shininess: 35,
      specular: 0x2d1410
    });

    // 1. Mossy root mound at base (y = 0..4.2)
    var moundGeom = createLathe(THREE, [
      [11.2, 0.0],
      [10.2, 1.8],
      [7.4, 3.8],
      [4.5, 4.2]
    ], 7, 2, 1);
    var mound = new THREE.Mesh(moundGeom, matNeedleDeep);
    group.add(mound);

    // 2. Sculptural Gently S-Curved Sacred Pine Trunk (y = 0..64)
    var trunkPts = [
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(1.2, 16.0, 0.4),
      new THREE.Vector3(-1.4, 34.0, -0.6),
      new THREE.Vector3(0.8, 52.0, 0.3),
      new THREE.Vector3(0.0, 65.0, 0.0)
    ];
    var trunkGeom = createTaperedTube(
      THREE,
      trunkPts,
      7,
      7,
      function (t) {
        return 6.6 * Math.pow(1.0 - t * 0.64, 0.85);
      },
      false,
      true,
      Math.PI * 0.5
    );
    var trunk = new THREE.Mesh(trunkGeom, matBark);
    group.add(trunk);

    // 3. Spreading Horizontal Structural Branches
    var branchDefs = [
      [
        new THREE.Vector3(-0.6, 36.0, -0.2),
        new THREE.Vector3(-12.0, 39.5, 4.5),
        new THREE.Vector3(-22.0, 41.5, 7.0)
      ],
      [
        new THREE.Vector3(-0.2, 43.0, -0.4),
        new THREE.Vector3(12.5, 46.5, -3.5),
        new THREE.Vector3(22.5, 48.5, -5.5)
      ],
      [
        new THREE.Vector3(0.4, 52.5, 0.2),
        new THREE.Vector3(-7.0, 56.5, -10.0),
        new THREE.Vector3(-13.0, 58.5, -17.5)
      ]
    ];
    var i;
    for (i = 0; i < branchDefs.length; i++) {
      var bGeom = createTaperedTube(
        THREE,
        branchDefs[i],
        3,
        5,
        function (t) {
          return 2.4 * (1.0 - t * 0.55);
        },
        false,
        true,
        0
      );
      group.add(new THREE.Mesh(bGeom, matBark));
    }

    // 4. Plump Sacred Shimenawa Wrapped Around Trunk (y ≈ 21, thickest on +Z front)
    var wrapPts = [];
    var wSegs = 10;
    for (i = 0; i < wSegs; i++) {
      var a = (i / wSegs) * Math.PI * 2;
      wrapPts.push(new THREE.Vector3(
        0.7 + Math.sin(a) * 6.5,
        21.2 - Math.cos(a) * 0.6,
        0.2 + Math.cos(a) * 6.5
      ));
    }
    var wrapGeom = createTaperedTube(
      THREE,
      wrapPts,
      10,
      6,
      function (t) {
        // Thickest at front (+Z, t=0 and t=1)
        var front = 0.5 + 0.5 * Math.cos(t * Math.PI * 2);
        return 1.35 + 1.05 * front;
      },
      false,
      false,
      0.65,
      true
    );
    var trunkRope = new THREE.Mesh(wrapGeom, matStraw);
    group.add(trunkRope);

    // Ceremonial vermilion binding knot on front (+Z) of trunk shimenawa
    var knot = new THREE.Mesh(new THREE.SphereGeometry(1.45, 5, 4), matKnot);
    knot.scale.set(1.2, 0.9, 0.8);
    knot.position.set(0.7, 20.6, 9.2);
    group.add(knot);

    // 3 Crisp White Folded Paper Shide hanging proud on +Z front & flanks
    var pShideGeom = createShideGeometry(THREE, 3.4, 7.6);
    var shideAngles = [-0.62, 0.0, 0.62];
    for (i = 0; i < 3; i++) {
      var sa = shideAngles[i];
      var ps = new THREE.Mesh(pShideGeom, matPaper);
      ps.position.set(0.7 + Math.sin(sa) * 9.2, 19.6, 0.2 + Math.cos(sa) * 9.2);
      ps.rotation.y = sa;
      group.add(ps);
    }

    // 5. Horizontally Layered Japanese Pine Foliage Tiers (niwaki clouds, peaking at y = 80.0 exact!)
    // Sculpted wide organic cushion pads (7 pads x 42 tris = 294 tris)
    function makePinePad(rx, ry, rz, seed) {
      var geom = new THREE.SphereGeometry(1, 7, 4);
      var pos = geom.attributes.position;
      for (var k = 0; k < pos.count; k++) {
        var x = pos.getX(k);
        var y = pos.getY(k);
        var z = pos.getZ(k);
        var ang = Math.atan2(z, x);
        var lobe = 1.0 + 0.11 * Math.sin(ang * 3.0 + seed) + 0.06 * Math.cos(ang * 5.0 - seed);
        // Slightly flatten underside for iconic horizontal Japanese pine cloud shelf
        var yScaled = y < 0 ? y * ry * 0.52 : y * ry;
        pos.setXYZ(k, x * rx * lobe, yScaled, z * rz * lobe);
      }
      geom.computeVertexNormals();
      return geom;
    }

    var padDefs = [
      // Tier 1 (lowest wide spreading shelves)
      { pos: [-21.0, 44.5, 7.5], r: [16.5, 6.2, 13.5], light: false, seed: 0.4 },
      { pos: [21.5, 50.5, -5.0], r: [16.0, 6.0, 13.0], light: false, seed: 1.7 },
      // Tier 2 (mid broad shelves wrapping front & back)
      { pos: [5.5, 54.0, 16.5], r: [14.5, 5.8, 12.0], light: true, seed: 2.5 },
      { pos: [-12.5, 60.5, -16.5], r: [15.5, 6.0, 12.8], light: false, seed: 3.3 },
      // Tier 3 (upper lush shelves)
      { pos: [14.5, 65.0, 7.0], r: [14.0, 5.8, 11.8], light: true, seed: 4.1 },
      { pos: [-11.5, 67.5, 3.0], r: [13.2, 5.6, 11.5], light: true, seed: 5.0 },
      // Tier 4 (broad crowning canopy, top at 71.8 + 8.2 = 80.0 exact!)
      { pos: [0.0, 71.8, -1.0], r: [17.8, 8.2, 15.6], light: true, seed: 0.9 }
    ];

    for (i = 0; i < padDefs.length; i++) {
      var pd = padDefs[i];
      var pad = new THREE.Mesh(
        makePinePad(pd.r[0], pd.r[1], pd.r[2], pd.seed),
        pd.light ? matNeedleLight : matNeedleDeep
      );
      pad.position.set(pd.pos[0], pd.pos[1], pd.pos[2]);
      group.add(pad);
    }

    return group;
  };
})();
