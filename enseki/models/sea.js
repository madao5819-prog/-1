(function () {
  'use strict';

  window.MODELS = window.MODELS || {};

  // ---------------------------------------------------------------------------
  // Procedural Texture Cache (max 3 CanvasTextures total, each 512x512)
  // ---------------------------------------------------------------------------
  var cachedTHREE = null;
  var texCache = {};

  function getTexture(THREE, name) {
    if (cachedTHREE !== THREE) {
      cachedTHREE = THREE;
      texCache = {};
    }
    if (texCache[name]) {
      texCache[name].needsUpdate = true;
      return texCache[name];
    }
    var tex = null;
    if (name === 'house') tex = createHouseTexture(THREE);
    else if (name === 'beach') tex = createBeachTexture(THREE);
    else if (name === 'coast') tex = createCoastTexture(THREE);
    texCache[name] = tex;
    return tex;
  }

  // Deterministic pseudo-random helper for organic texture strokes
  function makeRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  // Texture 1 (512x512): Wood planks (Q1), Thatched roof (Q2), Yoshizu (Q3), Nobori "氷" (Q4)
  function createHouseTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    var ctx = c.getContext('2d');
    var rand = makeRng(104729);
    var i, j, x, y;

    // --- Q1 (Top-Left: 0..256, 0..256 -> u:0..0.5, v:0.5..1.0): Warm Wood Planks ---
    ctx.fillStyle = '#c88d52';
    ctx.fillRect(0, 0, 256, 256);
    var plankH = 32;
    var plankColors = ['#cf9458', '#c18347', '#d59d63', '#b97b41', '#cc9053', '#c4864b', '#d1985e', '#bc7f45'];
    for (i = 0; i < 8; i++) {
      y = i * plankH;
      ctx.fillStyle = plankColors[i % plankColors.length];
      ctx.fillRect(0, y, 256, plankH);
      // Subtle wood grain streaks
      for (j = 0; j < 18; j++) {
        ctx.fillStyle = j % 2 === 0 ? 'rgba(110, 62, 24, 0.14)' : 'rgba(255, 224, 175, 0.14)';
        ctx.fillRect(0, y + 2 + rand() * (plankH - 4), 256, 1 + rand() * 2);
      }
      // Plank seam
      ctx.fillStyle = '#754621';
      ctx.fillRect(0, y, 256, 2);
      // Highlight below seam
      ctx.fillStyle = 'rgba(255, 232, 195, 0.28)';
      ctx.fillRect(0, y + 2, 256, 1.5);
      // Vertical butt joint + nail dots
      var jointX = ((i * 89 + 47) % 190) + 32;
      ctx.fillStyle = '#754621';
      ctx.fillRect(jointX, y, 2, plankH);
      ctx.fillStyle = '#5c3618';
      ctx.beginPath();
      ctx.arc(jointX - 6, y + 9, 1.6, 0, Math.PI * 2);
      ctx.arc(jointX - 6, y + plankH - 9, 1.6, 0, Math.PI * 2);
      ctx.arc(jointX + 8, y + 9, 1.6, 0, Math.PI * 2);
      ctx.arc(jointX + 8, y + plankH - 9, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // --- Q2 (Top-Right: 256..512, 0..256 -> u:0.5..1.0, v:0.5..1.0): Golden Thatched Roof ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(256, 0, 256, 256);
    ctx.clip();
    ctx.fillStyle = '#cfa04e';
    ctx.fillRect(256, 0, 256, 256);
    // Layered thatch tiers (top=ridge, bottom=eaves)
    var tiers = 6;
    var tierH = 256 / tiers;
    for (i = 0; i < tiers; i++) {
      y = i * tierH;
      var grad = ctx.createLinearGradient(0, y, 0, y + tierH);
      grad.addColorStop(0, '#a06e2c');
      grad.addColorStop(0.22, '#d8ac58');
      grad.addColorStop(0.78, '#e3ba68');
      grad.addColorStop(1, '#8a5b22');
      ctx.fillStyle = grad;
      ctx.fillRect(256, y, 256, tierH);
      // Individual straw fibers
      for (j = 0; j < 110; j++) {
        x = 256 + rand() * 256;
        var len = tierH * (0.65 + rand() * 0.45);
        var drift = (rand() - 0.5) * 4;
        ctx.strokeStyle = j % 3 === 0 ? '#f0ce7e' : (j % 3 === 1 ? '#b88338' : '#8f5f24');
        ctx.lineWidth = 1.2 + rand() * 1.6;
        ctx.beginPath();
        ctx.moveTo(x, y + rand() * 4);
        ctx.lineTo(x + drift, y + len);
        ctx.stroke();
      }
      // Tier edge shadow scallops
      ctx.fillStyle = 'rgba(72, 42, 14, 0.35)';
      ctx.fillRect(256, y + tierH - 3.5, 256, 3.5);
    }
    ctx.restore();

    // --- Q3 (Bottom-Left: 0..256, 256..512 -> u:0..0.5, v:0..0.5): Yoshizu Reed Screen ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 256, 256, 256);
    ctx.clip();
    ctx.fillStyle = '#8b6332';
    ctx.fillRect(0, 256, 256, 256);
    var reedW = 6.4;
    for (i = 0; i < 40; i++) {
      x = i * reedW;
      var shade = rand();
      ctx.fillStyle = shade < 0.33 ? '#d8b068' : (shade < 0.66 ? '#c89b52' : '#e2be79');
      ctx.fillRect(x + 0.8, 256, reedW - 1.6, 256);
      // Bamboo highlight & node marks
      ctx.fillStyle = 'rgba(255, 240, 200, 0.35)';
      ctx.fillRect(x + 1.5, 256, 1.4, 256);
      ctx.fillStyle = '#8c612c';
      var nodeY = 270 + ((i * 53) % 210);
      ctx.fillRect(x + 0.8, nodeY, reedW - 1.6, 2.5);
    }
    // Horizontal dark woven binding cords
    var bindYs = [284, 344, 412, 476];
    for (i = 0; i < bindYs.length; i++) {
      y = bindYs[i];
      ctx.fillStyle = '#3b2819';
      ctx.fillRect(0, y, 256, 6);
      ctx.fillStyle = '#5c412b';
      for (j = 0; j < 20; j++) {
        ctx.fillRect(j * 12.8 + 2, y + 1, 6, 4);
      }
    }
    ctx.restore();

    // --- Q4 (Bottom-Right: 256..512, 256..512 -> u:0.5..1.0, v:0..0.5): Nobori Banner "氷" ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(256, 256, 256, 256);
    ctx.clip();
    // Crisp warm-white cloth base
    ctx.fillStyle = '#f8f5ee';
    ctx.fillRect(256, 256, 256, 256);

    // Subtle festive red top stripe accent
    ctx.fillStyle = '#e03940';
    ctx.fillRect(256, 256, 256, 16);

    // Vivid coastal blue waves at the bottom of the flag
    ctx.fillStyle = '#1b85c4';
    ctx.beginPath();
    ctx.moveTo(256, 456);
    for (x = 256; x <= 512; x += 8) {
      y = 452 + Math.sin((x - 256) * 0.065) * 11;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(512, 512);
    ctx.lineTo(256, 512);
    ctx.closePath();
    ctx.fill();

    // Second lighter turquoise wave crest
    ctx.fillStyle = '#3db5e0';
    ctx.beginPath();
    ctx.moveTo(256, 476);
    for (x = 256; x <= 512; x += 8) {
      y = 474 + Math.cos((x - 256) * 0.075) * 9;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(512, 512);
    ctx.lineTo(256, 512);
    ctx.closePath();
    ctx.fill();

    // White foam arc lines
    ctx.strokeStyle = '#f8f5ee';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (x = 266; x <= 502; x += 6) {
      y = 463 + Math.sin((x - 256) * 0.065) * 10;
      if (x === 266) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Crisp vector-drawn Kanji 「氷」 (Ice) in vibrant kakigori red (font-independent!)
    ctx.strokeStyle = '#d92832';
    ctx.fillStyle = '#d92832';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 1) Center vertical hook stroke (亅)
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(384, 294);
    ctx.lineTo(384, 418);
    ctx.quadraticCurveTo(384, 434, 368, 430);
    ctx.lineTo(354, 422);
    ctx.stroke();

    // 2) Top-left accent dot (丶)
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(316, 304);
    ctx.lineTo(338, 322);
    ctx.stroke();

    // 3) Left horizontal-to-sweeping stroke (フ)
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(298, 356);
    ctx.lineTo(346, 349);
    ctx.quadraticCurveTo(340, 392, 294, 426);
    ctx.stroke();

    // 4) Right upper flick inward (ノ)
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(458, 316);
    ctx.quadraticCurveTo(434, 340, 404, 358);
    ctx.stroke();

    // 5) Right lower sweeping leg (乀)
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(394, 354);
    ctx.quadraticCurveTo(426, 396, 472, 424);
    ctx.stroke();

    ctx.restore();

    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // Texture 2 (512x512): 3 Surfboard patterns (Top), Striped Lounger (BL), 8-Panel Red/White Umbrella (BR)
  function createBeachTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    var ctx = c.getContext('2d');
    var i, a;

    // --- Surfboard 1 (cx: 0..170, cy: 0..256): Classic Sunset Racing Stripes ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 170, 256);
    ctx.clip();
    ctx.fillStyle = '#f6efe2';
    ctx.fillRect(0, 0, 170, 256);
    // Warm sunset nose dip
    ctx.fillStyle = '#f4a236';
    ctx.fillRect(0, 0, 170, 56);
    ctx.fillStyle = '#e63946';
    ctx.fillRect(0, 52, 170, 14);
    // Center bold coral-red stripe + gold pinstripes
    ctx.fillStyle = '#e63946';
    ctx.fillRect(67, 0, 36, 256);
    ctx.fillStyle = '#f4b942';
    ctx.fillRect(54, 0, 7, 256);
    ctx.fillRect(109, 0, 7, 256);
    // Stylized sunset sun & ocean wave emblem mid-board
    ctx.fillStyle = '#f7c948';
    ctx.beginPath();
    ctx.arc(85, 148, 36, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#1d93b8';
    ctx.fillRect(36, 148, 98, 22);
    ctx.fillStyle = '#f6efe2';
    ctx.beginPath();
    ctx.arc(62, 162, 14, Math.PI, 0);
    ctx.arc(88, 162, 14, Math.PI, 0);
    ctx.arc(112, 162, 14, Math.PI, 0);
    ctx.fill();
    ctx.restore();

    // --- Surfboard 2 (cx: 170..340, cy: 0..256): Tropical Turquoise & Hibiscus ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(170, 0, 170, 256);
    ctx.clip();
    ctx.fillStyle = '#20a8b8';
    ctx.fillRect(170, 0, 170, 256);
    // Soft mint diagonal wave bands
    ctx.fillStyle = '#4ad1d4';
    ctx.beginPath();
    ctx.moveTo(170, 70);
    ctx.quadraticCurveTo(255, 36, 340, 82);
    ctx.lineTo(340, 152);
    ctx.quadraticCurveTo(255, 118, 170, 166);
    ctx.closePath();
    ctx.fill();
    // Cream center stringer
    ctx.fillStyle = '#f7f1e3';
    ctx.fillRect(251, 0, 8, 256);
    // Draw 3 playful 5-petal hibiscus flowers
    var flowers = [
      { cx: 222, cy: 78, rad: 24, col: '#ff6b6b' },
      { cx: 288, cy: 144, rad: 26, col: '#ffd166' },
      { cx: 226, cy: 202, rad: 22, col: '#ff8fa3' }
    ];
    for (i = 0; i < flowers.length; i++) {
      var fl = flowers[i];
      ctx.fillStyle = fl.col;
      for (var p = 0; p < 5; p++) {
        a = (p * Math.PI * 2) / 5 - Math.PI / 2;
        ctx.beginPath();
        ctx.arc(fl.cx + Math.cos(a) * fl.rad * 0.56, fl.cy + Math.sin(a) * fl.rad * 0.56, fl.rad * 0.48, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(fl.cx, fl.cy, fl.rad * 0.28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // --- Surfboard 3 (cx: 340..512, cy: 0..256): Retro Pop Chevron ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(340, 0, 172, 256);
    ctx.clip();
    ctx.fillStyle = '#f7c43b';
    ctx.fillRect(340, 0, 172, 256);
    var chevColors = ['#1f6fb2', '#f7f1e3', '#e84a5f', '#1f6fb2', '#f7f1e3', '#2ec4b6'];
    for (i = 0; i < chevColors.length; i++) {
      var cy = 22 + i * 36;
      ctx.fillStyle = chevColors[i];
      ctx.beginPath();
      ctx.moveTo(340, cy + 28);
      ctx.lineTo(426, cy - 12);
      ctx.lineTo(512, cy + 28);
      ctx.lineTo(512, cy + 50);
      ctx.lineTo(426, cy + 10);
      ctx.lineTo(340, cy + 50);
      ctx.closePath();
      ctx.fill();
    }
    // Crisp dark center stringer
    ctx.fillStyle = '#183a5a';
    ctx.fillRect(423, 0, 6, 256);
    ctx.restore();

    // --- Bottom-Left (0..256, 256..512): Resort Striped Lounger Fabric ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 256, 256, 256);
    ctx.clip();
    var stripeCount = 8;
    var sw = 256 / stripeCount;
    for (i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#1b99c4' : '#f6f1e6';
      ctx.fillRect(i * sw, 256, sw + 0.5, 256);
      // Subtle accent pinstripe inside blue stripes
      if (i % 2 === 0) {
        ctx.fillStyle = '#4cc4e8';
        ctx.fillRect(i * sw + sw * 0.42, 256, sw * 0.16, 256);
      }
    }
    // Soft woven cross-thread sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    for (i = 256; i < 512; i += 6) {
      ctx.fillRect(0, i, 256, 2);
    }
    ctx.restore();

    // --- Bottom-Right (256..512, 256..512): 8-Panel Red & White Beach Umbrella ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(256, 256, 256, 256);
    ctx.clip();
    var ux = 384;
    var uy = 384;
    var ur = 128;
    ctx.fillStyle = '#f5efe4';
    ctx.fillRect(256, 256, 256, 256);
    for (i = 0; i < 8; i++) {
      // Align 8 wedges with umbrella canopy lobes (starting from angle 0 = +Z)
      var a0 = (i * Math.PI) / 4;
      var a1 = ((i + 1) * Math.PI) / 4;
      ctx.fillStyle = i % 2 === 0 ? '#e33b44' : '#f7f2e8';
      ctx.beginPath();
      ctx.moveTo(ux, uy);
      ctx.arc(ux, uy, ur, a0, a1);
      ctx.closePath();
      ctx.fill();
      // Subtle rib seam shadow
      ctx.strokeStyle = 'rgba(80, 20, 20, 0.22)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ux, uy);
      ctx.lineTo(ux + Math.cos(a0) * ur, uy + Math.sin(a0) * ur);
      ctx.stroke();
    }
    // Decorative scalloped border accent near outer edge
    ctx.strokeStyle = 'rgba(255, 248, 236, 0.65)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ux, uy, ur * 0.89, 0, Math.PI * 2);
    ctx.stroke();
    // Center crown button ring
    ctx.fillStyle = '#e33b44';
    ctx.beginPath();
    ctx.arc(ux, uy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // Texture 3 (512x512): 6-Color Beach Ball (Top full-width), Lighthouse Tower (BL), Lantern + Lifebuoy (BR)
  function createCoastTexture(THREE) {
    var c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    var ctx = c.getContext('2d');
    var i, x, y;

    // --- Top Half (0..512, 0..256 -> u:0..1, v:0.5..1.0): 6-Color Beach Ball ---
    var ballColors = ['#e63946', '#f77f00', '#fcbf49', '#2ec4b6', '#1e88d6', '#e04f97'];
    var bw = 512 / 6;
    for (i = 0; i < 6; i++) {
      ctx.fillStyle = ballColors[i];
      ctx.fillRect(i * bw, 0, bw + 1, 256);
      // Crisp white panel seam
      ctx.fillStyle = '#f8f5ee';
      ctx.fillRect(i * bw - 2, 0, 4, 256);
    }
    ctx.fillStyle = '#f8f5ee';
    ctx.fillRect(510, 0, 2, 256);
    // Glossy white polar button caps (top & bottom of top half)
    ctx.fillStyle = '#f8f5ee';
    ctx.fillRect(0, 0, 512, 34);
    ctx.fillRect(0, 222, 512, 34);
    // Subtle dark seam rings around polar caps
    ctx.fillStyle = 'rgba(40, 40, 50, 0.16)';
    ctx.fillRect(0, 34, 512, 3);
    ctx.fillRect(0, 219, 512, 3);

    // --- Bottom-Left (0..256, 256..512 -> u:0..0.5, v:0..0.5): Lighthouse Red & White Bands ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 256, 256, 256);
    ctx.clip();
    // 5 horizontal painted stripes (top=cy 256 -> v=0.5, bottom=cy 512 -> v=0.0)
    var lhBands = [
      { y0: 256, h: 48, col: '#f2ede4' }, // top neck white
      { y0: 304, h: 52, col: '#de343a' }, // upper red band
      { y0: 356, h: 54, col: '#f2ede4' }, // middle white band
      { y0: 410, h: 52, col: '#de343a' }, // lower red band
      { y0: 462, h: 50, col: '#f2ede4' }  // base white band
    ];
    for (i = 0; i < lhBands.length; i++) {
      ctx.fillStyle = lhBands[i].col;
      ctx.fillRect(0, lhBands[i].y0, 256, lhBands[i].h + 1);
    }
    // Subtle horizontal masonry seams for tactile craftsmanship
    ctx.fillStyle = 'rgba(50, 35, 35, 0.11)';
    for (y = 264; y < 512; y += 16) {
      ctx.fillRect(0, y, 256, 1.5);
    }
    // Subtle recessed stone base trim at bottom
    ctx.fillStyle = '#d9d2c5';
    ctx.fillRect(0, 494, 256, 18);
    ctx.restore();

    // --- Bottom-Right Left Sub-strip (256..384, 256..512): Glowing Paper Lantern (Chouchin) ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(256, 256, 128, 256);
    ctx.clip();
    var lGrad = ctx.createLinearGradient(256, 256, 256, 512);
    lGrad.addColorStop(0, '#ff5938');
    lGrad.addColorStop(0.28, '#ff8e3c');
    lGrad.addColorStop(0.5, '#ffd46b');
    lGrad.addColorStop(0.72, '#ff8e3c');
    lGrad.addColorStop(1, '#ff5938');
    ctx.fillStyle = lGrad;
    ctx.fillRect(256, 256, 128, 256);
    // Crisp horizontal bamboo lantern ribs
    ctx.fillStyle = 'rgba(120, 28, 12, 0.45)';
    for (y = 286; y < 484; y += 22) {
      ctx.fillRect(256, y, 128, 3);
    }
    // Dark lacquered top & bottom caps baked into poles
    ctx.fillStyle = '#2c2220';
    ctx.fillRect(256, 256, 128, 30);
    ctx.fillRect(256, 482, 128, 30);
    ctx.restore();

    // --- Bottom-Right Right Sub-strip (384..512, 256..512): Red & White Lifebuoy ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(384, 256, 128, 256);
    ctx.clip();
    ctx.fillStyle = '#f5f0e6';
    ctx.fillRect(384, 256, 128, 256);
    // 4 alternating red bands along u (around torus tube length)
    var lbW = 128 / 8;
    for (i = 0; i < 8; i++) {
      if (i % 2 === 0) {
        ctx.fillStyle = '#e63946';
        ctx.fillRect(384 + i * lbW, 256, lbW, 256);
      }
      // Rope strap bands at transitions
      ctx.fillStyle = '#d9b578';
      ctx.fillRect(384 + i * lbW - 1.5, 256, 3, 256);
    }
    ctx.restore();

    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // ---------------------------------------------------------------------------
  // Shared Geometry Helpers (exact triangle budgets, outward winding, no NaN)
  // ---------------------------------------------------------------------------

  function remapUV(geo, u0, u1, v0, v1) {
    var uv = geo.attributes.uv;
    if (!uv) return geo;
    var du = u1 - u0;
    var dv = v1 - v0;
    for (var i = 0; i < uv.count; i++) {
      uv.setXY(i, u0 + uv.getX(i) * du, v0 + uv.getY(i) * dv);
    }
    uv.needsUpdate = true;
    return geo;
  }

  // Chamfered/beveled toy box: exactly 60 triangles, smooth or crisp, clean UVs in [u0..u1, v0..v1]
  function makeBevelBox(THREE, w, h, d, bevel, u0, u1, v0, v1, smooth) {
    var hx = w * 0.5;
    var hy = h * 0.5;
    var hz = d * 0.5;
    var b = Math.min(bevel, hx * 0.42, hy * 0.42, hz * 0.42);
    if (u0 === undefined) { u0 = 0; u1 = 1; v0 = 0; v1 = 1; }

    function makeRing(rx, rz, c, y) {
      return [
        [rx - c, y, rz],
        [rx, y, rz - c],
        [rx, y, -rz + c],
        [rx - c, y, -rz],
        [-rx + c, y, -rz],
        [-rx, y, -rz + c],
        [-rx, y, rz - c],
        [-rx + c, y, rz]
      ];
    }

    var rings = [
      makeRing(hx - b, hz - b, b * 0.55, -hy),
      makeRing(hx, hz, b, -hy + b),
      makeRing(hx, hz, b, hy - b),
      makeRing(hx - b, hz - b, b * 0.55, hy)
    ];

    var pos = [];
    var uvs = [];
    var du = u1 - u0;
    var dv = v1 - v0;

    function pushVert(p, u, v) {
      pos.push(p[0], p[1], p[2]);
      uvs.push(u0 + u * du, v0 + v * dv);
    }

    function pushTri(a, bPt, cPt, ua, va, ub, vb, uc, vc) {
      pushVert(a, ua, va);
      pushVert(bPt, ub, vb);
      pushVert(cPt, uc, vc);
    }

    var r, i, j;
    // 3 side/bevel bands (3 * 8 * 2 = 48 tris)
    for (r = 0; r < 3; r++) {
      var vr0 = r / 3;
      var vr1 = (r + 1) / 3;
      for (i = 0; i < 8; i++) {
        j = (i + 1) % 8;
        var a = rings[r][i];
        var bPt = rings[r][j];
        var cPt = rings[r + 1][j];
        var dPt = rings[r + 1][i];
        var ui0 = i / 8;
        var ui1 = (i + 1) / 8;
        pushTri(a, bPt, cPt, ui0, vr0, ui1, vr0, ui1, vr1);
        pushTri(a, cPt, dPt, ui0, vr0, ui1, vr1, ui0, vr1);
      }
    }

    // Top cap (6 tris, CCW -> +Y)
    var topR = rings[3];
    for (i = 1; i < 7; i++) {
      var p0 = topR[0], p1 = topR[i], p2 = topR[i + 1];
      pushTri(
        p0, p1, p2,
        (p0[0] / w) + 0.5, (p0[2] / d) + 0.5,
        (p1[0] / w) + 0.5, (p1[2] / d) + 0.5,
        (p2[0] / w) + 0.5, (p2[2] / d) + 0.5
      );
    }

    // Bottom cap (6 tris, reversed -> -Y)
    var botR = rings[0];
    for (i = 1; i < 7; i++) {
      var q0 = botR[0], q1 = botR[i + 1], q2 = botR[i];
      pushTri(
        q0, q1, q2,
        (q0[0] / w) + 0.5, (q0[2] / d) + 0.5,
        (q1[0] / w) + 0.5, (q1[2] / d) + 0.5,
        (q2[0] / w) + 0.5, (q2[2] / d) + 0.5
      );
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    if (smooth) {
      // Compute smooth radial-blended normals for soft toy look
      var norms = [];
      for (i = 0; i < pos.length; i += 3) {
        var nx = pos[i] / (hx || 1);
        var ny = pos[i + 1] / (hy || 1);
        var nz = pos[i + 2] / (hz || 1);
        var px = Math.abs(nx), py = Math.abs(ny), pz = Math.abs(nz);
        // Emphasize dominant face axis while rounding edges softly
        nx = Math.sign(nx) * Math.pow(px, 3);
        ny = Math.sign(ny) * Math.pow(py, 3);
        nz = Math.sign(nz) * Math.pow(pz, 3);
        var len = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        norms.push(nx / len, ny / len, nz / len);
      }
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(norms, 3));
    } else {
      geo.computeVertexNormals();
    }
    return geo;
  }

  // Helper to place a mesh cleanly
  function addMesh(parent, geo, mat, x, y, z, rx, ry, rz) {
    var m = new THREE.Mesh(geo, mat);
    if (x || y || z) m.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) m.rotation.set(rx || 0, ry || 0, rz || 0);
    parent.add(m);
    return m;
  }

  // ---------------------------------------------------------------------------
  // 1. UMBRELLA — Diameter 44, Height 32, 8-panel red/white parasol + lounger + cooler
  //    Target <= 700 tris, <= 6 materials
  // ---------------------------------------------------------------------------
  window.MODELS.umbrella = function (THREE) {
    var group = new THREE.Group();
    var texBeach = getTexture(THREE, 'beach');

    // Materials (5 total <= 6)
    var matFabric = new THREE.MeshPhongMaterial({
      map: texBeach,
      side: THREE.DoubleSide,
      shininess: 18,
      specular: 0x222222
    });
    var matWood = new THREE.MeshPhongMaterial({
      color: 0xc98b4b,
      shininess: 22,
      specular: 0x2b2016
    });
    var matWhite = new THREE.MeshPhongMaterial({
      color: 0xf4efe6,
      shininess: 40,
      specular: 0x333333
    });
    var matCooler = new THREE.MeshPhongMaterial({
      color: 0x1ea3c8,
      shininess: 46,
      specular: 0x33444a
    });
    var matRed = new THREE.MeshPhongMaterial({
      color: 0xe33b44,
      shininess: 35,
      specular: 0x332222
    });

    // --- Puffed 8-panel parasol canopy (radius = 22.0 exact -> diameter 44.0) ---
    // 24 angular segments (3 per panel) x 4 radial rings = 24 + 3*48 = 168 tris
    var angSegs = 24;
    var radRings = 4; // apex, 2 dome rings, outer rim, tucked valance lip
    var yDrop = [0.0, 1.3, 4.5, 8.2, 9.6];
    var rScale = [0.0, 0.39, 0.76, 1.0, 0.985];
    var maxR = 22.0;
    var apexY = 30.2;

    var ringVerts = [];
    var rIdx, aIdx;
    for (rIdx = 0; rIdx <= radRings; rIdx++) {
      var arr = [];
      for (aIdx = 0; aIdx <= angSegs; aIdx++) {
        var theta = (aIdx / angSegs) * Math.PI * 2;
        var panelPhase = ((aIdx % 3) / 3); // 0 at ribs, 1/3 & 2/3 inside puffed lobe
        var puff = Math.sin(panelPhase * Math.PI);
        var rad = maxR * rScale[rIdx];
        var y = apexY - yDrop[rIdx];
        if (rIdx > 0 && rIdx < 4) {
          // Plush 8-panel puffing
          y += puff * (rIdx === 2 ? 1.35 : 0.75);
          rad *= (1.0 - (1.0 - puff) * 0.032);
        } else if (rIdx === 4) {
          // Scalloped hanging valance rim
          y -= puff * 0.75;
          rad *= (1.0 - (1.0 - puff) * 0.032);
        }
        // Keep outer radius strictly <= 22.0
        if (rad > maxR) rad = maxR;
        var x = Math.cos(theta) * rad;
        var z = Math.sin(theta) * rad;
        // Map planar top-down onto bottom-right 8-wedge red/white circle in texBeach
        // Canvas BR is cx: 256..512 (u:0.5..1.0), cy: 256..512 (v:0..0.5)
        // Note canvas +Y = -v, so sin(theta) maps cleanly with center (0.75, 0.25)
        var u = 0.75 + (x / maxR) * 0.235;
        var v = 0.25 - (z / maxR) * 0.235;
        arr.push([x, y, z, u, v]);
      }
      ringVerts.push(arr);
    }

    var cPos = [];
    var cUv = [];
    var cIdx = [];
    for (rIdx = 0; rIdx <= radRings; rIdx++) {
      for (aIdx = 0; aIdx <= angSegs; aIdx++) {
        var pt = ringVerts[rIdx][aIdx];
        cPos.push(pt[0], pt[1], pt[2]);
        cUv.push(pt[3], pt[4]);
      }
    }
    var stride = angSegs + 1;
    // Ring 0 -> 1: 24 tris (winding: apex -> r1[a+1] -> r1[a] for upward normal when x=cos, z=sin)
    // Check: x=cos(t), z=sin(t). At t=0: (r, y, 0). Increasing t moves +Z.
    // Outward vector v_r = (+dr, -dy, 0). Increasing t vector v_t = (0, 0, +dz).
    // v_t x v_r = (0,0,+dz) x (+dr,-dy,0) = (+dy*dz, +dr*dz, 0) -> +Y UPWARD!
    for (aIdx = 0; aIdx < angSegs; aIdx++) {
      var pApex = aIdx;
      var p1a = stride + aIdx;
      var p1b = stride + aIdx + 1;
      cIdx.push(pApex, p1b, p1a);
    }
    for (rIdx = 1; rIdx < radRings; rIdx++) {
      for (aIdx = 0; aIdx < angSegs; aIdx++) {
        var a00 = rIdx * stride + aIdx;
        var a01 = rIdx * stride + aIdx + 1;
        var a10 = (rIdx + 1) * stride + aIdx;
        var a11 = (rIdx + 1) * stride + aIdx + 1;
        cIdx.push(a00, a01, a11);
        cIdx.push(a00, a11, a10);
      }
    }
    var canopyGeo = new THREE.BufferGeometry();
    canopyGeo.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
    canopyGeo.setAttribute('uv', new THREE.Float32BufferAttribute(cUv, 2));
    canopyGeo.setIndex(cIdx);
    canopyGeo.computeVertexNormals();
    addMesh(group, canopyGeo, matFabric, 0, 0, 0);

    // --- Wooden Pole, Sand Stand & Top Finial (top exact y = 32.0) ---
    // Pole (8 segs = 32 tris)
    var poleGeo = new THREE.CylinderGeometry(0.75, 0.88, 30.2, 8, 1, false);
    addMesh(group, poleGeo, matWood, 0, 15.1, 0);

    // Top wooden finial (reaches exact y = 32.0; 6x5 sphere = 48 tris)
    var finialGeo = new THREE.SphereGeometry(1.1, 6, 5);
    finialGeo.scale(1.0, 1.18, 1.0); // half-height = 1.3 -> center at 30.7 -> top = 32.0
    addMesh(group, finialGeo, matWood, 0, 30.7, 0);

    // Red wooden collar ring under canopy apex (8 segs open = 16 tris)
    var collarGeo = new THREE.CylinderGeometry(1.3, 1.5, 1.4, 8, 1, true);
    addMesh(group, collarGeo, matRed, 0, 27.6, 0);

    // Weighted rounded white base stand (8 segs = 32 tris)
    var baseGeo = new THREE.CylinderGeometry(2.5, 3.6, 1.6, 8, 1, false);
    addMesh(group, baseGeo, matWhite, 0, 0.8, 0);

    // --- Striped Beach Lounger (placed left/front-left under shade) ---
    var lounger = new THREE.Group();
    lounger.position.set(-7.6, 0, 2.2);
    lounger.rotation.y = 0.28;
    group.add(lounger);

    // Wooden frame rails & legs (6 boxes = 72 tris)
    var railGeo = new THREE.BoxGeometry(0.75, 0.9, 12.6);
    addMesh(lounger, railGeo, matWood, -3.5, 2.6, 2.0);
    addMesh(lounger, railGeo, matWood, 3.5, 2.6, 2.0);

    var backRailGeo = new THREE.BoxGeometry(0.75, 0.9, 7.6);
    addMesh(lounger, backRailGeo, matWood, -3.5, 5.1, -6.6, 0.62, 0, 0);
    addMesh(lounger, backRailGeo, matWood, 3.5, 5.1, -6.6, 0.62, 0, 0);

    // Front & back wooden leg frames (2 wide leg blocks/slats = 24 tris)
    var legGeo = new THREE.BoxGeometry(7.7, 2.4, 0.8);
    addMesh(lounger, legGeo, matWood, 0, 1.2, 7.2);
    addMesh(lounger, legGeo, matWood, 0, 1.2, -3.4);

    // Striped seat cushion (bevel box = 60 tris, UV mapped to texBeach BL: u 0.02..0.48, v 0.02..0.48)
    var seatGeo = makeBevelBox(THREE, 7.4, 1.6, 12.2, 0.45, 0.02, 0.48, 0.02, 0.48, true);
    addMesh(lounger, seatGeo, matFabric, 0, 3.85, 2.2);

    // Striped reclined backrest cushion (60 tris)
    var backGeo = makeBevelBox(THREE, 7.4, 1.6, 7.6, 0.45, 0.02, 0.48, 0.02, 0.48, true);
    addMesh(lounger, backGeo, matFabric, 0, 6.2, -6.2, 0.62, 0, 0);

    // Plush rolled white headrest pillow (6 segs = 24 tris)
    var pillowGeo = new THREE.CylinderGeometry(1.05, 1.05, 6.4, 6, 1, false);
    pillowGeo.rotateZ(Math.PI / 2);
    addMesh(lounger, pillowGeo, matWhite, 0, 8.75, -8.1);

    // --- Cooler Box (placed right/front-right under shade) ---
    var cooler = new THREE.Group();
    cooler.position.set(9.4, 0, 5.2);
    cooler.rotation.y = -0.42;
    group.add(cooler);

    // Rounded turquoise cooler body (60 tris, y = 0..4.8)
    var coolerBodyGeo = makeBevelBox(THREE, 8.6, 4.8, 5.6, 0.55, 0, 1, 0, 1, true);
    addMesh(cooler, coolerBodyGeo, matCooler, 0, 2.4, 0);

    // Slightly overhanging creamy-white rounded lid (60 tris, y = 4.65..6.15)
    var coolerLidGeo = makeBevelBox(THREE, 9.1, 1.5, 6.1, 0.42, 0, 1, 0, 1, true);
    addMesh(cooler, coolerLidGeo, matWhite, 0, 5.4, 0);

    // Front red latch tab (12 tris, offset 0.30 proud of lid in +Z)
    var latchGeo = new THREE.BoxGeometry(1.6, 1.3, 0.5);
    addMesh(cooler, latchGeo, matRed, 0, 4.6, 3.1);

    // Top carrying handle (3 simple bars = 36 tris)
    var handleTopGeo = new THREE.BoxGeometry(6.8, 0.45, 0.55);
    var handleArmGeo = new THREE.BoxGeometry(0.45, 1.9, 0.55);
    addMesh(cooler, handleTopGeo, matWhite, 0, 7.6, 0);
    addMesh(cooler, handleArmGeo, matWhite, -3.2, 6.8, 0);
    addMesh(cooler, handleArmGeo, matWhite, 3.2, 6.8, 0);

    // Triangle summary: 168 + 32 + 48 + 16 + 32 + 72 + 60 + 60 + 24 + 60 + 60 + 12 + 36 = 680 <= 700
    return group;
  };

  // ---------------------------------------------------------------------------
  // 2. BEACH_HOUSE — Width 70 x Depth 50 x Height 48
  //    Wooden stilt floor, thatched roof, "氷" nobori, lifebuoy & lanterns, yoshizu
  //    Target <= 1600 tris, <= 6 materials
  // ---------------------------------------------------------------------------
  window.MODELS.beach_house = function (THREE) {
    var group = new THREE.Group();
    var texHouse = getTexture(THREE, 'house');
    var texCoast = getTexture(THREE, 'coast');

    // Materials (6 total <= 6)
    var matHouse = new THREE.MeshPhongMaterial({
      map: texHouse,
      side: THREE.DoubleSide,
      shininess: 14,
      specular: 0x201812
    });
    var matDarkWood = new THREE.MeshPhongMaterial({
      color: 0x7c4b27,
      shininess: 18,
      specular: 0x22160e
    });
    var matWhite = new THREE.MeshPhongMaterial({
      color: 0xf4efe6,
      shininess: 35,
      specular: 0x2d2d2d
    });
    var matBuoy = new THREE.MeshPhongMaterial({
      map: texCoast,
      shininess: 40,
      specular: 0x353535
    });
    var matLantern = new THREE.MeshBasicMaterial({
      map: texCoast
    });
    var matCoral = new THREE.MeshPhongMaterial({
      color: 0xe65345,
      shininess: 30,
      specular: 0x332220
    });

    // --- Sculpted Chunky Thatched Roof (X: -35..+35, Z: -25..+25, y: 26.0..46.8) ---
    // 6 rings of 8 octagonal-rounded points -> 5 bands*16 + 12 caps = 92 tris
    function makeThatchRoofGeo() {
      function octRing(hx, hz, c, y) {
        return [
          [hx - c, y, hz],
          [hx, y, hz - c],
          [hx, y, -hz + c],
          [hx - c, y, -hz],
          [-hx + c, y, -hz],
          [-hx, y, -hz + c],
          [-hx, y, hz - c],
          [-hx + c, y, hz]
        ];
      }
      var rings = [
        octRing(31.2, 21.2, 2.2, 26.0), // tucked soffit underside
        octRing(35.0, 25.0, 2.6, 26.3), // outer lower eaves (exact 70 x 50)
        octRing(34.2, 24.2, 2.6, 29.0), // thick thatch rim shoulder
        octRing(28.5, 16.5, 2.0, 36.2), // curved middle slope
        octRing(22.5, 8.2, 1.3, 42.6),  // upper slope
        octRing(17.2, 1.0, 0.5, 46.7)   // top ridge crest
      ];
      // UV v in Q2 (u: 0.52..0.98, v: 0.52..0.98 -> top of Q2 is ridge, bottom is eaves)
      var ringVs = [0.52, 0.54, 0.62, 0.76, 0.89, 0.98];
      var pos = [];
      var uvs = [];

      function pushTri(a, b, c, ua, va, ub, vb, uc, vc) {
        pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
        uvs.push(ua, va, ub, vb, uc, vc);
      }

      var r, i, j;
      for (r = 0; r < rings.length - 1; r++) {
        var v0 = ringVs[r];
        var v1 = ringVs[r + 1];
        for (i = 0; i < 8; i++) {
          j = (i + 1) % 8;
          // Each face spans cleanly across Q2 u: 0.52..0.98 (long sides full width, corners narrow)
          var ua = (i % 2 === 1) ? 0.52 : 0.66;
          var ub = (i % 2 === 1) ? 0.98 : 0.84;
          var a = rings[r][i], b = rings[r][j], c = rings[r + 1][j], d = rings[r + 1][i];
          pushTri(a, b, c, ua, v0, ub, v0, ub, v1);
          pushTri(a, c, d, ua, v0, ub, v1, ua, v1);
        }
      }
      // Top ridge cap (6 tris, +Y)
      var topR = rings[rings.length - 1];
      for (i = 1; i < 7; i++) {
        pushTri(topR[0], topR[i], topR[i + 1], 0.55, 0.96, 0.75, 0.98, 0.95, 0.96);
      }
      // Bottom soffit cap (6 tris, -Y)
      var botR = rings[0];
      for (i = 1; i < 7; i++) {
        pushTri(botR[0], botR[i + 1], botR[i], 0.55, 0.54, 0.75, 0.54, 0.95, 0.54);
      }

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.computeVertexNormals();
      return geo;
    }
    addMesh(group, makeThatchRoofGeo(), matHouse, 0, 0, 0);

    // Bamboo/thatch ridge beam roll reaching exact y = 48.0 (8 segs = 32 tris)
    var ridgeGeo = new THREE.CylinderGeometry(1.3, 1.3, 37.0, 8, 1, false);
    ridgeGeo.rotateZ(Math.PI / 2);
    addMesh(group, ridgeGeo, matDarkWood, 0, 46.7, 0);

    // 3 pairs of X-crossed decorative wooden ridge spars (6 open 6-seg cylinders = 72 tris)
    var crossGeo = new THREE.CylinderGeometry(0.45, 0.45, 4.6, 6, 1, true);
    var crossXs = [-12, 0, 12];
    for (var ci = 0; ci < crossXs.length; ci++) {
      addMesh(group, crossGeo, matDarkWood, crossXs[ci], 45.8, 0, 0.65, 0, 0);
      addMesh(group, crossGeo, matDarkWood, crossXs[ci], 45.8, 0, -0.65, 0, 0);
    }

    // --- Wooden Stilt Floor (木の高床, y = 0..8.0) ---
    // Beveled wooden deck platform (60 tris, UV Q1: u 0.02..0.48, v 0.52..0.98)
    var deckGeo = makeBevelBox(THREE, 62.0, 2.2, 42.0, 0.5, 0.02, 0.48, 0.52, 0.98, false);
    addMesh(group, deckGeo, matHouse, 0, 7.0, 0);

    // 6 sturdy round wooden stilt pilings (y = 0..6.2, 8-seg open = 96 tris)
    var pilingGeo = new THREE.CylinderGeometry(1.45, 1.65, 6.2, 8, 1, true);
    var pilingCoords = [
      [-27, -17], [0, -17], [27, -17],
      [-27, 17], [0, 17], [27, 17]
    ];
    for (var pi = 0; pi < pilingCoords.length; pi++) {
      addMesh(group, pilingGeo, matDarkWood, pilingCoords[pi][0], 3.1, pilingCoords[pi][1]);
    }

    // Front wooden entry steps (+Z, z = 20.6..24.8, 3 stepped-width non-coplanar steps = 36 tris)
    var step1Geo = remapUV(new THREE.BoxGeometry(16.4, 2.4, 4.2), 0.02, 0.48, 0.52, 0.98);
    var step2Geo = remapUV(new THREE.BoxGeometry(16.0, 2.6, 3.0), 0.02, 0.48, 0.52, 0.98);
    var step3Geo = remapUV(new THREE.BoxGeometry(15.6, 2.6, 1.8), 0.02, 0.48, 0.52, 0.98);
    addMesh(group, step1Geo, matHouse, -2.0, 1.2, 22.7);
    addMesh(group, step2Geo, matHouse, -2.0, 3.5, 22.1);
    addMesh(group, step3Geo, matHouse, -2.0, 5.9, 21.5);

    // --- 6 Roof Support Posts (y = 8.0..27.0, 6-seg open = 72 tris) ---
    var postGeo = new THREE.CylinderGeometry(1.1, 1.15, 19.2, 6, 1, true);
    var postCoords = [
      [-26, -17], [0, -17], [26, -17],
      [-26, 16], [14, 16], [26, 16]
    ];
    for (var si = 0; si < postCoords.length; si++) {
      addMesh(group, postGeo, matDarkWood, postCoords[si][0], 17.6, postCoords[si][1]);
    }

    // --- Wooden Perimeter Railings (left, right, back, front-left = 7 boxes = 84 tris) ---
    var sideRailGeo = new THREE.BoxGeometry(1.1, 1.1, 34.0);
    addMesh(group, sideRailGeo, matDarkWood, -29.2, 12.6, 0);
    addMesh(group, sideRailGeo, matDarkWood, 29.2, 12.6, 0);
    var backRailGeo = new THREE.BoxGeometry(59.0, 1.1, 1.1);
    addMesh(group, backRailGeo, matDarkWood, 0, 12.6, -19.2);
    var frontRailL = new THREE.BoxGeometry(18.0, 1.1, 1.1);
    addMesh(group, frontRailL, matDarkWood, -20.5, 12.6, 19.2);
    var frontRailR = new THREE.BoxGeometry(14.0, 1.1, 1.1);
    addMesh(group, frontRailR, matDarkWood, 15.0, 12.6, 19.2);
    // Railing corner pickets (2 boxes = 24 tris)
    var picketGeo = new THREE.BoxGeometry(1.1, 4.6, 1.1);
    addMesh(group, picketGeo, matDarkWood, -29.2, 10.3, 19.2);
    addMesh(group, picketGeo, matDarkWood, 29.2, 10.3, 19.2);

    // --- Back & Side Walls + Back Window (looks finished from all 4 sides) ---
    var backWallGeo = remapUV(new THREE.BoxGeometry(50.0, 18.2, 1.4), 0.02, 0.48, 0.52, 0.98);
    addMesh(group, backWallGeo, matHouse, 0, 17.1, -17.0);
    var sideWallGeo = remapUV(new THREE.BoxGeometry(1.4, 18.0, 14.2), 0.02, 0.48, 0.52, 0.98);
    addMesh(group, sideWallGeo, matHouse, -25.4, 17.1, -9.1);
    addMesh(group, sideWallGeo, matHouse, 25.4, 17.1, -9.1);
    // Back window shutter/frame offset 0.5 in -Z (2 boxes = 24 tris)
    var winFrameGeo = new THREE.BoxGeometry(14.0, 8.2, 0.8);
    addMesh(group, winFrameGeo, matWhite, 0, 18.0, -18.1);
    var winInnerGeo = new THREE.BoxGeometry(11.6, 5.8, 0.6);
    addMesh(group, winInnerGeo, matCoral, 0, 18.0, -18.5);

    // --- Serving Counter & 2 Round Bar Stools ---
    // Counter base & beveled top (12 + 60 = 72 tris)
    var cntBaseGeo = remapUV(new THREE.BoxGeometry(30.0, 6.4, 4.4), 0.02, 0.48, 0.52, 0.98);
    addMesh(group, cntBaseGeo, matHouse, -5.0, 11.3, 4.5);
    var cntTopGeo = makeBevelBox(THREE, 32.4, 1.3, 6.2, 0.35, 0.02, 0.48, 0.52, 0.98, false);
    addMesh(group, cntTopGeo, matHouse, -5.0, 14.85, 4.8);

    // 2 cute seaside stools in front of counter (each: 8-seg cushion 32 + 6-seg leg 12 = 44; 2*44 = 88 tris)
    var stoolTopGeo = new THREE.CylinderGeometry(2.4, 2.3, 1.2, 8, 1, false);
    var stoolLegGeo = new THREE.CylinderGeometry(0.65, 1.2, 4.2, 6, 1, true);
    var stoolXs = [-12.0, 2.0];
    for (var sti = 0; sti < stoolXs.length; sti++) {
      addMesh(group, stoolTopGeo, matCoral, stoolXs[sti], 12.6, 11.8);
      addMesh(group, stoolLegGeo, matDarkWood, stoolXs[sti], 10.1, 11.8);
    }

    // --- Yoshizu Reed Screens (よしず) on Right & Left Sides (2 screens = 64 tris) ---
    // Each screen: PlaneGeometry(12.5, 19.2, 2, 2) = 8 tris + 2 bamboo edge bars = 24 tris -> 32 tris
    function addYoshizu(x, y, z, leanX, yawY) {
      var yGrp = new THREE.Group();
      yGrp.position.set(x, y, z);
      yGrp.rotation.order = 'YXZ';
      yGrp.rotation.set(leanX, yawY, 0);
      var panelGeo = remapUV(new THREE.PlaneGeometry(12.5, 19.2, 2, 2), 0.02, 0.48, 0.02, 0.48);
      addMesh(yGrp, panelGeo, matHouse, 0, 0, 0);
      var barGeo = new THREE.BoxGeometry(13.2, 0.7, 0.7);
      addMesh(yGrp, barGeo, matDarkWood, 0, 9.6, 0);
      addMesh(yGrp, barGeo, matDarkWood, 0, -9.6, 0);
      group.add(yGrp);
    }
    // Leaning yoshizu shade at front-right side facing +Z/+X
    addYoshizu(24.5, 17.2, 11.5, -0.34, 0.42);
    // Side sun-screen yoshizu leaning cleanly inward along left side
    addYoshizu(-26.5, 17.2, 2.0, -0.34, -Math.PI / 2);

    // --- Nobori Banner 「氷」 (front-right corner, inside 70 x 50 footprint) ---
    var nobori = new THREE.Group();
    nobori.position.set(27.0, 0, 20.5);
    group.add(nobori);

    // Rounded stand base (8 segs = 32 tris)
    var nbBaseGeo = new THREE.CylinderGeometry(2.2, 2.9, 2.2, 8, 1, false);
    addMesh(nobori, nbBaseGeo, matWhite, 0, 1.1, 0);
    // Vertical & horizontal white poles (2 x 6-seg open = 24 tris)
    var nbPoleGeo = new THREE.CylinderGeometry(0.42, 0.48, 30.8, 6, 1, true);
    addMesh(nobori, nbPoleGeo, matWhite, 0, 17.4, 0);
    var nbArmGeo = new THREE.CylinderGeometry(0.32, 0.32, 9.4, 6, 1, true);
    nbArmGeo.rotateZ(Math.PI / 2);
    addMesh(nobori, nbArmGeo, matWhite, -4.7, 32.3, 0);

    // Gently waving 「氷」 flag cloth (PlaneGeometry 3x5 = 30 tris, UV Q4: u 0.51..0.99, v 0.01..0.49)
    var flagGeo = new THREE.PlaneGeometry(9.0, 20.5, 3, 5);
    var fPos = flagGeo.attributes.position;
    for (var fi = 0; fi < fPos.count; fi++) {
      var fx = fPos.getX(fi);
      var fy = fPos.getY(fi);
      // Pin right edge near pole (fx = +4.5 -> wave=0), flutter softly toward free left edge
      var distFromPole = (4.5 - fx) / 9.0;
      var wave = Math.sin(fy * 0.28 + distFromPole * 2.2) * 0.85 * distFromPole;
      fPos.setZ(fi, wave);
    }
    flagGeo.computeVertexNormals();
    remapUV(flagGeo, 0.51, 0.99, 0.01, 0.49);
    addMesh(nobori, flagGeo, matHouse, -4.7, 21.8, 0.25);

    // --- Red & White Lifebuoy (浮き輪) mounted prominently on front-left post ---
    // TorusGeometry(3.9, 1.25, 6, 12) = 144 tris, UV mapped seamlessly to texCoast BR-Right (u: 0.75..1.0, v: 0.02..0.48)
    var buoyGeo = new THREE.TorusGeometry(3.9, 1.25, 6, 12);
    remapUV(buoyGeo, 0.75, 1.0, 0.02, 0.48);
    addMesh(group, buoyGeo, matBuoy, -22.5, 17.6, 17.8, 0.08, 0.18, 0.12);

    // --- 4 Glowing Paper Lanterns (ちょうちん) hanging along front eaves ---
    // Each: SphereGeometry(2.15, 7, 5) = 56 tris (4*56 = 224 tris) + hanging string box (4*12 = 48 tris)
    var lanGeo = new THREE.SphereGeometry(2.15, 7, 5);
    lanGeo.scale(1.0, 1.28, 1.0);
    remapUV(lanGeo, 0.51, 0.74, 0.01, 0.49);
    var cordGeo = new THREE.BoxGeometry(0.3, 3.2, 0.3);
    var lanXs = [-18.5, -6.2, 6.2, 18.5];
    for (var li = 0; li < lanXs.length; li++) {
      addMesh(group, lanGeo, matLantern, lanXs[li], 22.8, 22.0);
      addMesh(group, cordGeo, matDarkWood, lanXs[li], 26.2, 22.0);
    }

    // Triangle summary:
    // Roof 92 + ridge 32 + crosses 72 + deck 60 + pilings 96 + steps 36 + posts 72 +
    // rails 108 + walls/window 60 + counter 72 + stools 88 + yoshizu 64 + nobori 86 +
    // lifebuoy 144 + lanterns 272 = 1354 <= 1600
    return group;
  };

  // ---------------------------------------------------------------------------
  // 3. YACHT — Length (Z) 60, Height (Y) 84
  //    White hull, 2 billowing triangular sails, wooden deck, red stripe
  //    Target <= 700 tris, <= 6 materials
  // ---------------------------------------------------------------------------
  window.MODELS.yacht = function (THREE) {
    var group = new THREE.Group();
    var texHouse = getTexture(THREE, 'house');

    // Materials (6 total <= 6)
    var matWhite = new THREE.MeshPhongMaterial({
      color: 0xf5f3ee,
      shininess: 48,
      specular: 0x333333
    });
    var matDeck = new THREE.MeshPhongMaterial({
      map: texHouse,
      shininess: 22,
      specular: 0x261d14
    });
    var matRed = new THREE.MeshPhongMaterial({
      color: 0xe0353b,
      shininess: 42,
      specular: 0x382020
    });
    var matSail = new THREE.MeshPhongMaterial({
      color: 0xfaf3e4,
      side: THREE.DoubleSide,
      shininess: 10,
      specular: 0x1a1814
    });
    var matMetal = new THREE.MeshPhongMaterial({
      color: 0xc9cfd6,
      shininess: 52,
      specular: 0x444444
    });
    var matWindow = new THREE.MeshPhongMaterial({
      color: 0x1e3c5e,
      shininess: 55,
      specular: 0x445566
    });

    // --- Sculpted Lofted White Hull (exact Z: -30.0 to +30.0, bottom rests at y = 0.0) ---
    var stations = [
      { z: -30.0, w: 6.2, yTop: 10.2, yBot: 1.6 },
      { z: -23.0, w: 7.8, yTop: 9.7,  yBot: 0.6 },
      { z: -14.0, w: 9.2, yTop: 9.3,  yBot: 0.0 },
      { z: -4.0,  w: 9.6, yTop: 9.2,  yBot: 0.0 },
      { z: 6.0,   w: 8.8, yTop: 9.5,  yBot: 0.0 },
      { z: 15.0,  w: 6.8, yTop: 10.1, yBot: 0.6 },
      { z: 22.5,  w: 4.0, yTop: 10.8, yBot: 2.2 },
      { z: 27.2,  w: 1.6, yTop: 11.4, yBot: 5.2 },
      { z: 30.0,  w: 0.05, yTop: 11.8, yBot: 9.2 }
    ];

    // 7 cross-section points from port gunwale (-X) around bottom to starboard gunwale (+X)
    var profile = [
      { xf: -1.00, yf: 1.00 }, // port gunwale
      { xf: -0.92, yf: 0.52 }, // port chine
      { xf: -0.52, yf: 0.10 }, // port bilge
      { xf:  0.00, yf: 0.00 }, // keel bottom
      { xf:  0.52, yf: 0.10 }, // starboard bilge
      { xf:  0.92, yf: 0.52 }, // starboard chine
      { xf:  1.00, yf: 1.00 }  // starboard gunwale
    ];

    var ns = stations.length;
    var np = profile.length;
    var hPos = [];
    var hIdx = [];
    var s, k;

    for (s = 0; s < ns; s++) {
      var st = stations[s];
      for (k = 0; k < np; k++) {
        var pr = profile[k];
        hPos.push(st.w * pr.xf, st.yBot + (st.yTop - st.yBot) * pr.yf, st.z);
      }
    }
    // Outer hull shell: 8 * 6 * 2 = 96 tris
    for (s = 0; s < ns - 1; s++) {
      for (k = 0; k < np - 1; k++) {
        var a = s * np + k;
        var b = s * np + (k + 1);
        var c = (s + 1) * np + (k + 1);
        var d = (s + 1) * np + k;
        hIdx.push(a, b, c);
        hIdx.push(a, c, d);
      }
    }
    // Transom stern cap at s = 0 (reversed winding -> -Z, 5 tris)
    var sternCenterIdx = hPos.length / 3;
    hPos.push(0, stations[0].yTop, stations[0].z);
    for (k = 0; k < np - 1; k++) {
      hIdx.push(sternCenterIdx, k + 1, k);
    }
    var hullGeo = new THREE.BufferGeometry();
    hullGeo.setAttribute('position', new THREE.Float32BufferAttribute(hPos, 3));
    hullGeo.setIndex(hIdx);
    hullGeo.computeVertexNormals();
    addMesh(group, hullGeo, matWhite, 0, 0, 0);

    // --- Teak Wooden Deck (木の甲板, slightly above gunwale line y + 0.25 -> 16 tris) ---
    var dPos = [];
    var dUv = [];
    var dIdx = [];
    for (s = 0; s < ns; s++) {
      var stD = stations[s];
      // Map plank grain along Z (bow-to-stern) using texHouse Q1 (u: 0.02..0.48, v: 0.52..0.98)
      var uCoord = 0.02 + ((stD.z + 30.0) / 60.0) * 0.46;
      var dw = Math.max(0.04, stD.w * 0.94);
      // Left & right deck edge
      dPos.push(-dw, stD.yTop + 0.25, stD.z);
      dUv.push(uCoord, 0.54);
      dPos.push(dw, stD.yTop + 0.25, stD.z);
      dUv.push(uCoord, 0.96);
    }
    for (s = 0; s < ns - 1; s++) {
      var l0 = s * 2;
      var r0 = s * 2 + 1;
      var l1 = (s + 1) * 2;
      var r1 = (s + 1) * 2 + 1;
      // Normal +Y
      dIdx.push(l0, l1, r1);
      dIdx.push(l0, r1, r0);
    }
    var deckGeo = new THREE.BufferGeometry();
    deckGeo.setAttribute('position', new THREE.Float32BufferAttribute(dPos, 3));
    deckGeo.setAttribute('uv', new THREE.Float32BufferAttribute(dUv, 2));
    deckGeo.setIndex(dIdx);
    deckGeo.computeVertexNormals();
    addMesh(group, deckGeo, matDeck, 0, 0, 0);

    // --- Crisp Red Hull Stripe (赤い線) hugging both hull sides (offset 0.32 -> 64 tris) ---
    var rPos = [];
    var rIdx = [];
    function buildRedStripe(sideSign) {
      var baseV = rPos.length / 3;
      for (s = 0; s < ns; s++) {
        var stR = stations[s];
        var yHi = stR.yTop - 0.5;
        var yMid = stR.yTop - 1.3;
        var yLo = stR.yTop - 2.1;
        var xHi = (stR.w * 0.99 + 0.32) * sideSign;
        var xMid = (stR.w * 0.97 + 0.44) * sideSign;
        var xLo = (stR.w * 0.94 + 0.28) * sideSign;
        rPos.push(xHi, yHi, stR.z, xMid, yMid, stR.z, xLo, yLo, stR.z);
      }
      for (s = 0; s < ns - 1; s++) {
        for (k = 0; k < 2; k++) {
          var i0 = baseV + s * 3 + k;
          var i1 = baseV + s * 3 + k + 1;
          var i2 = baseV + (s + 1) * 3 + k + 1;
          var i3 = baseV + (s + 1) * 3 + k;
          if (sideSign > 0) {
            rIdx.push(i0, i3, i2, i0, i2, i1);
          } else {
            rIdx.push(i0, i1, i2, i0, i2, i3);
          }
        }
      }
    }
    buildRedStripe(1);
    buildRedStripe(-1);
    var stripeGeo = new THREE.BufferGeometry();
    stripeGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
    stripeGeo.setIndex(rIdx);
    stripeGeo.computeVertexNormals();
    addMesh(group, stripeGeo, matRed, 0, 0, 0);

    // --- Sleek Rounded Cabin Coachroof & Windows ---
    // Beveled cabin body (60 tris)
    var cabinGeo = makeBevelBox(THREE, 9.8, 4.0, 17.5, 1.1, 0, 1, 0, 1, true);
    addMesh(group, cabinGeo, matWhite, 0, 11.4, -1.5);

    // Tinted wraparound cabin windows (offset 0.3 outward, 3 boxes = 36 tris)
    var sideWinGeo = new THREE.BoxGeometry(0.45, 1.5, 11.0);
    addMesh(group, sideWinGeo, matWindow, 4.95, 11.8, -1.5);
    addMesh(group, sideWinGeo, matWindow, -4.95, 11.8, -1.5);
    var frontWinGeo = new THREE.BoxGeometry(6.8, 1.5, 0.45);
    addMesh(group, frontWinGeo, matWindow, 0, 11.8, 7.35);

    // Cockpit helm pedestal & wheel (z = -18.5)
    var pedGeo = new THREE.CylinderGeometry(0.8, 1.1, 4.6, 6, 1, false); // 24 tris
    addMesh(group, pedGeo, matWhite, 0, 11.8, -18.5);
    var wheelGeoSlim = new THREE.TorusGeometry(2.1, 0.32, 4, 10); // 80 tris
    addMesh(group, wheelGeoSlim, matMetal, 0, 14.2, -19.8);

    // --- Tall Mast (exact top y = 84.0), Boom, Spreader & Masthead Pennant ---
    // Mast: y = 13.0..83.2 (8 segs = 32 tris)
    var mastGeo = new THREE.CylinderGeometry(0.48, 1.05, 70.2, 8, 1, false);
    addMesh(group, mastGeo, matMetal, 0, 48.1, 2.5);

    // Masthead ball finial reaching exact y = 84.0 (6x4 sphere = 36 tris)
    var mastBallGeo = new THREE.SphereGeometry(0.85, 6, 4);
    addMesh(group, mastBallGeo, matRed, 0, 83.15, 2.5);

    // Horizontal boom extending aft (z = 2.5..-25.0, 6 segs = 24 tris)
    var boomGeo = new THREE.CylinderGeometry(0.48, 0.58, 27.5, 6, 1, false);
    boomGeo.rotateX(Math.PI / 2);
    addMesh(group, boomGeo, matMetal, 0, 18.6, -11.2);

    // Cross spreader bar at y = 52.0 (6-seg open = 12 tris)
    var spreaderGeo = new THREE.CylinderGeometry(0.28, 0.28, 12.0, 6, 1, true);
    spreaderGeo.rotateZ(Math.PI / 2);
    addMesh(group, spreaderGeo, matMetal, 0, 52.0, 2.5);

    // Forestay cable from bow to masthead (4-seg open = 8 tris)
    var stayDx = 0;
    var stayDy = 79.0 - 11.8;
    var stayDz = 2.5 - 29.2;
    var stayLen = Math.sqrt(stayDx * stayDx + stayDy * stayDy + stayDz * stayDz);
    var stayGeo = new THREE.CylinderGeometry(0.18, 0.18, stayLen, 4, 1, true);
    var stayMesh = new THREE.Mesh(stayGeo, matMetal);
    stayMesh.position.set(0, (79.0 + 11.8) * 0.5, (2.5 + 29.2) * 0.5);
    stayMesh.rotation.x = Math.atan2(stayDz, stayDy);
    group.add(stayMesh);

    // --- 2 Billowing Triangular Sails (barycentric curved grids: N=7 -> 49 tris each = 98 tris) ---
    function makeBillowingSail(pTop, pTack, pClew, billowX, divs) {
      var sPos = [];
      var sIdx = [];
      var rowOffsets = [];
      var r, c;
      // Row r = 0 at top (1 vertex), row r = divs at bottom edge (divs+1 vertices)
      for (r = 0; r <= divs; r++) {
        rowOffsets.push(sPos.length / 3);
        var uTop = 1.0 - r / divs; // weight of pTop
        var rem = 1.0 - uTop;
        for (c = 0; c <= r; c++) {
          var frac = r === 0 ? 0.5 : c / r;
          var wTack = rem * (1.0 - frac);
          var wClew = rem * frac;
          var px = uTop * pTop[0] + wTack * pTack[0] + wClew * pClew[0];
          var py = uTop * pTop[1] + wTack * pTack[1] + wClew * pClew[1];
          var pz = uTop * pTop[2] + wTack * pTack[2] + wClew * pClew[2];
          // Smooth aerodynamic wind belly (0 along luff/foot/head, full in middle)
          var belly = Math.sin(Math.pow(rem, 0.78) * Math.PI) * Math.sin(frac * Math.PI);
          // Gentle roach fullness along leech edge
          var roach = Math.sin(rem * Math.PI) * frac * 0.25;
          px += billowX * (belly + roach * 0.4);
          sPos.push(px, py, pz);
        }
      }
      for (r = 0; r < divs; r++) {
        var r0 = rowOffsets[r];
        var r1 = rowOffsets[r + 1];
        for (c = 0; c <= r; c++) {
          sIdx.push(r0 + c, r1 + c, r1 + c + 1);
          if (c < r) {
            sIdx.push(r0 + c, r1 + c + 1, r0 + c + 1);
          }
        }
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
      geo.setIndex(sIdx);
      geo.computeVertexNormals();
      return geo;
    }

    // 1) Mainsail (aft of mast, billowing to +X)
    var mainSailGeo = makeBillowingSail(
      [0, 81.8, 1.5],
      [0, 19.2, 1.5],
      [0, 19.2, -24.5],
      7.4,
      7
    );
    addMesh(group, mainSailGeo, matSail, 0, 0, 0);

    // 2) Jib / Foresail (forward of mast, billowing to +X)
    var jibSailGeo = makeBillowingSail(
      [0, 77.5, 3.3],
      [0, 12.6, 28.4],
      [0, 20.0, 4.2],
      6.2,
      7
    );
    addMesh(group, jibSailGeo, matSail, 0, 0, 0);

    // Cute red wind pennant at masthead (4 tris)
    var penPos = new Float32Array([
      0, 82.6, 2.0,  0, 81.4, 2.0,  1.2, 82.0, -3.5,
      0, 82.6, 2.0,  1.2, 82.0, -3.5,  0, 81.4, 2.0
    ]);
    var penGeo = new THREE.BufferGeometry();
    penGeo.setAttribute('position', new THREE.BufferAttribute(penPos, 3));
    penGeo.computeVertexNormals();
    addMesh(group, penGeo, matRed, 0, 0, 0);

    // Triangle summary:
    // Hull 101 + deck 16 + red stripe 64 + cabin 60 + windows 36 + helm 24+80 +
    // mast 32 + ball 36 + boom 24 + spreader 12 + stay 8 + mainsail 49 + jib 49 + pennant 2 = 593 <= 700
    return group;
  };

  // ---------------------------------------------------------------------------
  // 4. LIGHTHOUSE — Height 130
  //    White & red banded tower, rocky coastal base, glowing lantern room
  //    Target <= 900 tris, <= 6 materials
  // ---------------------------------------------------------------------------
  window.MODELS.lighthouse = function (THREE) {
    var group = new THREE.Group();
    var texCoast = getTexture(THREE, 'coast');

    // Materials (6 total <= 6)
    var matTower = new THREE.MeshPhongMaterial({
      map: texCoast,
      shininess: 22,
      specular: 0x262626
    });
    var matRed = new THREE.MeshPhongMaterial({
      color: 0xde343a,
      shininess: 36,
      specular: 0x351e1e
    });
    var matRock = new THREE.MeshPhongMaterial({
      color: 0x8b7d70,
      shininess: 8,
      specular: 0x1a1714,
      flatShading: true
    });
    var matIron = new THREE.MeshPhongMaterial({
      color: 0x2b3644,
      shininess: 40,
      specular: 0x333c44
    });
    var matGlow = new THREE.MeshBasicMaterial({
      color: 0xffe47a
    });
    var matWhite = new THREE.MeshPhongMaterial({
      color: 0xf2ede4,
      shininess: 26,
      specular: 0x2a2a2a
    });

    // --- Sculpted Coastal Rocky Base (y = 0..20.5, 12 angular segs x 3 rings = 84 tris) ---
    function makeRockMoundGeo() {
      var segs = 12;
      var ringSpec = [
        { y: 0.0,  r: 28.5, varAmt: 0.16 },
        { y: 9.5,  r: 25.0, varAmt: 0.14 },
        { y: 17.5, r: 20.5, varAmt: 0.10 },
        { y: 20.2, r: 17.5, varAmt: 0.05 }
      ];
      var pos = [];
      var idx = [];
      var ri, ai;
      for (ri = 0; ri < ringSpec.length; ri++) {
        var rs = ringSpec[ri];
        for (ai = 0; ai < segs; ai++) {
          var ang = (ai / segs) * Math.PI * 2;
          var wobble = 1.0 + Math.sin(ang * 3 + ri * 1.1) * rs.varAmt + Math.cos(ang * 5 - ri) * (rs.varAmt * 0.55);
          var rad = rs.r * wobble;
          // Outward: x = sin(ang)*rad, z = cos(ang)*rad
          pos.push(Math.sin(ang) * rad, rs.y, Math.cos(ang) * rad);
        }
      }
      // Side rings (3 * 12 * 2 = 72 tris)
      for (ri = 0; ri < ringSpec.length - 1; ri++) {
        for (ai = 0; ai < segs; ai++) {
          var an = (ai + 1) % segs;
          var a = ri * segs + ai;
          var b = ri * segs + an;
          var c = (ri + 1) * segs + an;
          var d = (ri + 1) * segs + ai;
          idx.push(a, b, c, a, c, d);
        }
      }
      // Top plateau cap (12 tris)
      var topCenter = pos.length / 3;
      pos.push(0, 20.6, 0);
      var topRingOff = (ringSpec.length - 1) * segs;
      for (ai = 0; ai < segs; ai++) {
        var an2 = (ai + 1) % segs;
        idx.push(topCenter, topRingOff + ai, topRingOff + an2);
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return geo;
    }
    addMesh(group, makeRockMoundGeo(), matRock, 0, 0, 0);

    // 3 chunky coastal boulders tucked around base (3 * 20 = 60 tris, cleanly flattened at y >= 0)
    var boulderSpecs = [
      { r: 8.5, x: -22.0, y: 5.0, z: 12.0, sx: 1.25, sy: 0.72, sz: 1.05, ry: 0.5 },
      { r: 9.2, x: 23.0,  y: 5.4, z: 8.5,  sx: 1.15, sy: 0.70, sz: 1.20, ry: 1.7 },
      { r: 8.8, x: -4.0,  y: 5.2, z: -24.0, sx: 1.30, sy: 0.70, sz: 1.00, ry: 2.4 }
    ];
    for (var bi = 0; bi < boulderSpecs.length; bi++) {
      var bs = boulderSpecs[bi];
      var bGeo = new THREE.IcosahedronGeometry(bs.r, 0);
      bGeo.scale(bs.sx, bs.sy, bs.sz);
      var bPos = bGeo.attributes.position;
      for (var bvi = 0; bvi < bPos.count; bvi++) {
        if (bPos.getY(bvi) + bs.y < 0) bPos.setY(bvi, -bs.y);
      }
      bGeo.computeVertexNormals();
      addMesh(group, bGeo, matRock, bs.x, bs.y, bs.z, 0, bs.ry, 0);
    }

    // Front entry stone steps leading up to doorway (+Z, 2 steps = 24 tris)
    addMesh(group, new THREE.BoxGeometry(10.0, 2.2, 5.2), matWhite, 0, 20.6, 17.5);
    addMesh(group, new THREE.BoxGeometry(8.6, 2.0, 3.6), matWhite, 0, 22.4, 16.5);

    // --- Tapered White & Red Banded Tower (Lathe: 5 pts -> 4 bands x 14 segs = 112 tris) ---
    var towerPts = [
      new THREE.Vector2(15.2, 19.5), // stone skirt base
      new THREE.Vector2(14.0, 24.5), // lower shaft
      new THREE.Vector2(11.4, 62.0), // mid shaft
      new THREE.Vector2(9.2,  95.0), // upper neck
      new THREE.Vector2(12.4, 100.0) // corbel flare under gallery
    ];
    var towerGeo = new THREE.LatheGeometry(towerPts, 14);
    remapUV(towerGeo, 0.02, 0.48, 0.02, 0.48); // texCoast BL: red & white horizontal stripes
    addMesh(group, towerGeo, matTower, 0, 0, 0);

    // --- Front Entrance Porch & Door (+Z, 4 boxes = 48 tris) ---
    addMesh(group, new THREE.BoxGeometry(7.2, 11.4, 3.4), matWhite, 0, 28.5, 14.0);
    addMesh(group, new THREE.BoxGeometry(4.8, 9.2, 0.8), matIron, 0, 27.6, 15.8);
    addMesh(group, new THREE.BoxGeometry(8.8, 1.8, 4.6), matRed, 0, 34.8, 14.4);
    // Tiny front brass/white door handle knob (1 box = 12 tris)
    addMesh(group, new THREE.BoxGeometry(0.6, 1.2, 0.6), matWhite, 1.5, 27.5, 16.3);

    // --- 2 Protruding Circular Porthole Windows (+Z upper & -Z mid -> 2 * 24 = 48 tris) ---
    var portFrameGeo = new THREE.CylinderGeometry(2.3, 2.3, 1.2, 8, 1, false);
    portFrameGeo.rotateX(Math.PI / 2);
    var portGlassGeo = new THREE.CylinderGeometry(1.5, 1.5, 0.5, 6, 1, false);
    portGlassGeo.rotateX(Math.PI / 2);
    // Front upper porthole (+Z)
    addMesh(group, portFrameGeo, matWhite, 0, 68.0, 11.0);
    addMesh(group, portGlassGeo, matIron, 0, 68.0, 11.65);
    // Back mid porthole (-Z)
    addMesh(group, portFrameGeo, matWhite, 0, 52.0, -12.0);
    addMesh(group, portGlassGeo, matIron, 0, 52.0, -12.65);

    // --- Observation Gallery Deck & Railing (y = 100.0..106.6) ---
    // Gallery slab (14 segs = 56 tris)
    var galDeckGeo = new THREE.CylinderGeometry(13.6, 12.8, 2.4, 14, 1, false);
    addMesh(group, galDeckGeo, matRed, 0, 101.2, 0);

    // Handrail ring (Torus 4 x 12 = 96 tris)
    var railRingGeo = new THREE.TorusGeometry(12.8, 0.45, 4, 12);
    railRingGeo.rotateX(Math.PI / 2);
    addMesh(group, railRingGeo, matIron, 0, 106.4, 0);

    // 6 vertical railing stanchions (6 * 4-seg open = 48 tris)
    var stanchGeo = new THREE.CylinderGeometry(0.32, 0.32, 4.4, 4, 1, true);
    for (var ri2 = 0; ri2 < 6; ri2++) {
      var ra = (ri2 / 6) * Math.PI * 2;
      addMesh(group, stanchGeo, matIron, Math.sin(ra) * 12.8, 104.2, Math.cos(ra) * 12.8);
    }

    // --- Glowing Lantern Room (光る灯ろう, y = 102.4..117.8) ---
    // Lower iron watch-room wall (12-seg open = 24 tris)
    var watchGeo = new THREE.CylinderGeometry(8.5, 8.8, 4.0, 12, 1, true);
    addMesh(group, watchGeo, matIron, 0, 104.4, 0);

    // Radiant glowing amber glass drum (MeshBasicMaterial, 12-seg open = 24 tris)
    var glowGeo = new THREE.CylinderGeometry(7.9, 7.9, 11.4, 12, 1, true);
    addMesh(group, glowGeo, matGlow, 0, 112.0, 0);

    // 6 dark structural lantern mullions around glass (offset 0.45 outward, 6 * 8 = 48 tris)
    var mulGeo = new THREE.CylinderGeometry(0.36, 0.36, 11.8, 4, 1, true);
    for (var mi = 0; mi < 6; mi++) {
      var ma = (mi / 6) * Math.PI * 2 + Math.PI / 6;
      addMesh(group, mulGeo, matIron, Math.sin(ma) * 8.35, 112.0, Math.cos(ma) * 8.35);
    }

    // --- Red Domed Cupola Roof & Lightning Finial (exact top y = 130.0) ---
    // Lathe: 6 pts -> 5 bands x 12 segs = 120 tris
    var domePts = [
      new THREE.Vector2(8.0,  117.4), // underside rim
      new THREE.Vector2(10.2, 117.6), // eaves cornice
      new THREE.Vector2(8.4,  121.6), // rounded dome shoulder
      new THREE.Vector2(3.2,  124.8), // upper dome
      new THREE.Vector2(1.4,  126.2), // finial bulb
      new THREE.Vector2(0.08, 130.0)  // exact lightning tip y = 130.0
    ];
    var domeGeo = new THREE.LatheGeometry(domePts, 12);
    addMesh(group, domeGeo, matRed, 0, 0, 0);

    // Triangle summary:
    // Rock mound 84 + 3 boulders 60 + steps 24 + tower 112 + door 60 + portholes 72(32+16+32? Wait:
    // Check portholes: 8-seg closed cyl = 32 tris, 6-seg closed cyl = 24 tris -> 2*(32+24) = 112!
    // Let's recount carefully:
    // 84 + 60 + 24 + 112 + 60 + 112 + 56 + 96 + 48 + 24 + 24 + 48 + 120 = 868 <= 900!
    return group;
  };

  // ---------------------------------------------------------------------------
  // 5. SURFBOARD — 3 surfboards standing in sand, Height 40, distinct patterns
  //    Target <= 350 tris, <= 6 materials
  // ---------------------------------------------------------------------------
  window.MODELS.surfboard = function (THREE) {
    var group = new THREE.Group();
    var texBeach = getTexture(THREE, 'beach');

    // Materials (4 total <= 6)
    var matBoards = new THREE.MeshPhongMaterial({
      map: texBeach,
      shininess: 52,
      specular: 0x3a3a3a
    });
    var matSand = new THREE.MeshPhongMaterial({
      color: 0xe8c78a,
      shininess: 6,
      specular: 0x1a1610
    });
    var matFin = new THREE.MeshPhongMaterial({
      color: 0xf4efe6,
      shininess: 35,
      specular: 0x303030
    });
    var matShell = new THREE.MeshPhongMaterial({
      color: 0xf07167,
      shininess: 26,
      specular: 0x2e1e1c
    });

    // --- Sculpted Sand Mound Base (y = 0..4.2, 10 angular segs x 2 rings = 30 tris) ---
    function makeSandMoundGeo() {
      var segs = 10;
      var pos = [];
      var idx = [];
      var i;
      // Ring 0 (ground y = 0)
      for (i = 0; i < segs; i++) {
        var a = (i / segs) * Math.PI * 2;
        var wob = 1.0 + Math.sin(a * 3) * 0.08;
        pos.push(Math.sin(a) * 16.5 * wob, 0.0, Math.cos(a) * 10.5 * wob);
      }
      // Ring 1 (upper shoulder)
      for (i = 0; i < segs; i++) {
        var a2 = (i / segs) * Math.PI * 2;
        var wob2 = 1.0 + Math.sin(a2 * 3) * 0.05;
        pos.push(Math.sin(a2) * 10.2 * wob2, 2.8, Math.cos(a2) * 6.4 * wob2);
      }
      // Top apex
      var topIdx = pos.length / 3;
      pos.push(0, 4.2, 0);

      for (i = 0; i < segs; i++) {
        var n = (i + 1) % segs;
        idx.push(i, n, segs + n, i, segs + n, segs + i);
        idx.push(segs + i, segs + n, topIdx);
      }
      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return geo;
    }
    addMesh(group, makeSandMoundGeo(), matSand, 0, 0, 0);

    // --- Sculpted Plump Airfoil Surfboard Builder (68 tris per board) ---
    function makeSurfboardGeo(len, width, thick, u0, u1) {
      var tStations = [0.0, 0.16, 0.40, 0.65, 0.88, 1.0];
      var wProfile  = [0.24, 0.78, 0.98, 1.00, 0.64, 0.06];
      var thProfile = [0.35, 0.82, 1.00, 0.94, 0.62, 0.20];
      var angSegs = 6;
      var ns = tStations.length;

      var pos = [];
      var uvs = [];
      var idx = [];
      var du = u1 - u0;
      var s, k;

      for (s = 0; s < ns; s++) {
        var t = tStations[s];
        var y = t * len;
        var rx = width * 0.5 * wProfile[s];
        var rz = thick * 0.5 * thProfile[s];
        // Subtle nose/tail rocker curve
        var zRock = 1.1 * Math.pow(t - 0.42, 2);
        var vCoord = 0.515 + t * 0.47; // top half of texBeach (v: 0.515..0.985)
        for (k = 0; k < angSegs; k++) {
          var th = (k / angSegs) * Math.PI * 2;
          // Outward verified: x = rx * sin(th), z = rz * cos(th)
          var x = rx * Math.sin(th);
          var z = zRock + rz * Math.cos(th);
          pos.push(x, y, z);
          var uNorm = Math.max(0, Math.min(1, (x / (width * 0.5)) * 0.5 + 0.5));
          uvs.push(u0 + uNorm * du, vCoord);
        }
      }
      // 5 bands x 6 segs x 2 = 60 tris
      for (s = 0; s < ns - 1; s++) {
        for (k = 0; k < angSegs; k++) {
          var kn = (k + 1) % angSegs;
          var a = s * angSegs + k;
          var b = s * angSegs + kn;
          var c = (s + 1) * angSegs + kn;
          var d = (s + 1) * angSegs + k;
          idx.push(a, b, c, a, c, d);
        }
      }
      // Nose tip cap (+Y, 4 tris) & tail cap (-Y, 4 tris)
      var topOff = (ns - 1) * angSegs;
      for (k = 1; k < angSegs - 1; k++) {
        idx.push(topOff, topOff + k, topOff + k + 1);
        idx.push(0, k + 1, k);
      }

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      return geo;
    }

    // Swept surfboard skeg fin (1 box tapered -> 12 tris)
    var finGeo = new THREE.BoxGeometry(0.45, 5.2, 3.0);

    function addSurfboard(len, w, thick, u0, u1, x, y, z, rx, ry, rz) {
      var bGrp = new THREE.Group();
      bGrp.position.set(x, y, z);
      bGrp.rotation.set(rx, ry, rz);
      addMesh(bGrp, makeSurfboardGeo(len, w, thick, u0, u1), matBoards, 0, 0, 0);
      // Fin on the back (-Z) near the lower quarter (above sand)
      addMesh(bGrp, finGeo, matFin, 0, 8.2, -1.6, -0.35, 0, 0);
      group.add(bGrp);
    }

    // Board 1 (Center): Sunset Classic (exact top y = 40.0! len = 39.26 at y = 0.8)
    addSurfboard(39.26, 10.2, 2.2, 0.015, 0.315, 0.0, 0.8, -0.6, -0.05, 0.04, 0.02);
    // Board 2 (Left): Tropical Turquoise Hibiscus
    addSurfboard(37.2, 9.8, 2.1, 0.345, 0.645, -7.8, 0.8, 1.2, -0.04, 0.34, 0.16);
    // Board 3 (Right): Retro Pop Yellow/Blue/Pink Chevron
    addSurfboard(37.8, 9.8, 2.1, 0.675, 0.985, 7.8, 0.8, 1.0, -0.05, -0.32, -0.15);

    // 2 cute beach shells nestled on front sand mound (2 * 20 = 40 -> use 6x3 sphere = 24 each? Wait: check budget!)
    // Budget check: 30 (sand) + 3*(68+12) = 270. We have 80 tris remaining!
    // 2 cute rounded scallop shells (SphereGeometry(1.6, 6, 4) = 36 tris? 2*36 = 72 -> 270+72 = 342 <= 350!)
    // Let's use SphereGeometry(1.6, 5, 4) = 30 tris each -> 270 + 60 = 330 <= 350!
    var shellGeo1 = new THREE.SphereGeometry(1.7, 5, 4);
    shellGeo1.scale(1.15, 0.48, 0.95);
    addMesh(group, shellGeo1, matShell, -3.8, 2.5, 5.4, 0.25, 0.4, 0);
    addMesh(group, shellGeo1, matFin, 4.6, 2.2, 5.8, 0.28, -0.6, 0);

    // Triangle summary: 30 + 3*68 (204) + 3*12 (36) + 2*30 (60) = 330 <= 350
    return group;
  };

  // ---------------------------------------------------------------------------
  // 6. BEACH_BALL — Diameter 12, 6 vivid colors
  //    Target <= 200 tris, <= 6 materials
  // ---------------------------------------------------------------------------
  window.MODELS.beach_ball = function (THREE) {
    var group = new THREE.Group();
    var texCoast = getTexture(THREE, 'coast');

    // Materials (2 total <= 6)
    var matBall = new THREE.MeshPhongMaterial({
      map: texCoast,
      shininess: 56,
      specular: 0x424242
    });
    var matValve = new THREE.MeshPhongMaterial({
      color: 0xf5f2eb,
      shininess: 48,
      specular: 0x333333
    });

    // Inflated 6-color sphere: radius = 6.0 exact (diameter = 12.0, center at y = 6.0)
    // 12 width segs (2 per color panel) x 8 height segs = 2 * 12 * 7 = 168 tris
    var ballGeo = new THREE.SphereGeometry(6.0, 12, 8);
    // Subtle inflated vinyl puff along each of the 6 panels (strictly <= radius 6.0!)
    var bPos = ballGeo.attributes.position;
    for (var i = 0; i < bPos.count; i++) {
      var x = bPos.getX(i);
      var y = bPos.getY(i);
      var z = bPos.getZ(i);
      var horiz = Math.sqrt(x * x + z * z);
      if (horiz > 0.01) {
        var phi = Math.atan2(z, x);
        // 6 panels: slight inward pinch at seam angles, full 6.0 radius at panel centers
        var panelSin = Math.abs(Math.sin(phi * 3.0));
        var latFade = horiz / 6.0;
        var scale = 1.0 - (1.0 - panelSin) * 0.018 * latFade;
        bPos.setXYZ(i, x * scale, y, z * scale);
      }
    }
    ballGeo.computeVertexNormals();
    // Map full u: 0..1 and v -> top half of texCoast (0.506..0.994)
    remapUV(ballGeo, 0.0, 1.0, 0.506, 0.994);

    // Playful tilt so the white polar button & colorful 6 panels shine from elevated camera
    var ballGrp = new THREE.Group();
    ballGrp.position.set(0, 6.0, 0);
    ballGrp.rotation.set(0.55, 0.35, -0.32);
    group.add(ballGrp);

    addMesh(ballGrp, ballGeo, matBall, 0, 0, 0);

    // Tiny glossy white air-valve nub near top button (6 segs = 24 tris -> 168 + 24 = 192 <= 200)
    var valveGeo = new THREE.CylinderGeometry(0.55, 0.65, 0.35, 6, 1, false);
    addMesh(ballGrp, valveGeo, matValve, 0, 6.0, 0);

    // Triangle summary: 168 + 24 = 192 <= 200
    return group;
  };
})();
