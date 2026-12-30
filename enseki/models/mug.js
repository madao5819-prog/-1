window.MODELS = window.MODELS || {};

window.MODELS.mug = function (THREE) {
  var group = new THREE.Group();
  group.name = 'mug';

  // Deterministic pseudo-random helper for consistent procedural textures
  function makeRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // =========================================================================
  // 1. Procedural Textures (3 canvases, each <= 512px)
  // =========================================================================

  // Texture 1: Golden beer gradient + rising effervescent micro-bubbles
  function createBeerTexture() {
    var w = 256;
    var h = 512;
    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d');

    // Vertical gradient (y=0 is top under foam, y=h is bottom near thick base)
    // Tuned warm and saturated so through 0.35 pale-blue glass it renders #f5a81c - #ffd052
    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#ffd440');
    grad.addColorStop(0.08, '#ffbe1a');
    grad.addColorStop(0.35, '#ffa00a');
    grad.addColorStop(0.72, '#ee7c00');
    grad.addColorStop(1.0, '#d86200');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle vertical caustic refraction stripes aligned with the 8 flutes
    for (var f = 0; f < 8; f++) {
      var cx = (f + 0.5) * (w / 8);
      var stripeGrad = ctx.createLinearGradient(cx - 16, 0, cx + 16, 0);
      stripeGrad.addColorStop(0.0, 'rgba(255, 225, 110, 0.0)');
      stripeGrad.addColorStop(0.5, 'rgba(255, 232, 130, 0.16)');
      stripeGrad.addColorStop(1.0, 'rgba(255, 225, 110, 0.0)');
      ctx.fillStyle = stripeGrad;
      ctx.fillRect(cx - 16, 0, 32, h);
    }

    // Soft bright frothy horizon right beneath the foam head
    var topGlow = ctx.createLinearGradient(0, 0, 0, 56);
    topGlow.addColorStop(0.0, 'rgba(255, 248, 210, 0.65)');
    topGlow.addColorStop(0.45, 'rgba(255, 224, 110, 0.25)');
    topGlow.addColorStop(1.0, 'rgba(255, 210, 80, 0.0)');
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, w, 56);

    // Rising streams of tiny bubbles
    var rand = makeRng(42019);
    var i, bx, by, br, alpha;

    // Fine background fizz (denser toward top)
    for (i = 0; i < 200; i++) {
      bx = rand() * w;
      by = Math.pow(rand(), 1.35) * (h - 24) + 8;
      br = 1.0 + rand() * 2.4;
      alpha = 0.22 + (1 - by / h) * 0.45;
      ctx.fillStyle = 'rgba(255, 246, 195, ' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distinct vertical rising bubble streams
    for (var s = 0; s < 14; s++) {
      var streamX = ((s + 0.3 + rand() * 0.4) / 14) * w;
      var count = 7 + Math.floor(rand() * 6);
      for (var k = 0; k < count; k++) {
        var frac = (k + rand() * 0.6) / count;
        by = 18 + frac * (h - 46);
        bx = (streamX + Math.sin(frac * 9 + s) * 4.5 + w) % w;
        br = 1.6 + (1 - frac) * 2.6 + rand() * 0.9;
        ctx.fillStyle = 'rgba(255, 248, 205, 0.62)';
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        // Tiny highlight dot on larger bubbles
        if (br > 2.6) {
          ctx.fillStyle = 'rgba(255, 255, 240, 0.85)';
          ctx.beginPath();
          ctx.arc(bx - br * 0.32, by - br * 0.32, br * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // Texture 2: Thick crystal glass base refraction (icy blue with warm golden top caustic)
  function createBaseTexture() {
    var w = 256;
    var h = 256;
    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d');

    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0.0, '#ffd878');
    grad.addColorStop(0.18, '#e8e4bc');
    grad.addColorStop(0.42, '#c8ecfa');
    grad.addColorStop(0.78, '#a6dcf4');
    grad.addColorStop(1.0, '#bce8fb');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 8 subtle refracted vertical crystal facet bands
    for (var f = 0; f < 8; f++) {
      var x0 = (f / 8) * w;
      var bw = w / 8;
      var fg = ctx.createLinearGradient(x0, 0, x0 + bw, 0);
      fg.addColorStop(0.0, 'rgba(255, 255, 255, 0.28)');
      fg.addColorStop(0.35, 'rgba(130, 195, 230, 0.14)');
      fg.addColorStop(0.65, 'rgba(240, 252, 255, 0.22)');
      fg.addColorStop(1.0, 'rgba(255, 255, 255, 0.28)');
      ctx.fillStyle = fg;
      ctx.fillRect(x0, 0, bw, h);
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // Texture 3: Creamy velvety micro-bubble foam
  function createFoamTexture() {
    var size = 256;
    var canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    var ctx = canvas.getContext('2d');

    ctx.fillStyle = '#fdf8ee';
    ctx.fillRect(0, 0, size, size);

    var rand = makeRng(91827);
    var i, x, y, r;

    // Soft cloudy patches for plush sculpted creaminess
    for (i = 0; i < 70; i++) {
      x = rand() * size;
      y = rand() * size;
      r = 8 + rand() * 18;
      var pg = ctx.createRadialGradient(x, y, 0, x, y, r);
      if (rand() > 0.45) {
        pg.addColorStop(0.0, 'rgba(255, 255, 255, 0.45)');
        pg.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      } else {
        pg.addColorStop(0.0, 'rgba(235, 222, 198, 0.32)');
        pg.addColorStop(1.0, 'rgba(235, 222, 198, 0.0)');
      }
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle tiny foam pores/bubbles (seamless wrap draw)
    for (i = 0; i < 240; i++) {
      x = rand() * size;
      y = rand() * size;
      r = 1.2 + rand() * 3.2;
      ctx.fillStyle = 'rgba(226, 212, 186, 0.30)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 255, 252, 0.60)';
      ctx.beginPath();
      ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  var beerTex = createBeerTexture();
  var baseTex = createBaseTexture();
  var foamTex = createFoamTexture();

  // =========================================================================
  // 2. Materials (8 total, <= 14 limit, shininess <= 60, dark specular)
  // =========================================================================

  var glassShellMat = new THREE.MeshPhongMaterial({
    color: 0xb6e4fa,
    emissive: 0x0d2230,
    specular: 0x4a6675,
    shininess: 52,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    side: THREE.FrontSide
  });

  var handleMat = new THREE.MeshPhongMaterial({
    color: 0xc2e9fc,
    emissive: 0x122a3a,
    specular: 0x4d6b7a,
    shininess: 55,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    side: THREE.FrontSide
  });

  var beerMat = new THREE.MeshPhongMaterial({
    map: beerTex,
    color: 0xffffff,
    emissive: 0x522200,
    specular: 0x3b2608,
    shininess: 22
  });

  var baseCoreMat = new THREE.MeshPhongMaterial({
    map: baseTex,
    color: 0xffffff,
    emissive: 0x102430,
    specular: 0x456070,
    shininess: 48
  });

  var foamMat = new THREE.MeshPhongMaterial({
    map: foamTex,
    color: 0xfdf8ef,
    emissive: 0x1a1610,
    specular: 0x242018,
    shininess: 8
  });

  var dripMat = new THREE.MeshPhongMaterial({
    map: foamTex,
    color: 0xfffcf5,
    emissive: 0x1c1812,
    specular: 0x383228,
    shininess: 22
  });

  var bubbleMat = new THREE.MeshPhongMaterial({
    color: 0xfff3c4,
    emissive: 0x553b08,
    specular: 0x554820,
    shininess: 45
  });

  var dropletMat = new THREE.MeshPhongMaterial({
    color: 0xe6f8ff,
    emissive: 0x1e3848,
    specular: 0x557080,
    shininess: 56,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.FrontSide
  });

  // =========================================================================
  // 3. Geometry Builders
  // =========================================================================

  var FLUTES = 8;
  var SEGS_PER_FLUTE = 4;
  var GLASS_RADIAL = FLUTES * SEGS_PER_FLUTE; // 32
  var FLUTE_DEPTH = 0.46;

  function evalFluteRadius(baseR, fluteMask, theta) {
    var norm = ((theta / (Math.PI * 2)) % 1 + 1) % 1;
    var flutePhase = (norm * FLUTES) % 1;
    var depth = Math.pow(Math.sin(Math.PI * flutePhase), 1.35) * FLUTE_DEPTH;
    return baseR - depth * fluteMask;
  }

  // Single-shell fluted outer glass (y = -7.0 to y = 8.0, radius 6.5, 8 vertical flutes)
  // 10 quad strips * 32 * 2 + 32 bottom cap = 672 tris
  function buildFlutedGlassGeometry() {
    var rings = [
      { y: -7.00, r: 5.72, fm: 0.00 }, // 0: bottom flat edge
      { y: -6.70, r: 6.38, fm: 0.00 }, // 1: rounded bottom corner
      { y: -5.65, r: 6.50, fm: 0.00 }, // 2: thick smooth foot band
      { y: -4.85, r: 6.48, fm: 0.55 }, // 3: flute lower arch
      { y: -4.05, r: 6.46, fm: 1.00 }, // 4: flute full depth bottom
      { y:  4.75, r: 6.50, fm: 1.00 }, // 5: flute full depth top
      { y:  5.60, r: 6.50, fm: 0.55 }, // 6: flute upper arch
      { y:  6.40, r: 6.50, fm: 0.00 }, // 7: smooth upper band
      { y:  7.55, r: 6.52, fm: 0.00 }, // 8: gently rounded rim swell
      { y:  8.00, r: 6.30, fm: 0.00 }, // 9: rim crest (exact y = 8.0)
      { y:  7.88, r: 5.96, fm: 0.00 }  // 10: rim inner tuck into foam (no inner wall!)
    ];

    var positions = [];
    var indices = [];
    var rCount = rings.length;
    var i, j, theta, rad;

    // Vertex 0: bottom center pole
    positions.push(0, -7.0, 0);

    // Ring vertices: indices 1 .. rCount * GLASS_RADIAL
    for (j = 0; j < rCount; j++) {
      var ring = rings[j];
      for (i = 0; i < GLASS_RADIAL; i++) {
        theta = (i / GLASS_RADIAL) * Math.PI * 2;
        rad = evalFluteRadius(ring.r, ring.fm, theta);
        positions.push(rad * Math.cos(theta), ring.y, rad * Math.sin(theta));
      }
    }

    // Bottom cap fan (outward normal = -Y)
    for (i = 0; i < GLASS_RADIAL; i++) {
      var iNext = (i + 1) % GLASS_RADIAL;
      indices.push(0, 1 + i, 1 + iNext);
    }

    // Side quad strips (outward normal = +R)
    for (j = 0; j < rCount - 1; j++) {
      var rowA = 1 + j * GLASS_RADIAL;
      var rowB = 1 + (j + 1) * GLASS_RADIAL;
      for (i = 0; i < GLASS_RADIAL; i++) {
        var nextI = (i + 1) % GLASS_RADIAL;
        var a0 = rowA + i;
        var a1 = rowA + nextI;
        var b0 = rowB + i;
        var b1 = rowB + nextI;
        indices.push(a0, b0, b1);
        indices.push(a0, b1, a1);
      }
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Smooth closed revolved cylinder with UVs for beer & thick base core
  function buildClosedRevolvedGeometry(profile, radialSegs) {
    // profile: array of { y, r, v } from bottom edge to top edge (bottom & top poles added)
    var positions = [];
    var uvs = [];
    var indices = [];
    var rCount = profile.length;
    var i, j, theta, u;

    var botY = profile[0].y;
    var topY = profile[rCount - 1].y;

    // 0: bottom center, 1: top center
    positions.push(0, botY, 0);
    uvs.push(0.5, profile[0].v);
    positions.push(0, topY, 0);
    uvs.push(0.5, profile[rCount - 1].v);

    var ringStart = 2;
    var stride = radialSegs + 1;

    for (j = 0; j < rCount; j++) {
      var p = profile[j];
      for (i = 0; i <= radialSegs; i++) {
        u = i / radialSegs;
        theta = u * Math.PI * 2;
        positions.push(p.r * Math.cos(theta), p.y, p.r * Math.sin(theta));
        uvs.push(u, p.v);
      }
    }

    // Bottom cap (outward = -Y)
    for (i = 0; i < radialSegs; i++) {
      indices.push(0, ringStart + i, ringStart + i + 1);
    }

    // Side strips (outward = +R)
    for (j = 0; j < rCount - 1; j++) {
      var rowA = ringStart + j * stride;
      var rowB = ringStart + (j + 1) * stride;
      for (i = 0; i < radialSegs; i++) {
        var a0 = rowA + i;
        var a1 = rowA + i + 1;
        var b0 = rowB + i;
        var b1 = rowB + i + 1;
        indices.push(a0, b0, b1);
        indices.push(a0, b1, a1);
      }
    }

    // Top cap (outward = +Y)
    var topRow = ringStart + (rCount - 1) * stride;
    for (i = 0; i < radialSegs; i++) {
      indices.push(1, topRow + i + 1, topRow + i);
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Sculpted thick glass handle on +X side (world x = 6.30 .. 13.00)
  // Built relative to local origin (cx, cy, 0) for accurate transparent depth sorting
  // 14 * 9 * 2 = 252 tris
  function buildHandleGeometry(cx, cy) {
    var curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(6.30 - cx,  5.10 - cy, 0),
      new THREE.Vector3(9.20 - cx,  5.45 - cy, 0),
      new THREE.Vector3(11.55 - cx, 4.30 - cy, 0),
      new THREE.Vector3(11.88 - cx, 0.55 - cy, 0),
      new THREE.Vector3(11.35 - cx, -3.20 - cy, 0),
      new THREE.Vector3(9.10 - cx, -4.55 - cy, 0),
      new THREE.Vector3(6.30 - cx, -4.35 - cy, 0)
    ]);

    var lenSegs = 14;
    var radSegs = 9;
    var positions = [];
    var indices = [];
    var s, j, u, pt, tan, nx, ny, phi, flare, thumb, rn, rz;

    for (s = 0; s <= lenSegs; s++) {
      u = s / lenSegs;
      pt = curve.getPoint(u);
      tan = curve.getTangent(u).normalize();
      // Planar outward normal in XY plane (guaranteed non-zero, zero twist)
      nx = -tan.y;
      ny = tan.x;

      // Flared molten-glass joins at both ends + subtle ergonomic thumb crest near top bend
      var startF = Math.max(0, 1 - u * 4.5);
      var endF = Math.max(0, (u - 0.78) * 4.5);
      flare = 1.0 + 0.28 * (startF * startF + endF * endF);
      thumb = 1.0 + 0.14 * Math.exp(-Math.pow((u - 0.17) / 0.08, 2));

      rn = 1.10 * flare * thumb;
      rz = 1.26 * flare;

      for (j = 0; j < radSegs; j++) {
        phi = (j / radSegs) * Math.PI * 2;
        var c = Math.cos(phi);
        var sn = Math.sin(phi);
        var vx = pt.x + nx * (rn * c);
        var vy = pt.y + ny * (rn * c);
        var vz = pt.z + rz * sn;
        // Weld start & end rings cleanly onto the r = 6.50 outer glass cylinder
        if (s === 0 || s === lenSegs) {
          var worldX = Math.sqrt(Math.max(0.1, 6.50 * 6.50 - vz * vz));
          vx = worldX - cx;
        }
        positions.push(vx, vy, vz);
      }
    }

    for (s = 0; s < lenSegs; s++) {
      var rowA = s * radSegs;
      var rowB = (s + 1) * radSegs;
      for (j = 0; j < radSegs; j++) {
        var jNext = (j + 1) % radSegs;
        var a0 = rowA + j;
        var a1 = rowA + jNext;
        var b0 = rowB + j;
        var b1 = rowB + jNext;
        indices.push(a0, a1, b1);
        indices.push(a0, b1, b0);
      }
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Smooth organic overflowing foam drip (local y = 0 at rim down to y = -length)
  // 5 quad strips * 7 * 2 + 7 bottom cap = 77 tris per drip
  function buildFoamDripGeometry(length, width) {
    var radSegs = 7;
    // Profile rings from top (t=0) toward plump teardrop bottom
    var rings = [
      { t: 0.00, rx: width * 0.96, rzOut: width * 0.46, rzIn: width * 0.16 },
      { t: 0.24, rx: width * 0.68, rzOut: width * 0.36, rzIn: width * 0.16 },
      { t: 0.54, rx: width * 0.62, rzOut: width * 0.36, rzIn: width * 0.16 },
      { t: 0.77, rx: width * 0.92, rzOut: width * 0.54, rzIn: width * 0.18 },
      { t: 0.91, rx: width * 0.70, rzOut: width * 0.44, rzIn: width * 0.16 },
      { t: 0.97, rx: width * 0.34, rzOut: width * 0.24, rzIn: width * 0.10 }
    ];

    var positions = [];
    var uvs = [];
    var indices = [];
    var rCount = rings.length;
    var j, i, theta, c, s, zVal;

    for (j = 0; j < rCount; j++) {
      var ring = rings[j];
      var y = -ring.t * length;
      for (i = 0; i < radSegs; i++) {
        theta = (i / radSegs) * Math.PI * 2;
        c = Math.cos(theta);
        s = Math.sin(theta);
        // Local +Z faces radially outward from mug; -Z hugs mug wall
        zVal = s >= 0 ? s * ring.rzOut : s * ring.rzIn;
        positions.push(c * ring.rx, y, zVal);
        uvs.push(i / radSegs, 1 - ring.t);
      }
    }

    // Bottom tip vertex
    var tipIndex = rCount * radSegs;
    positions.push(0, -length, width * 0.08);
    uvs.push(0.5, 0);

    for (j = 0; j < rCount - 1; j++) {
      var rowA = j * radSegs;
      var rowB = (j + 1) * radSegs;
      for (i = 0; i < radSegs; i++) {
        var iNext = (i + 1) % radSegs;
        var a0 = rowA + i;
        var a1 = rowA + iNext;
        var b0 = rowB + i;
        var b1 = rowB + iNext;
        indices.push(a0, a1, b1);
        indices.push(a0, b1, b0);
      }
    }

    // Rounded bottom droplet tip cap
    var lastRow = (rCount - 1) * radSegs;
    for (i = 0; i < radSegs; i++) {
      var nextI = (i + 1) % radSegs;
      indices.push(lastRow + i, lastRow + nextI, tipIndex);
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // =========================================================================
  // 4. Assemble Opaque Core (Thick Base, Golden Beer, Rising Bubbles, Foam)
  // =========================================================================

  // Thick glass base inner core (y = -6.65 to -4.75, inset cleanly from outer glass and beer)
  // 3 * 20 * 2 + 40 = 160 tris
  var baseProfile = [
    { y: -6.65, r: 5.10, v: 0.00 },
    { y: -6.30, r: 5.52, v: 0.22 },
    { y: -5.05, r: 5.52, v: 0.84 },
    { y: -4.75, r: 5.20, v: 1.00 }
  ];
  var baseCoreMesh = new THREE.Mesh(
    buildClosedRevolvedGeometry(baseProfile, 20),
    baseCoreMat
  );
  baseCoreMesh.name = 'thick_base_core';
  group.add(baseCoreMesh);

  // Golden beer liquid (y = -4.50 to 8.05, radius ~5.50, 0.25 gap above base, >= 0.45 inside glass)
  // 4 * 20 * 2 + 40 = 200 tris
  var beerProfile = [
    { y: -4.50, r: 5.12, v: 0.00 },
    { y: -4.15, r: 5.45, v: 0.05 },
    { y:  1.80, r: 5.50, v: 0.50 },
    { y:  7.75, r: 5.55, v: 0.96 },
    { y:  8.05, r: 5.30, v: 1.00 }
  ];
  var beerMesh = new THREE.Mesh(
    buildClosedRevolvedGeometry(beerProfile, 20),
    beerMat
  );
  beerMesh.name = 'beer_liquid';
  group.add(beerMesh);

  // 9 Rising 3D bubbles hovering between beer surface (5.50) and fluted glass valley (6.00)
  // 9 * 30 = 270 tris
  var bubbleGeom = new THREE.SphereGeometry(1, 5, 4);
  var bubbleData = [
    { a: -1.78, y: -2.4, r: 0.16 },
    { a: -1.72, y:  0.8, r: 0.21 },
    { a: -1.68, y:  4.2, r: 0.23 },
    { a: -1.16, y: -0.7, r: 0.18 },
    { a: -1.10, y:  3.0, r: 0.22 },
    { a: -2.72, y: -1.6, r: 0.17 },
    { a: -2.66, y:  2.5, r: 0.22 },
    { a:  1.85, y:  0.2, r: 0.20 },
    { a:  1.92, y:  4.5, r: 0.22 }
  ];
  for (var bi = 0; bi < bubbleData.length; bi++) {
    var bd = bubbleData[bi];
    var bMesh = new THREE.Mesh(bubbleGeom, bubbleMat);
    var br = 5.66;
    bMesh.position.set(Math.cos(bd.a) * br, bd.y, Math.sin(bd.a) * br);
    bMesh.scale.set(bd.r * 0.9, bd.r * 1.08, bd.r * 0.9);
    group.add(bMesh);
  }

  // Fluffy White Foam Head (y = 8 to 14, overlapping big & small smooth puffs)
  var foamGroup = new THREE.Group();
  foamGroup.name = 'foam_head';

  var crownGeom = new THREE.SphereGeometry(1, 9, 6); // 90 tris
  var rimGeom = new THREE.SphereGeometry(1, 7, 5);   // 56 tris
  var accentGeom = new THREE.SphereGeometry(1, 6, 4); // 36 tris

  // 8 Rim collar puffs overhanging the rim slightly (8 * 56 = 448 tris)
  var rimPuffs = [
    { x: -0.2, y: 9.1, z: -4.4, sx: 2.75, sy: 2.15, sz: 2.65 },
    { x:  3.3, y: 9.2, z: -3.1, sx: 2.55, sy: 2.10, sz: 2.55 },
    { x:  4.5, y: 9.0, z:  0.2, sx: 2.50, sy: 2.05, sz: 2.50 },
    { x:  3.1, y: 9.1, z:  3.3, sx: 2.60, sy: 2.15, sz: 2.55 },
    { x: -0.3, y: 9.0, z:  4.5, sx: 2.65, sy: 2.10, sz: 2.60 },
    { x: -3.4, y: 9.3, z:  3.0, sx: 2.55, sy: 2.15, sz: 2.55 },
    { x: -4.5, y: 9.0, z: -0.3, sx: 2.65, sy: 2.10, sz: 2.55 },
    { x: -3.3, y: 9.2, z: -3.2, sx: 2.55, sy: 2.20, sz: 2.50 }
  ];
  for (var ri = 0; ri < rimPuffs.length; ri++) {
    var rp = rimPuffs[ri];
    var rMesh = new THREE.Mesh(rimGeom, foamMat);
    rMesh.position.set(rp.x, rp.y, rp.z);
    rMesh.scale.set(rp.sx, rp.sy, rp.sz);
    foamGroup.add(rMesh);
  }

  // 5 Large crown puffs rising smoothly up to y = 14.0 (5 * 90 = 450 tris)
  var crownPuffs = [
    { x: -0.3, y: 11.4, z: -0.2, sx: 2.85, sy: 2.60, sz: 2.80 }, // top peak -> y = 14.0
    { x: -2.3, y: 10.7, z: -1.8, sx: 2.55, sy: 2.35, sz: 2.50 },
    { x:  2.2, y: 10.5, z: -1.7, sx: 2.45, sy: 2.25, sz: 2.40 },
    { x:  1.9, y: 10.8, z:  2.0, sx: 2.55, sy: 2.30, sz: 2.50 },
    { x: -2.0, y: 10.4, z:  2.1, sx: 2.40, sy: 2.20, sz: 2.40 }
  ];
  for (var ci = 0; ci < crownPuffs.length; ci++) {
    var cp = crownPuffs[ci];
    var cMesh = new THREE.Mesh(crownGeom, foamMat);
    cMesh.position.set(cp.x, cp.y, cp.z);
    cMesh.scale.set(cp.sx, cp.sy, cp.sz);
    foamGroup.add(cMesh);
  }

  // 4 Smaller accent puffs for rich big-and-small cloud silhouette (4 * 36 = 144 tris)
  var accentPuffs = [
    { x:  0.9, y: 12.6, z: -1.4, sx: 1.35, sy: 1.20, sz: 1.30 },
    { x: -2.1, y: 11.8, z:  0.7, sx: 1.45, sy: 1.30, sz: 1.40 },
    { x:  2.5, y:  9.8, z: -3.7, sx: 1.35, sy: 1.20, sz: 1.35 },
    { x: -3.8, y:  9.7, z: -2.3, sx: 1.40, sy: 1.25, sz: 1.35 }
  ];
  for (var ai = 0; ai < accentPuffs.length; ai++) {
    var ap = accentPuffs[ai];
    var aMesh = new THREE.Mesh(accentGeom, foamMat);
    aMesh.position.set(ap.x, ap.y, ap.z);
    aMesh.scale.set(ap.sx, ap.sy, ap.sz);
    foamGroup.add(aMesh);
  }

  // 4 Overflowing foam drips aligned on glass ridges so they hug tightly (4 * 77 = 308 tris)
  var dripSpecs = [
    { angle: -Math.PI * 0.75, len: 4.5, width: 0.94 }, // Front-left long drip
    { angle: -Math.PI * 0.25, len: 2.8, width: 0.80 }, // Front-right short drip
    { angle:  Math.PI,        len: 3.6, width: 0.86 }, // Left medium drip
    { angle:  Math.PI * 0.25, len: 3.1, width: 0.82 }  // Back-right medium drip
  ];
  for (var di = 0; di < dripSpecs.length; di++) {
    var ds = dripSpecs[di];
    var dripMesh = new THREE.Mesh(
      buildFoamDripGeometry(ds.len, ds.width),
      dripMat
    );
    var dRad = 6.62;
    dripMesh.position.set(
      Math.cos(ds.angle) * dRad,
      8.35,
      Math.sin(ds.angle) * dRad
    );
    // Rotate local +Z to point radially outward along (cos(a), 0, sin(a))
    dripMesh.rotation.y = Math.PI / 2 - ds.angle;
    foamGroup.add(dripMesh);
  }

  group.add(foamGroup);

  // =========================================================================
  // 5. Transparent Glass Shell, Handle & Water Droplets
  // =========================================================================

  // Single-shell outer fluted glass (depthWrite: false, renderOrder: 2)
  // 672 tris
  var glassMesh = new THREE.Mesh(buildFlutedGlassGeometry(), glassShellMat);
  glassMesh.name = 'glass_shell';
  glassMesh.renderOrder = 2;
  group.add(glassMesh);

  // Thick glass handle on +X side (x = 6.3..13.0)
  // 252 tris
  var handleCX = 9.5;
  var handleCY = 0.3;
  var handleMesh = new THREE.Mesh(
    buildHandleGeometry(handleCX, handleCY),
    handleMat
  );
  handleMesh.name = 'glass_handle';
  handleMesh.position.set(handleCX, handleCY, 0);
  handleMesh.renderOrder = 2;
  group.add(handleMesh);

  // 9 Glistening condensation water droplets on outside of glass (9 * 30 = 270 tris)
  var dropletGeom = new THREE.SphereGeometry(1, 5, 4);
  var dropletData = [
    { a: -1.52, y:  1.6, r: 0.32, elong: 1.40 },
    { a: -1.34, y: -1.5, r: 0.24, elong: 1.25 },
    { a: -1.88, y: -0.2, r: 0.28, elong: 1.35 },
    { a: -0.74, y:  2.4, r: 0.30, elong: 1.38 },
    { a: -0.60, y: -2.2, r: 0.22, elong: 1.20 },
    { a: -2.46, y:  0.8, r: 0.28, elong: 1.32 },
    { a: -2.98, y: -1.8, r: 0.26, elong: 1.28 },
    { a:  2.15, y:  1.9, r: 0.30, elong: 1.36 },
    { a:  1.25, y: -0.8, r: 0.26, elong: 1.30 }
  ];
  for (var wi = 0; wi < dropletData.length; wi++) {
    var wd = dropletData[wi];
    var wMesh = new THREE.Mesh(dropletGeom, dropletMat);
    // Compute exact fluted outer glass radius at droplet angle and nestle snugly
    var surfR = evalFluteRadius(6.48, 1.0, wd.a);
    var dropR = surfR + wd.r * 0.30;
    wMesh.position.set(Math.cos(wd.a) * dropR, wd.y, Math.sin(wd.a) * dropR);
    wMesh.rotation.y = Math.PI / 2 - wd.a;
    // Slightly flattened radially (Z), elongated vertically (Y) like a cold bead
    wMesh.scale.set(wd.r * 0.92, wd.r * wd.elong, wd.r * 0.68);
    wMesh.renderOrder = 3;
    group.add(wMesh);
  }

  return group;
};
