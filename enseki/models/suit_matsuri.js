window.MODELS = window.MODELS || {};

window.MODELS.suit_matsuri = function (THREE) {
  'use strict';

  var group = new THREE.Group();
  group.name = 'suit_matsuri';

  // =========================================================================
  // 1. PROCEDURAL TEXTURES (3 CanvasTextures total, each 512x512, no encoding)
  // =========================================================================

  // Draws authentic bold brush-calligraphy kanji 「祭」 using vector paths
  // (zero dependency on system CJK fonts).
  function drawMatsuriKanji(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.translate(cx - size * 0.5, cy - size * 0.5);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    var lw = size * 0.088;
    ctx.lineWidth = lw;

    function strokePath(pts) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0] * size, pts[0][1] * size);
      for (var i = 1; i < pts.length; i++) {
        if (pts[i].length === 4) {
          ctx.quadraticCurveTo(
            pts[i][0] * size, pts[i][1] * size,
            pts[i][2] * size, pts[i][3] * size
          );
        } else {
          ctx.lineTo(pts[i][0] * size, pts[i][1] * size);
        }
      }
      ctx.stroke();
    }

    // Top-left radical (月/⺼-like)
    // 1. Left slant
    strokePath([[0.30, 0.09], [0.22, 0.24, 0.10, 0.36]]);
    // 2. Top-horizontal + long sweeping hook down-left
    strokePath([[0.28, 0.14], [0.46, 0.13], [0.36, 0.34, 0.14, 0.51]]);
    // 3 & 4. Two inner short ticks
    ctx.lineWidth = lw * 0.82;
    strokePath([[0.25, 0.24], [0.33, 0.29]]);
    strokePath([[0.19, 0.33], [0.27, 0.38]]);

    // Top-right component (又-like)
    ctx.lineWidth = lw;
    // 5. Horizontal + curve down-left
    strokePath([[0.58, 0.15], [0.80, 0.14], [0.71, 0.25, 0.57, 0.36]]);
    // 6. Bold sweeping diagonal down-right
    strokePath([[0.53, 0.21], [0.69, 0.38, 0.90, 0.50]]);

    // Bottom component (示)
    // 7. Short upper horizontal bar
    strokePath([[0.33, 0.53], [0.67, 0.52]]);
    // 8. Wide middle horizontal bar
    strokePath([[0.17, 0.67], [0.83, 0.66]]);
    // 9. Central vertical stroke + bottom-left hook
    strokePath([[0.50, 0.67], [0.50, 0.91], [0.40, 0.86]]);
    // 10. Left flick
    strokePath([[0.33, 0.75], [0.26, 0.83, 0.16, 0.89]]);
    // 11. Right dot/stroke
    strokePath([[0.67, 0.75], [0.75, 0.82, 0.84, 0.89]]);

    ctx.restore();
  }

  // --- Texture 1: Happi Royal Blue Cloth + Large Bold White Waves (512x512) ---
  function createHappiTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');

    // Vibrant festival royal-blue base with gentle vertical depth
    var grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#1B68D4');
    grad.addColorStop(0.45, '#175EC4');
    grad.addColorStop(0.72, '#1350AC');
    grad.addColorStop(1.0, '#0F4498');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle woven cotton grain
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    for (var y = 0; y < 512; y += 4) {
      ctx.fillRect(0, y, 512, 1);
    }
    ctx.fillStyle = 'rgba(8, 22, 60, 0.04)';
    for (var x = 0; x < 512; x += 4) {
      ctx.fillRect(x, 0, 1, 512);
    }

    // Large bold white matsuri waves along lower hem (v = 0..0.33 -> cy = 342..512).
    // Circumference (~76) vs height (~17) stretches u ~4.2x horizontally, so we draw
    // wave motifs scaled by xScale = 0.25 to appear perfectly circular/lush in 3D.
    var waveCount = 6;
    var period = 512 / waveCount;
    var baseY = 512;

    // Back layer: bright sky-blue rolling swell
    ctx.fillStyle = '#3C8EE8';
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (var px = 0; px <= 512; px += 4) {
      var ang = (px / period) * Math.PI * 2;
      var wy = 408 + Math.sin(ang + 1.1) * 26 - Math.cos(ang * 2) * 8;
      ctx.lineTo(px, wy);
    }
    ctx.lineTo(512, baseY);
    ctx.closePath();
    ctx.fill();

    // Deep navy accent wave band along very bottom
    ctx.fillStyle = '#0D3D8A';
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (var px2 = 0; px2 <= 512; px2 += 4) {
      var ang2 = (px2 / period) * Math.PI * 2;
      var wy2 = 468 + Math.sin(ang2 - 0.5) * 18;
      ctx.lineTo(px2, wy2);
    }
    ctx.lineTo(512, baseY);
    ctx.closePath();
    ctx.fill();

    // Helper to stamp one curling wave motif seamlessly across periodic x
    function drawWaveCrest(originX) {
      ctx.save();
      ctx.translate(originX, 444);
      ctx.scale(0.26, 1.0);

      // Bold outer white curling wave crest
      ctx.fillStyle = '#F5F7FA';
      ctx.beginPath();
      ctx.moveTo(-190, 72);
      ctx.bezierCurveTo(-155, -25, -75, -88, 25, -74);
      ctx.bezierCurveTo(95, -64, 128, -16, 102, 22);
      ctx.bezierCurveTo(84, 48, 42, 46, 30, 22);
      ctx.bezierCurveTo(22, 5, 36, -12, 52, -4);
      ctx.bezierCurveTo(42, -26, 8, -36, -24, -18);
      ctx.bezierCurveTo(-72, 8, -90, 48, -74, 72);
      ctx.closePath();
      ctx.fill();

      // Inner blue accent curl line for graphic crispness
      ctx.strokeStyle = '#1456B8';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-115, 58);
      ctx.bezierCurveTo(-95, -8, -35, -52, 32, -42);
      ctx.bezierCurveTo(72, -36, 88, -8, 72, 14);
      ctx.stroke();

      // Secondary lower white foam ribbon
      ctx.fillStyle = '#EDF3FA';
      ctx.beginPath();
      ctx.moveTo(-12, 72);
      ctx.bezierCurveTo(22, 22, 95, 2, 165, 24);
      ctx.bezierCurveTo(192, 34, 200, 56, 182, 72);
      ctx.closePath();
      ctx.fill();

      // Crisp round white spray droplets above wave crest
      var drops = [
        [-45, -84, 12],
        [18, -94, 15],
        [78, -78, 11],
        [124, -44, 13],
        [146, -8, 9]
      ];
      ctx.fillStyle = '#F7F9FC';
      for (var d = 0; d < drops.length; d++) {
        ctx.beginPath();
        ctx.arc(drops[d][0], drops[d][1], drops[d][2], 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    for (var k = -1; k <= waveCount; k++) {
      drawWaveCrest(k * period + period * 0.5);
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // --- Texture 2: Graphic Atlas (512x512) ---
  // Top-Left  (0..256,   0..256): Back Crest (大きな丸に「祭」)
  // Top-Right (256..512, 0..256): Black Collar Front with white 「祭」
  // Bot-Left  (0..256, 256..512): Uchiwa Fan Face (washi + festive wave & sun)
  // Bot-Right (256..512,256..512): Folded Sleeve Cuff Trim (blue & white wave)
  function createEmblemAtlasTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');

    // Fill safe background
    ctx.fillStyle = '#1860C8';
    ctx.fillRect(0, 0, 512, 512);

    // 1) TOP-LEFT (0..256, 0..256): Big Back Crest — 大きな丸に「祭」
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 256, 256);
    ctx.clip();
    ctx.fillStyle = '#165CC2';
    ctx.fillRect(0, 0, 256, 256);

    // Crisp white solid outer badge
    ctx.fillStyle = '#F6F4EE';
    ctx.beginPath();
    ctx.arc(128, 128, 120, 0, Math.PI * 2);
    ctx.fill();

    // Festive vermilion inner ring
    ctx.strokeStyle = '#D92E28';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(128, 128, 104, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle deep-indigo hairline inside red ring
    ctx.strokeStyle = '#1B2230';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(128, 128, 93, 0, Math.PI * 2);
    ctx.stroke();

    // Big bold 「祭」 in center
    drawMatsuriKanji(ctx, 128, 129, 146, '#1B212E');
    ctx.restore();

    // 2) TOP-RIGHT (256..512, 0..256): Black Collar Front with bold white 「祭」
    ctx.save();
    ctx.beginPath();
    ctx.rect(256, 0, 256, 256);
    ctx.clip();
    ctx.fillStyle = '#202530';
    ctx.fillRect(256, 0, 256, 256);

    // Subtle fabric grain
    ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
    for (var cy = 0; cy < 256; cy += 4) {
      ctx.fillRect(256, cy, 256, 1);
    }

    // Crisp vertical white 「祭」 centered nicely with generous padding
    drawMatsuriKanji(ctx, 384, 128, 164, '#F5F4EE');
    ctx.restore();

    // 3) BOTTOM-LEFT (0..256, 256..512): Uchiwa Fan Face (no unrequested text)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 256, 256, 256);
    ctx.clip();

    // Warm handmade washi paper base
    ctx.fillStyle = '#F7F2E4';
    ctx.fillRect(0, 256, 256, 256);

    // Subtle radiating bamboo ribs visible through paper
    ctx.strokeStyle = 'rgba(180, 150, 95, 0.25)';
    ctx.lineWidth = 2;
    for (var r = -6; r <= 6; r++) {
      var ra = -Math.PI * 0.5 + r * 0.17;
      ctx.beginPath();
      ctx.moveTo(128, 492);
      ctx.lineTo(128 + Math.cos(ra) * 235, 492 + Math.sin(ra) * 235);
      ctx.stroke();
    }

    // Bright festival vermilion rising sun disc
    ctx.fillStyle = '#E0342C';
    ctx.beginPath();
    ctx.arc(128, 368, 56, 0, Math.PI * 2);
    ctx.fill();

    // Crisp royal-blue decorative festival waves at bottom of fan
    ctx.fillStyle = '#1860C8';
    ctx.beginPath();
    ctx.moveTo(0, 512);
    ctx.lineTo(0, 444);
    ctx.quadraticCurveTo(42, 408, 86, 434);
    ctx.quadraticCurveTo(128, 398, 170, 434);
    ctx.quadraticCurveTo(214, 408, 256, 444);
    ctx.lineTo(256, 512);
    ctx.closePath();
    ctx.fill();

    // White wave crests on the uchiwa
    ctx.strokeStyle = '#F7F2E4';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(64, 456, 24, Math.PI * 1.05, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(128, 448, 28, Math.PI * 1.05, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(192, 456, 24, Math.PI * 1.05, Math.PI * 1.9);
    ctx.stroke();

    // Red outer rim accent
    ctx.strokeStyle = '#D92E28';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(128, 384, 118, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 4) BOTTOM-RIGHT (256..512, 256..512): Folded Sleeve Cuff Trim
    ctx.save();
    ctx.beginPath();
    ctx.rect(256, 256, 256, 256);
    ctx.clip();

    // Crisp off-white / light-blue folded inner-lining contrast with bold blue wave stripes
    ctx.fillStyle = '#F2F4F8';
    ctx.fillRect(256, 256, 256, 256);

    // Royal blue bands + scalloped wave rhythm along the cuff
    ctx.fillStyle = '#1860C8';
    ctx.fillRect(256, 256, 256, 62);
    ctx.fillRect(256, 454, 256, 58);

    // Bold blue decorative wave scallops in the center band
    ctx.strokeStyle = '#1860C8';
    ctx.lineWidth = 14;
    for (var s = 0; s < 4; s++) {
      var sx = 256 + s * 64 + 32;
      ctx.beginPath();
      ctx.arc(sx, 392, 32, Math.PI, 0);
      ctx.stroke();
    }
    ctx.strokeStyle = '#3C8EE8';
    ctx.lineWidth = 8;
    for (var s2 = 0; s2 < 4; s2++) {
      var sx2 = 256 + s2 * 64 + 32;
      ctx.beginPath();
      ctx.arc(sx2, 412, 22, Math.PI, 0);
      ctx.stroke();
    }
    ctx.restore();

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  // --- Texture 3: Woven Obi Sash (top) + Braided Waraji Straw (bottom) (512x512) ---
  function createWeaveTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');

    // TOP HALF (cy = 0..256 -> v = 0.5..1.0): Red Festival Obi Sash
    ctx.fillStyle = '#D92B26';
    ctx.fillRect(0, 0, 512, 256);

    // Horizontal woven bands
    ctx.fillStyle = '#B8201C';
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillRect(0, 234, 512, 22);

    // Subtle warm golden-coral decorative pinstripe near top & bottom edge
    ctx.fillStyle = '#F2C068';
    ctx.fillRect(0, 28, 512, 7);
    ctx.fillRect(0, 221, 512, 7);

    // Fine kaku-obi diamond weave texture
    ctx.fillStyle = 'rgba(255, 195, 160, 0.14)';
    for (var oy = 44; oy < 214; oy += 12) {
      for (var ox = ((oy / 12) % 2) * 8; ox < 512; ox += 16) {
        ctx.fillRect(ox, oy, 7, 5);
      }
    }
    ctx.fillStyle = 'rgba(70, 5, 5, 0.12)';
    for (var oy2 = 38; oy2 < 220; oy2 += 6) {
      ctx.fillRect(0, oy2, 512, 1);
    }

    // BOTTOM HALF (cy = 256..512 -> v = 0.0..0.5): Braided Waraji Straw
    ctx.fillStyle = '#DAB66C';
    ctx.fillRect(0, 256, 512, 256);

    for (var sy = 256; sy < 512; sy += 12) {
      ctx.fillStyle = (sy % 24 === 0) ? '#CFA558' : '#E5C682';
      ctx.fillRect(0, sy, 512, 9);
      ctx.fillStyle = '#9C7534';
      ctx.fillRect(0, sy + 9, 512, 3);
      // Cross-braid notches
      ctx.fillStyle = 'rgba(130, 92, 34, 0.28)';
      var offset = ((sy - 256) / 12) % 2 === 0 ? 0 : 12;
      for (var sx = offset; sx < 512; sx += 24) {
        ctx.fillRect(sx, sy, 4, 9);
      }
    }

    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  }

  var happiTex = createHappiTexture();
  var emblemTex = createEmblemAtlasTexture();
  var weaveTex = createWeaveTexture();

  // =========================================================================
  // 2. MATERIALS (10 shared materials total, shininess <= 60, dark specular)
  // =========================================================================
  var happiBodyMat = new THREE.MeshPhongMaterial({
    map: happiTex,
    shininess: 14,
    specular: 0x18202c
  });
  var happiBlueMat = new THREE.MeshPhongMaterial({
    color: 0x175EC4,
    shininess: 14,
    specular: 0x18202c
  });
  var collarBlackMat = new THREE.MeshPhongMaterial({
    color: 0x202530,
    shininess: 12,
    specular: 0x18181c
  });
  var emblemMat = new THREE.MeshPhongMaterial({
    map: emblemTex,
    shininess: 16,
    specular: 0x1e1e1e
  });
  var weaveMat = new THREE.MeshPhongMaterial({
    map: weaveTex,
    shininess: 14,
    specular: 0x201814
  });
  var whiteClothMat = new THREE.MeshPhongMaterial({
    color: 0xEFECE3,
    shininess: 12,
    specular: 0x1a1a18
  });
  var redAccentMat = new THREE.MeshPhongMaterial({
    color: 0xDC2F28,
    shininess: 22,
    specular: 0x261414
  });
  var skinMat = new THREE.MeshPhongMaterial({
    color: 0xF0B282,
    shininess: 24,
    specular: 0x281c14
  });
  var bambooMat = new THREE.MeshPhongMaterial({
    color: 0xCC9A4A,
    shininess: 22,
    specular: 0x241c10
  });
  var darkInsideMat = new THREE.MeshLambertMaterial({
    color: 0x0C1A34
  });

  // =========================================================================
  // 3. GEOMETRY BUILDERS (exact outward normals, zero NaN, smooth shading)
  // =========================================================================

  // Builds a smooth ring-lofted BufferGeometry.
  // rings: array of ring descriptors, each containing radialSegs+1 points {x,y,z,u,v}.
  // Winding assumes angle increases around +Y as (sin t, cos t) and ring index runs
  // from inner-down -> bottom-out -> outer-up (so dTheta x dRing points outward).
  function buildRingLoft(rings, radialSegs) {
    var ringCount = rings.length;
    var stride = radialSegs + 1;
    var positions = new Float32Array(ringCount * stride * 3);
    var uvs = new Float32Array(ringCount * stride * 2);
    var indices = [];

    for (var r = 0; r < ringCount; r++) {
      var ring = rings[r];
      for (var i = 0; i <= radialSegs; i++) {
        var idx = r * stride + i;
        var p = ring[i];
        positions[idx * 3] = p.x;
        positions[idx * 3 + 1] = p.y;
        positions[idx * 3 + 2] = p.z;
        uvs[idx * 2] = p.u;
        uvs[idx * 2 + 1] = p.v;
      }
    }

    for (var r2 = 0; r2 < ringCount - 1; r2++) {
      for (var i2 = 0; i2 < radialSegs; i2++) {
        var a = r2 * stride + i2;
        var b = a + 1;
        var c = (r2 + 1) * stride + i2 + 1;
        var d = (r2 + 1) * stride + i2;
        indices.push(a, b, c, a, c, d);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // Builds a smooth open or closed tube with taper along a list of 3D points.
  function buildCustomTube(points, radii, radialSegs, closed, capEnds) {
    var n = points.length;
    var segCount = closed ? n : n - 1;
    var stride = radialSegs + 1;
    var rows = segCount + 1;
    var positions = [];
    var uvs = [];
    var indices = [];

    var tangents = [];
    for (var i = 0; i < n; i++) {
      var prev = points[closed ? (i - 1 + n) % n : Math.max(0, i - 1)];
      var next = points[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      var t = new THREE.Vector3().subVectors(next, prev);
      if (t.lengthSq() < 1e-8) t.set(0, 1, 0);
      else t.normalize();
      tangents.push(t);
    }

    // Parallel-transport frame to avoid twisting / gimbal flips
    var ref = Math.abs(tangents[0].y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    var normals = [];
    var binormals = [];
    var n0 = new THREE.Vector3().crossVectors(tangents[0], ref).normalize();
    var b0 = new THREE.Vector3().crossVectors(tangents[0], n0).normalize();
    normals.push(n0);
    binormals.push(b0);

    for (var i2 = 1; i2 < n; i2++) {
      var prevT = tangents[i2 - 1];
      var curT = tangents[i2];
      var axis = new THREE.Vector3().crossVectors(prevT, curT);
      var prevN = normals[i2 - 1].clone();
      if (axis.lengthSq() > 1e-10) {
        axis.normalize();
        var dot = Math.max(-1, Math.min(1, prevT.dot(curT)));
        prevN.applyAxisAngle(axis, Math.acos(dot));
      }
      prevN.addScaledVector(curT, -prevN.dot(curT));
      if (prevN.lengthSq() < 1e-8) {
        prevN.set(1, 0, 0);
      } else {
        prevN.normalize();
      }
      var curB = new THREE.Vector3().crossVectors(curT, prevN).normalize();
      normals.push(prevN);
      binormals.push(curB);
    }

    for (var s = 0; s < rows; s++) {
      var pi = closed ? (s % n) : s;
      var center = points[pi];
      var rad = Array.isArray(radii) ? radii[pi] : radii;
      var Nv = normals[pi];
      var Bv = binormals[pi];
      var vCoord = s / segCount;

      for (var j = 0; j <= radialSegs; j++) {
        var phi = (j / radialSegs) * Math.PI * 2;
        var cp = Math.cos(phi);
        var sp = Math.sin(phi);
        var vx = center.x + rad * (cp * Nv.x + sp * Bv.x);
        var vy = center.y + rad * (cp * Nv.y + sp * Bv.y);
        var vz = center.z + rad * (cp * Nv.z + sp * Bv.z);
        positions.push(vx, vy, vz);
        uvs.push(j / radialSegs, vCoord);
      }
    }

    // Winding: dPhi x dT = +N (outward)
    for (var s2 = 0; s2 < segCount; s2++) {
      for (var j2 = 0; j2 < radialSegs; j2++) {
        var a = s2 * stride + j2;
        var b = a + 1;
        var c = (s2 + 1) * stride + j2 + 1;
        var d = (s2 + 1) * stride + j2;
        indices.push(a, b, c, a, c, d);
      }
    }

    if (capEnds && !closed) {
      // Start cap
      var startCenterIdx = positions.length / 3;
      positions.push(points[0].x, points[0].y, points[0].z);
      uvs.push(0.5, 0);
      for (var jc = 0; jc < radialSegs; jc++) {
        indices.push(startCenterIdx, jc + 1, jc);
      }
      // End cap
      var endCenterIdx = positions.length / 3;
      var lastRow = segCount * stride;
      positions.push(points[n - 1].x, points[n - 1].y, points[n - 1].z);
      uvs.push(0.5, 1);
      for (var jc2 = 0; jc2 < radialSegs; jc2++) {
        indices.push(endCenterIdx, lastRow + jc2, lastRow + jc2 + 1);
      }
    }

    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  // =========================================================================
  // 4. TORSO GROUP ('torso'): Body, Happi, Collar, Obi, Uchiwa, Legs, Left Arm
  // =========================================================================
  var torso = new THREE.Group();
  torso.name = 'torso';
  group.add(torso);

  // Shared torso outer profile lookup so collar, obi, and back crest hug seamlessly
  // y spans 8.0 (bottom hem) to 25.0 (neck top)
  var torsoProfile = [
    { y: 8.0,  rx: 13.7, rz: 10.4, zOff: 0.25, ripple: 1.00 },
    { y: 9.8,  rx: 13.2, rz: 10.1, zOff: 0.30, ripple: 0.72 },
    { y: 11.8, rx: 12.2, rz: 9.5,  zOff: 0.30, ripple: 0.22 },
    { y: 13.8, rx: 11.3, rz: 9.0,  zOff: 0.25, ripple: 0.00 }, // cinched under obi
    { y: 16.0, rx: 12.4, rz: 9.9,  zOff: 0.45, ripple: 0.16 }, // bloused above obi
    { y: 18.8, rx: 12.6, rz: 9.8,  zOff: 0.45, ripple: 0.05 }, // jolly barrel chest
    { y: 21.4, rx: 11.6, rz: 8.4,  zOff: 0.25, ripple: 0.00 }, // shoulders
    { y: 23.4, rx: 8.6,  rz: 6.7,  zOff: 0.05, ripple: 0.00 }, // upper trapezius
    { y: 24.8, rx: 6.1,  rz: 5.5,  zOff: 0.00, ripple: 0.00 }  // neck rim (inside head sphere)
  ];

  function sampleTorsoProfile(y) {
    if (y <= torsoProfile[0].y) return torsoProfile[0];
    var last = torsoProfile[torsoProfile.length - 1];
    if (y >= last.y) return last;
    for (var i = 0; i < torsoProfile.length - 1; i++) {
      var a = torsoProfile[i];
      var b = torsoProfile[i + 1];
      if (y >= a.y && y <= b.y) {
        var t = (y - a.y) / (b.y - a.y);
        return {
          y: y,
          rx: a.rx + (b.rx - a.rx) * t,
          rz: a.rz + (b.rz - a.rz) * t,
          zOff: a.zOff + (b.zOff - a.zOff) * t,
          ripple: a.ripple + (b.ripple - a.ripple) * t
        };
      }
    }
    return last;
  }

  function happiRipple(theta, weight) {
    if (weight <= 0) return 0;
    return (0.42 * Math.sin(5 * theta + 0.5) + 0.22 * Math.cos(8 * theta - 0.6)) * weight;
  }

  // --- 4A. Happi Coat Body (flared hem, cloth thickness lip, organic folds) ---
  (function buildHappiCoat() {
    var radialSegs = 22;
    var yMin = 8.0;
    var yMax = 24.8;

    // Continuous ring list: inner lining down -> thick rounded bottom lip -> outer coat up
    var ringSpecs = [
      { y: 10.6, scale: 0.88, v: 0.14, isInner: true },
      { y: 8.25, scale: 0.94, v: 0.02, isInner: true },
      { y: 7.92, scale: 0.97, v: 0.00, isInner: false }
    ];
    for (var p = 0; p < torsoProfile.length; p++) {
      var pr = torsoProfile[p];
      ringSpecs.push({
        y: pr.y,
        scale: 1.0,
        v: (pr.y - yMin) / (yMax - yMin),
        isInner: false
      });
    }

    var rings = [];
    for (var r = 0; r < ringSpecs.length; r++) {
      var spec = ringSpecs[r];
      var prof = sampleTorsoProfile(spec.y);
      var ring = [];
      for (var i = 0; i <= radialSegs; i++) {
        var u = i / radialSegs;
        var theta = u * Math.PI * 2;
        var rip = happiRipple(theta, prof.ripple * (spec.isInner ? 0.5 : 1.0));
        // Subtle front coat overlap step below the obi
        var overlap = 0;
        if (spec.y < 13.0 && !spec.isInner) {
          var sFront = Math.max(0, Math.cos(theta));
          if (theta < Math.PI) overlap = 0.28 * sFront * sFront;
        }
        var rx = (prof.rx + rip + overlap) * spec.scale;
        var rz = (prof.rz + rip + overlap) * spec.scale;
        ring.push({
          x: rx * Math.sin(theta),
          y: spec.y,
          z: rz * Math.cos(theta) + prof.zOff,
          u: u,
          v: Math.max(0, Math.min(1, spec.v))
        });
      }
      rings.push(ring);
    }

    var coatGeo = buildRingLoft(rings, radialSegs);
    var coatMesh = new THREE.Mesh(coatGeo, happiBodyMat);
    torso.add(coatMesh);

    // Dark interior cavity plug under the flared happi hem (prevents hollow look from below)
    var plugGeo = new THREE.CylinderGeometry(10.6, 11.4, 2.2, 8, 1, false);
    var plugMesh = new THREE.Mesh(plugGeo, darkInsideMat);
    plugMesh.position.set(0, 10.6, 0.2);
    torso.add(plugMesh);
  })();

  // --- 4B. Back Crest: 大きな丸に「祭」 (curved disc conformed to happi back) ---
  (function buildBackCrest() {
    var segs = 18;
    var crestY = 18.8;
    var radius = 3.05;
    var offsetOut = 0.30; // well >= 0.2 to prevent z-fighting

    var positions = [];
    var uvs = [];
    var indices = [];

    function projectBack(dx, dy) {
      var py = crestY + dy;
      var prof = sampleTorsoProfile(py);
      var ratioX = Math.max(-0.92, Math.min(0.92, dx / prof.rx));
      var zSurf = -prof.rz * Math.sqrt(Math.max(0.05, 1 - ratioX * ratioX)) + prof.zOff;
      // Compute approximate outward normal on back ellipse
      var nx = dx / (prof.rx * prof.rx);
      var nz = (zSurf - prof.zOff) / (prof.rz * prof.rz);
      var nl = Math.sqrt(nx * nx + nz * nz) || 1;
      return {
        x: dx + (nx / nl) * offsetOut,
        y: py,
        z: zSurf + (nz / nl) * offsetOut
      };
    }

    // Center vertex (index 0) -> top-left quadrant of emblemTex: u in [0.02, 0.48], v in [0.52, 0.98]
    var cPos = projectBack(0, 0);
    positions.push(cPos.x, cPos.y, cPos.z);
    uvs.push(0.25, 0.75);

    for (var i = 0; i <= segs; i++) {
      var a = (i / segs) * Math.PI * 2;
      var dx = Math.cos(a) * radius;
      var dy = Math.sin(a) * radius;
      var p = projectBack(dx, dy);
      positions.push(p.x, p.y, p.z);
      // Looking at the back (-Z), screen-right is -X, so u increases as dx decreases
      var u = 0.25 - (dx / (2 * radius)) * 0.46;
      var v = 0.75 + (dy / (2 * radius)) * 0.46;
      uvs.push(u, v);
    }

    // Winding facing -Z: (0, i+2, i+1)
    for (var j = 0; j < segs; j++) {
      indices.push(0, j + 2, j + 1);
    }

    var crestGeo = new THREE.BufferGeometry();
    crestGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    crestGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    crestGeo.setIndex(indices);
    crestGeo.computeVertexNormals();

    var crestMesh = new THREE.Mesh(crestGeo, emblemMat);
    torso.add(crestMesh);
  })();

  // --- 4C. Open V-Neck Skin, Inner Neck Column & White Sarashi Chest Wrap ---
  (function buildNeckAndChest() {
    // Inner neck column rising into the head sphere (y = 21.5..26.0)
    var neckGeo = new THREE.CylinderGeometry(5.3, 6.2, 4.8, 12, 1, true);
    var neckMesh = new THREE.Mesh(neckGeo, skinMat);
    neckMesh.position.set(0, 23.6, 0.0);
    torso.add(neckMesh);

    // Build curved chest skin surface directly on torso front (+0.34 proud)
    var rows = 5;
    var cols = 6;
    var pos = [];
    var idx = [];
    for (var r = 0; r <= rows; r++) {
      var t = r / rows;
      var py = 15.4 + t * 8.4;
      var halfW = 1.6 + 3.9 * Math.pow(t, 0.8);
      var prof = sampleTorsoProfile(py);
      for (var c = 0; c <= cols; c++) {
        var s = (c / cols) * 2 - 1;
        var px = s * halfW;
        var rxRatio = Math.max(-0.92, Math.min(0.92, px / prof.rx));
        var pz = (prof.rz + 0.34) * Math.sqrt(Math.max(0.05, 1 - rxRatio * rxRatio)) + prof.zOff;
        pos.push(px, py, pz);
      }
    }
    var stride = cols + 1;
    for (var r2 = 0; r2 < rows; r2++) {
      for (var c2 = 0; c2 < cols; c2++) {
        var a = r2 * stride + c2;
        var b = a + 1;
        var c3 = (r2 + 1) * stride + c2 + 1;
        var d = (r2 + 1) * stride + c2;
        idx.push(a, b, c3, a, c3, d);
      }
    }
    var chestGeo = new THREE.BufferGeometry();
    chestGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    chestGeo.setIndex(idx);
    chestGeo.computeVertexNormals();
    torso.add(new THREE.Mesh(chestGeo, skinMat));

    // Classic white sarashi cloth wrap peeking at bottom of V-neck (y = 15.4..17.8)
    var sRows = 2;
    var sCols = 6;
    var sPos = [];
    var sIdx = [];
    for (var sr = 0; sr <= sRows; sr++) {
      var st = sr / sRows;
      var sy = 15.3 + st * 2.5;
      var sHalfW = 2.0 + st * 1.4;
      var sProf = sampleTorsoProfile(sy);
      for (var sc = 0; sc <= sCols; sc++) {
        var ss = (sc / sCols) * 2 - 1;
        var sx = ss * sHalfW;
        var sRatio = Math.max(-0.92, Math.min(0.92, sx / sProf.rx));
        var sz = (sProf.rz + 0.58) * Math.sqrt(Math.max(0.05, 1 - sRatio * sRatio)) + sProf.zOff;
        sPos.push(sx, sy, sz);
      }
    }
    var sStride = sCols + 1;
    for (var sr2 = 0; sr2 < sRows; sr2++) {
      for (var sc2 = 0; sc2 < sCols; sc2++) {
        var sa = sr2 * sStride + sc2;
        var sb = sa + 1;
        var sc3 = (sr2 + 1) * sStride + sc2 + 1;
        var sd = (sr2 + 1) * sStride + sc2;
        sIdx.push(sa, sb, sc3, sa, sc3, sd);
      }
    }
    var sarashiGeo = new THREE.BufferGeometry();
    sarashiGeo.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
    sarashiGeo.setIndex(sIdx);
    sarashiGeo.computeVertexNormals();
    torso.add(new THREE.Mesh(sarashiGeo, whiteClothMat));
  })();

  // --- 4D. Black Happi Collar (黒いえり) with Front Vertical 「祭」 on Each Side ---
  (function buildBlackCollar() {
    // Back & side neck collar ring wrapping smoothly into head base & front lapels
    var backPts = [];
    var backSegs = 10;
    for (var i = 0; i <= backSegs; i++) {
      var t = i / backSegs;
      var a = Math.PI * 0.30 + t * Math.PI * 1.40;
      var py = 23.9 + 0.7 * Math.sin(t * Math.PI);
      var prof = sampleTorsoProfile(py);
      backPts.push(new THREE.Vector3(
        (prof.rx + 0.45) * Math.sin(a),
        py,
        (prof.rz + 0.45) * Math.cos(a) + prof.zOff
      ));
    }
    var backCollarGeo = buildCustomTube(backPts, 1.15, 5, false, true);
    torso.add(new THREE.Mesh(backCollarGeo, collarBlackMat));

    // Left (-1) and Right (+1) sculpted thick front lapels with 「祭」
    function buildFrontLapel(side) {
      var segs = 8;
      var halfW = 1.65;

      var fPos = [];
      var fUv = [];
      var fIdx = [];
      var bPos = [];
      var bIdx = [];

      function lapelFrame(s) {
        var py = 14.7 + s * 9.3;
        var prof = sampleTorsoProfile(py);
        // Lapels meet neatly above the obi and curve smoothly up to the sides of the neck
        var cx = side * (1.75 + 4.35 * Math.pow(s, 0.78));
        var ratio = Math.max(-0.92, Math.min(0.92, cx / prof.rx));
        var cz = prof.rz * Math.sqrt(Math.max(0.05, 1 - ratio * ratio)) + prof.zOff;
        // Outward normal on front chest ellipse
        var nx = cx / (prof.rx * prof.rx);
        var nz = (cz - prof.zOff) / (prof.rz * prof.rz);
        var nl = Math.sqrt(nx * nx + nz * nz) || 1;
        nx /= nl;
        nz /= nl;
        // Horizontal tangent pointing toward screen-right (+X)
        var tx = nz;
        var tz = -nx;
        return { cx: cx, cy: py, cz: cz, nx: nx, nz: nz, tx: tx, tz: tz };
      }

      for (var r = 0; r <= segs; r++) {
        var s = r / segs;
        var f = lapelFrame(s);
        // Front face sits 0.85 proud of torso (clears skin/sarashi cleanly by >= 0.25)
        var frontLift = 0.85;
        var backLift = 0.05;

        // Left edge (screen-left) and right edge (screen-right)
        var flx = f.cx - f.tx * halfW + f.nx * frontLift;
        var flz = f.cz - f.tz * halfW + f.nz * frontLift;
        var frx = f.cx + f.tx * halfW + f.nx * frontLift;
        var frz = f.cz + f.tz * halfW + f.nz * frontLift;

        var blx = f.cx - f.tx * (halfW + 0.12) + f.nx * backLift;
        var blz = f.cz - f.tz * (halfW + 0.12) + f.nz * backLift;
        var brx = f.cx + f.tx * (halfW + 0.12) + f.nx * backLift;
        var brz = f.cz + f.tz * (halfW + 0.12) + f.nz * backLift;

        // Map 「祭」 cleanly onto the central visible chest band s in [0.22, 0.70]
        // Top-right quadrant of emblemTex: u in [0.53, 0.97], v in [0.53, 0.97]
        var vNorm = (s - 0.22) / 0.48;
        var vClamped = Math.max(0.02, Math.min(0.98, vNorm));
        var vTex = 0.52 + vClamped * 0.46;

        fPos.push(flx, f.cy, flz, frx, f.cy, frz);
        fUv.push(0.55, vTex, 0.95, vTex);

        // Sides & back box-ribbon (4 verts per row: fl, bl, br, fr)
        bPos.push(
          flx, f.cy, flz,
          blx, f.cy, blz,
          brx, f.cy, brz,
          frx, f.cy, frz
        );
      }

      for (var r2 = 0; r2 < segs; r2++) {
        // Front face quad (winding faces +Z)
        var fa = r2 * 2;
        var fb = fa + 1;
        var fc = (r2 + 1) * 2 + 1;
        var fd = (r2 + 1) * 2;
        fIdx.push(fa, fb, fc, fa, fc, fd);

        // Left side wall (fl -> bl) and right side wall (fr -> br)
        var ra = r2 * 4;
        var rb = (r2 + 1) * 4;
        // Left edge: (bl_r, fl_r, fl_r1, bl_r1)
        bIdx.push(ra + 1, ra + 0, rb + 0, ra + 1, rb + 0, rb + 1);
        // Right edge: (fr_r, br_r, br_r1, fr_r1)
        bIdx.push(ra + 3, ra + 2, rb + 2, ra + 3, rb + 2, rb + 3);
      }

      var frontGeo = new THREE.BufferGeometry();
      frontGeo.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
      frontGeo.setAttribute('uv', new THREE.Float32BufferAttribute(fUv, 2));
      frontGeo.setIndex(fIdx);
      frontGeo.computeVertexNormals();
      torso.add(new THREE.Mesh(frontGeo, emblemMat));

      var sideGeo = new THREE.BufferGeometry();
      sideGeo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
      sideGeo.setIndex(bIdx);
      sideGeo.computeVertexNormals();
      torso.add(new THREE.Mesh(sideGeo, collarBlackMat));
    }

    buildFrontLapel(-1);
    buildFrontLapel(1);
  })();

  // --- 4E. Red Obi Sash (赤い帯) with Cloth Folds & Front-Offset Knot ---
  (function buildRedObi() {
    var radialSegs = 22;
    // Obi wraps y = 12.3 .. 15.7 with rounded cloth edges and 2 gentle horizontal pleats
    var obiProfile = [
      { y: 12.30, dr: 0.20, v: 0.52 },
      { y: 12.55, dr: 0.88, v: 0.56 },
      { y: 13.45, dr: 1.05, v: 0.70 },
      { y: 14.05, dr: 0.84, v: 0.76 }, // subtle horizontal cloth crease
      { y: 14.70, dr: 1.04, v: 0.86 },
      { y: 15.45, dr: 0.88, v: 0.96 },
      { y: 15.70, dr: 0.20, v: 0.99 }
    ];

    var rings = [];
    for (var r = 0; r < obiProfile.length; r++) {
      var op = obiProfile[r];
      var tProf = sampleTorsoProfile(op.y);
      var ring = [];
      for (var i = 0; i <= radialSegs; i++) {
        var u = i / radialSegs;
        var theta = u * Math.PI * 2;
        var rx = tProf.rx + op.dr;
        var rz = tProf.rz + op.dr;
        ring.push({
          x: rx * Math.sin(theta),
          y: op.y,
          z: rz * Math.cos(theta) + tProf.zOff,
          u: u * 3.0,
          v: op.v
        });
      }
      rings.push(ring);
    }

    var obiGeo = buildRingLoft(rings, radialSegs);
    torso.add(new THREE.Mesh(obiGeo, weaveMat));

    // Chunky sculpted festival obi knot slightly off-center on the front-right
    var knotGroup = new THREE.Group();
    knotGroup.position.set(3.8, 14.0, 9.9);
    knotGroup.rotation.y = 0.32;
    torso.add(knotGroup);

    // Central cinch band of knot
    var knotCenterGeo = new THREE.CylinderGeometry(1.15, 1.15, 2.7, 8);
    knotCenterGeo.scale(1.0, 1.0, 0.78);
    var knotCenter = new THREE.Mesh(knotCenterGeo, redAccentMat);
    knotGroup.add(knotCenter);

    // Left & right plump folded knot ears
    var earGeo = new THREE.SphereGeometry(1.45, 8, 5);
    earGeo.scale(1.35, 0.92, 0.68);
    var earL = new THREE.Mesh(earGeo, redAccentMat);
    earL.position.set(-1.55, 0.12, -0.05);
    earL.rotation.z = 0.18;
    knotGroup.add(earL);

    var earR = new THREE.Mesh(earGeo, redAccentMat);
    earR.position.set(1.55, -0.08, -0.05);
    earR.rotation.z = -0.18;
    knotGroup.add(earR);

    // Two short rounded sash ends hanging playfully below the knot
    var tailShape = new THREE.Shape();
    tailShape.moveTo(-0.75, 0);
    tailShape.lineTo(0.75, 0);
    tailShape.lineTo(0.95, -2.9);
    tailShape.quadraticCurveTo(0, -3.25, -0.95, -2.9);
    tailShape.closePath();
    var tailGeo = new THREE.ExtrudeGeometry(tailShape, {
      depth: 0.35,
      bevelEnabled: true,
      bevelThickness: 0.15,
      bevelSize: 0.12,
      bevelSegments: 1,
      curveSegments: 2
    });

    var tail1 = new THREE.Mesh(tailGeo, redAccentMat);
    tail1.position.set(-0.55, -0.5, 0.1);
    tail1.rotation.set(0.18, 0, -0.26);
    knotGroup.add(tail1);

    var tail2 = new THREE.Mesh(tailGeo, redAccentMat);
    tail2.position.set(0.55, -0.6, 0.0);
    tail2.rotation.set(0.24, 0, 0.32);
    knotGroup.add(tail2);
  })();

  // --- 4F. Uchiwa Fan tucked into the back-right of the obi (腰にうちわ) ---
  (function buildUchiwa() {
    var uchiwa = new THREE.Group();
    // Handle slips into the back-right obi, fan sticks cheerfully out past the right hip
    // (visible in front silhouette and completely clear of throwArm & back 「祭」 crest!)
    uchiwa.position.set(9.4, 14.5, -7.2);
    uchiwa.rotation.set(-0.22, -0.45, -0.58);
    torso.add(uchiwa);

    // Bamboo handle
    var handleGeo = new THREE.CylinderGeometry(0.32, 0.28, 5.2, 8);
    var handleMesh = new THREE.Mesh(handleGeo, bambooMat);
    handleMesh.position.set(0, -0.3, 0);
    uchiwa.add(handleMesh);

    // Red cord binding at handle neck
    var bindGeo = new THREE.CylinderGeometry(0.46, 0.42, 0.9, 8);
    var bindMesh = new THREE.Mesh(bindGeo, redAccentMat);
    bindMesh.position.set(0, 1.9, 0);
    uchiwa.add(bindMesh);

    // Rounded uchiwa fan blade (classic broad rounded fan silhouette, real 3D thickness)
    var fanR = 3.85;
    var fanShape = new THREE.Shape();
    fanShape.moveTo(0, -fanR * 0.72);
    fanShape.bezierCurveTo(fanR * 0.95, -fanR * 0.75, fanR * 1.12, -fanR * 0.05, fanR * 0.98, fanR * 0.48);
    fanShape.bezierCurveTo(fanR * 0.82, fanR * 1.02, -fanR * 0.82, fanR * 1.02, -fanR * 0.98, fanR * 0.48);
    fanShape.bezierCurveTo(-fanR * 1.12, -fanR * 0.05, -fanR * 0.95, -fanR * 0.75, 0, -fanR * 0.72);

    var fanGeo = new THREE.ExtrudeGeometry(fanShape, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 1,
      curveSegments: 4
    });
    fanGeo.translate(0, 0, -0.11);

    // Remap fan UVs cleanly onto bottom-left quadrant of emblemTex: u in [0.02, 0.48], v in [0.02, 0.48]
    var posAttr = fanGeo.attributes.position;
    var uvAttr = fanGeo.attributes.uv;
    for (var i = 0; i < posAttr.count; i++) {
      var vx = posAttr.getX(i);
      var vy = posAttr.getY(i);
      var u = 0.25 + (vx / (fanR * 2.2)) * 0.45;
      var v = 0.25 + ((vy - 0.12 * fanR) / (fanR * 2.0)) * 0.45;
      uvAttr.setXY(i, Math.max(0.02, Math.min(0.48, u)), Math.max(0.02, Math.min(0.48, v)));
    }
    uvAttr.needsUpdate = true;

    var fanMesh = new THREE.Mesh(fanGeo, emblemMat);
    fanMesh.position.set(0, 5.1, 0);
    uchiwa.add(fanMesh);
  })();

  // --- 4G. Short Chibi Legs, White Momohiki (股引き), Tabi (足袋) & Waraji (わらじ) ---
  (function buildLegsAndFeet() {
    // Reusable momohiki leg geometry (y = 3.2..10.6)
    var legPts = [
      new THREE.Vector2(2.45, 3.2),
      new THREE.Vector2(2.65, 3.7), // subtle ankle cuff
      new THREE.Vector2(3.12, 6.2), // plump calf/knee
      new THREE.Vector2(3.62, 8.6),
      new THREE.Vector2(3.95, 10.6)
    ];
    var legGeo = new THREE.LatheGeometry(legPts, 9);

    // Reusable waraji rounded sole (bottom strictly at y = 0.0!)
    var soleShape = new THREE.Shape();
    soleShape.moveTo(0, -3.55);
    soleShape.bezierCurveTo(2.45, -3.55, 2.75, -1.2, 2.85, 1.4);
    soleShape.bezierCurveTo(2.90, 3.75, 1.75, 4.75, 0, 4.75);
    soleShape.bezierCurveTo(-1.75, 4.75, -2.90, 3.75, -2.85, 1.4);
    soleShape.bezierCurveTo(-2.75, -1.2, -2.45, -3.55, 0, -3.55);

    var soleGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.52,
      bevelEnabled: true,
      bevelThickness: 0.22,
      bevelSize: 0.20,
      bevelSegments: 1,
      curveSegments: 4
    });
    // Rotate so flat sole lies in XZ plane and bottom sits strictly at y = 0.0
    soleGeo.rotateX(Math.PI * 0.5);
    soleGeo.translate(0, 0.74, 0);

    // Map sole UVs cleanly to bottom half (straw weave) of weaveTex: v in [0.04, 0.46]
    var sPos = soleGeo.attributes.position;
    var sUv = soleGeo.attributes.uv;
    for (var si = 0; si < sPos.count; si++) {
      var sx = sPos.getX(si);
      var sz = sPos.getZ(si);
      sUv.setXY(si, (sx + 3.2) / 6.4, 0.04 + ((sz + 4.0) / 9.2) * 0.42);
    }
    sUv.needsUpdate = true;

    // Reusable tabi foot geometry parts
    var footMainGeo = new THREE.SphereGeometry(2.35, 8, 5);
    footMainGeo.scale(1.02, 0.78, 1.38);

    var bigToeGeo = new THREE.SphereGeometry(1.08, 6, 5);
    bigToeGeo.scale(0.95, 0.82, 1.25);

    var restToeGeo = new THREE.SphereGeometry(1.42, 6, 5);
    restToeGeo.scale(1.08, 0.78, 1.18);

    var ankleTabiGeo = new THREE.CylinderGeometry(2.15, 2.25, 2.0, 9, 1, true);

    function buildSingleLeg(side) {
      var legGroup = new THREE.Group();
      legGroup.position.set(side * 5.6, 0, 0.2);
      legGroup.rotation.y = side * 0.18; // cheerful outward festival stance
      torso.add(legGroup);

      // White momohiki trouser leg
      var legMesh = new THREE.Mesh(legGeo, whiteClothMat);
      legGroup.add(legMesh);

      // Subtle dark blue traditional shin-tie cord at cuff
      var cuffTieGeo = new THREE.TorusGeometry(2.58, 0.22, 4, 8);
      cuffTieGeo.rotateX(Math.PI * 0.5);
      var cuffTie = new THREE.Mesh(cuffTieGeo, happiBlueMat);
      cuffTie.position.set(0, 3.65, 0);
      legGroup.add(cuffTie);

      // White tabi ankle + plump split-toe foot
      var ankleMesh = new THREE.Mesh(ankleTabiGeo, whiteClothMat);
      ankleMesh.position.set(0, 2.5, -0.2);
      legGroup.add(ankleMesh);

      var footMain = new THREE.Mesh(footMainGeo, whiteClothMat);
      footMain.position.set(0, 1.95, 0.45);
      legGroup.add(footMain);

      // Split-toe tabi: big toe is on the medial (inner) side (-side)
      var bigToe = new THREE.Mesh(bigToeGeo, whiteClothMat);
      bigToe.position.set(-side * 1.12, 1.65, 3.25);
      legGroup.add(bigToe);

      var restToes = new THREE.Mesh(restToeGeo, whiteClothMat);
      restToes.position.set(side * 0.78, 1.68, 3.05);
      legGroup.add(restToes);

      // Braided straw waraji sandal sole (bottom at y = 0.0)
      var soleMesh = new THREE.Mesh(soleGeo, weaveMat);
      soleMesh.position.set(0, 0, 0.35);
      legGroup.add(soleMesh);

      // Red waraji V-strap (hanao) going between big toe & rest toes over the instep
      var strapInner = buildCustomTube([
        new THREE.Vector3(-side * 2.55, 0.90, -0.1),
        new THREE.Vector3(-side * 2.15, 2.70, 1.10),
        new THREE.Vector3(-side * 0.22, 2.35, 2.65),
        new THREE.Vector3(-side * 0.22, 0.90, 2.95)
      ], 0.32, 4, false, true);
      legGroup.add(new THREE.Mesh(strapInner, redAccentMat));

      var strapOuter = buildCustomTube([
        new THREE.Vector3(side * 2.55, 0.90, -0.1),
        new THREE.Vector3(side * 2.15, 2.70, 1.10),
        new THREE.Vector3(-side * 0.22, 2.35, 2.65)
      ], 0.32, 4, false, true);
      legGroup.add(new THREE.Mesh(strapOuter, redAccentMat));

      // Heel tie cord wrapping cleanly around the tabi ankle
      var heelStrap = buildCustomTube([
        new THREE.Vector3(-side * 2.35, 0.95, -1.6),
        new THREE.Vector3(-side * 2.35, 2.45, -1.75),
        new THREE.Vector3(0, 2.65, -2.55),
        new THREE.Vector3(side * 2.35, 2.45, -1.75),
        new THREE.Vector3(side * 2.35, 0.95, -1.6)
      ], 0.28, 4, false, true);
      legGroup.add(new THREE.Mesh(heelStrap, redAccentMat));
    }

    buildSingleLeg(-1);
    buildSingleLeg(1);
  })();

  // --- 4H. Left Arm on Hip (x < 0, inside 'torso') ---
  (function buildLeftArmOnHip() {
    var leftArm = new THREE.Group();
    leftArm.position.set(-10.8, 21.8, 0.15);
    torso.add(leftArm);

    // Seamless shoulder cap blending into happi torso
    var shGeo = new THREE.SphereGeometry(3.85, 8, 6);
    var shMesh = new THREE.Mesh(shGeo, happiBlueMat);
    shMesh.position.set(0.3, -0.1, 0);
    leftArm.add(shMesh);

    // Wide happi sleeve angled outward & downward to the bent elbow
    var sleeveGroup = new THREE.Group();
    sleeveGroup.rotation.set(0.10, 0.0, -0.78); // points down-left (-X, -Y)
    leftArm.add(sleeveGroup);

    // Build wide sleeve with organic cloth drape folds
    var sSegs = 12;
    var sleeveSpecs = [
      { y: 0.0,  r: 3.35, fold: 0.00 },
      { y: -2.2, r: 3.75, fold: 0.14 },
      { y: -4.4, r: 4.10, fold: 0.24 },
      { y: -6.2, r: 4.20, fold: 0.26 }
    ];
    // Ring loft expects increasing ring height for outward normals; order bottom -> top
    var sRings = [];
    for (var sr = sleeveSpecs.length - 1; sr >= 0; sr--) {
      var sp = sleeveSpecs[sr];
      var ring = [];
      for (var si = 0; si <= sSegs; si++) {
        var u = si / sSegs;
        var ang = u * Math.PI * 2;
        var rVal = sp.r + sp.fold * Math.sin(4 * ang + 0.5);
        ring.push({
          x: rVal * Math.sin(ang),
          y: sp.y,
          z: rVal * Math.cos(ang),
          u: u,
          v: (sp.y + 6.2) / 6.2
        });
      }
      sRings.push(ring);
    }
    sleeveGroup.add(new THREE.Mesh(buildRingLoft(sRings, sSegs), happiBlueMat));

    // Thick folded-back sleeve cuff ("袖口の折り返し") mapped to bottom-right of emblemTex
    var cuffRingOrder = [
      { y: -4.60, r: 3.55, v: 0.04 },
      { y: -6.50, r: 3.75, v: 0.08 },
      { y: -6.85, r: 4.25, v: 0.14 },
      { y: -6.50, r: 4.68, v: 0.22 },
      { y: -4.70, r: 4.52, v: 0.43 },
      { y: -4.55, r: 4.02, v: 0.46 }
    ];
    var cRings = [];
    for (var cr = 0; cr < cuffRingOrder.length; cr++) {
      var csp = cuffRingOrder[cr];
      var cring = [];
      for (var ci = 0; ci <= sSegs; ci++) {
        var cu = ci / sSegs;
        var cang = cu * Math.PI * 2;
        var rCuff = csp.r + 0.18 * Math.sin(4 * cang + 0.5);
        cring.push({
          x: rCuff * Math.sin(cang),
          y: csp.y,
          z: rCuff * Math.cos(cang),
          u: 0.52 + cu * 0.46,
          v: csp.v
        });
      }
      cRings.push(cring);
    }
    sleeveGroup.add(new THREE.Mesh(buildRingLoft(cRings, sSegs), emblemMat));

    // Dark interior backing inside the open sleeve
    var innerCapGeo = new THREE.CylinderGeometry(3.5, 3.5, 0.5, 8);
    var innerCap = new THREE.Mesh(innerCapGeo, darkInsideMat);
    innerCap.position.set(0, -4.6, 0);
    sleeveGroup.add(innerCap);

    // Bent elbow & bare forearm angling from elbow to the left hip
    // Elbow in leftArm local space is around (-4.7, -4.9, -0.5)
    var elbowPos = new THREE.Vector3(-4.7, -4.9, -0.4);
    var wristPos = new THREE.Vector3(-2.1, -7.2, 2.7);

    var elbowMesh = new THREE.Mesh(new THREE.SphereGeometry(2.15, 8, 5), skinMat);
    elbowMesh.position.copy(elbowPos);
    leftArm.add(elbowMesh);

    var forearmGeo = buildCustomTube([
      new THREE.Vector3(-3.3, -3.5, -0.3),
      elbowPos,
      new THREE.Vector3(-3.6, -6.2, 1.2),
      wristPos
    ], [2.25, 2.15, 2.05, 1.85], 8, false, true);
    leftArm.add(new THREE.Mesh(forearmGeo, skinMat));

    // Plump chibi left hand resting confidently on the red obi waist
    var handGroup = new THREE.Group();
    handGroup.position.set(-1.3, -7.3, 3.4);
    handGroup.rotation.set(0.2, 0.55, 0.45);
    leftArm.add(handGroup);

    var palmGeo = new THREE.SphereGeometry(2.05, 8, 5);
    palmGeo.scale(1.05, 0.78, 1.15);
    handGroup.add(new THREE.Mesh(palmGeo, skinMat));

    // Curled fingers pressing firmly against the front-left of the obi
    var fingersGeo = new THREE.SphereGeometry(1.48, 8, 4);
    fingersGeo.scale(1.25, 0.72, 0.92);
    var fingersMesh = new THREE.Mesh(fingersGeo, skinMat);
    fingersMesh.position.set(1.2, -0.25, 0.85);
    fingersMesh.rotation.y = 0.35;
    handGroup.add(fingersMesh);

    // Thumb tucked behind/above on the waist
    var thumbGeo = new THREE.SphereGeometry(0.95, 6, 4);
    thumbGeo.scale(0.85, 0.80, 1.35);
    var thumbMesh = new THREE.Mesh(thumbGeo, skinMat);
    thumbMesh.position.set(0.65, 0.55, -1.25);
    thumbMesh.rotation.y = -0.35;
    handGroup.add(thumbMesh);
  })();

  // =========================================================================
  // 5. THROW ARM GROUP ('throwArm'): Right Arm at (11, 22, 0), Straight +Y
  // =========================================================================
  var throwArm = new THREE.Group();
  throwArm.name = 'throwArm';
  throwArm.position.set(11, 22, 0);
  group.add(throwArm);

  (function buildThrowArm() {
    // Generous circular shoulder ball centered on the X rotation axis
    // so swinging throwArm forward/back around X never detaches from the torso!
    var shGeo = new THREE.SphereGeometry(4.05, 8, 6);
    var shMesh = new THREE.Mesh(shGeo, happiBlueMat);
    shMesh.position.set(-0.55, 0.0, 0.0);
    throwArm.add(shMesh);

    // Wide blue happi sleeve extending along +Y (y = 0.0 .. 7.0) with cloth folds
    var sSegs = 12;
    var sleeveOrder = [
      { y: 0.2, r: 3.45, fold: 0.00 },
      { y: 2.4, r: 3.75, fold: 0.14 },
      { y: 4.8, r: 4.10, fold: 0.24 },
      { y: 7.0, r: 4.15, fold: 0.26 }
    ];
    var sRings = [];
    for (var sr = 0; sr < sleeveOrder.length; sr++) {
      var sp = sleeveOrder[sr];
      var ring = [];
      for (var si = 0; si <= sSegs; si++) {
        var u = si / sSegs;
        var ang = u * Math.PI * 2;
        var rVal = sp.r + sp.fold * Math.sin(4 * ang - 0.4);
        ring.push({
          x: rVal * Math.sin(ang),
          y: sp.y,
          z: rVal * Math.cos(ang),
          u: u,
          v: sp.y / 7.0
        });
      }
      sRings.push(ring);
    }
    throwArm.add(new THREE.Mesh(buildRingLoft(sRings, sSegs), happiBlueMat));

    // Thick folded-back sleeve cuff ("袖口の折り返し") around y = 5.4 .. 8.0
    var cuffOrder = [
      { y: 5.45, r: 3.95, v: 0.46 },
      { y: 5.65, r: 4.62, v: 0.42 },
      { y: 7.70, r: 4.72, v: 0.20 },
      { y: 8.05, r: 4.25, v: 0.13 },
      { y: 7.70, r: 3.70, v: 0.08 },
      { y: 5.20, r: 3.45, v: 0.04 }
    ];
    var cRings = [];
    for (var cr = 0; cr < cuffOrder.length; cr++) {
      var csp = cuffOrder[cr];
      var cring = [];
      for (var ci = 0; ci <= sSegs; ci++) {
        var cu = ci / sSegs;
        var cang = cu * Math.PI * 2;
        var rCuff = csp.r + 0.18 * Math.sin(4 * cang - 0.4);
        cring.push({
          x: rCuff * Math.sin(cang),
          y: csp.y,
          z: rCuff * Math.cos(cang),
          u: 0.52 + cu * 0.46,
          v: csp.v
        });
      }
      cRings.push(cring);
    }
    throwArm.add(new THREE.Mesh(buildRingLoft(cRings, sSegs), emblemMat));

    // Dark interior backing deep inside sleeve
    var innerCap = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 0.5, 8), darkInsideMat);
    innerCap.position.set(0, 5.2, 0);
    throwArm.add(innerCap);

    // Bare forearm emerging straight up along +Y from inside sleeve to wrist (y = 5.2 .. 15.6)
    var forearmPts = [
      new THREE.Vector2(2.35, 5.2),
      new THREE.Vector2(2.55, 8.2),  // sturdy rounded elbow/forearm
      new THREE.Vector2(2.32, 11.8),
      new THREE.Vector2(1.94, 15.6)  // tapered wrist blending cleanly into palm
    ];
    var forearmGeo = new THREE.LatheGeometry(forearmPts, 10);
    throwArm.add(new THREE.Mesh(forearmGeo, skinMat));

    // Plump chibi gripping hand centered around (0, 17, 0)
    // Fingers curl forward (+Z) so a beer mug handle sits right inside the grip at (0, 17, 0)
    var handGroup = new THREE.Group();
    handGroup.position.set(0, 16.9, 0);
    throwArm.add(handGroup);

    // Rounded toy-figure palm
    var palmGeo = new THREE.SphereGeometry(2.25, 8, 6);
    palmGeo.scale(1.06, 0.92, 0.86);
    var palmMesh = new THREE.Mesh(palmGeo, skinMat);
    palmMesh.position.set(0, -0.45, -0.65);
    handGroup.add(palmMesh);

    // 4 plump curled fingers forming a clear C-grip around (0, 0, +0.4)
    var fingerXs = [-1.42, -0.48, 0.48, 1.40];
    var fingerRadii = [0.56, 0.60, 0.58, 0.52];
    for (var fi = 0; fi < 4; fi++) {
      var fx = fingerXs[fi];
      var fr = fingerRadii[fi];
      var archH = 1.62 - Math.abs(fi - 1.5) * 0.14;
      var fGeo = buildCustomTube([
        new THREE.Vector3(fx, 0.55, -0.95),
        new THREE.Vector3(fx, archH, -0.15),
        new THREE.Vector3(fx, archH - 0.15, 1.25),
        new THREE.Vector3(fx, 0.35, 1.75),
        new THREE.Vector3(fx, -0.45, 1.05)
      ], [fr * 1.05, fr, fr, fr * 0.95, fr * 0.88], 4, false, true);
      handGroup.add(new THREE.Mesh(fGeo, skinMat));
    }

    // Opposing plump thumb wrapping from the inner (-X) side over the grip
    var thumbGeo = buildCustomTube([
      new THREE.Vector3(-1.75, -0.95, -0.35),
      new THREE.Vector3(-2.15, -0.35, 0.85),
      new THREE.Vector3(-1.35, 0.25, 1.75),
      new THREE.Vector3(-0.35, 0.25, 1.95)
    ], [0.76, 0.68, 0.64, 0.58], 4, false, true);
    handGroup.add(new THREE.Mesh(thumbGeo, skinMat));
  })();

  // =========================================================================
  // 6. HEADGEAR GROUP ('headgear'): Red & White Twisted Hachimaki at (0, 43, 0)
  // =========================================================================
  // CRITICAL CLEARANCE RULE: Head sphere has radius 23 at (0, 0, 0) local.
  // Nothing may enter: y < 15 AND z > 0 AND |x| < 21.
  // Our tilted circle keeps centerline y >= 17.21 for all z >= 0, and outer
  // rope radius is 1.77, so EVERY vertex with z >= 0 has y >= 15.44 (> 15.0)!
  var headgear = new THREE.Group();
  headgear.name = 'headgear';
  headgear.position.set(0, 43, 0);
  group.add(headgear);

  (function buildTwistedHachimaki() {
    var alpha = 6 * Math.PI / 180;
    var cosA = Math.cos(alpha);
    var sinA = Math.sin(alpha);

    // Tilted plane normal pointing up & slightly back
    var N = new THREE.Vector3(0, cosA, -sinA);

    var D = 24.30; // centerline radius from head center (inner edge ~22.53 hugs R=23 tightly!)
    var h = 17.12; // at z = 0: y_center = h / cosA = 17.21 -> min y = 17.21 - 1.77 = 15.44!
    var Rring = Math.sqrt(D * D - h * h); // ~17.24

    var pathSegs = 48;
    var radialSegs = 5;
    var twists = 8; // chunky, super-readable festival spiral twists
    var rHelix = 0.72;
    var rTube = 1.05;

    function ringCenter(t) {
      var st = Math.sin(t);
      var ct = Math.cos(t);
      return new THREE.Vector3(
        Rring * st,
        h * cosA + Rring * sinA * ct,
        -h * sinA + Rring * cosA * ct
      );
    }

    function buildHelixStrand(phase, material) {
      var stride = radialSegs + 1;
      var positions = new Float32Array((pathSegs + 1) * stride * 3);
      var uvs = new Float32Array((pathSegs + 1) * stride * 2);
      var indices = [];

      function strandPoint(t) {
        var c = ringCenter(t);
        var st = Math.sin(t);
        var ct = Math.cos(t);
        var e1x = st;
        var e1y = sinA * ct;
        var e1z = cosA * ct;
        var ang = twists * t + phase;
        var ca = Math.cos(ang);
        var sa = Math.sin(ang);
        return new THREE.Vector3(
          c.x + rHelix * (ca * e1x + sa * N.x),
          c.y + rHelix * (ca * e1y + sa * N.y),
          c.z + rHelix * (ca * e1z + sa * N.z)
        );
      }

      var eps = 0.002;
      for (var s = 0; s <= pathSegs; s++) {
        var t = (s / pathSegs) * Math.PI * 2;
        var p = strandPoint(t);
        var pPrev = strandPoint(t - eps);
        var pNext = strandPoint(t + eps);
        var tan = new THREE.Vector3().subVectors(pNext, pPrev).normalize();

        // Project radial E1 perpendicular to tangent -> smooth, periodic, zero-flip frame
        var st = Math.sin(t);
        var ct = Math.cos(t);
        var b1 = new THREE.Vector3(st, sinA * ct, cosA * ct);
        b1.addScaledVector(tan, -b1.dot(tan));
        if (b1.lengthSq() < 1e-8) b1.set(0, 1, 0);
        else b1.normalize();
        var b2 = new THREE.Vector3().crossVectors(tan, b1).normalize();

        for (var j = 0; j <= radialSegs; j++) {
          var phi = (j / radialSegs) * Math.PI * 2;
          var cp = Math.cos(phi);
          var sp = Math.sin(phi);
          var idx = s * stride + j;
          positions[idx * 3] = p.x + rTube * (cp * b1.x + sp * b2.x);
          positions[idx * 3 + 1] = p.y + rTube * (cp * b1.y + sp * b2.y);
          positions[idx * 3 + 2] = p.z + rTube * (cp * b1.z + sp * b2.z);
          uvs[idx * 2] = j / radialSegs;
          uvs[idx * 2 + 1] = s / pathSegs;
        }
      }

      for (var s2 = 0; s2 < pathSegs; s2++) {
        for (var j2 = 0; j2 < radialSegs; j2++) {
          var a = s2 * stride + j2;
          var b = a + 1;
          var c = (s2 + 1) * stride + j2 + 1;
          var d = (s2 + 1) * stride + j2;
          indices.push(a, b, c, a, c, d);
        }
      }

      var geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      headgear.add(new THREE.Mesh(geo, material));
    }

    buildHelixStrand(0, redAccentMat);
    buildHelixStrand(Math.PI, whiteClothMat);

    // Side knot slightly behind right temple (z = -5.0 < 0, y = 16.7 > 15 -> 100% clear of face!)
    var tKnot = 0.56 * Math.PI;
    var knotPos = ringCenter(tKnot);

    var knotGroup = new THREE.Group();
    knotGroup.position.copy(knotPos);
    knotGroup.position.x += 0.65;
    headgear.add(knotGroup);

    // Two interlocking chunky red & white knot puffs
    var puffGeo = new THREE.SphereGeometry(1.75, 8, 5);
    puffGeo.scale(1.15, 0.92, 0.95);

    var puffRed = new THREE.Mesh(puffGeo, redAccentMat);
    puffRed.position.set(0.35, 0.45, 0.45);
    puffRed.rotation.z = 0.4;
    knotGroup.add(puffRed);

    var puffWhite = new THREE.Mesh(puffGeo, whiteClothMat);
    puffWhite.position.set(0.45, -0.35, -0.45);
    puffWhite.rotation.z = -0.35;
    knotGroup.add(puffWhite);

    // Helper to build a perky standing twisted red-and-white rope tail
    function buildPerkyTail(spinePts, startPhase) {
      var samples = 6;
      var curve = new THREE.CatmullRomCurve3(spinePts);

      function buildTailStrand(phase, mat) {
        var pts = [];
        var rads = [];
        for (var i = 0; i <= samples; i++) {
          var t = i / samples;
          var p = curve.getPoint(t);
          var tan = curve.getTangent(t).normalize();
          var ref = Math.abs(tan.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
          var e1 = new THREE.Vector3().crossVectors(tan, ref).normalize();
          var e2 = new THREE.Vector3().crossVectors(tan, e1).normalize();
          var ang = t * Math.PI * 2.4 + startPhase + phase;
          // Slightly flares/opens at the perky tip!
          var off = 0.46 + 0.14 * t;
          pts.push(new THREE.Vector3(
            p.x + off * (Math.cos(ang) * e1.x + Math.sin(ang) * e2.x),
            p.y + off * (Math.cos(ang) * e1.y + Math.sin(ang) * e2.y),
            p.z + off * (Math.cos(ang) * e1.z + Math.sin(ang) * e2.z)
          ));
          rads.push(0.88 - 0.14 * t + 0.18 * Math.pow(t, 3));
        }
        knotGroup.add(new THREE.Mesh(buildCustomTube(pts, rads, 4, false, true), mat));
      }

      buildTailStrand(0, redAccentMat);
      buildTailStrand(Math.PI, whiteClothMat);
    }

    // Upper perky tail popping playfully upward & outward
    buildPerkyTail([
      new THREE.Vector3(0.4, 0.5, 0.2),
      new THREE.Vector3(2.2, 3.6, 0.5),
      new THREE.Vector3(4.3, 6.9, 0.7),
      new THREE.Vector3(5.6, 9.1, 0.5)
    ], 0.2);

    // Outer perky tail popping jauntily sideways & up
    buildPerkyTail([
      new THREE.Vector3(0.6, 0.1, -0.3),
      new THREE.Vector3(3.2, 1.8, -0.7),
      new THREE.Vector3(6.1, 3.3, -1.0),
      new THREE.Vector3(8.2, 4.1, -1.2)
    ], 1.4);
  })();

  return group;
};
