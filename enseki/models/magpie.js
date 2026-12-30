(function () {
  'use strict';

  window.MODELS = window.MODELS || {};

  // Cached procedural canvases (strictly 3 canvases total, each 512x512)
  var cachedCanvases = {
    magpie: null,
    bridgeLamp: null,
    starLantern: null
  };

  function makeCanvas(w, h) {
    var canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }

  function createTexture(THREE, canvas, repeatX) {
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = repeatX ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  }

  // Helper: remap BufferGeometry UVs into a sub-rectangle [u0..u1, v0..v1]
  function remapUVs(geom, u0, u1, v0, v1) {
    var uv = geom.attributes.uv;
    if (!uv) return;
    var du = u1 - u0;
    var dv = v1 - v0;
    for (var i = 0; i < uv.count; i++) {
      uv.setXY(i, u0 + uv.getX(i) * du, v0 + uv.getY(i) * dv);
    }
    uv.needsUpdate = true;
  }

  // Helper: smooth loft along an array of rings.
  // Each ring: { cx, cy, cz, rx, ry, rz, v } where cross-section lies in local XY around (cx,cy,cz).
  // Angle theta starts at +Y (top) and goes clockwise when looking from +Z toward -Z:
  //   x = rx * sin(theta), y = ry * cos(theta).
  // With rings ordered from back (-Z) to front (+Z), outward normals are guaranteed.
  function createLoftGeometry(THREE, radialSegs, rings, backPole, frontPole, uRange, vRange) {
    var positions = [];
    var uvs = [];
    var indices = [];

    var u0 = uRange[0], du = uRange[1] - uRange[0];
    var v0 = vRange[0], dv = vRange[1] - vRange[0];
    var stride = radialSegs + 1;
    var numRings = rings.length;

    for (var r = 0; r < numRings; r++) {
      var ring = rings[r];
      var rv = v0 + ring.v * dv;
      for (var s = 0; s <= radialSegs; s++) {
        var frac = s / radialSegs;
        var theta = frac * Math.PI * 2;
        var st = Math.sin(theta);
        var ct = Math.cos(theta);
        var px = ring.cx + ring.rx * st;
        var py = ring.cy + ring.ry * ct;
        var pz = ring.cz + (ring.rz ? ring.rz * ct : 0);
        positions.push(px, py, pz);
        uvs.push(u0 + frac * du, rv);
      }
    }

    // Side quads:
    // At theta=0 (+Y): d/dtheta = (+X), d/dring = (+Z).
    // (+Z) x (+X) = (+Y) = OUTWARD!
    // So (a, d, b) and (b, d, c) where a=(r,s), b=(r,s+1), d=(r+1,s), c=(r+1,s+1).
    for (var r = 0; r < numRings - 1; r++) {
      var row0 = r * stride;
      var row1 = (r + 1) * stride;
      for (var s = 0; s < radialSegs; s++) {
        var a = row0 + s;
        var b = row0 + s + 1;
        var d = row1 + s;
        var c = row1 + s + 1;
        indices.push(a, d, b);
        indices.push(b, d, c);
      }
    }

    if (backPole) {
      var bpIdx = positions.length / 3;
      positions.push(backPole.x, backPole.y, backPole.z);
      uvs.push(u0 + 0.5 * du, v0 + backPole.v * dv);
      for (var s = 0; s < radialSegs; s++) {
        // (bp - a) is (-Z), (b - a) is (+X); (-Z) x (+X) = (-Y)? Wait:
        // At theta=0 (+Y): a=(0,ry,z0), b=(+dx,ry,z0), bp=(0,0,z0-dz).
        // (b - a) = (+1, 0, 0), (bp - a) = (0, -ry, -dz).
        // (b - a) x (bp - a) = (0, +dz, -ry) -> OUTWARD (+Y, -Z)!
        indices.push(s, s + 1, bpIdx);
      }
    }

    if (frontPole) {
      var fpIdx = positions.length / 3;
      positions.push(frontPole.x, frontPole.y, frontPole.z);
      uvs.push(u0 + 0.5 * du, v0 + frontPole.v * dv);
      var lastRow = (numRings - 1) * stride;
      for (var s = 0; s < radialSegs; s++) {
        // At theta=0 (+Y): a=(0,ry,z1), b=(+dx,ry,z1), fp=(0,0,z1+dz).
        // (fp - a) = (0, -ry, +dz), (b - a) = (+1, 0, 0).
        // (fp - a) x (b - a) = (0, +dz, +ry) -> OUTWARD (+Y, +Z)!
        indices.push(lastRow + s, fpIdx, lastRow + s + 1);
      }
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Helper: rounded-polygon solid prism (horizontal in XZ, y from y0 to y1)
  // Points ordered counter-clockwise in XZ (looking from +Y: +X to -Z).
  function createSolidFootGeometry(THREE, pts, y0, y1) {
    var n = pts.length;
    var positions = [];
    var uvs = [];
    var indices = [];

    // Top ring (0..n-1) and bottom ring (n..2n-1)
    for (var i = 0; i < n; i++) {
      positions.push(pts[i][0], y1, pts[i][1]);
      uvs.push(0.5 + pts[i][0] * 0.2, 0.5 + pts[i][1] * 0.2);
    }
    for (var i = 0; i < n; i++) {
      positions.push(pts[i][0], y0, pts[i][1]);
      uvs.push(0.5 + pts[i][0] * 0.2, 0.5 + pts[i][1] * 0.2);
    }

    // Top cap (+Y normal): fan from 0 -> (0, i, i+1) for CCW in XZ?
    // Check: p0=(0,0), p1=(1,0), p2=(0,-1) -> (p1-p0)x(p2-p0) = (1,0,0)x(0,0,-1) = (0,+1,0)!
    for (var i = 1; i < n - 1; i++) {
      indices.push(0, i, i + 1);
    }
    // Bottom cap (-Y normal): reverse winding
    for (var i = 1; i < n - 1; i++) {
      indices.push(n, n + i + 1, n + i);
    }
    // Side quads: edge from p[i] to p[next], going CCW in XZ -> outward normal is (edge x +Y).
    // (top[i], bot[i], bot[next]) -> (bot[i]-top[i])x(bot[next]-top[i]) = (0,-1,0) x (edge) = edge x (0,1,0) = OUTWARD!
    for (var i = 0; i < n; i++) {
      var next = (i + 1) % n;
      indices.push(i, n + i, n + next);
      indices.push(i, n + next, next);
    }

    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Helper: draw a clean 5-pointed star path on 2D canvas
  function drawStar2D(ctx, cx, cy, outerR, innerR, rot) {
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = rot + (i * Math.PI) / 5;
      var r = i % 2 === 0 ? outerR : innerR;
      var x = cx + Math.cos(a) * r;
      var y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  // Helper: draw a rounded rectangle path on 2D canvas
  function drawRoundRect2D(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // =========================================================================
  // TEXTURE 1: Magpie plumage atlas (512x512)
  //   Band 1 (cy 0..170, v 0.668..1.0):   Head (black + crown sheen + cute toy eyes)
  //   Band 2 (cy 172..340, v 0.336..0.664): Body (black bib/back, snow-white belly & shoulder patches)
  //   Band 3 (cy 342..512, v 0.0..0.332):  Iridescent blue-green wings & long tail
  // =========================================================================
  function getMagpieCanvas() {
    if (cachedCanvases.magpie) return cachedCanvases.magpie;
    var canvas = makeCanvas(512, 512);
    var ctx = canvas.getContext('2d');

    // --- Band 1: Head (y: 0..172) ---
    var headGrad = ctx.createLinearGradient(0, 0, 0, 172);
    headGrad.addColorStop(0.0, '#233148'); // subtle glossy blue-black crown sheen
    headGrad.addColorStop(0.35, '#19202e');
    headGrad.addColorStop(1.0, '#161b26');
    ctx.fillStyle = headGrad;
    ctx.fillRect(0, 0, 512, 172);

    // Subtle iridescent teal-navy sheen on crown & nape
    var crownGlow = ctx.createRadialGradient(256, 26, 8, 256, 36, 170);
    crownGlow.addColorStop(0, 'rgba(62, 130, 152, 0.28)');
    crownGlow.addColorStop(1, 'rgba(24, 32, 48, 0)');
    ctx.fillStyle = crownGlow;
    ctx.fillRect(0, 0, 512, 120);

    // Cute expressive toy-figure eyes on SphereGeometry UV:
    // Front (+Z) is u = 0.25 (x = 128). Eyes sit symmetrically at u = 0.125 (x = 64) and u = 0.375 (x = 192).
    // Vertical equator of head band (0..170) is cy = 86; place eyes slightly above center at cy = 80.
    var eyePositions = [
      { x: 64, y: 82, hlDx: 5 },
      { x: 192, y: 82, hlDx: -5 }
    ];
    for (var i = 0; i < eyePositions.length; i++) {
      var ep = eyePositions[i];
      // Soft slate-white outer eye ring (makes eyes pop against black plumage)
      ctx.beginPath();
      ctx.ellipse(ep.x, ep.y, 16, 18, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#dde6f0';
      ctx.fill();

      // Glossy deep obsidian pupil
      ctx.beginPath();
      ctx.ellipse(ep.x, ep.y, 12.5, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#0d111a';
      ctx.fill();

      // Subtle teal lower iris glint
      ctx.beginPath();
      ctx.arc(ep.x, ep.y + 5, 7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = 'rgba(72, 185, 200, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Main bright catchlight
      ctx.beginPath();
      ctx.arc(ep.x + ep.hlDx, ep.y - 4.5, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();

      // Secondary tiny twinkle
      ctx.beginPath();
      ctx.arc(ep.x - ep.hlDx * 0.7, ep.y + 4.5, 2.1, 0, Math.PI * 2);
      ctx.fillStyle = '#e8f6ff';
      ctx.fill();
    }

    // --- Band 2: Body (y: 172..342) ---
    // v = 1 (top of band, cy = 172) is front chest (+Z); v = 0 (cy = 342) is rump (-Z).
    // u = 0 / 1 (x = 0 / 512) is top spine (+Y); u = 0.25 (x = 128) is +X right; u = 0.5 (x = 256) is belly (-Y); u = 0.75 (x = 384) is -X left.
    ctx.fillStyle = '#18202e';
    ctx.fillRect(0, 172, 512, 170);

    // Subtle back feather sheen near spine
    var backGrad = ctx.createLinearGradient(0, 172, 0, 342);
    backGrad.addColorStop(0, '#222d42');
    backGrad.addColorStop(0.5, '#192434');
    backGrad.addColorStop(1, '#142230');
    ctx.fillStyle = backGrad;
    ctx.fillRect(0, 172, 512, 170);

    // Crisp creamy-white belly & flanks (centered at u = 0.5 -> x = 256, spanning x = 112..400, y = 216..320)
    var bellyGrad = ctx.createLinearGradient(0, 215, 0, 326);
    bellyGrad.addColorStop(0.0, '#f0f4f7');
    bellyGrad.addColorStop(0.7, '#e6ecf2');
    bellyGrad.addColorStop(1.0, '#d5dde6');
    ctx.fillStyle = bellyGrad;
    ctx.beginPath();
    ctx.moveTo(112, 232);
    ctx.quadraticCurveTo(256, 206, 400, 232);
    ctx.quadraticCurveTo(418, 280, 376, 314);
    ctx.quadraticCurveTo(256, 330, 136, 314);
    ctx.quadraticCurveTo(94, 280, 112, 232);
    ctx.closePath();
    ctx.fill();

    // Iconic bright white scapular (shoulder) patches on upper back flanks!
    // Right shoulder around x = 86 (u ~ 0.17), Left shoulder around x = 426 (u ~ 0.83)
    var shoulderXs = [86, 426];
    for (var i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.ellipse(shoulderXs[i], 254, 34, 48, i === 0 ? 0.14 : -0.14, 0, Math.PI * 2);
      ctx.fillStyle = '#edf2f7';
      ctx.fill();

      // Soft inner highlight
      ctx.beginPath();
      ctx.ellipse(shoulderXs[i], 250, 22, 34, i === 0 ? 0.14 : -0.14, 0, Math.PI * 2);
      ctx.fillStyle = '#f5f8fa';
      ctx.fill();
    }

    // Subtle dark-teal feather scallops along spine
    ctx.strokeStyle = 'rgba(46, 128, 144, 0.25)';
    ctx.lineWidth = 2;
    for (var row = 0; row < 5; row++) {
      var sy = 196 + row * 26;
      ctx.beginPath();
      ctx.arc(16, sy, 18, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(496, sy, 18, 0, Math.PI);
      ctx.stroke();
    }

    // --- Band 3: Iridescent Blue-Green Wings & Long Tail (y: 342..512) ---
    // Horizontal x (0..512) maps from base to tip (v along feather length).
    var iridGrad = ctx.createLinearGradient(0, 342, 512, 512);
    iridGrad.addColorStop(0.0, '#133e54');
    iridGrad.addColorStop(0.35, '#196f7d');
    iridGrad.addColorStop(0.68, '#1b827b');
    iridGrad.addColorStop(0.9, '#1b4770');
    iridGrad.addColorStop(1.0, '#192a4d');
    ctx.fillStyle = iridGrad;
    ctx.fillRect(0, 342, 512, 170);

    // Subtle luminous cyan-emerald iridescent sheen streaks
    for (var s = 0; s < 10; s++) {
      var fy = 368 + s * 14;
      ctx.strokeStyle = s % 2 === 0 ? 'rgba(66, 206, 198, 0.28)' : 'rgba(26, 48, 92, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, fy);
      ctx.quadraticCurveTo(256, fy - 6 + (s % 3) * 4, 512, fy + 2);
      ctx.stroke();
    }

    // Layered feather scallop markings
    ctx.strokeStyle = 'rgba(105, 225, 218, 0.22)';
    ctx.lineWidth = 2;
    for (var fx = 40; fx < 470; fx += 44) {
      for (var fy = 376; fy < 504; fy += 28) {
        ctx.beginPath();
        ctx.arc(fx, fy, 18, -0.45 * Math.PI, 0.45 * Math.PI);
        ctx.stroke();
      }
    }

    // Crisp white upper-wing bar along very top of Band 3 (cy 342..365),
    // mapped onto the wing's upper shoulder edge (tail uses cy 372..508).
    var barGrad = ctx.createLinearGradient(0, 342, 340, 342);
    barGrad.addColorStop(0.0, '#edf3f7');
    barGrad.addColorStop(0.7, '#e2ebf2');
    barGrad.addColorStop(1.0, 'rgba(226, 235, 242, 0)');
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, 342, 350, 22);

    cachedCanvases.magpie = canvas;
    return canvas;
  }

  // =========================================================================
  // TEXTURE 2: Bridge Lamp atlas (512x512)
  //   Left Half (x 0..256, y 0..512):        Silver Karakusa arabesque (alpha cutout)
  //   Top-Right (x 256..512, y 0..256):      Warm luminous 3D star glow gradient
  //   Bottom-Right (x 256..512, y 256..512): Brushed silver post + decorative bands
  // =========================================================================
  function getBridgeLampCanvas() {
    if (cachedCanvases.bridgeLamp) return cachedCanvases.bridgeLamp;
    var canvas = makeCanvas(512, 512);
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);

    // --- Left Half: Symmetrical Silver Karakusa (唐草) Scrollwork (x: 0..256, y: 0..512) ---
    // Center axis is x = 128 (sits on the lamp pole axis), scrolls bloom left & right!
    function drawKarakusaSide(sign) {
      ctx.save();
      ctx.translate(128, 0);
      ctx.scale(sign, 1);

      var passes = [
        { color: '#586678', width: 14, dy: 2 },
        { color: '#cfd9e6', width: 9.5, dy: 0 },
        { color: '#eff5fc', width: 4.0, dy: -1.5 }
      ];

      for (var p = 0; p < passes.length; p++) {
        var pass = passes[p];
        ctx.strokeStyle = pass.color;
        ctx.fillStyle = pass.color;
        ctx.lineWidth = pass.width;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.save();
        ctx.translate(0, pass.dy);

        // Main sweeping S-vine climbing up the pole
        ctx.beginPath();
        ctx.moveTo(6, 488);
        ctx.bezierCurveTo(96, 472, 114, 382, 34, 344);
        ctx.bezierCurveTo(106, 304, 118, 206, 30, 166);
        ctx.bezierCurveTo(108, 126, 112, 42, 24, 24);
        ctx.stroke();

        // Lower spiral curl (karakusa uzumaki)
        ctx.beginPath();
        ctx.moveTo(74, 446);
        ctx.bezierCurveTo(118, 434, 114, 392, 82, 390);
        ctx.bezierCurveTo(58, 388, 56, 416, 76, 416);
        ctx.stroke();

        // Middle grand spiral curl
        ctx.beginPath();
        ctx.moveTo(80, 290);
        ctx.bezierCurveTo(122, 274, 118, 224, 80, 222);
        ctx.bezierCurveTo(52, 220, 50, 254, 76, 254);
        ctx.stroke();

        // Upper graceful spiral curl
        ctx.beginPath();
        ctx.moveTo(76, 116);
        ctx.bezierCurveTo(116, 102, 110, 56, 74, 56);
        ctx.bezierCurveTo(48, 56, 48, 86, 70, 86);
        ctx.stroke();

        // Decorative little curling leaf buds
        var buds = [
          { x: 46, y: 316, r: 9 },
          { x: 44, y: 144, r: 9 },
          { x: 98, y: 356, r: 7 },
          { x: 96, y: 184, r: 7 }
        ];
        for (var b = 0; b < buds.length; b++) {
          ctx.beginPath();
          ctx.arc(buds[b].x, buds[b].y, buds[b].r * (pass.width / 10), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }
      ctx.restore();
    }

    drawKarakusaSide(1);
    drawKarakusaSide(-1);

    // --- Top-Right Quadrant: Luminous Golden Star Texture (x: 256..512, y: 0..256) ---
    ctx.save();
    ctx.beginPath();
    ctx.rect(256, 0, 256, 256);
    ctx.clip();

    var starGrad = ctx.createRadialGradient(384, 128, 10, 384, 128, 126);
    starGrad.addColorStop(0.0, '#fffce3');
    starGrad.addColorStop(0.32, '#ffea80');
    starGrad.addColorStop(0.66, '#ffc83d');
    starGrad.addColorStop(0.88, '#eb9c22');
    starGrad.addColorStop(1.0, '#d47f16');
    ctx.fillStyle = starGrad;
    ctx.fillRect(256, 0, 256, 256);

    // Soft faceted 5-ray celestial star glow highlight
    drawStar2D(ctx, 384, 128, 112, 46, -Math.PI / 2);
    ctx.fillStyle = 'rgba(255, 252, 224, 0.35)';
    ctx.fill();

    // Crisp inner star sparkle
    drawStar2D(ctx, 384, 128, 56, 24, -Math.PI / 2);
    ctx.fillStyle = 'rgba(255, 255, 240, 0.45)';
    ctx.fill();

    ctx.restore();

    // --- Bottom-Right Quadrant: Brushed Silver Post Texture (x: 256..512, y: 256..512) ---
    var postGrad = ctx.createLinearGradient(256, 256, 256, 512);
    postGrad.addColorStop(0.0, '#e3ebf5');
    postGrad.addColorStop(0.25, '#cfd9e6');
    postGrad.addColorStop(0.55, '#dce5f0');
    postGrad.addColorStop(0.85, '#c4d0df');
    postGrad.addColorStop(1.0, '#b5c2d4');
    ctx.fillStyle = postGrad;
    ctx.fillRect(256, 256, 256, 256);

    // Subtle vertical brushed metallic streaks
    for (var sx = 262; sx < 512; sx += 12) {
      ctx.fillStyle = sx % 24 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(70,88,110,0.08)';
      ctx.fillRect(sx, 256, 4, 256);
    }

    // Engraved silver arabesque wave bands on calyx & pedestal
    var bandYs = [278, 388, 468, 492];
    for (var i = 0; i < bandYs.length; i++) {
      var by = bandYs[i];
      ctx.strokeStyle = 'rgba(78, 92, 112, 0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(256, by);
      ctx.lineTo(512, by);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(256, by + 3);
      ctx.lineTo(512, by + 3);
      ctx.stroke();
    }

    // Delicate engraved karakusa wave motif around pedestal base
    ctx.strokeStyle = 'rgba(76, 92, 114, 0.42)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (var wx = 256; wx <= 512; wx += 4) {
      var wy = 480 + Math.sin(((wx - 256) / 256) * Math.PI * 8) * 6;
      if (wx === 256) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    cachedCanvases.bridgeLamp = canvas;
    return canvas;
  }

  // =========================================================================
  // TEXTURE 3: Star Lantern & Wish Tanzaku atlas (512x512)
  //   Left 3/4 (x 0..384, y 0..512):   Glowing golden sky lantern + ribs + stars + crown rosette
  //   Right 1/4 (x 384..512, y 0..512): Wish Tanzaku paper (alpha cutout, rounded corners, gold trim)
  // =========================================================================
  function getStarLanternCanvas() {
    if (cachedCanvases.starLantern) return cachedCanvases.starLantern;
    var canvas = makeCanvas(512, 512);
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 512, 512);

    // --- Left 3/4: Glowing Golden Sky Lantern (x: 0..384, y: 0..512) ---
    // y = 0 is top crown (v = 1); y = 512 is bottom opening near warm flame (v = 0).
    var lanGrad = ctx.createLinearGradient(0, 0, 0, 512);
    lanGrad.addColorStop(0.0, '#d97c18');
    lanGrad.addColorStop(0.18, '#f0a224');
    lanGrad.addColorStop(0.45, '#ffc83b');
    lanGrad.addColorStop(0.75, '#ffe36e');
    lanGrad.addColorStop(0.92, '#fff4b0');
    lanGrad.addColorStop(1.0, '#fff9d1');
    ctx.fillStyle = lanGrad;
    ctx.fillRect(0, 0, 384, 512);

    // Soft warm glow halos along lantern belly
    for (var g = 0; g < 5; g++) {
      var gx = 38 + g * 76.8;
      var glow = ctx.createRadialGradient(gx, 320, 6, gx, 320, 64);
      glow.addColorStop(0, 'rgba(255, 252, 220, 0.38)');
      glow.addColorStop(1, 'rgba(255, 220, 100, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 220, 384, 200);
    }

    // Crown decorative golden petal/star scalloped band (highly visible from 30-40 deg above!)
    ctx.fillStyle = 'rgba(186, 98, 16, 0.42)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(384, 0);
    ctx.lineTo(384, 72);
    for (var k = 10; k >= 0; k--) {
      var px = (k * 384) / 10;
      var midX = px - 19.2;
      if (k > 0) {
        ctx.quadraticCurveTo(midX, 104, px - 38.4, 72);
      }
    }
    ctx.closePath();
    ctx.fill();

    // Bright gold trim line under crown petals
    ctx.strokeStyle = '#ffec99';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (var k = 0; k < 10; k++) {
      var sx = k * 38.4;
      if (k === 0) ctx.moveTo(sx, 72);
      ctx.quadraticCurveTo(sx + 19.2, 104, sx + 38.4, 72);
    }
    ctx.stroke();

    // Lower decorative brocade band
    ctx.fillStyle = 'rgba(196, 114, 20, 0.32)';
    ctx.fillRect(0, 456, 384, 22);
    ctx.fillStyle = '#fff1a8';
    ctx.fillRect(0, 454, 384, 3);
    ctx.fillRect(0, 478, 384, 3);

    // 10 crisp warm-bronze vertical lantern ribs (align with 10-segment LatheGeometry!)
    for (var r = 0; r <= 10; r++) {
      var rx = (r * 384) / 10;
      ctx.strokeStyle = 'rgba(156, 84, 16, 0.55)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx, 512);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 245, 195, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx + 2, 0);
      ctx.lineTo(rx + 2, 512);
      ctx.stroke();
    }

    // Glowing celestial stars & sparkle dots inside the 10 lantern panels
    for (var p = 0; p < 10; p++) {
      var pcx = p * 38.4 + 19.2;
      var pcy = p % 2 === 0 ? 250 : 284;
      drawStar2D(ctx, pcx, pcy, 11, 4.6, -Math.PI / 2);
      ctx.fillStyle = '#fffbe0';
      ctx.fill();
      ctx.strokeStyle = 'rgba(196, 112, 18, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Little constellation dots & sparkles
      ctx.fillStyle = 'rgba(255, 250, 215, 0.85)';
      ctx.beginPath();
      ctx.arc(pcx - 7, pcy - 54, 2.6, 0, Math.PI * 2);
      ctx.arc(pcx + 8, pcy + 58, 2.3, 0, Math.PI * 2);
      ctx.arc(pcx + 5, 152, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // --- Right 1/4: Wish Tanzaku (短冊) Paper (x: 384..512, y: 0..512) ---
    // Rounded paper slip with pastel celestial gradient, gold border & ornamental brush waves (no letters)
    ctx.save();
    drawRoundRect2D(ctx, 394, 14, 108, 484, 12);
    var tanGrad = ctx.createLinearGradient(394, 14, 394, 498);
    tanGrad.addColorStop(0.0, '#dff5ff'); // soft Milky Way sky-aqua
    tanGrad.addColorStop(0.42, '#fff7e0'); // warm starlight cream
    tanGrad.addColorStop(0.78, '#ffe2d6'); // gentle peach-blossom
    tanGrad.addColorStop(1.0, '#ffd0cf'); // soft coral-pink bottom
    ctx.fillStyle = tanGrad;
    ctx.fill();

    // Clip to rounded paper for inner details
    ctx.clip();

    // Crisp gold-leaf outer & inner decorative borders
    drawRoundRect2D(ctx, 401, 21, 94, 470, 8);
    ctx.strokeStyle = '#d99824';
    ctx.lineWidth = 5;
    ctx.stroke();

    drawRoundRect2D(ctx, 408, 28, 80, 456, 5);
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Gold-leaf corner flecks (classic Japanese washi kinpaku aesthetic)
    ctx.fillStyle = 'rgba(235, 178, 52, 0.45)';
    var flecks = [
      [418, 66, 9, 6], [472, 92, 7, 7], [420, 434, 8, 8],
      [468, 452, 10, 6], [424, 240, 6, 6], [474, 312, 7, 5]
    ];
    for (var f = 0; f < flecks.length; f++) {
      ctx.fillRect(flecks[f][0], flecks[f][1], flecks[f][2], flecks[f][3]);
    }

    // Top golden star emblem
    drawStar2D(ctx, 448, 106, 20, 8.5, -Math.PI / 2);
    ctx.fillStyle = '#e8a224';
    ctx.fill();
    drawStar2D(ctx, 448, 106, 13, 5.5, -Math.PI / 2);
    ctx.fillStyle = '#ffe585';
    ctx.fill();

    // Purely ornamental abstract calligraphic gold-ink brush waves (no text/letters)
    ctx.strokeStyle = '#b8741e';
    ctx.lineCap = 'round';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(448, 152);
    ctx.bezierCurveTo(466, 174, 430, 198, 452, 222);
    ctx.bezierCurveTo(468, 240, 434, 266, 446, 290);
    ctx.stroke();

    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(448, 316);
    ctx.bezierCurveTo(432, 336, 464, 358, 444, 384);
    ctx.bezierCurveTo(434, 398, 458, 416, 448, 434);
    ctx.stroke();

    // Tiny decorative gold sparkle dots beside brush waves
    ctx.fillStyle = '#d99322';
    var dots = [[432, 168], [464, 206], [432, 256], [464, 344], [434, 412]];
    for (var d = 0; d < dots.length; d++) {
      ctx.beginPath();
      ctx.arc(dots[d][0], dots[d][1], 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // Punch clean string hole at top center of tanzaku
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(448, 40, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Gold grommet ring around string hole
    ctx.strokeStyle = '#cf8c1d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(448, 40, 7.5, 0, Math.PI * 2);
    ctx.stroke();

    cachedCanvases.starLantern = canvas;
    return canvas;
  }

  // =========================================================================
  // MODEL 1: magpie (かささぎ)
  //   Height: 16 (y: 0..16), Length: 24 (z: -12..+12), Head: +Z
  //   Materials: 4 (<= 6), Triangles: 288 (<= 300)
  // =========================================================================
  window.MODELS.magpie = function (THREE) {
    var group = new THREE.Group();
    group.name = 'magpie';

    var tex = createTexture(THREE, getMagpieCanvas(), false);

    // 4 shared materials
    var matPlumage = new THREE.MeshPhongMaterial({
      map: tex,
      shininess: 32,
      specular: new THREE.Color(0x283240)
    });
    var matIridescent = new THREE.MeshPhongMaterial({
      map: tex,
      shininess: 56,
      specular: new THREE.Color(0x22525c)
    });
    var matBeak = new THREE.MeshPhongMaterial({
      color: 0x2a303b,
      shininess: 42,
      specular: new THREE.Color(0x38404d)
    });
    var matFeet = new THREE.MeshPhongMaterial({
      color: 0x3a404c,
      shininess: 22,
      specular: new THREE.Color(0x242830)
    });

    // 1) Plump sculpted body (10 radial x 3 mid-rings + 2 poles = 60 tris)
    // Oriented from rump (-Z) to puffed breast (+Z), gently tilted forward-up.
    var bodyGeo = createLoftGeometry(
      THREE,
      10,
      [
        { cx: 0, cy: 6.9, cz: -2.4, rx: 2.35, ry: 2.15, rz: 0.35, v: 0.22 },
        { cx: 0, cy: 7.7, cz: 1.0, rx: 3.7, ry: 3.25, rz: 0.45, v: 0.52 },
        { cx: 0, cy: 9.2, cz: 4.5, rx: 2.85, ry: 2.75, rz: 0.35, v: 0.82 }
      ],
      { x: 0, y: 7.0, z: -4.4, v: 0.0 },
      { x: 0, y: 10.1, z: 6.7, v: 1.0 },
      [0.0, 1.0],
      [0.336, 0.664]
    );
    var bodyMesh = new THREE.Mesh(bodyGeo, matPlumage);
    group.add(bodyMesh);

    // 2) Cute plump rounded head (SphereGeometry 10x5 = 80 tris)
    // Center at (0, 12.85, 6.2), radius 3.15 -> top of crown at EXACTLY y = 16.00!
    var headGeo = new THREE.SphereGeometry(3.15, 10, 5);
    remapUVs(headGeo, 0.0, 1.0, 0.668, 0.998);
    var headMesh = new THREE.Mesh(headGeo, matPlumage);
    headMesh.position.set(0, 12.85, 6.2);
    headMesh.scale.set(0.95, 1.0, 1.05);
    group.add(headMesh);

    // 3) Rounded sculpted beak pointing +Z (6 radial x 2 rings + tip = 18 tris)
    // Base embedded inside front of head (z = 8.7), tip at EXACTLY z = +12.00!
    var beakGeo = createLoftGeometry(
      THREE,
      6,
      [
        { cx: 0, cy: 12.6, cz: 8.7, rx: 0.82, ry: 0.86, rz: 0, v: 0.0 },
        { cx: 0, cy: 12.45, cz: 10.7, rx: 0.42, ry: 0.48, rz: 0, v: 0.6 }
      ],
      null,
      { x: 0, y: 12.15, z: 12.0, v: 1.0 },
      [0.0, 1.0],
      [0.0, 1.0]
    );
    var beakMesh = new THREE.Mesh(beakGeo, matBeak);
    group.add(beakMesh);

    // 4) Two folded iridescent blue-green wings (2 x 24 = 48 tris)
    // Built symmetrically with positive coordinates (no negative scale -> outward normals guaranteed!)
    function createWing(sideSign) {
      var wingGeo = createLoftGeometry(
        THREE,
        6,
        [
          { cx: sideSign * 2.4, cy: 7.5, cz: -1.6, rx: 0.65, ry: 1.25, rz: 0.1, v: 0.82 },
          { cx: sideSign * 3.55, cy: 8.5, cz: 1.6, rx: 0.82, ry: 2.1, rz: 0.15, v: 0.35 }
        ],
        { x: sideSign * 1.15, y: 7.25, z: -4.2, v: 1.0 },
        { x: sideSign * 2.7, y: 9.6, z: 4.4, v: 0.0 },
        [0.02, 0.98],
        [0.01, 0.328]
      );
      // Swap U/V on wings so length runs along canvas X (iridescent gradient)
      // and top-to-bottom runs along canvas Y (white upper shoulder bar -> deep teal lower edge!)
      var uv = wingGeo.attributes.uv;
      for (var i = 0; i < uv.count; i++) {
        var origU = uv.getX(i); // around cross-section (0 = top edge, 0.5 = bottom edge)
        var origV = (uv.getY(i) - 0.01) / 0.318; // 0 = front shoulder, 1 = back primary tip
        var topFactor = Math.abs(origU - 0.5) * 2; // 1 at top edge (theta=0), 0 at bottom edge (theta=PI)
        var newU = 0.04 + origV * 0.92;
        var newV = 0.02 + topFactor * 0.305; // top edge hits cy=345 (white shoulder bar!), bottom hits deep teal
        uv.setXY(i, newU, newV);
      }
      uv.needsUpdate = true;
      return new THREE.Mesh(wingGeo, matIridescent);
    }
    group.add(createWing(1));
    group.add(createWing(-1));

    // 5) Iconic long sleek iridescent blue-green tail (6 radial x 3 rings + tip = 30 tris)
    // Extends from rump (z = -2.2) backward & gently upward to tip at EXACTLY z = -12.00!
    // Built with rings ordered back-to-front so loft winding is 100% outward!
    var tailGeo = createLoftGeometry(
      THREE,
      6,
      [
        { cx: 0, cy: 10.35, cz: -10.8, rx: 1.55, ry: 0.22, rz: 0, v: 0.9 },
        { cx: 0, cy: 8.95, cz: -6.8, rx: 1.32, ry: 0.30, rz: 0, v: 0.5 },
        { cx: 0, cy: 7.35, cz: -2.2, rx: 1.05, ry: 0.42, rz: 0, v: 0.0 }
      ],
      { x: 0, y: 10.65, z: -12.0, v: 1.0 },
      null,
      [0.02, 0.98],
      [0.01, 0.275]
    );
    // Map tail length along canvas X (blue-green iridescence) and width inside pure teal region (no white bar)
    var tailUV = tailGeo.attributes.uv;
    for (var i = 0; i < tailUV.count; i++) {
      var tu = tailUV.getX(i);
      var tv = (tailUV.getY(i) - 0.01) / 0.265; // 0 = rump base, 1 = tail tip
      tailUV.setXY(i, 0.05 + tv * 0.92, 0.02 + Math.abs(tu - 0.5) * 0.46);
    }
    tailUV.needsUpdate = true;
    var tailMesh = new THREE.Mesh(tailGeo, matIridescent);
    group.add(tailMesh);

    // 6) Slender sturdy legs (2 x 10 = 20 tris, openEnded since both ends embed cleanly)
    var legGeo = new THREE.CylinderGeometry(0.34, 0.27, 4.9, 5, 1, true);
    var legOffsets = [-1.45, 1.45];
    for (var i = 0; i < 2; i++) {
      var leg = new THREE.Mesh(legGeo, matFeet);
      leg.position.set(legOffsets[i], 2.65, 0.45);
      leg.rotation.x = 0.14;
      group.add(leg);
    }

    // 7) Cute stylized rounded 3-toe feet pads resting flat on y = 0 (2 x 16 = 32 tris)
    // 5-point convex rounded toe-fan polygon, ordered CCW in XZ when viewed from +Y.
    var footPts = [
      [0.0, -0.95],  // back toe spur
      [-0.85, 0.65], // left front toe
      [-0.52, 1.55], // front-left toe
      [0.52, 1.55],  // front-right toe
      [0.85, 0.65]   // right front toe
    ];
    var footGeo = createSolidFootGeometry(THREE, footPts, 0.0, 0.44);
    for (var i = 0; i < 2; i++) {
      var foot = new THREE.Mesh(footGeo, matFeet);
      foot.position.set(legOffsets[i], 0.0, 0.35);
      group.add(foot);
    }

    return group;
  };

  // =========================================================================
  // MODEL 2: bridge_lamp (星の形をした光る灯り・銀の細い柱に唐草)
  //   Height: 40 (y: 0..40), Bottom center: (0,0,0), Front: +Z
  //   Materials: 4 (<= 6), Triangles: 320 (<= 350)
  // =========================================================================
  window.MODELS.bridge_lamp = function (THREE) {
    var group = new THREE.Group();
    group.name = 'bridge_lamp';

    var tex = createTexture(THREE, getBridgeLampCanvas(), false);

    // 4 shared materials
    var matSilverPost = new THREE.MeshPhongMaterial({
      map: tex,
      shininess: 54,
      specular: new THREE.Color(0x3a4656)
    });
    var matSilverScroll = new THREE.MeshPhongMaterial({
      color: 0xdce4f0,
      shininess: 56,
      specular: new THREE.Color(0x404d5e)
    });
    var matKarakusa = new THREE.MeshPhongMaterial({
      map: tex,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      shininess: 48,
      specular: new THREE.Color(0x384556)
    });
    var matStarGlow = new THREE.MeshBasicMaterial({
      map: tex
    });

    // 1) Rounded Silver Pedestal + Slender Pole + Mid Collar + Upper Calyx Cup
    // LatheGeometry: 10 points (9 profile segments) x 7 radial segments = 126 tris
    var postPts = [
      new THREE.Vector2(4.2, 0.0),    // pedestal bottom on y = 0
      new THREE.Vector2(4.0, 1.4),    // rounded plinth foot
      new THREE.Vector2(2.3, 3.6),    // sculpted urn taper
      new THREE.Vector2(1.02, 6.2),   // slender silver column lower
      new THREE.Vector2(1.0, 15.6),   // slender column straight
      new THREE.Vector2(1.78, 16.6),  // decorative silver mid-ring collar
      new THREE.Vector2(0.96, 17.6),  // upper slender silver column
      new THREE.Vector2(0.92, 27.4),  // top of slender column
      new THREE.Vector2(2.45, 29.6),  // flared silver calyx cradling the star
      new THREE.Vector2(0.002, 29.3)  // closed center inside calyx
    ];
    var postGeo = new THREE.LatheGeometry(postPts, 7);
    remapUVs(postGeo, 0.51, 0.99, 0.01, 0.49);
    var postMesh = new THREE.Mesh(postGeo, matSilverPost);
    group.add(postMesh);

    // 2) Glowing 3D Cushioned Rounded-Tip 5-Pointed Star Lamp (90 tris)
    // Centered at y = 32.8; outer tip peaks at EXACTLY y = 40.00!
    // Lower valley at y = 32.8 - 3.55 = 29.25 nestles snugly inside silver calyx (y = 29.6).
    function createPuffyStarGeometry(outerR, innerR, halfDepth) {
      var perim = [];
      var tipSpread = 0.08;
      var outerAdj = outerR / Math.cos(tipSpread);
      for (var k = 0; k < 5; k++) {
        var baseA = Math.PI / 2 + (k * Math.PI * 2) / 5;
        // Two closely spaced points round each outer star tip
        perim.push([
          Math.cos(baseA - tipSpread) * outerAdj,
          Math.sin(baseA - tipSpread) * outerAdj
        ]);
        perim.push([
          Math.cos(baseA + tipSpread) * outerAdj,
          Math.sin(baseA + tipSpread) * outerAdj
        ]);
        // Inner valley point
        var valA = baseA + Math.PI / 5;
        perim.push([
          Math.cos(valA) * innerR,
          Math.sin(valA) * innerR
        ]);
      }

      var n = perim.length; // 15 perimeter points
      var positions = [];
      var uvs = [];
      var indices = [];

      // Map star XY into Top-Right texture quadrant: u in [0.52..0.98], v in [0.52..0.98]
      function pushVert(x, y, z) {
        positions.push(x, y, z);
        var u = 0.75 + (x / (outerR * 1.05)) * 0.23;
        var v = 0.75 + (y / (outerR * 1.05)) * 0.23;
        uvs.push(u, v);
      }

      var rimStart = 0;
      for (var i = 0; i < n; i++) pushVert(perim[i][0], perim[i][1], 0.0);

      var frontMidStart = n;
      for (var i = 0; i < n; i++) pushVert(perim[i][0] * 0.56, perim[i][1] * 0.56, halfDepth * 0.74);

      var backMidStart = n * 2;
      for (var i = 0; i < n; i++) pushVert(perim[i][0] * 0.56, perim[i][1] * 0.56, -halfDepth * 0.74);

      var frontApex = n * 3;
      pushVert(0, 0, halfDepth);

      var backApex = n * 3 + 1;
      pushVert(0, 0, -halfDepth);

      // Front face (+Z outward): CCW around +Z
      for (var i = 0; i < n; i++) {
        var next = (i + 1) % n;
        indices.push(frontApex, frontMidStart + i, frontMidStart + next);
        indices.push(frontMidStart + i, rimStart + i, rimStart + next);
        indices.push(frontMidStart + i, rimStart + next, frontMidStart + next);
      }

      // Back face (-Z outward): reversed winding
      for (var i = 0; i < n; i++) {
        var next = (i + 1) % n;
        indices.push(backApex, backMidStart + next, backMidStart + i);
        indices.push(backMidStart + i, rimStart + next, rimStart + i);
        indices.push(backMidStart + i, backMidStart + next, rimStart + next);
      }

      var geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geom.setIndex(indices);
      geom.computeVertexNormals();
      return geom;
    }

    var starGeo = createPuffyStarGeometry(7.2, 3.55, 2.5);
    var starMesh = new THREE.Mesh(starGeo, matStarGlow);
    starMesh.position.set(0, 32.8, 0);
    group.add(starMesh);

    // 3) Two 3D sculpted silver S-scroll brackets framing the star (2 x 48 = 96 tris)
    // Both ends tuck cleanly inside the silver post/calyx -> zero open tube ends!
    function createScrollBracket(sideSign) {
      var curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sideSign * 0.6, 16.6, 0),
        new THREE.Vector3(sideSign * 3.8, 18.2, 0),
        new THREE.Vector3(sideSign * 4.7, 22.8, 0),
        new THREE.Vector3(sideSign * 3.9, 26.8, 0),
        new THREE.Vector3(sideSign * 1.4, 28.6, 0)
      ]);
      var tubeGeo = new THREE.TubeGeometry(curve, 6, 0.34, 4, false);
      return new THREE.Mesh(tubeGeo, matSilverScroll);
    }
    group.add(createScrollBracket(1));
    group.add(createScrollBracket(-1));

    // 4) Embossed Silver Karakusa (唐草) Arabesque Filigree Panels (4 x 2 = 8 tris)
    // Arranged in perpendicular crossed pairs (0 deg and 90 deg) on upper & lower column
    // so lush swirling silver arabesques wrap the slim pole from all 4 directions!
    var upperFiligreeGeo = new THREE.PlaneGeometry(7.4, 10.6);
    remapUVs(upperFiligreeGeo, 0.01, 0.49, 0.02, 0.98);
    var upperFilA = new THREE.Mesh(upperFiligreeGeo, matKarakusa);
    upperFilA.position.set(0, 22.8, 0);
    group.add(upperFilA);

    var upperFilB = new THREE.Mesh(upperFiligreeGeo, matKarakusa);
    upperFilB.position.set(0, 22.8, 0);
    upperFilB.rotation.y = Math.PI / 2;
    group.add(upperFilB);

    var lowerFiligreeGeo = new THREE.PlaneGeometry(6.2, 9.6);
    remapUVs(lowerFiligreeGeo, 0.01, 0.49, 0.02, 0.98);
    var lowerFilA = new THREE.Mesh(lowerFiligreeGeo, matKarakusa);
    lowerFilA.position.set(0, 10.8, 0);
    group.add(lowerFilA);

    var lowerFilB = new THREE.Mesh(lowerFiligreeGeo, matKarakusa);
    lowerFilB.position.set(0, 10.8, 0);
    lowerFilB.rotation.y = Math.PI / 2;
    group.add(lowerFilB);

    return group;
  };

  // =========================================================================
  // MODEL 3: star_lantern (願いごとの短冊をつるした天灯・金色に光る)
  //   Height: 30 (y: 0..30), Bottom center: (0,0,0), Front: +Z
  //   Materials: 5 (<= 6), Triangles: 284 (<= 300)
  // =========================================================================
  window.MODELS.star_lantern = function (THREE) {
    var group = new THREE.Group();
    group.name = 'star_lantern';

    var tex = createTexture(THREE, getStarLanternCanvas(), false);

    // 5 shared materials
    var matLanternGlow = new THREE.MeshBasicMaterial({
      map: tex
    });
    var matGoldMetal = new THREE.MeshPhongMaterial({
      color: 0xd99e32,
      shininess: 52,
      specular: new THREE.Color(0x4a3818)
    });
    var matFlameGlow = new THREE.MeshBasicMaterial({
      color: 0xfff5bd
    });
    var matTanzaku = new THREE.MeshPhongMaterial({
      map: tex,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      shininess: 18,
      specular: new THREE.Color(0x2a241c)
    });
    var matTassel = new THREE.MeshLambertMaterial({
      color: 0xf0a629
    });

    // 1) Plump Glowing Golden Sky Lantern Body (LatheGeometry: 6 segs x 10 radial = 120 tris)
    var bodyPts = [
      new THREE.Vector2(4.1, 12.2),
      new THREE.Vector2(5.55, 16.4),
      new THREE.Vector2(6.8, 21.6),
      new THREE.Vector2(6.45, 25.4),
      new THREE.Vector2(4.6, 27.6),
      new THREE.Vector2(2.2, 28.7),
      new THREE.Vector2(0.002, 28.8)
    ];
    var bodyGeo = new THREE.LatheGeometry(bodyPts, 10);
    remapUVs(bodyGeo, 0.0, 0.748, 0.0, 1.0);
    var bodyMesh = new THREE.Mesh(bodyGeo, matLanternGlow);
    group.add(bodyMesh);

    // 2) Top Gilded Crown Finial Cap (LatheGeometry: 2 segs x 8 radial = 32 tris)
    // Sits cleanly atop dome with >= 0.25 clearance, peaking at EXACTLY y = 30.00!
    var crownPts = [
      new THREE.Vector2(2.55, 28.5),
      new THREE.Vector2(2.05, 29.3),
      new THREE.Vector2(0.002, 30.0)
    ];
    var crownGeo = new THREE.LatheGeometry(crownPts, 8);
    var crownMesh = new THREE.Mesh(crownGeo, matGoldMetal);
    group.add(crownMesh);

    // 3) Bottom Gilded Frame Ring (LatheGeometry: 4 segs x 8 radial = 64 tris, all faces closed!)
    // Inner wall r=3.75 (0.35 inside body r=4.1), outer wall r=4.55 (0.45 outside) -> zero z-fighting!
    var rimPts = [
      new THREE.Vector2(3.75, 12.65),
      new THREE.Vector2(3.75, 11.65),
      new THREE.Vector2(4.55, 11.65),
      new THREE.Vector2(4.55, 12.65),
      new THREE.Vector2(3.75, 12.65)
    ];
    var rimGeo = new THREE.LatheGeometry(rimPts, 8);
    var rimMesh = new THREE.Mesh(rimGeo, matGoldMetal);
    group.add(rimMesh);

    // 4) Warm Glowing Inner Flame Core (OctahedronGeometry = 8 tris)
    var flameGeo = new THREE.OctahedronGeometry(1.05, 0);
    var flameMesh = new THREE.Mesh(flameGeo, matFlameGlow);
    flameMesh.position.set(0, 13.5, 0);
    flameMesh.scale.set(0.85, 1.35, 0.85);
    group.add(flameMesh);

    // 5) 3-Point Golden Suspension Cords from Bottom Rim to Knot (3 x 6 = 18 tris)
    var cordTopY = 12.0;
    var cordBotY = 10.2;
    var cordR = 3.9;
    var dy = cordTopY - cordBotY;
    var cordLen = Math.sqrt(cordR * cordR + dy * dy);
    var cordGeo = new THREE.CylinderGeometry(0.13, 0.13, cordLen, 3, 1, true);
    var tiltAngle = Math.atan2(cordR, dy);

    for (var i = 0; i < 3; i++) {
      var a = Math.PI / 6 + (i * Math.PI * 2) / 3;
      var pivot = new THREE.Group();
      pivot.position.set(0, cordBotY, 0);
      pivot.rotation.y = a;

      var cord = new THREE.Mesh(cordGeo, matGoldMetal);
      cord.position.set(cordR * 0.5, dy * 0.5, 0);
      cord.rotation.z = -tiltAngle;
      pivot.add(cord);
      group.add(pivot);
    }

    // 6) Golden Top Knot Bead (OctahedronGeometry = 8 tris)
    var beadGeo = new THREE.OctahedronGeometry(0.54, 0);
    var topBead = new THREE.Mesh(beadGeo, matGoldMetal);
    topBead.position.set(0, 10.25, 0);
    group.add(topBead);

    // 7) Gently Fluttering Wish Tanzaku Slip (PlaneGeometry 1x4 = 8 tris)
    // Spans y = 2.6..10.0, gently waved along Z and slightly angled so visible from all 4 sides!
    var tanGeo = new THREE.PlaneGeometry(3.2, 7.4, 1, 4);
    remapUVs(tanGeo, 0.754, 0.996, 0.01, 0.99);
    var pos = tanGeo.attributes.position;
    for (var i = 0; i < pos.count; i++) {
      var yLocal = pos.getY(i); // -3.7 .. +3.7
      var t = (3.7 - yLocal) / 7.4; // 0 at top, 1 at bottom
      var waveZ = Math.sin(t * Math.PI * 1.35) * 0.52;
      pos.setZ(i, waveZ);
    }
    pos.needsUpdate = true;
    tanGeo.computeVertexNormals();
    var tanMesh = new THREE.Mesh(tanGeo, matTanzaku);
    tanMesh.position.set(0, 6.3, 0);
    tanMesh.rotation.y = 0.28; // faces +Z primarily while reading cleanly from side views too
    group.add(tanMesh);

    // 8) Bottom Golden Bead (OctahedronGeometry = 8 tris)
    var botBead = new THREE.Mesh(beadGeo, matGoldMetal);
    botBead.position.set(0, 2.38, 0);
    botBead.scale.set(0.82, 0.82, 0.82);
    group.add(botBead);

    // 9) Silky Golden Tassel resting cleanly at y = 0.00 (ConeGeometry 6 radial = 18 tris)
    var tasselGeo = new THREE.ConeGeometry(0.92, 2.2, 6, 1, false);
    var tasselMesh = new THREE.Mesh(tasselGeo, matTassel);
    tasselMesh.position.set(0, 1.1, 0);
    group.add(tasselMesh);

    return group;
  };
})();
