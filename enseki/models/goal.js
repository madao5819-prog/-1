(function () {
  'use strict';

  window.MODELS = window.MODELS || {};

  // Shared texture cache (max 3 CanvasTextures total, each <= 512px, no colorSpace/encoding changes)
  var texCache = {
    clock: null,
    banner: null,
    face: null
  };

  function getClockAtlasTexture(THREE) {
    if (texCache.clock) return texCache.clock;
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');

    // Fill warm cream fallback
    ctx.fillStyle = '#efe1cc';
    ctx.fillRect(0, 0, 512, 512);

    // ---------------------------------------------------------
    // Quadrant 1 (Top-Left: 0..256, 0..256) -> Clock Face (7:00)
    // ---------------------------------------------------------
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 256, 256);
    ctx.clip();

    var cx = 128;
    var cy = 128;
    var rad = 118;

    // Cream radial dial
    var dialGrad = ctx.createRadialGradient(cx, cy - 16, 12, cx, cy, rad);
    dialGrad.addColorStop(0, '#fffdf6');
    dialGrad.addColorStop(0.82, '#f9eed9');
    dialGrad.addColorStop(1, '#e4d2b4');
    ctx.fillStyle = dialGrad;
    ctx.fillRect(0, 0, 256, 256);

    // Outer & inner decorative rings
    ctx.strokeStyle = '#c89b4b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#dfc084';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 98, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#e7cfa0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 64, 0, Math.PI * 2);
    ctx.stroke();

    // 60 subtle minute ticks & 12 bold hour markers
    for (var m = 0; m < 60; m++) {
      var ang = (m / 60) * Math.PI * 2 - Math.PI / 2;
      var isHour = (m % 5 === 0);
      var isQuarter = (m % 15 === 0);
      var rOuter = 96;
      var rInner = isQuarter ? 77 : (isHour ? 82 : 91);
      ctx.strokeStyle = isHour ? '#4a352a' : '#b89f82';
      ctx.lineWidth = isQuarter ? 6 : (isHour ? 4 : 1.5);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * rInner, cy + Math.sin(ang) * rInner);
      ctx.lineTo(cx + Math.cos(ang) * rOuter, cy + Math.sin(ang) * rOuter);
      ctx.stroke();
    }

    // Subtle soft shadow under hands
    ctx.strokeStyle = 'rgba(74, 53, 42, 0.18)';
    ctx.lineCap = 'round';

    // Minute hand -> 12 o'clock (straight up: -PI/2)
    var minAng = -Math.PI / 2;
    // Hour hand -> 7 o'clock (-PI/2 + 7/12 * 2*PI = 2*PI/3 = 120 deg: down-left)
    var hrAng = (2 * Math.PI) / 3;

    // Minute hand shadow + body
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx + 3, cy + 4);
    ctx.lineTo(cx + 3 + Math.cos(minAng) * 76, cy + 4 + Math.sin(minAng) * 76);
    ctx.stroke();

    ctx.strokeStyle = '#3c2922';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(minAng) * 14, cy - Math.sin(minAng) * 14);
    ctx.lineTo(cx + Math.cos(minAng) * 78, cy + Math.sin(minAng) * 78);
    ctx.stroke();

    // Hour hand shadow + body (pointing to 7)
    ctx.strokeStyle = 'rgba(74, 53, 42, 0.18)';
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(cx + 3, cy + 4);
    ctx.lineTo(cx + 3 + Math.cos(hrAng) * 52, cy + 4 + Math.sin(hrAng) * 52);
    ctx.stroke();

    ctx.strokeStyle = '#3c2922';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(hrAng) * 12, cy - Math.sin(hrAng) * 12);
    ctx.lineTo(cx + Math.cos(hrAng) * 54, cy + Math.sin(hrAng) * 54);
    ctx.stroke();

    // Decorative gold diamond near hour hand tip
    ctx.fillStyle = '#d8a648';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(hrAng) * 42, cy + Math.sin(hrAng) * 42, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Center hub
    ctx.fillStyle = '#d8a648';
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#53392c';
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // ---------------------------------------------------------
    // Quadrant 2 (Top-Right: 256..512, 0..256) -> Warm Brick Wall
    // ---------------------------------------------------------
    ctx.save();
    ctx.beginPath();
    ctx.rect(256, 0, 256, 256);
    ctx.clip();

    // Warm cream mortar
    ctx.fillStyle = '#efdccc';
    ctx.fillRect(256, 0, 256, 256);

    var brickColors = ['#d87a62', '#cf6e58', '#e0866e', '#c96752', '#dc8068'];
    var rows = 10;
    var cols = 5;
    var rowH = 256 / rows;
    var colW = 256 / cols;
    var mortar = 3.2;

    for (var r = 0; r < rows; r++) {
      var offset = (r % 2 === 1) ? colW * 0.5 : 0;
      for (var c = -1; c <= cols; c++) {
        var bx = 256 + c * colW + offset + mortar * 0.5;
        var by = r * rowH + mortar * 0.5;
        var bw = colW - mortar;
        var bh = rowH - mortar;
        var idx = Math.abs((r * 7 + c * 3 + 11) % brickColors.length);
        ctx.fillStyle = brickColors[idx];
        ctx.fillRect(bx, by, bw, bh);

        // Soft top highlight & bottom shade for toy-like depth
        ctx.fillStyle = 'rgba(255, 240, 224, 0.25)';
        ctx.fillRect(bx, by, bw, 3.2);
        ctx.fillStyle = 'rgba(120, 48, 36, 0.18)';
        ctx.fillRect(bx, by + bh - 3.2, bw, 3.2);
      }
    }
    ctx.restore();

    // ---------------------------------------------------------
    // Quadrant 3 (Bottom-Left: 0..256, 256..512) -> Verdigris Copper Roof
    // ---------------------------------------------------------
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 256, 256, 256);
    ctx.clip();

    var roofGrad = ctx.createLinearGradient(0, 256, 0, 512);
    roofGrad.addColorStop(0, '#62c4b3');
    roofGrad.addColorStop(0.55, '#46a897');
    roofGrad.addColorStop(1, '#348779');
    ctx.fillStyle = roofGrad;
    ctx.fillRect(0, 256, 256, 256);

    // Horizontal subtle copper sheet laps
    for (var hy = 256; hy < 512; hy += 32) {
      ctx.fillStyle = 'rgba(26, 78, 70, 0.22)';
      ctx.fillRect(0, hy, 256, 3);
      ctx.fillStyle = 'rgba(175, 245, 232, 0.22)';
      ctx.fillRect(0, hy + 3, 256, 2);
    }

    // Vertical standing seams (16 across -> 4 per roof face)
    for (var vx = 0; vx < 256; vx += 16) {
      ctx.fillStyle = 'rgba(24, 72, 64, 0.35)';
      ctx.fillRect(vx, 256, 2.5, 256);
      ctx.fillStyle = 'rgba(182, 246, 234, 0.32)';
      ctx.fillRect(vx + 2.5, 256, 2, 256);
    }
    ctx.restore();

    // ---------------------------------------------------------
    // Quadrant 4 (Bottom-Right: 256..512, 256..512) -> Arched Window
    // ---------------------------------------------------------
    ctx.save();
    ctx.beginPath();
    ctx.rect(256, 256, 256, 256);
    ctx.clip();

    // Warm romantic sunset-reflecting glass
    var winGrad = ctx.createLinearGradient(256, 256, 256, 512);
    winGrad.addColorStop(0, '#9bd6f4');
    winGrad.addColorStop(0.45, '#f9d8c6');
    winGrad.addColorStop(1, '#ffbc9c');
    ctx.fillStyle = winGrad;
    ctx.fillRect(256, 256, 256, 256);

    // Glossy diagonal glass reflections
    ctx.fillStyle = 'rgba(255, 252, 245, 0.34)';
    ctx.beginPath();
    ctx.moveTo(276, 512);
    ctx.lineTo(390, 256);
    ctx.lineTo(426, 256);
    ctx.lineTo(312, 512);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(335, 512);
    ctx.lineTo(449, 256);
    ctx.lineTo(466, 256);
    ctx.lineTo(352, 512);
    ctx.closePath();
    ctx.fill();

    // Cream window muntins & arch fanlight
    ctx.strokeStyle = '#f6ebd8';
    ctx.lineWidth = 10;
    // Center vertical bar
    ctx.beginPath();
    ctx.moveTo(384, 256);
    ctx.lineTo(384, 512);
    ctx.stroke();
    // Horizontal bars
    ctx.beginPath();
    ctx.moveTo(256, 344);
    ctx.lineTo(512, 344);
    ctx.moveTo(256, 428);
    ctx.lineTo(512, 428);
    ctx.stroke();
    // Diagonal fanlight spokes
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(384, 344);
    ctx.lineTo(296, 272);
    ctx.moveTo(384, 344);
    ctx.lineTo(472, 272);
    ctx.stroke();
    ctx.restore();

    var tex = new THREE.CanvasTexture(canvas);
    texCache.clock = tex;
    return tex;
  }

  function getBannerTexture(THREE) {
    if (texCache.banner) return texCache.banner;
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    var ctx = canvas.getContext('2d');

    // Warm pastel pink-cream romantic sunset banner
    var bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#fff9fb');
    bg.addColorStop(0.5, '#fff1f5');
    bg.addColorStop(1, '#ffe2ec');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 256);

    // Top & bottom festive pink stripes
    ctx.fillStyle = '#ff8eb5';
    ctx.fillRect(0, 0, 512, 24);
    ctx.fillRect(0, 232, 512, 24);

    // Gold accent trim lines
    ctx.fillStyle = '#f2c353';
    ctx.fillRect(0, 24, 512, 8);
    ctx.fillRect(0, 224, 512, 8);

    // Subtle pastel confetti dots
    var dots = [
      [56, 74, 9, '#93d5f8'],
      [82, 184, 7, '#f5c758'],
      [44, 140, 6, '#ffa2c2'],
      [456, 74, 9, '#93d5f8'],
      [430, 184, 7, '#f5c758'],
      [468, 140, 6, '#ffa2c2']
    ];
    for (var i = 0; i < dots.length; i++) {
      ctx.fillStyle = dots[i][3];
      ctx.beginPath();
      ctx.arc(dots[i][0], dots[i][1], dots[i][2], 0, Math.PI * 2);
      ctx.fill();
    }

    // Helper for small decorative 5-point stars
    function drawStar(sx, sy, outerR, innerR, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (var k = 0; k < 10; k++) {
        var r = (k % 2 === 0) ? outerR : innerR;
        var a = (k * Math.PI) / 5 - Math.PI / 2;
        var px = sx + Math.cos(a) * r;
        var py = sy + Math.sin(a) * r;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }

    drawStar(58, 118, 18, 8, '#f5c758');
    drawStar(454, 118, 18, 8, '#f5c758');
    drawStar(86, 68, 11, 5, '#ff90b6');
    drawStar(426, 68, 11, 5, '#ff90b6');

    // Bold "GOAL" lettering
    ctx.font = 'bold 124px "Arial Rounded MT Bold", "Trebuchet MS", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Soft gold drop shadow
    ctx.fillStyle = '#e7b144';
    ctx.fillText('GOAL', 256, 138);

    // Crisp white outline
    ctx.lineJoin = 'round';
    ctx.lineWidth = 14;
    ctx.strokeStyle = '#ffffff';
    ctx.strokeText('GOAL', 256, 132);

    // Vibrant romantic rose-pink fill
    var textGrad = ctx.createLinearGradient(0, 74, 0, 184);
    textGrad.addColorStop(0, '#ff6e9c');
    textGrad.addColorStop(1, '#e84c82');
    ctx.fillStyle = textGrad;
    ctx.fillText('GOAL', 256, 132);

    var tex = new THREE.CanvasTexture(canvas);
    texCache.banner = tex;
    return tex;
  }

  function getFaceTexture(THREE) {
    if (texCache.face) return texCache.face;
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');

    // Base warm fair skin matching matSkin (#ffdfca)
    ctx.fillStyle = '#ffdfca';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle soft warm shading near chin and forehead
    var topShade = ctx.createLinearGradient(0, 120, 0, 220);
    topShade.addColorStop(0, 'rgba(220, 150, 125, 0.14)');
    topShade.addColorStop(1, 'rgba(220, 150, 125, 0)');
    ctx.fillStyle = topShade;
    ctx.fillRect(0, 120, 512, 100);

    // Note on equirectangular SphereGeometry UV scaling:
    // Horizontal scale is 0.5x vertical scale on a 512x512 canvas.
    // Center of +Z face (after rotateY(-PI/2)) is u=0.5 -> x=256.
    var cx = 256;

    // Rosy cheeks (soft radial blush ovals)
    function drawBlush(bx, by) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(0.55, 1.0);
      var g = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
      g.addColorStop(0, 'rgba(255, 126, 152, 0.55)');
      g.addColorStop(0.65, 'rgba(255, 146, 168, 0.28)');
      g.addColorStop(1, 'rgba(255, 160, 180, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawBlush(cx - 48, 316);
    drawBlush(cx + 48, 316);

    // Cute gentle anime/chibi eyes (left & right)
    function drawEye(ex, ey, side) {
      ctx.save();
      ctx.translate(ex, ey);
      // Compensate for 1:2 equirectangular sphere horizontal stretch
      ctx.scale(0.5, 1.0);

      // Soft sclera oval
      ctx.fillStyle = '#fffaf7';
      ctx.beginPath();
      ctx.ellipse(0, 2, 23, 25, 0, 0, Math.PI * 2);
      ctx.fill();

      // Warm chestnut-brown iris gradient
      var irisGrad = ctx.createLinearGradient(0, -20, 0, 24);
      irisGrad.addColorStop(0, '#3e231c');
      irisGrad.addColorStop(0.52, '#6c3e2e');
      irisGrad.addColorStop(1, '#b67a54');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.ellipse(0, 2, 19, 23, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dark pupil center
      ctx.fillStyle = '#2d1813';
      ctx.beginPath();
      ctx.ellipse(0, 1, 9, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bright white specular catchlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-7, -8, 6.5, 7.5, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(7, 10, 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Thick soft curved upper eyelash
      ctx.strokeStyle = '#3b221a';
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 4, 24, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();

      // Subtle outer lash flick
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(side * 20, -6);
      ctx.lineTo(side * 27, -10);
      ctx.stroke();

      // Delicate lower lash hint
      ctx.strokeStyle = 'rgba(90, 52, 40, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 4, 24, Math.PI * 0.25, Math.PI * 0.75);
      ctx.stroke();

      ctx.restore();
    }
    drawEye(cx - 32, 278, -1);
    drawEye(cx + 32, 278, 1);

    // Gentle arched eyebrows
    function drawBrow(bx, by, side) {
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(0.5, 1.0);
      ctx.strokeStyle = '#6c4333';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-17, side < 0 ? 4 : 0);
      ctx.quadraticCurveTo(0, -8, 17, side < 0 ? 0 : 4);
      ctx.stroke();
      ctx.restore();
    }
    drawBrow(cx - 32, 232, -1);
    drawBrow(cx + 32, 232, 1);

    // Sweet gentle smiling mouth
    ctx.save();
    ctx.translate(cx, 332);
    ctx.scale(0.5, 1.0);
    // Warm soft coral fill inside happy smile
    ctx.fillStyle = '#e87e88';
    ctx.beginPath();
    ctx.moveTo(-15, -2);
    ctx.quadraticCurveTo(0, 14, 15, -2);
    ctx.quadraticCurveTo(0, 4, -15, -2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#b4535c';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.quadraticCurveTo(0, 13, 16, -2);
    ctx.stroke();
    ctx.restore();

    var tex = new THREE.CanvasTexture(canvas);
    texCache.face = tex;
    return tex;
  }

  // ---------------------------------------------------------
  // Shared Geometry & Vertex Color Helpers
  // ---------------------------------------------------------
  function colorizeGeo(THREE, geo, hexBottom, hexTop) {
    var pos = geo.attributes.position;
    var count = pos.count;
    var colors = new Float32Array(count * 3);
    var c1 = new THREE.Color(hexBottom);
    if (hexTop === undefined) {
      for (var i = 0; i < count; i++) {
        colors[i * 3] = c1.r;
        colors[i * 3 + 1] = c1.g;
        colors[i * 3 + 2] = c1.b;
      }
    } else {
      var c2 = new THREE.Color(hexTop);
      geo.computeBoundingBox();
      var minY = geo.boundingBox.min.y;
      var dy = geo.boundingBox.max.y - minY;
      for (var j = 0; j < count; j++) {
        var t = dy > 1e-5 ? (pos.getY(j) - minY) / dy : 0.5;
        if (t < 0) t = 0;
        if (t > 1) t = 1;
        colors[j * 3] = c1.r + (c2.r - c1.r) * t;
        colors[j * 3 + 1] = c1.g + (c2.g - c1.g) * t;
        colors[j * 3 + 2] = c1.b + (c2.b - c1.b) * t;
      }
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }

  function makeRoundedBlock(THREE, sx, sy, sz, radius, bevel, curveSegs, bevelSegs) {
    var b = Math.min(bevel, sx * 0.22, sy * 0.22, sz * 0.22);
    var w = Math.max(0.2, sx - 2 * b);
    var d = Math.max(0.2, sz - 2 * b);
    var h = Math.max(0.2, sy - 2 * b);
    var r = Math.min(Math.max(0.1, radius - b), w * 0.45, d * 0.45);
    var hw = w * 0.5;
    var hd = d * 0.5;

    var shape = new THREE.Shape();
    shape.moveTo(-hw + r, -hd);
    shape.lineTo(hw - r, -hd);
    shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
    shape.lineTo(hw, hd - r);
    shape.quadraticCurveTo(hw, hd, hw - r, hd);
    shape.lineTo(-hw + r, hd);
    shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
    shape.lineTo(-hw, -hd + r);
    shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

    var geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: bevelSegs || 1,
      curveSegments: curveSegs || 2
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, b, 0);
    return geo;
  }

  function makeArchShape(THREE, width, rectH) {
    var hw = width * 0.5;
    var shape = new THREE.Shape();
    shape.moveTo(-hw, 0);
    shape.lineTo(hw, 0);
    shape.lineTo(hw, rectH);
    shape.absarc(0, rectH, hw, 0, Math.PI, false);
    shape.lineTo(-hw, 0);
    return shape;
  }

  function remapUV(geo, u0, v0, u1, v1) {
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

  function boxProjectUV(geo, u0, v0, u1, v1) {
    geo.computeBoundingBox();
    if (!geo.attributes.normal) geo.computeVertexNormals();
    var pos = geo.attributes.position;
    var norm = geo.attributes.normal;
    var uv = geo.attributes.uv;
    var bb = geo.boundingBox;
    var dx = Math.max(1e-5, bb.max.x - bb.min.x);
    var dy = Math.max(1e-5, bb.max.y - bb.min.y);
    var dz = Math.max(1e-5, bb.max.z - bb.min.z);
    var du = u1 - u0;
    var dv = v1 - v0;

    // Non-indexed triangle-consistent projection prevents UV jumps on rounded corners
    var triCount = Math.floor(pos.count / 3);
    for (var t = 0; t < triCount; t++) {
      var i0 = t * 3;
      var nx = norm.getX(i0) + norm.getX(i0 + 1) + norm.getX(i0 + 2);
      var ny = norm.getY(i0) + norm.getY(i0 + 1) + norm.getY(i0 + 2);
      var nz = norm.getZ(i0) + norm.getZ(i0 + 1) + norm.getZ(i0 + 2);
      var ax = Math.abs(nx);
      var ay = Math.abs(ny);
      var az = Math.abs(nz);

      for (var k = 0; k < 3; k++) {
        var idx = i0 + k;
        var px = pos.getX(idx);
        var py = pos.getY(idx);
        var pz = pos.getZ(idx);
        var u, v;
        if (ax >= ay && ax >= az) {
          u = (pz - bb.min.z) / dz;
          v = (py - bb.min.y) / dy;
        } else if (az >= ay) {
          u = (px - bb.min.x) / dx;
          v = (py - bb.min.y) / dy;
        } else {
          u = (px - bb.min.x) / dx;
          v = (pz - bb.min.z) / dz;
        }
        if (u < 0) u = 0;
        if (u > 1) u = 1;
        if (v < 0) v = 0;
        if (v > 1) v = 1;
        uv.setXY(idx, u0 + u * du, v0 + v * dv);
      }
    }
    uv.needsUpdate = true;
    return geo;
  }

  // =========================================================
  // 1. clock_tower (Base 80x80, Height 190, <= 3000 tris, <= 6 mats)
  // =========================================================
  window.MODELS.clock_tower = function (THREE) {
    var group = new THREE.Group();
    var atlasTex = getClockAtlasTexture(THREE);

    // 5 materials total (strictly <= 6)
    var matAtlas = new THREE.MeshPhongMaterial({
      map: atlasTex,
      shininess: 14,
      specular: 0x24201c
    });
    var matCopper = new THREE.MeshPhongMaterial({
      map: atlasTex,
      shininess: 46,
      specular: 0x2c423e
    });
    var matStoneVine = new THREE.MeshPhongMaterial({
      vertexColors: true,
      shininess: 16,
      specular: 0x26221e
    });
    var matMetal = new THREE.MeshPhongMaterial({
      vertexColors: true,
      shininess: 54,
      specular: 0x423828
    });
    var matLampGlow = new THREE.MeshBasicMaterial({
      color: 0xfff3b8
    });

    // --- Stone Stair Pedestal (y = 0..20, base exact 80x80) ---
    var step1Geo = colorizeGeo(THREE, makeRoundedBlock(THREE, 80, 6, 80, 4.5, 1.2, 2, 1), 0xd8c4aa, 0xe9dac4);
    var step1 = new THREE.Mesh(step1Geo, matStoneVine);
    group.add(step1);

    var step2Geo = colorizeGeo(THREE, makeRoundedBlock(THREE, 70, 6, 70, 4.0, 1.2, 2, 1), 0xdfd0ba, 0xf0e2cf);
    var step2 = new THREE.Mesh(step2Geo, matStoneVine);
    step2.position.y = 6;
    group.add(step2);

    var step3Geo = colorizeGeo(THREE, makeRoundedBlock(THREE, 60, 8, 60, 3.5, 1.2, 2, 1), 0xe6d7c3, 0xf6ebda);
    var step3 = new THREE.Mesh(step3Geo, matStoneVine);
    step3.position.y = 12;
    group.add(step3);

    // --- Brick Tower Shaft (Lower y = 20..76, Upper y = 82..126) ---
    var lowerShaftGeo = makeRoundedBlock(THREE, 46, 56, 46, 3.0, 1.0, 2, 1);
    boxProjectUV(lowerShaftGeo, 0.52, 0.52, 0.98, 0.98);
    var lowerShaft = new THREE.Mesh(lowerShaftGeo, matAtlas);
    lowerShaft.position.y = 20;
    group.add(lowerShaft);

    // Mid stone balcony cornice (y = 76..82)
    var midCorniceGeo = colorizeGeo(THREE, makeRoundedBlock(THREE, 52, 6, 52, 3.5, 1.2, 2, 1), 0xe0ceb6, 0xf7ecdc);
    var midCornice = new THREE.Mesh(midCorniceGeo, matStoneVine);
    midCornice.position.y = 76;
    group.add(midCornice);

    // Upper clock chamber (y = 82..126)
    var upperShaftGeo = makeRoundedBlock(THREE, 48, 44, 48, 3.0, 1.0, 2, 1);
    boxProjectUV(upperShaftGeo, 0.52, 0.52, 0.98, 0.98);
    var upperShaft = new THREE.Mesh(upperShaftGeo, matAtlas);
    upperShaft.position.y = 82;
    group.add(upperShaft);

    // Top eaves cornice (y = 126..132)
    var topCorniceGeo = colorizeGeo(THREE, makeRoundedBlock(THREE, 56, 6, 56, 4.0, 1.4, 2, 1), 0xdfd0ba, 0xf8efe0);
    var topCornice = new THREE.Mesh(topCorniceGeo, matStoneVine);
    topCornice.position.y = 126;
    group.add(topCornice);

    // --- Arched Windows on all 4 sides (y = 44..66) ---
    var archOuterShape = makeArchShape(THREE, 15.6, 13.5);
    var archFrameGeo = new THREE.ExtrudeGeometry(archOuterShape, {
      depth: 1.6,
      bevelEnabled: true,
      bevelThickness: 0.45,
      bevelSize: 0.45,
      bevelSegments: 1,
      curveSegments: 3
    });
    colorizeGeo(THREE, archFrameGeo, 0xeadbc6, 0xf8efe0);

    var archPaneShape = makeArchShape(THREE, 12.0, 11.8);
    var archPaneGeo = new THREE.ShapeGeometry(archPaneShape, 4);
    // Normalize pane UVs to Quadrant 4 (Bottom-Right: u 0.52..0.98, v 0.02..0.48)
    archPaneGeo.computeBoundingBox();
    var pbb = archPaneGeo.boundingBox;
    var puv = archPaneGeo.attributes.uv;
    var ppos = archPaneGeo.attributes.position;
    for (var pi = 0; pi < ppos.count; pi++) {
      var pu = (ppos.getX(pi) - pbb.min.x) / Math.max(1e-5, pbb.max.x - pbb.min.x);
      var pv = (ppos.getY(pi) - pbb.min.y) / Math.max(1e-5, pbb.max.y - pbb.min.y);
      puv.setXY(pi, 0.52 + pu * 0.46, 0.02 + pv * 0.46);
    }
    puv.needsUpdate = true;

    var sillGeo = colorizeGeo(THREE, new THREE.CylinderGeometry(1.4, 1.4, 17.5, 6), 0xe2d2bc, 0xf5ead8);
    sillGeo.rotateZ(Math.PI / 2);

    var faceAngles = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
    for (var fi = 0; fi < 4; fi++) {
      var sideGrp = new THREE.Group();
      sideGrp.rotation.y = faceAngles[fi];

      var winFrame = new THREE.Mesh(archFrameGeo, matStoneVine);
      winFrame.position.set(0, 44, 22.4);
      sideGrp.add(winFrame);

      var winPane = new THREE.Mesh(archPaneGeo, matAtlas);
      winPane.position.set(0, 45.2, 24.85);
      sideGrp.add(winPane);

      var sill = new THREE.Mesh(sillGeo, matStoneVine);
      sill.position.set(0, 43.2, 24.2);
      sideGrp.add(sill);

      group.add(sideGrp);
    }

    // --- Front Arched Entrance Door (+Z ground level y = 20..36) ---
    var doorFrameShape = makeArchShape(THREE, 15.0, 10.0);
    var doorFrameGeo = new THREE.ExtrudeGeometry(doorFrameShape, {
      depth: 1.8,
      bevelEnabled: true,
      bevelThickness: 0.45,
      bevelSize: 0.45,
      bevelSegments: 1,
      curveSegments: 3
    });
    colorizeGeo(THREE, doorFrameGeo, 0xe2d2bc, 0xf5ead8);
    var doorFrame = new THREE.Mesh(doorFrameGeo, matStoneVine);
    doorFrame.position.set(0, 20, 22.4);
    group.add(doorFrame);

    var doorInnerShape = makeArchShape(THREE, 11.4, 8.8);
    var doorGeo = colorizeGeo(THREE, new THREE.ShapeGeometry(doorInnerShape, 4), 0x7b4c36, 0x9b654a);
    var doorMesh = new THREE.Mesh(doorGeo, matStoneVine);
    doorMesh.position.set(0, 20.2, 24.95);
    group.add(doorMesh);

    var doorKnobGeo = colorizeGeo(THREE, new THREE.OctahedronGeometry(0.85, 0), 0xf0c45a);
    var doorKnob = new THREE.Mesh(doorKnobGeo, matMetal);
    doorKnob.position.set(3.2, 27.2, 25.5);
    group.add(doorKnob);

    // --- Large Clocks on All 4 Sides (pointing to 7:00, centered at y = 104) ---
    var bezelGeo = colorizeGeo(THREE, new THREE.TorusGeometry(15.2, 1.65, 4, 12), 0xd4a442, 0xf5cf72);
    var dialGeo = new THREE.CircleGeometry(14.5, 16);
    remapUV(dialGeo, 0.02, 0.52, 0.48, 0.98);
    var capGeo = colorizeGeo(THREE, new THREE.OctahedronGeometry(1.4, 0), 0xf0c458);

    for (var ci = 0; ci < 4; ci++) {
      var clkGrp = new THREE.Group();
      clkGrp.rotation.y = faceAngles[ci];

      var bezel = new THREE.Mesh(bezelGeo, matMetal);
      bezel.position.set(0, 104, 25.1);
      clkGrp.add(bezel);

      var dial = new THREE.Mesh(dialGeo, matAtlas);
      dial.position.set(0, 104, 24.8);
      clkGrp.add(dial);

      var centerCap = new THREE.Mesh(capGeo, matMetal);
      centerCap.position.set(0, 104, 25.25);
      clkGrp.add(centerCap);

      group.add(clkGrp);
    }

    // --- Blue-Green Verdigris Copper Pointed Roof (y = 131.5..173) ---
    var roofPts = [
      new THREE.Vector2(38.8, 131.5),
      new THREE.Vector2(33.5, 134.5),
      new THREE.Vector2(24.5, 141.5),
      new THREE.Vector2(15.5, 152.0),
      new THREE.Vector2(8.0, 163.5),
      new THREE.Vector2(2.6, 173.0),
      new THREE.Vector2(0.1, 174.0)
    ];
    var roofGeo = new THREE.LatheGeometry(roofPts, 4);
    roofGeo.rotateY(Math.PI / 4);
    remapUV(roofGeo, 0.02, 0.02, 0.48, 0.48);
    var roofMesh = new THREE.Mesh(roofGeo, matCopper);
    group.add(roofMesh);

    // 4 cute golden corner roof finials at eaves
    var cornerFinialGeo = colorizeGeo(THREE, new THREE.OctahedronGeometry(2.0, 0), 0xdca944, 0xf8d778);
    var cornerOffsets = [[-24, -24], [24, -24], [-24, 24], [24, 24]];
    for (var kf = 0; kf < 4; kf++) {
      var fin = new THREE.Mesh(cornerFinialGeo, matMetal);
      fin.position.set(cornerOffsets[kf][0], 133.4, cornerOffsets[kf][1]);
      fin.scale.set(1.0, 1.35, 1.0);
      group.add(fin);
    }

    // --- Golden Spire Finial & Weathervane (y = 173..190 exact!) ---
    var spireOrbGeo = colorizeGeo(THREE, new THREE.SphereGeometry(3.2, 7, 5), 0xd6a13c, 0xf7d678);
    var spireOrb = new THREE.Mesh(spireOrbGeo, matMetal);
    spireOrb.position.y = 175.2;
    group.add(spireOrb);

    var vaneRodGeo = colorizeGeo(THREE, new THREE.CylinderGeometry(0.45, 0.75, 13.5, 6), 0xc89535, 0xf4cf6c);
    var vaneRod = new THREE.Mesh(vaneRodGeo, matMetal);
    vaneRod.position.y = 183.0;
    group.add(vaneRod);

    // Top finial tip touching exact y = 190
    var topTipGeo = colorizeGeo(THREE, new THREE.OctahedronGeometry(0.9, 0), 0xfae088);
    var topTip = new THREE.Mesh(topTipGeo, matMetal);
    topTip.position.y = 189.1;
    group.add(topTip);

    // Crossbar arms (N/S/E/W)
    var crossGeo = colorizeGeo(THREE, new THREE.CylinderGeometry(0.35, 0.35, 11, 5), 0xe6b850);
    crossGeo.rotateZ(Math.PI / 2);
    var cross1 = new THREE.Mesh(crossGeo, matMetal);
    cross1.position.y = 181.2;
    group.add(cross1);

    var cross2 = new THREE.Mesh(crossGeo, matMetal);
    cross2.position.y = 181.2;
    cross2.rotation.y = Math.PI / 2;
    group.add(cross2);

    // Weathervane arrow bar + pointer + heart/tail fin (rotated slightly for silhouette from all angles)
    var vaneGrp = new THREE.Group();
    vaneGrp.position.y = 185.6;
    vaneGrp.rotation.y = 0.55;

    var vaneBarGeo = colorizeGeo(THREE, new THREE.CylinderGeometry(0.4, 0.4, 15, 5), 0xf0c458);
    vaneBarGeo.rotateZ(Math.PI / 2);
    vaneGrp.add(new THREE.Mesh(vaneBarGeo, matMetal));

    var arrowHeadGeo = colorizeGeo(THREE, new THREE.ConeGeometry(2.1, 4.6, 4), 0xf5ce68);
    arrowHeadGeo.rotateZ(-Math.PI / 2);
    var arrowHead = new THREE.Mesh(arrowHeadGeo, matMetal);
    arrowHead.position.x = 8.6;
    vaneGrp.add(arrowHead);

    var tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0);
    tailShape.lineTo(-4.8, 3.2);
    tailShape.lineTo(-3.4, 0);
    tailShape.lineTo(-4.8, -3.2);
    tailShape.closePath();
    var tailGeo = colorizeGeo(THREE, new THREE.ExtrudeGeometry(tailShape, {
      depth: 0.6,
      bevelEnabled: false
    }), 0xebb94c, 0xf9dc84);
    tailGeo.translate(-6.2, 0, -0.3);
    vaneGrp.add(new THREE.Mesh(tailGeo, matMetal));
    group.add(vaneGrp);

    // --- 4 Small Pedestal Lamps on Step 2 Corners (y = 12..29) ---
    var lampPostGeo = colorizeGeo(THREE, new THREE.CylinderGeometry(0.85, 2.2, 13.0, 6, 1, true), 0x3b3532, 0x5c524c);
    var lampRoofGeo = colorizeGeo(THREE, new THREE.ConeGeometry(3.2, 2.8, 6), 0x463e3a, 0x625751);
    var lampBulbGeo = new THREE.SphereGeometry(2.2, 6, 5);
    var lampPos = [[-29, 29], [29, 29], [-29, -29], [29, -29]];

    for (var li = 0; li < 4; li++) {
      var lGrp = new THREE.Group();
      lGrp.position.set(lampPos[li][0], 12, lampPos[li][1]);

      var lPost = new THREE.Mesh(lampPostGeo, matMetal);
      lPost.position.y = 6.5;
      lGrp.add(lPost);

      var lBulb = new THREE.Mesh(lampBulbGeo, matLampGlow);
      lBulb.position.y = 14.2;
      lGrp.add(lBulb);

      var lRoof = new THREE.Mesh(lampRoofGeo, matMetal);
      lRoof.position.y = 17.0;
      lGrp.add(lRoof);

      group.add(lGrp);
    }

    // --- Climbing Vines & Romantic Flowers ---
    var vineCurve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-23.8, 20.5, 20.5),
      new THREE.Vector3(-24.2, 34.0, 14.5),
      new THREE.Vector3(-24.2, 48.0, 22.8),
      new THREE.Vector3(-19.5, 62.0, 24.2),
      new THREE.Vector3(-10.5, 74.5, 24.2)
    ]);
    var vineCurve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(23.8, 20.5, -20.5),
      new THREE.Vector3(24.2, 36.0, -13.5),
      new THREE.Vector3(24.2, 52.0, -22.5),
      new THREE.Vector3(18.0, 66.0, -24.2),
      new THREE.Vector3(10.0, 75.0, -24.2)
    ]);
    var vineGeo1 = colorizeGeo(THREE, new THREE.TubeGeometry(vineCurve1, 10, 0.9, 4, false), 0x428f4d, 0x62b969);
    var vineGeo2 = colorizeGeo(THREE, new THREE.TubeGeometry(vineCurve2, 10, 0.9, 4, false), 0x428f4d, 0x62b969);
    group.add(new THREE.Mesh(vineGeo1, matStoneVine));
    group.add(new THREE.Mesh(vineGeo2, matStoneVine));

    // Leaf clusters & colorful flowers along vines and front base corners
    var leafGeo = colorizeGeo(THREE, new THREE.OctahedronGeometry(2.3, 0), 0x4ca656, 0x74ca78);
    var flowerPinkGeo = colorizeGeo(THREE, new THREE.IcosahedronGeometry(1.7, 0), 0xff7da8, 0xffb3cd);
    var flowerCreamGeo = colorizeGeo(THREE, new THREE.IcosahedronGeometry(1.5, 0), 0xffdf7e, 0xfff6d6);

    var leafSpots = [
      [-24.4, 26, 18.5], [-24.5, 38, 16.5], [-24.5, 52, 23.0], [-16.0, 67, 24.4], [-10.0, 75, 24.4],
      [24.4, 28, -17.5], [24.5, 44, -17.0], [24.5, 58, -23.5], [14.0, 71, -24.4],
      [-21.5, 20.8, 25.0], [21.5, 20.8, 25.0], [25.0, 20.8, 21.5]
    ];
    for (var lfi = 0; lfi < leafSpots.length; lfi++) {
      var lf = new THREE.Mesh(leafGeo, matStoneVine);
      lf.position.set(leafSpots[lfi][0], leafSpots[lfi][1], leafSpots[lfi][2]);
      lf.scale.set(1.15, 0.72, 1.0);
      group.add(lf);
    }

    var flowerSpots = [
      [-24.8, 32, 15.8, 0], [-24.8, 49, 23.4, 1], [-18.0, 64, 24.6, 0], [-11.5, 74, 24.8, 1],
      [24.8, 35, -14.8, 0], [24.8, 53, -23.2, 1], [-20.5, 22.0, 26.2, 0], [20.5, 22.0, 26.2, 1]
    ];
    for (var fli = 0; fli < flowerSpots.length; fli++) {
      var fMesh = new THREE.Mesh(flowerSpots[fli][3] === 0 ? flowerPinkGeo : flowerCreamGeo, matStoneVine);
      fMesh.position.set(flowerSpots[fli][0], flowerSpots[fli][1], flowerSpots[fli][2]);
      group.add(fMesh);
    }

    return group;
  };

  // =========================================================
  // 2. fountain (Diameter 90, Height 44, <= 1400 tris, <= 6 mats)
  // =========================================================
  window.MODELS.fountain = function (THREE) {
    var group = new THREE.Group();

    // 5 materials total (strictly <= 6)
    var matStone = new THREE.MeshPhongMaterial({
      vertexColors: true,
      shininess: 22,
      specular: 0x2c2824
    });
    var matWaterSurface = new THREE.MeshPhongMaterial({
      color: 0x6ecff6,
      shininess: 54,
      specular: 0x385866,
      transparent: true,
      opacity: 0.88
    });
    var matWaterFall = new THREE.MeshPhongMaterial({
      color: 0x9ce3ff,
      shininess: 50,
      specular: 0x405866,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    var matFoam = new THREE.MeshLambertMaterial({
      color: 0xf4fbff,
      transparent: true,
      opacity: 0.86
    });
    var matFlowers = new THREE.MeshPhongMaterial({
      vertexColors: true,
      shininess: 18,
      specular: 0x262220
    });

    // --- Ground Basin (Diameter 90 -> outer radius exact 45.0, y = 0..11) ---
    var basinPts = [
      new THREE.Vector2(0.1, 0.0),
      new THREE.Vector2(41.5, 0.0),
      new THREE.Vector2(43.8, 2.2),
      new THREE.Vector2(44.2, 8.2),
      new THREE.Vector2(45.0, 9.8),
      new THREE.Vector2(43.6, 11.2),
      new THREE.Vector2(41.2, 11.2),
      new THREE.Vector2(39.8, 9.6),
      new THREE.Vector2(39.2, 5.4),
      new THREE.Vector2(12.0, 5.4)
    ];
    var basinGeo = colorizeGeo(THREE, new THREE.LatheGeometry(basinPts, 14), 0xdac8b2, 0xf7eee0);
    group.add(new THREE.Mesh(basinGeo, matStone));

    // --- Central Sculpted Pedestal + Tier 2 + Tier 3 + Spout Finial (y = 5..40.6) ---
    var tierPts = [
      new THREE.Vector2(12.8, 5.2),
      new THREE.Vector2(9.2, 9.6),
      new THREE.Vector2(6.2, 17.5),
      new THREE.Vector2(14.5, 19.8),
      new THREE.Vector2(22.6, 22.8),
      new THREE.Vector2(23.2, 25.4),
      new THREE.Vector2(20.8, 25.8),
      new THREE.Vector2(19.0, 23.2),
      new THREE.Vector2(5.4, 23.0),
      new THREE.Vector2(4.8, 30.6),
      new THREE.Vector2(12.4, 33.2),
      new THREE.Vector2(12.8, 35.6),
      new THREE.Vector2(10.8, 36.0),
      new THREE.Vector2(9.4, 33.8),
      new THREE.Vector2(3.2, 33.8),
      new THREE.Vector2(4.0, 38.0),
      new THREE.Vector2(1.7, 40.2),
      new THREE.Vector2(0.1, 40.6)
    ];
    var tierGeo = colorizeGeo(THREE, new THREE.LatheGeometry(tierPts, 12), 0xe2d2bc, 0xfaf3e8);
    group.add(new THREE.Mesh(tierGeo, matStone));

    // --- Sky-Blue Water Surfaces (3 tiers) ---
    var w1Geo = new THREE.CircleGeometry(40.2, 16);
    w1Geo.rotateX(-Math.PI / 2);
    var w1 = new THREE.Mesh(w1Geo, matWaterSurface);
    w1.position.y = 9.0;
    group.add(w1);

    var w2Geo = new THREE.CircleGeometry(20.6, 12);
    w2Geo.rotateX(-Math.PI / 2);
    var w2 = new THREE.Mesh(w2Geo, matWaterSurface);
    w2.position.y = 24.6;
    group.add(w2);

    var w3Geo = new THREE.CircleGeometry(10.6, 12);
    w3Geo.rotateX(-Math.PI / 2);
    var w3 = new THREE.Mesh(w3Geo, matWaterSurface);
    w3.position.y = 34.9;
    group.add(w3);

    // --- Translucent Flowing Water Plume & Cascades (peaks at exact y = 44.0) ---
    var plumePts = [
      new THREE.Vector2(7.6, 35.0),
      new THREE.Vector2(6.5, 41.2),
      new THREE.Vector2(3.8, 44.0),
      new THREE.Vector2(1.5, 43.2),
      new THREE.Vector2(0.4, 40.2)
    ];
    var plumeGeo = new THREE.LatheGeometry(plumePts, 8);
    group.add(new THREE.Mesh(plumeGeo, matWaterFall));

    // Cascade Tier 3 -> Tier 2
    var casc1Pts = [
      new THREE.Vector2(16.6, 24.6),
      new THREE.Vector2(15.8, 30.2),
      new THREE.Vector2(14.3, 34.0),
      new THREE.Vector2(12.2, 35.6)
    ];
    var casc1Geo = new THREE.LatheGeometry(casc1Pts, 10);
    group.add(new THREE.Mesh(casc1Geo, matWaterFall));

    // Cascade Tier 2 -> Ground Basin
    var casc2Pts = [
      new THREE.Vector2(29.0, 9.0),
      new THREE.Vector2(27.8, 16.5),
      new THREE.Vector2(25.6, 22.4),
      new THREE.Vector2(22.4, 25.2)
    ];
    var casc2Geo = new THREE.LatheGeometry(casc2Pts, 12);
    group.add(new THREE.Mesh(casc2Geo, matWaterFall));

    // --- White Splash Foam Rings & Top Droplets (offset > 0.2 above water) ---
    var foam1Geo = new THREE.RingGeometry(27.2, 30.8, 14);
    foam1Geo.rotateX(-Math.PI / 2);
    var foam1 = new THREE.Mesh(foam1Geo, matFoam);
    foam1.position.y = 9.35;
    group.add(foam1);

    var foam2Geo = new THREE.RingGeometry(15.0, 18.0, 12);
    foam2Geo.rotateX(-Math.PI / 2);
    var foam2 = new THREE.Mesh(foam2Geo, matFoam);
    foam2.position.y = 24.95;
    group.add(foam2);

    var dropGeo = new THREE.OctahedronGeometry(1.1, 0);
    for (var di = 0; di < 4; di++) {
      var da = (di / 4) * Math.PI * 2 + 0.4;
      var drop = new THREE.Mesh(dropGeo, matFoam);
      drop.position.set(Math.cos(da) * 3.4, 42.6, Math.sin(da) * 3.4);
      group.add(drop);
    }

    // --- 8 Lush Flower Bouquets Around the Outer Stone Rim ---
    var rimLeafGeo = colorizeGeo(THREE, new THREE.OctahedronGeometry(3.0, 0), 0x4ca658, 0x76cc7c);
    var rimHeroPinkGeo = colorizeGeo(THREE, new THREE.IcosahedronGeometry(2.2, 0), 0xff7da8, 0xffbfd4);
    var rimHeroPeachGeo = colorizeGeo(THREE, new THREE.IcosahedronGeometry(2.2, 0), 0xff9b7d, 0xffd2be);
    var rimBudYellowGeo = colorizeGeo(THREE, new THREE.OctahedronGeometry(1.45, 0), 0xf8cf58, 0xfff2b8);
    var rimBudWhiteGeo = colorizeGeo(THREE, new THREE.OctahedronGeometry(1.45, 0), 0xffe4ec, 0xffffff);

    for (var bi = 0; bi < 8; bi++) {
      var ang = (bi / 8) * Math.PI * 2 + Math.PI / 8;
      var rx = Math.cos(ang) * 42.4;
      var rz = Math.sin(ang) * 42.4;
      var tx = -Math.sin(ang);
      var tz = Math.cos(ang);

      var leaf = new THREE.Mesh(rimLeafGeo, matFlowers);
      leaf.position.set(rx, 11.4, rz);
      leaf.scale.set(1.3, 0.52, 1.3);
      group.add(leaf);

      var hero = new THREE.Mesh(bi % 2 === 0 ? rimHeroPinkGeo : rimHeroPeachGeo, matFlowers);
      hero.position.set(rx + tx * 0.8, 12.6, rz + tz * 0.8);
      group.add(hero);

      var bud = new THREE.Mesh(bi % 2 === 0 ? rimBudYellowGeo : rimBudWhiteGeo, matFlowers);
      bud.position.set(rx - tx * 2.4, 12.1, rz - tz * 2.4);
      group.add(bud);
    }

    return group;
  };

  // =========================================================
  // 3. balloon_arch (Pillars x=±174, Height 116, 'legs' & 'beams', <= 3000 tris)
  // =========================================================
  window.MODELS.balloon_arch = function (THREE) {
    var group = new THREE.Group();
    var legs = new THREE.Group();
    legs.name = 'legs';
    var beams = new THREE.Group();
    beams.name = 'beams';
    group.add(legs);
    group.add(beams);

    var bannerTex = getBannerTexture(THREE);

    // 4 materials total (strictly <= 6)
    var matBalloon = new THREE.MeshPhongMaterial({
      vertexColors: true,
      shininess: 54,
      specular: 0x443c42
    });
    var matBase = new THREE.MeshPhongMaterial({
      vertexColors: true,
      shininess: 24,
      specular: 0x2c2824
    });
    var matBanner = new THREE.MeshPhongMaterial({
      map: bannerTex,
      shininess: 14,
      specular: 0x201c1e
    });
    var matGold = new THREE.MeshPhongMaterial({
      color: 0xf0c454,
      shininess: 56,
      specular: 0x443a24
    });

    // 4 Romantic Balloon Colors: Peach-Pink, White, Sky-Blue, Gold
    var palette = [
      [0xf5739e, 0xffacc8], // Peach-pink
      [0xeee2e8, 0xffffff], // Pearl white
      [0x5eb8eb, 0xa8e2ff], // Sky blue
      [0xe0aa38, 0xffe288]  // Champagne gold
    ];
    var balloonGeos = [];
    for (var pi = 0; pi < palette.length; pi++) {
      var bg = new THREE.SphereGeometry(1, 8, 5);
      colorizeGeo(THREE, bg, palette[pi][0], palette[pi][1]);
      balloonGeos.push(bg);
    }

    function addBalloon(parent, x, y, z, r, colorIdx, sx, sy, sz) {
      var m = new THREE.Mesh(balloonGeos[colorIdx % 4], matBalloon);
      m.position.set(x, y, z);
      m.scale.set(r * (sx || 1.0), r * (sy || 1.05), r * (sz || 0.96));
      parent.add(m);
    }

    // --- 'legs': Weighted Pedestals + Spiraling Balloon Pillars at x = ±174 ---
    var pedPts = [
      new THREE.Vector2(0.1, 0.0),
      new THREE.Vector2(22.0, 0.0),
      new THREE.Vector2(21.2, 4.2),
      new THREE.Vector2(16.2, 11.2),
      new THREE.Vector2(0.1, 11.2)
    ];
    var pedGeo = colorizeGeo(THREE, new THREE.LatheGeometry(pedPts, 10), 0xeadcd8, 0xfff8fa);
    var pedTrimGeo = new THREE.TorusGeometry(18.6, 1.25, 4, 10);
    pedTrimGeo.rotateX(Math.PI / 2);

    var sides = [-174, 174];
    for (var si = 0; si < 2; si++) {
      var px = sides[si];

      var ped = new THREE.Mesh(pedGeo, matBase);
      ped.position.set(px, 0, 0);
      legs.add(ped);

      var trim = new THREE.Mesh(pedTrimGeo, matGold);
      trim.position.set(px, 8.4, 0);
      legs.add(trim);

      // 4 spiral tiers x 2 plump balloons = 8 balloons per pillar (y = 16..64)
      for (var ti = 0; ti < 4; ti++) {
        var ty = 17.5 + ti * 14.5;
        var baseAng = ti * 1.15 + (si === 1 ? 0.5 : 0);
        var radOff = 7.4;
        var br = 12.8 - ti * 0.25;
        for (var k = 0; k < 2; k++) {
          var a = baseAng + k * Math.PI;
          addBalloon(
            legs,
            px + Math.cos(a) * radOff,
            ty + (k === 0 ? 0 : 3.2),
            Math.sin(a) * radOff,
            br,
            ti * 2 + k + si,
            1.02, 1.06, 0.96
          );
        }
      }
    }

    // --- 'beams': Upper Arch Balloons (peaking at exact y = 116) ---
    // Arch spans from (-174, 66) smoothly up to (0, 102.0) and down to (+174, 66)
    var archCount = 19;
    for (var ai = 0; ai < archCount; ai++) {
      var u = ai / (archCount - 1); // 0..1
      var theta = Math.PI * (1 - u); // PI -> 0
      var ax = Math.cos(theta) * 174;
      var sinT = Math.sin(theta);
      // Graceful flattened arch rising to 102.0 at center
      var ay = 66.0 + Math.pow(sinT, 0.82) * 36.0;

      var isCenter = (ai === 9);
      var alt = (ai % 2 === 0) ? 1 : -1;
      var edgeFactor = Math.min(1, Math.abs(u - 0.5) * 3.0);
      var brArch = isCenter ? 14.0 : (13.0 + (ai % 3) * 0.35);
      var zOff = isCenter ? 0 : alt * 4.5;
      var yOff = isCenter ? 0 : (alt * 1.2 * edgeFactor);

      // Center balloon top hits exact y = 116.0 (102.0 + 14.0 * 1.0 = 116.0)
      addBalloon(beams, ax, ay + yOff, zOff, brArch, ai + 1, 1.12, 1.0, 0.96);
    }

    // --- 'beams': "GOAL" Banner suspended cleanly under the arch ---
    var banW = 192;
    var banH = 34;
    var banY = 78;

    // Front (+Z) and Back (-Z) planes separated by 1.0 so both sides read "GOAL" upright!
    var frontBannerGeo = new THREE.PlaneGeometry(banW, banH, 4, 1);
    // Gentle forward pillow bow for lively fabric feel
    var fbPos = frontBannerGeo.attributes.position;
    for (var bi = 0; bi < fbPos.count; bi++) {
      var bx = fbPos.getX(bi) / (banW * 0.5);
      fbPos.setZ(bi, (1 - bx * bx) * 2.2);
    }
    frontBannerGeo.computeVertexNormals();

    var frontBanner = new THREE.Mesh(frontBannerGeo, matBanner);
    frontBanner.position.set(0, banY, 0.55);
    beams.add(frontBanner);

    var backBanner = new THREE.Mesh(frontBannerGeo, matBanner);
    backBanner.position.set(0, banY, -0.55);
    backBanner.rotation.y = Math.PI;
    beams.add(backBanner);

    // Top & bottom rounded gold banner bars + finials
    var barGeo = new THREE.CylinderGeometry(1.5, 1.5, banW + 10, 6);
    barGeo.rotateZ(Math.PI / 2);

    var topBar = new THREE.Mesh(barGeo, matGold);
    topBar.position.set(0, banY + banH * 0.5 + 0.8, 0);
    beams.add(topBar);

    var botBar = new THREE.Mesh(barGeo, matGold);
    botBar.position.set(0, banY - banH * 0.5 - 0.8, 0);
    beams.add(botBar);

    var barFinGeo = new THREE.OctahedronGeometry(2.6, 0);
    var finCoords = [
      [-banW * 0.5 - 6.2, banY + banH * 0.5 + 0.8],
      [banW * 0.5 + 6.2, banY + banH * 0.5 + 0.8],
      [-banW * 0.5 - 6.2, banY - banH * 0.5 - 0.8],
      [banW * 0.5 + 6.2, banY - banH * 0.5 - 0.8]
    ];
    for (var fci = 0; fci < finCoords.length; fci++) {
      var bFin = new THREE.Mesh(barFinGeo, matGold);
      bFin.position.set(finCoords[fci][0], finCoords[fci][1], 0);
      beams.add(bFin);
    }

    // 4 gold hanging cords attaching the banner up into the arch balloons
    var cordXs = [-82, -28, 28, 82];
    for (var cri = 0; cri < cordXs.length; cri++) {
      var cx = cordXs[cri];
      var archYAtX = 66.0 + Math.pow(Math.sqrt(Math.max(0.01, 1 - (cx / 174) * (cx / 174))), 0.82) * 36.5;
      var cordH = Math.max(4, archYAtX - (banY + banH * 0.5));
      var cordGeo = new THREE.CylinderGeometry(0.65, 0.65, cordH, 5, 1, true);
      var cord = new THREE.Mesh(cordGeo, matGold);
      cord.position.set(cx, banY + banH * 0.5 + cordH * 0.5, 0);
      beams.add(cord);
    }

    return group;
  };

  // =========================================================
  // 4. partner (Height 48, 2.5-head chibi, +Z front, 'arm', 'head', 'body', <= 3000 tris)
  // =========================================================
  window.MODELS.partner = function (THREE) {
    var group = new THREE.Group();
    var body = new THREE.Group();
    body.name = 'body';
    var head = new THREE.Group();
    head.name = 'head';
    var arm = new THREE.Group();
    arm.name = 'arm';

    group.add(body);
    group.add(head);
    group.add(arm);

    var faceTex = getFaceTexture(THREE);

    // 5 materials total (strictly <= 6)
    var matFace = new THREE.MeshPhongMaterial({
      map: faceTex,
      shininess: 14,
      specular: 0x241d1a
    });
    var matSkin = new THREE.MeshPhongMaterial({
      color: 0xffdfca,
      shininess: 14,
      specular: 0x241d1a
    });
    var matHair = new THREE.MeshPhongMaterial({
      vertexColors: true,
      shininess: 30,
      specular: 0x38261c
    });
    var matOutfit = new THREE.MeshPhongMaterial({
      vertexColors: true,
      shininess: 12,
      specular: 0x221e1e
    });
    var matAccent = new THREE.MeshPhongMaterial({
      vertexColors: true,
      shininess: 40,
      specular: 0x382e28
    });

    // ---------------------------------------------------------
    // 'head' Group (origin at head center y = 36.0, face radius = 10.7, top hair = 48.0)
    // ---------------------------------------------------------
    head.position.set(0, 36.0, 0);

    // Smooth face sphere (rotated -PI/2 around Y so u=0.5 faces +Z)
    var faceGeo = new THREE.SphereGeometry(10.7, 16, 11);
    faceGeo.rotateY(-Math.PI / 2);
    head.add(new THREE.Mesh(faceGeo, matFace));

    // Tiny cute 3D button nose (between eyes and smile)
    var noseGeo = new THREE.SphereGeometry(0.85, 5, 4);
    var nose = new THREE.Mesh(noseGeo, matSkin);
    nose.position.set(0, -3.0, 10.2);
    nose.scale.set(0.95, 0.85, 0.75);
    head.add(nose);

    // Cute rounded ears
    var earGeo = new THREE.SphereGeometry(1.75, 5, 4);
    var earL = new THREE.Mesh(earGeo, matSkin);
    earL.position.set(10.2, -1.0, -0.4);
    earL.scale.set(0.65, 1.0, 0.85);
    head.add(earL);

    var earR = new THREE.Mesh(earGeo, matSkin);
    earR.position.set(-10.2, -1.0, -0.4);
    earR.scale.set(0.65, 1.0, 0.85);
    head.add(earR);

    // Fluffy Top & Back Hair Crown (reaches exact y_local = +12.0 -> world y = 48.0!)
    var hairCrownGeo = colorizeGeo(THREE, new THREE.SphereGeometry(11.4, 12, 9), 0x6c4230, 0x915e46);
    var hairCrown = new THREE.Mesh(hairCrownGeo, matHair);
    hairCrown.position.set(0, 0.6, -1.0);
    head.add(hairCrown);

    // Fluffy Shoulder-Length Bob Curtain (wraps around back & sides, curls gently at shoulders)
    var bobPts = [
      new THREE.Vector2(9.6, -11.4),
      new THREE.Vector2(11.4, -12.6),
      new THREE.Vector2(13.0, -9.8),
      new THREE.Vector2(12.8, -3.5),
      new THREE.Vector2(11.6, 3.2),
      new THREE.Vector2(10.4, 2.8),
      new THREE.Vector2(10.6, -8.5),
      new THREE.Vector2(9.6, -11.4)
    ];
    var bobGeo = colorizeGeo(
      THREE,
      new THREE.LatheGeometry(bobPts, 10, 0.34 * Math.PI, 1.32 * Math.PI),
      0x643c2c,
      0x88563f
    );
    var bobMesh = new THREE.Mesh(bobGeo, matHair);
    bobMesh.position.set(0, 0.2, -0.6);
    head.add(bobMesh);

    // 5 Soft Rounded Front Bang Locks (framing forehead above eyebrows)
    var bangGeo = colorizeGeo(THREE, new THREE.SphereGeometry(1, 6, 5), 0x6e4432, 0x946148);
    var bangSpecs = [
      [0.0, 7.1, 8.8, 3.4, 4.2, 2.4, 0.0, -0.25],
      [-3.7, 6.7, 8.1, 3.0, 4.3, 2.4, 0.18, -0.22],
      [3.7, 6.7, 8.1, 3.0, 4.3, 2.4, -0.18, -0.22],
      [-7.2, 5.1, 6.3, 2.8, 4.8, 2.6, 0.34, -0.15],
      [7.2, 5.1, 6.3, 2.8, 4.8, 2.6, -0.34, -0.15]
    ];
    for (var bi = 0; bi < bangSpecs.length; bi++) {
      var bs = bangSpecs[bi];
      var bMesh = new THREE.Mesh(bangGeo, matHair);
      bMesh.position.set(bs[0], bs[1], bs[2]);
      bMesh.scale.set(bs[3], bs[4], bs[5]);
      bMesh.rotation.z = bs[6];
      bMesh.rotation.x = bs[7];
      head.add(bMesh);
    }

    // 2 Fluffy Shoulder-Length Side Locks framing cheeks
    var sideLockGeo = colorizeGeo(THREE, new THREE.CapsuleGeometry(2.3, 7.2, 2, 6), 0x643c2c, 0x8a5841);
    var lockL = new THREE.Mesh(sideLockGeo, matHair);
    lockL.position.set(9.8, -4.6, 4.2);
    lockL.rotation.z = 0.16;
    lockL.rotation.x = -0.1;
    head.add(lockL);

    var lockR = new THREE.Mesh(sideLockGeo, matHair);
    lockR.position.set(-9.8, -4.6, 4.2);
    lockR.rotation.z = -0.16;
    lockR.rotation.x = -0.1;
    head.add(lockR);

    // Cute Flower Hair Ornament (upper-left side of hair, visible from front & above!)
    var flowerClip = new THREE.Group();
    flowerClip.position.set(7.8, 7.4, 6.2);
    flowerClip.rotation.set(-0.35, 0.55, -0.25);

    var petalGeo = colorizeGeo(THREE, new THREE.SphereGeometry(1.55, 5, 4), 0xff82ae, 0xffd0e0);
    for (var fpi = 0; fpi < 5; fpi++) {
      var fa = (fpi / 5) * Math.PI * 2;
      var pet = new THREE.Mesh(petalGeo, matOutfit);
      pet.position.set(Math.cos(fa) * 1.65, Math.sin(fa) * 1.65, 0);
      pet.scale.set(1.0, 1.0, 0.55);
      flowerClip.add(pet);
    }
    var flCenterGeo = colorizeGeo(THREE, new THREE.SphereGeometry(1.05, 5, 4), 0xf4c44e, 0xfff0a8);
    var flCenter = new THREE.Mesh(flCenterGeo, matOutfit);
    flCenter.position.z = 0.45;
    flowerClip.add(flCenter);

    var clipLeafGeo = colorizeGeo(THREE, new THREE.OctahedronGeometry(1.55, 0), 0x52ad5e, 0x7fd486);
    var cl1 = new THREE.Mesh(clipLeafGeo, matOutfit);
    cl1.position.set(2.3, -1.6, -0.35);
    cl1.scale.set(1.2, 0.55, 0.45);
    cl1.rotation.z = -0.6;
    flowerClip.add(cl1);

    var cl2 = new THREE.Mesh(clipLeafGeo, matOutfit);
    cl2.position.set(-2.2, -1.8, -0.35);
    cl2.scale.set(1.2, 0.55, 0.45);
    cl2.rotation.z = 0.6;
    flowerClip.add(cl2);

    head.add(flowerClip);

    // ---------------------------------------------------------
    // 'arm' Group (Waving Right Arm: origin at right shoulder, extends UP along +Y!)
    // ---------------------------------------------------------
    arm.position.set(-6.8, 23.4, 0.6);

    // Slight gentle outward tilt inside group so waving around rotation.z = 0 never clips hair
    var armPivot = new THREE.Group();
    armPivot.rotation.z = 0.34;
    armPivot.rotation.x = 0.14;
    arm.add(armPivot);

    // Rounded white cardigan shoulder puff
    var rShldGeo = colorizeGeo(THREE, new THREE.SphereGeometry(2.5, 6, 5), 0xf2ebe5, 0xffffff);
    armPivot.add(new THREE.Mesh(rShldGeo, matOutfit));

    // White cardigan sleeve extending UP (+Y)
    var rSleeveGeo = colorizeGeo(THREE, new THREE.CylinderGeometry(1.9, 2.3, 7.2, 7), 0xf0e9e2, 0xffffff);
    var rSleeve = new THREE.Mesh(rSleeveGeo, matOutfit);
    rSleeve.position.y = 4.0;
    armPivot.add(rSleeve);

    // Cute sleeve cuff
    var cuffGeo = colorizeGeo(THREE, new THREE.TorusGeometry(2.05, 0.45, 4, 8), 0xede3da, 0xffffff);
    cuffGeo.rotateX(Math.PI / 2);
    var rCuff = new THREE.Mesh(cuffGeo, matOutfit);
    rCuff.position.y = 7.6;
    armPivot.add(rCuff);

    // Skin wrist + plump waving chibi hand
    var rHandGeo = new THREE.SphereGeometry(2.05, 6, 5);
    var rHand = new THREE.Mesh(rHandGeo, matSkin);
    rHand.position.set(0, 9.6, 0);
    rHand.scale.set(0.95, 1.15, 0.72);
    armPivot.add(rHand);

    var rThumbGeo = new THREE.SphereGeometry(0.85, 5, 4);
    var rThumb = new THREE.Mesh(rThumbGeo, matSkin);
    rThumb.position.set(1.55, 9.1, 0.45);
    rThumb.rotation.z = -0.5;
    armPivot.add(rThumb);

    // ---------------------------------------------------------
    // 'body' Group (Neck, Peach Dress, White Cardigan, Left Arm, Small Bag, Legs & Shoes)
    // ---------------------------------------------------------
    // Neck
    var neckGeo = new THREE.CylinderGeometry(2.3, 2.7, 3.8, 8);
    var neck = new THREE.Mesh(neckGeo, matSkin);
    neck.position.y = 25.0;
    body.add(neck);

    // Peach-Pink Flared One-Piece Dress (y = 8.4..24.8)
    var dressPts = [
      new THREE.Vector2(0.1, 8.6),
      new THREE.Vector2(9.2, 8.4),
      new THREE.Vector2(9.6, 9.4),
      new THREE.Vector2(8.0, 14.5),
      new THREE.Vector2(6.1, 18.2),
      new THREE.Vector2(5.9, 22.8),
      new THREE.Vector2(5.1, 24.8),
      new THREE.Vector2(0.1, 24.8)
    ];
    var dressGeo = colorizeGeo(THREE, new THREE.LatheGeometry(dressPts, 12), 0xf87aa6, 0xffb2cc);
    body.add(new THREE.Mesh(dressGeo, matOutfit));

    // Soft Cream Waist Ribbon Sash & Front Bow
    var sashGeo = colorizeGeo(THREE, new THREE.TorusGeometry(6.35, 0.78, 4, 12), 0xf0e4da, 0xffffff);
    sashGeo.rotateX(Math.PI / 2);
    var sash = new THREE.Mesh(sashGeo, matOutfit);
    sash.position.y = 18.0;
    body.add(sash);

    var bowWingGeo = colorizeGeo(THREE, new THREE.SphereGeometry(1.4, 5, 4), 0xff8db3, 0xffc6d9);
    var bowL = new THREE.Mesh(bowWingGeo, matOutfit);
    bowL.position.set(-1.3, 18.0, 6.7);
    bowL.scale.set(1.25, 0.85, 0.55);
    bowL.rotation.z = 0.25;
    body.add(bowL);

    var bowR = new THREE.Mesh(bowWingGeo, matOutfit);
    bowR.position.set(1.3, 18.0, 6.7);
    bowR.scale.set(1.25, 0.85, 0.55);
    bowR.rotation.z = -0.25;
    body.add(bowR);

    // Cute Rounded White Peter-Pan Collar
    var collarGeo = colorizeGeo(THREE, new THREE.TorusGeometry(4.1, 0.85, 4, 10), 0xf2e9e2, 0xffffff);
    collarGeo.rotateX(Math.PI / 2);
    var collar = new THREE.Mesh(collarGeo, matOutfit);
    collar.position.y = 24.4;
    body.add(collar);

    // Cozy White Open-Front Cardigan (wraps back & sides above waist, open at +Z showing pink dress!)
    var cardPts = [
      new THREE.Vector2(6.5, 18.3),
      new THREE.Vector2(7.0, 18.6),
      new THREE.Vector2(6.8, 22.8),
      new THREE.Vector2(5.9, 24.8),
      new THREE.Vector2(5.3, 24.8),
      new THREE.Vector2(6.4, 18.5)
    ];
    var cardGeo = colorizeGeo(
      THREE,
      new THREE.LatheGeometry(cardPts, 10, 0.20 * Math.PI, 1.60 * Math.PI),
      0xf0e9e2,
      0xffffff
    );
    body.add(new THREE.Mesh(cardGeo, matOutfit));

    // Rounded cardigan front vertical trim lapels (sealing open edges at ±0.20*PI)
    var lapelGeo = colorizeGeo(THREE, new THREE.CylinderGeometry(0.88, 0.92, 6.2, 6), 0xf0e9e2, 0xffffff);
    var lapL = new THREE.Mesh(lapelGeo, matOutfit);
    lapL.position.set(3.9, 21.4, 5.6);
    lapL.rotation.z = 0.08;
    body.add(lapL);

    var lapR = new THREE.Mesh(lapelGeo, matOutfit);
    lapR.position.set(-3.9, 21.4, 5.6);
    lapR.rotation.z = -0.08;
    body.add(lapR);

    // 3 tiny golden cardigan buttons on left lapel
    var btnGeo = colorizeGeo(THREE, new THREE.OctahedronGeometry(0.55, 0), 0xf2c65a);
    for (var bti = 0; bti < 3; bti++) {
      var btn = new THREE.Mesh(btnGeo, matAccent);
      btn.position.set(4.15, 23.1 - bti * 1.75, 6.35);
      body.add(btn);
    }

    // Left Arm (hanging gently & holding small bag!)
    var lArmGrp = new THREE.Group();
    lArmGrp.position.set(6.8, 23.4, 0.6);
    lArmGrp.rotation.z = 0.36;
    lArmGrp.rotation.x = -0.18;

    lArmGrp.add(new THREE.Mesh(rShldGeo, matOutfit));

    var lSleeveGeo = colorizeGeo(THREE, new THREE.CylinderGeometry(2.2, 1.85, 6.8, 7), 0xf0e9e2, 0xffffff);
    var lSleeve = new THREE.Mesh(lSleeveGeo, matOutfit);
    lSleeve.position.y = -3.8;
    lArmGrp.add(lSleeve);

    var lCuff = new THREE.Mesh(cuffGeo, matOutfit);
    lCuff.position.y = -7.2;
    lArmGrp.add(lCuff);

    var lHand = new THREE.Mesh(rHandGeo, matSkin);
    lHand.position.set(0, -8.9, 0);
    lHand.scale.set(0.92, 1.0, 0.85);
    lArmGrp.add(lHand);
    body.add(lArmGrp);

    // Cute Small Handbag carried in Left Hand (clean clearance outside flared skirt!)
    var bagGrp = new THREE.Group();
    bagGrp.position.set(10.5, 10.9, 2.2);
    bagGrp.rotation.y = 1.25;

    var bagBodyGeo = colorizeGeo(THREE, makeRoundedBlock(THREE, 4.6, 5.2, 3.0, 1.2, 0.55, 2, 1), 0xc8704a, 0xe8946c);
    var bagBody = new THREE.Mesh(bagBodyGeo, matAccent);
    bagBody.position.y = -2.6;
    bagGrp.add(bagBody);

    // Bag clasp
    var claspGeo = colorizeGeo(THREE, new THREE.OctahedronGeometry(0.65, 0), 0xf6ce64);
    var clasp = new THREE.Mesh(claspGeo, matAccent);
    clasp.position.set(0, 0.9, 1.65);
    bagGrp.add(clasp);

    // Rounded bag handle looping up into left hand
    var handleGeo = colorizeGeo(THREE, new THREE.TorusGeometry(1.75, 0.38, 4, 10, Math.PI), 0xd47e56, 0xee9c74);
    var handle = new THREE.Mesh(handleGeo, matAccent);
    handle.position.set(0, 2.4, 0);
    bagGrp.add(handle);
    body.add(bagGrp);

    // Legs, White Socks, and Glossy Rounded Mary-Jane Shoes (bottom at exact y = 0!)
    var legGeo = new THREE.CylinderGeometry(2.0, 1.65, 7.6, 8);
    var sockGeo = colorizeGeo(THREE, new THREE.TorusGeometry(1.75, 0.42, 4, 8), 0xf0e9e2, 0xffffff);
    sockGeo.rotateX(Math.PI / 2);
    var shoeGeo = colorizeGeo(THREE, new THREE.SphereGeometry(2.4, 7, 5), 0x8a3a4a, 0xc45c72);

    var legXs = [-3.5, 3.5];
    for (var lgi = 0; lgi < 2; lgi++) {
      var lx = legXs[lgi];

      var leg = new THREE.Mesh(legGeo, matSkin);
      leg.position.set(lx, 6.2, 0);
      body.add(leg);

      var sock = new THREE.Mesh(sockGeo, matOutfit);
      sock.position.set(lx, 3.4, 0);
      body.add(sock);

      // Shoe radius 2.4 * scaleY 0.65 = 1.56 -> center at y = 1.56 puts sole cleanly at y = 0.0!
      var shoe = new THREE.Mesh(shoeGeo, matAccent);
      shoe.position.set(lx, 1.56, 0.95);
      shoe.scale.set(0.92, 0.65, 1.32);
      body.add(shoe);
    }

    return group;
  };
})();
