// 立体の見た目（three.js）。車の後ろから追いかけるカメラで描く。
// 道の形・当たり判定・タイムは index.html 側のまま。ここは描くだけで、ゲームの中身は変えない。
//
// 座標：ゲームの x（0〜400）と d（スタートからの距離）を、three.js の (x - 200, 高さ, -d) に置く。
// 道と街並みは 240px ごとの「タイル」にまとめて 1 つの形にする（描く回数を減らして、スマホでも軽くする）。
window.createView3D = function (THREE, G, canvas) {
  'use strict';
  const { W, STAGES, STYLES, stageStart, stageAt, GOAL_D, hash } = G;
  const TILE = 240;          // 1 タイルの長さ
  const FAR = 2050;          // どこまで先を作るか
  const CLEAR = 340;         // 背の高い物は、この先までの道と重ならない場所にだけ置く（先の縁石を隠さない）
  const CURB_H = 9;          // 縁石の高さ
  const LAND_H = 7;          // 道の外の地面の高さ
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const color = c => (c instanceof THREE.Color ? c : new THREE.Color(c));

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, 0.6, 12, 6000);

  // ---------- 作り込んだモデル（models/） ----------
  // models/*.js が window.MODELS に登録した形を使う。部品をまとめて、描く回数を減らしてから渡す。
  // 読めなかったときは null を返すので、呼ぶ側は簡単な形で代わりに描く
  const baker = window.createBaker ? window.createBaker(THREE) : null;
  function model(name, keep = []) {
    const make = window.MODELS && window.MODELS[name];
    if (!make || !baker) return null;
    try {
      const g = baker.bake(make(THREE), { small: true, keep });
      g.traverse(o => { if (o.isMesh) o.castShadow = !o.material.transparent; });
      return g;
    } catch (e) {
      console.warn('モデルを使えませんでした', name, e);
      return null;
    }
  }

  // ---------- 空・光（ステージごと） ----------
  // top/low: 空の上と地平線の色（地平線の色は、遠くのかすみの色でもある） / sun: 日ざし / amb: まわりの明るさ
  // ridge: 遠くの影（city 街・hill 山） / disc: 空に浮かぶもの / stars: 星の濃さ / beam: ヘッドライト
  const DAY = { top: '#4aa3e0', low: '#cfe9f5', sun: '#fff3d6', sunI: 0.62, amb: 0.62, ridge: 'city', ridgeC: '#a9c3d2', stars: 0, beam: 0 };
  const LOOKS = [
    { ...DAY }, { ...DAY }, { ...DAY },
    { ...DAY, top: '#58a8dc', low: '#f3e6cf' },
    { ...DAY, top: '#4f97d0', low: '#e8ddd0', ridgeC: '#9fb0bf' },
    { ...DAY, ridge: 'hill', ridgeC: '#8fb7a0', low: '#d6ecec' },
    { ...DAY, ridge: 'hill', ridgeC: '#93bd97', low: '#dff0e0' },
    { ...DAY, ridge: 'hill', ridgeC: '#6f9a8c', top: '#5b93c4', low: '#d9dfd6' },
    { ...DAY, top: '#4b5fa8', low: '#ffb073', sun: '#ffc58a', sunI: 0.68, amb: 0.58, ridge: null, disc: 'sun' },
    { ...DAY, top: '#0b1230', low: '#33416e', sun: '#b9c8ff', sunI: 0.36, amb: 0.56, ridge: 'city', ridgeC: '#1b2547', stars: 0.8, disc: 'moon', beam: 1 },
    { ...DAY, top: '#e58a5a', low: '#ffe3b8', sun: '#ffe0ae', sunI: 0.66, amb: 0.56, ridge: 'hill', ridgeC: '#b98d6c' },
    { ...DAY, top: '#05071a', low: '#1a2150', sun: '#e8efff', sunI: 0.62, amb: 0.5, ridge: 'hill', ridgeC: '#3a4168', stars: 1, disc: 'earth', beam: 0.6 },
    { ...DAY, top: '#090a2a', low: '#3b2f7d', sun: '#d9d2ff', sunI: 0.45, amb: 0.68, ridge: null, stars: 1, disc: 'galaxy', beam: 0.8 },
    { ...DAY, top: '#ff9fb0', low: '#ffe9d2', sun: '#fff0dc', sunI: 0.6, amb: 0.64, ridge: 'city', ridgeC: '#e3b9b0' },
  ].map(l => ({ ...l, top: color(l.top), low: color(l.low), sun: color(l.sun), ridgeC: color(l.ridgeC) }));
  const lookAt = d => (d >= GOAL_D - 40 ? LOOKS.length - 1 : stageAt(d));

  const hemi = new THREE.HemisphereLight('#ffffff', '#b9b3a6', 0.6);
  const sun = new THREE.DirectionalLight('#ffffff', 0.6);
  sun.castShadow = true;
  // 影の絵は、しばらく進むまで使い回す（updateShadows）。動く物の影は flatShadow で別に描く
  renderer.shadowMap.autoUpdate = false;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -330, right: 330, top: 600, bottom: -260, near: 50, far: 1200 });
  sun.shadow.bias = -0.0016;
  scene.add(hemi, sun, sun.target);
  scene.fog = new THREE.Fog('#ffffff', 750, FAR - 120);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(4200, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 low; varying float h; void main(){ gl_FragColor = vec4(mix(low, top, smoothstep(0.0, 0.42, h)), 1.0); }',
    }));
  sky.renderOrder = 5;     // 空は最後に描く。町に隠れるところを塗らずに済む
  const backdrop = new THREE.Group();   // いつもカメラについてくる遠景
  backdrop.add(sky);
  scene.add(backdrop);

  // 星（天の川では橋の下にも見える）
  const starMat = new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
  {
    const p = [];
    for (let i = 0; i < 1500; i++) {
      const a = hash(i) * Math.PI * 2, y = hash(i + 5000) * 1.5 - 0.75, r = Math.sqrt(1 - y * y);
      p.push(Math.cos(a) * r * 3900, y * 3900, Math.sin(a) * r * 3900);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    const stars = new THREE.Points(g, starMat);
    stars.renderOrder = -9;
    backdrop.add(stars);
  }

  function canvasTexture(w, h, draw) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(cv);
    t.anisotropy = 4;
    return t;
  }

  // 遠くの街・山の影
  const ridges = {};
  for (const kind of ['city', 'hill']) {
    const s = new THREE.Shape();
    s.moveTo(-3600, -900);
    let x = -3600;
    for (let i = 0; x < 3600; i++) {
      const h = hash(i * 3.7 + (kind === 'city' ? 1 : 77));
      if (kind === 'city') { const w = 60 + h * 90, y = 60 + hash(i + 40) * 210; s.lineTo(x, y); s.lineTo(x + w, y); x += w; }
      else { const w = 260 + h * 300; s.lineTo(x + w * 0.5, 120 + hash(i + 9) * 260); s.lineTo(x + w, 60 + hash(i + 19) * 60); x += w; }
    }
    s.lineTo(3600, -900);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ fog: false, transparent: true, depthWrite: false }));
    m.position.set(0, -40, -3300);
    m.renderOrder = -7;
    backdrop.add(m);
    ridges[kind] = m;
  }

  // 空に浮かぶもの
  const discs = {};
  function addDisc(name, size, x, y, w, h, draw) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size * h / w),
      new THREE.MeshBasicMaterial({ map: canvasTexture(w, h, draw), transparent: true, fog: false, depthWrite: false }));
    m.position.set(x, y, -3500);
    m.renderOrder = -8;
    backdrop.add(m);
    discs[name] = m;
  }
  const glow = (c, x, y, r0, r1, a, b) => {
    const g = c.createRadialGradient(x, y, r0, x, y, r1);
    g.addColorStop(0, a); g.addColorStop(1, b);
    c.fillStyle = g; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
  };
  addDisc('sun', 1500, 420, 190, 256, 256, c => {
    glow(c, 128, 128, 30, 128, 'rgba(255,240,190,.9)', 'rgba(255,170,90,0)');
    c.fillStyle = '#fff6d8'; c.beginPath(); c.arc(128, 128, 40, 0, 7); c.fill();
  });
  addDisc('moon', 900, 520, 620, 256, 256, c => {
    glow(c, 128, 128, 50, 128, 'rgba(220,230,255,.5)', 'rgba(220,230,255,0)');
    c.fillStyle = '#fdf7df'; c.beginPath(); c.arc(128, 128, 62, 0, 7); c.fill();
    c.fillStyle = 'rgba(190,185,160,.45)';
    for (const [x, y, r] of [[108, 112, 13], [146, 138, 17], [122, 158, 9], [150, 100, 8]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  });
  addDisc('earth', 1150, 480, 560, 512, 512, c => {
    glow(c, 256, 256, 150, 256, 'rgba(120,190,255,.6)', 'rgba(120,190,255,0)');
    c.save(); c.beginPath(); c.arc(256, 256, 160, 0, 7); c.clip();
    c.fillStyle = '#2f7fd6'; c.fillRect(0, 0, 512, 512);
    c.fillStyle = '#4fae62';
    for (const [x, y, a, b, r] of [[210, 190, 70, 42, .4], [300, 270, 52, 74, -.3], [190, 330, 40, 26, .2], [350, 180, 30, 20, .8]]) { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.82)';
    for (const [x, y, a, b] of [[250, 140, 90, 12], [180, 250, 66, 10], [330, 340, 80, 13], [270, 225, 40, 7]]) { c.beginPath(); c.ellipse(x, y, a, b, -.15, 0, 7); c.fill(); }
    const g = c.createLinearGradient(120, 140, 400, 400);
    g.addColorStop(.45, 'rgba(0,0,20,0)'); g.addColorStop(1, 'rgba(0,0,20,.7)');
    c.fillStyle = g; c.fillRect(0, 0, 512, 512); c.restore();
  });
  addDisc('galaxy', 4600, 0, 760, 1024, 512, c => {
    c.translate(512, 256); c.rotate(-0.28);
    for (let i = 0; i < 260; i++) {
      const x = (hash(i) - .5) * 1100, y = (hash(i + 300) + hash(i + 600) - 1) * 130, r = 20 + hash(i + 900) * 70;
      const g = c.createRadialGradient(x, y, 0, x, y, r), k = ['190,170,255', '255,190,230', '150,200,255'][i % 3];
      g.addColorStop(0, `rgba(${k},.10)`); g.addColorStop(1, `rgba(${k},0)`);
      c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
    }
    c.fillStyle = '#fff';
    for (let i = 0; i < 700; i++) { c.globalAlpha = hash(i + 7) * .9; c.fillRect((hash(i + 50) - .5) * 1100, (hash(i + 70) + hash(i + 90) - 1) * 150, 1.6, 1.6); }
  });

  // ---------- 形を組み立てる道具 ----------
  // 四角や円すいを 1 つの形にまとめていく。色は頂点に持たせる
  class Shape3 {
    constructor(origin) { this.o = origin; this.p = []; this.n = []; this.c = []; }
    tri(a, b, c, col) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      const l = Math.hypot(x, y, z) || 1;
      x /= l; y /= l; z /= l;
      for (const q of [a, b, c]) { this.p.push(q[0], q[1], q[2]); this.n.push(x, y, z); this.c.push(col.r, col.g, col.b); }
    }
    quad(a, b, c, d, col) { this.tri(a, b, c, col); this.tri(a, c, d, col); }
    at(x, y, d) { return [x - W / 2, y, -(d - this.o)]; }
    // 上に行くほど細くなる箱（taper = 1 でまっすぐ）。x, d は真ん中
    box(x, y, d, w, h, l, col, top = col, taper = 1) {
      const c = color(col), t = color(top), a = w / 2, b = l / 2, a2 = a * taper, b2 = b * taper, y2 = y + h;
      const P = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([i, j]) => this.at(x + i, y, d + j));
      const Q = [[-a2, -b2], [a2, -b2], [a2, b2], [-a2, b2]].map(([i, j]) => this.at(x + i, y2, d + j));
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(P[i], P[j], Q[j], Q[i], c); }
      this.quad(Q[0], Q[1], Q[2], Q[3], t);
    }
    // 円柱・円すい
    cyl(x, y, d, r0, r1, h, col, n = 8, top = col) {
      const c = color(col), t = color(top), y2 = y + h, tip = this.at(x, y2, d);
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2;
        const f = (r, k, yy) => this.at(x + Math.cos(k) * r, yy, d + Math.sin(k) * r);
        if (r1 > 0) { this.quad(f(r0, a, y), f(r0, b, y), f(r1, b, y2), f(r1, a, y2), c); this.tri(tip, f(r1, a, y2), f(r1, b, y2), t); }
        else this.tri(f(r0, a, y), f(r0, b, y), tip, c);
      }
    }
    ball(x, y, d, r, col, sq = 1) {
      const c = color(col), N = 7, M = 4;
      const f = (i, j) => { const a = i / N * Math.PI * 2, b = j / M * Math.PI; return this.at(x + Math.cos(a) * Math.sin(b) * r, y + Math.cos(b) * r * sq, d + Math.sin(a) * Math.sin(b) * r); };
      for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
        if (j < M - 1) this.tri(f(i, j), f(i, j + 1), f(i + 1, j + 1), c);
        if (j > 0) this.tri(f(i, j), f(i + 1, j + 1), f(i + 1, j), c);
      }
    }
    // 切妻の屋根
    roof(x, y, d, w, h, l, col) {
      const c = color(col), a = w / 2, b = l / 2;
      const A = this.at(x - a, y, d - b), B = this.at(x + a, y, d - b), C = this.at(x + a, y, d + b), D = this.at(x - a, y, d + b);
      const E = this.at(x, y + h, d - b), F = this.at(x, y + h, d + b);
      this.quad(A, D, F, E, c); this.quad(B, E, F, C, c); this.tri(A, E, B, c); this.tri(C, F, D, c);
    }
    mesh(material, shadow) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
      const m = new THREE.Mesh(g, material);
      m.castShadow = m.receiveShadow = shadow;
      m.position.z = -this.o;
      return m;
    }
  }
  const solid = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const light = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });   // 窓あかりなど、自分で光るもの

  // ---------- 道ばたの部品（作り込んだ家・木・お店など） ----------
  // 同じ部品は、いくつ並べても 1 回でまとめて描く（InstancedMesh）。影は近くの物だけに付ける
  const props = window.createProps ? window.createProps(THREE, scene, baker) : null;
  let placing = null;   // 作りかけのタイルに置く部品
  // 置けたら true。モデルがないときは false を返すので、呼ぶ側が簡単な形で描く
  function put(name, x, y, d, { s = 1, w = s, h = s, l = s, turn = 0 } = {}) {
    if (!props || !props.has(name)) return false;
    // 標識の手前には物を置かない（置いたことにして、簡単な形も出さない）
    for (const q of G.signs) if (d > q.d - 110 && d < q.d + 30) { const e = G.edgeAt(q.d), sx = e.l > W - e.r ? e.l - 40 : e.r + 40; if (Math.abs(x - sx) < 80) return true; }
    placing.push({ name, x: x - W / 2, y, z: -d, w, h, l, turn });
    return true;
  }
  // 大きな 1 点もの（鳥居・ゴールの門など）。同じ形を使い回し、beams の中身だけは近づくと透けて消える
  const bigs = {}, BIG_ORDER = ['torii', 'shrine', 'fountain', 'clock_tower', 'balloon_arch'];
  const bigOf = name => name in bigs ? bigs[name] : (bigs[name] = model(name, ['legs', 'beams']));
  // タイトル画面のうちに 1 つずつ作っておく。全部できたら false
  function prepareBig() { for (const n of BIG_ORDER) if (!(n in bigs)) { bigOf(n); return true; } return false; }
  function putBig(group, name, x, y, d, { w = 1, h = 1, l = 1, turn = 0 } = {}) {
    const g = bigOf(name);
    if (!g) return false;
    g.position.set(0, 0, 0); g.scale.set(1, 1, 1); g.updateMatrixWorld(true);
    const place = new THREE.Matrix4().compose(new THREE.Vector3(x - W / 2, y, -d), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn), new THREE.Vector3(w, h, l));
    g.traverse(o => {
      if (!o.isMesh) return;
      let beam = false;
      for (let q = o; q; q = q.parent) beam = beam || q.name === 'beams';
      const mat = beam ? o.material.clone() : o.material;
      if (beam) mat.transparent = true;
      const m = new THREE.Mesh(o.geometry, mat);
      m.matrixAutoUpdate = false;
      m.matrix.multiplyMatrices(place, o.matrixWorld);
      m.castShadow = o.castShadow;
      m.userData.shared = true;
      if (beam) { m.userData.arch = d; m.userData.clear = o.material.opacity; }
      group.add(m);
    });
    return true;
  }
  // 道のほうを向かせる（正面が +Z のモデルを、左の並びなら右へ、右の並びなら左へ）
  const facing = side => -side * Math.PI / 2;

  // ---------- 道の外の景色 ----------
  const LAND = {
    town: ['#c3ceb0', '#bcc8a8'], road: ['#83b268', '#7cab61'], school: ['#a2cc82', '#9bc67b'], sea: ['#ecd9a4', '#e8d49d'],
    night: ['#2b3754', '#28334f'], izumo: ['#4f7a4a', '#4a7445'], moon: ['#9a9eae', '#9296a6'], plaza: ['#e8dcc2', '#e2d5b9'],
  };
  const WALLS = ['#f4ead8', '#e9d3bd', '#dfe6ea', '#f1dcd0', '#e6e2c9', '#d3dfe0'];
  const ROOFS = ['#c65d4a', '#4b74a8', '#6b8f5a', '#7a5a86', '#d08a43', '#59616e'];
  const at = (list, h) => list[Math.floor(h * 997) % list.length];

  function tree(S, x, y, d, h, kind) {
    if (kind === 'cedar') {
      S.cyl(x, y, d, 3, 2.4, h * 0.3, '#6b4a34', 5);
      S.cyl(x, y + h * 0.2, d, h * 0.24, 0, h * 0.5, '#2f6b3c', 7);
      S.cyl(x, y + h * 0.48, d, h * 0.18, 0, h * 0.52, '#3b7d48', 7);
    } else {
      const c = kind === 'cherry' ? ['#ffb7cd', '#ffc9da'] : ['#4f9a45', '#66b057'];
      S.cyl(x, y, d, 3, 2.2, h * 0.45, '#7a553a', 5);
      S.ball(x, y + h * 0.66, d, h * 0.32, c[0], 0.9);
      S.ball(x + h * 0.14, y + h * 0.84, d - h * 0.08, h * 0.2, c[1], 0.9);
    }
  }
  function house(S, x, y, d, h, r) {
    const w = 46 + r * 26, l = 44 + hash(r * 91) * 20;
    S.box(x, y, d, w, h, l, at(WALLS, r));
    S.roof(x, y + h, d, w + 8, h * 0.5, l + 8, at(ROOFS, hash(r * 13)));
    for (const i of [-1, 1]) {
      S.box(x + i * w * 0.24, y + h * 0.42, d - l / 2 - 0.4, 9, 10, 1, '#5f8fae');
      S.box(x + i * (w / 2 + 0.4), y + h * 0.42, d, 1, 10, 12, '#5f8fae');
    }
  }
  function building(S, L, x, y, d, h, r, night) {
    const w = 52 + r * 36, l = 52 + hash(r * 7) * 24;
    S.box(x, y, d, w, h, l, night ? at(['#33406a', '#3a4878', '#2d3860'], r) : at(['#c9ced3', '#d8cbb8', '#b8c6cf', '#cbbfc4'], r));
    S.box(x, y + h, d, w * 0.5, 7, l * 0.4, night ? '#222c4c' : '#9aa3aa');
    const side = x < W / 2 ? 1 : -1;
    for (let i = 0, fy = y + 10; fy < y + h - 10; fy += 15, i++) {
      for (let k = -1; k <= 1; k++) {
        const on = hash(r * 50 + i * 3 + k) < 0.6, c = night ? (on ? at(['#ffd98a', '#fff1c0', '#ffc36b'], hash(i + r + k)) : '#1f294a') : '#7fa3b8';
        (night && on ? L : S).box(x + k * w * 0.29, fy, d - l / 2 - 0.5, w * 0.17, 8, 1, c);
        (night && on ? L : S).box(x + side * (w / 2 + 0.5), fy, d + k * l * 0.29, 1, 8, l * 0.17, c);
      }
    }
  }
  function shop(S, x, y, d, r) {
    const side = x < W / 2 ? 1 : -1, w = 54, l = 56;
    S.box(x, y, d, w, 46, l, at(WALLS, r));
    S.box(x, y + 46, d, w + 4, 5, l + 4, '#8d8f94');
    // しましまのひさしと看板
    for (let k = 0; k < 6; k++) S.box(x + side * (w / 2 + 6), y + 23, d - l / 2 + (k + 0.5) * l / 6, 13, 3, l / 6, k % 2 ? '#fff7ea' : at(['#e4574b', '#3f9d6b', '#e39a2d', '#3e7fc4'], hash(r * 5)));
    S.box(x + side * (w / 2 + 1), y + 32, d, 2, 10, l * 0.8, at(['#e4574b', '#2f6db0', '#f0b429'], hash(r * 3)));
    S.box(x + side * (w / 2 + 0.6), y + 1, d, 1, 20, l * 0.7, '#6f8fa3');
  }
  function lamp(S, L, x, y, d, lit) {
    const side = x < W / 2 ? 1 : -1;
    S.cyl(x, y, d, 1.6, 1.2, 62, '#69717b', 5);
    S.box(x + side * 7, y + 61, d, 16, 2, 2.4, '#69717b');
    (lit ? L : S).box(x + side * 14, y + 58, d, 8, 3, 5, lit ? '#fff0b0' : '#eef0ea');
  }
  function stoneLantern(S, L, x, y, d) {
    S.box(x, y, d, 14, 4, 14, '#a9a497');
    S.box(x, y + 4, d, 6, 12, 6, '#b7b2a6');
    S.box(x, y + 16, d, 12, 2, 12, '#a9a497');
    L.box(x, y + 18, d, 8, 7, 8, '#ffc46b');
    S.box(x, y + 25, d, 17, 6, 17, '#8f8a7e', '#8f8a7e', 0.25);
  }
  // 道をまたぐ横木。くぐるときに車と道を隠さないよう、近づいたら透かして消す
  function arch(group, d, draw) {
    const A = new Shape3(d);
    draw(A);
    const m = A.mesh(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, forceSinglePass: true }), false);
    m.castShadow = true;
    m.userData.arch = d;
    group.add(m);
  }
  function torii(S, group, d) {
    const e = G.edgeAt(d), a = e.l - 26, b = e.r + 26, m = (a + b) / 2, w = b - a, red = '#d8452e';
    if (putBig(group, 'torii', m, LAND_H, d, { w: w / 200 })) return;
    for (const x of [a, b]) { S.cyl(x, LAND_H, d, 7, 5.5, 112, red, 9); S.cyl(x, LAND_H, d, 9, 8.5, 9, '#33302e', 9); }
    arch(group, d, A => {
      A.box(m, 92, d, w + 14, 7, 7, red);
      A.box(m, 114, d, w + 44, 8, 10, red);
      A.box(m, 122, d, w + 56, 5, 13, '#2f2c2b');
    });
  }
  function magpie(S, x, y, d, side) {
    S.ball(x, y + 5, d, 5, '#20222e', 0.8);
    S.ball(x, y + 3.4, d - 1, 4.2, '#f6f4ff', 0.7);
    S.ball(x - side * 0.6, y + 10, d + 4, 3.1, '#20222e');
    S.box(x, y + 5, d - 9, 2.4, 1.4, 10, '#2b3566');
    S.box(x - side * 0.6, y + 9.4, d + 8, 1.4, 1.4, 4, '#e7b14a');
  }

  // 部品の名前と、もとの高さ
  const TREES = { tree: ['tree_round', 44], ginkgo: ['tree_ginkgo', 50], cedar: ['tree_cedar', 90], cherry: ['tree_cherry', 54] };
  const HOUSES = ['house_a', 'house_b', 'house_c', 'house_d'], SHOPS = ['shop_bakery', 'shop_green', 'shop_fish', 'shop_ramen', 'shop_cafe'];
  const TALL = { bldg_office: 130, bldg_glass: 170, bldg_hotel: 150, bldg_dept: 110, night_tower: 170, night_apartment: 110, night_neon: 90 };
  // コースに出てくる順。タイトル画面のあいだに、この順で作っておく
  const PROP_ORDER = ['bldg_hotel', 'bldg_office', 'tree_round', 'hedge', 'bench', ...HOUSES, 'pole', 'postbox', 'lamp', 'tree_ginkgo', 'cone', 'flowerbed', ...SHOPS, 'vending', 'bldg_glass', 'bldg_dept', 'busstop',
    'guardrail', 'streetsign', 'tree_cedar', 'tree_palm', 'umbrella', 'beach_house', 'surfboard', 'beach_ball', 'yacht', 'lighthouse', 'night_apartment', 'night_neon', 'night_tower', 'lamp_night', 'night_tokyo',
    'lantern', 'komainu', 'moon_crater', 'moon_rock_a', 'moon_rock_b', 'moon_crystal', 'moon_rabbit', 'moon_palace', 'magpie', 'bridge_lamp', 'star_lantern', 'tree_cherry'];
  function* scenery(S, L, group, d0, d1) {
    // 48px ごとに、左右へ手前から奥へ並べる
    for (let k = Math.ceil(d0 / 48); k * 48 < d1; k++) {
      const d = k * 48;
      if (d < -200) continue;
      const goal = d >= GOAL_D - 40, i = stageAt(d), key = goal ? 'plaza' : STAGES[i].style, y = LAND_H;
      const e = G.edgeAt(d);
      // この先で道がこちらへ寄ってきても、背の高い物が道を隠さない位置
      let l = e.l, r = e.r;
      for (let q = d; q <= d + CLEAR; q += 40) { const f = G.edgeAt(q); l = Math.min(l, f.l); r = Math.max(r, f.r); }
      for (const side of [-1, 1]) {
        const h = n => hash(k * 7.3 + side * 1.9 + n * 31.7);
        const near = side < 0 ? e.l - 11 : e.r + 11, tall = side < 0 ? l - 11 : r + 11;
        const X = (from, off) => from + side * off;
        const T = facing(side), pick = (list, n) => list[Math.floor(h(n) * 997) % list.length];
        // 木・街灯：モデルがあればそれを、なければ簡単な形を置く
        const Tree = (x, dd, size, kind) => put(TREES[kind][0], x, y, dd, { s: size / TREES[kind][1], turn: h(77) * 6.28 }) || tree(S, x, y, dd, size, kind);
        const Lamp = lit => put(lit ? 'lamp_night' : 'lamp', X(near, 9), y, d, { turn: T }) || lamp(S, L, X(near, 9), y, d, lit);
        const Bldg = (x, size, n, list) => { const m = pick(list, n); return put(m, x, y, d, { s: 1.05, h: size / (TALL[m] || 120), turn: T }) || building(S, L, x, y, d, size, h(n), key === 'night'); };
        if (key === 'town') {
          if (i === 0) {
            if (k % 3 === 0) Bldg(X(tall, 90 + h(1) * 30), 90 + h(2) * 50, 3, ['bldg_hotel', 'bldg_office']);
            if (k % 3 === 1) Tree(X(tall, 26), d, 44, 'tree');
            if (k % 3 === 2) put('hedge', X(near, 12), y, d);
            if (k % 6 === 2) put('bench', X(near, 26), y, d, { turn: T });
          } else if (i === 3) {
            if (k % 2 === 0) put(pick(SHOPS, 1), X(tall, 44), y, d, { s: 1.4, turn: T }) || shop(S, X(tall, 42), y, d, h(1));
            else if (h(12) < 0.4) put(pick(['vending', 'postbox', 'pole'], 13), X(near, 10), y, d, { turn: T });
            if (k % 4 === 1) Lamp(false);
            if (k % 3 === 0) Bldg(X(tall, 150 + h(4) * 40), 100 + h(5) * 60, 6, ['bldg_hotel', 'bldg_office']);
          } else if (i === 4) {
            if (k % 2 === 0) Bldg(X(tall, 62 + h(1) * 16), 100 + h(2) * 90, 3, ['bldg_office', 'bldg_glass', 'bldg_hotel', 'bldg_dept']);
            if (k % 2 === 1) { if (h(4) < 0.6) Tree(X(near, 14), d, 38, 'ginkgo'); else if (h(4) < 0.8) put('busstop', X(near, 18), y, d, { turn: T }); else Lamp(false); }
            if (k % 3 === 0) Bldg(X(tall, 190 + h(7) * 60), 150 + h(8) * 110, 9, ['bldg_glass', 'bldg_office']);
          } else {
            if (k % 2 === 0) put(pick(HOUSES, 3), X(tall, 48 + h(1) * 12), y, d, { s: 1.1 + h(2) * 0.15, turn: T }) || house(S, X(tall, 48 + h(1) * 16), y, d, 30 + h(2) * 14, h(3));
            else if (h(4) < 0.6) Tree(X(tall, 26 + h(5) * 30), d, 38 + h(6) * 16, 'tree');
            else if (h(4) < 0.8) put('pole', X(near, 10), y, d, { turn: T });
            if (k % 3 === 0) put(pick(HOUSES, 9), X(tall, 150 + h(7) * 50), y, d, { s: 1.2 + h(8) * 0.2, turn: T }) || house(S, X(tall, 150 + h(7) * 50), y, d, 34 + h(8) * 20, h(9));
            if (k % 5 === 2) Lamp(false);
            if (h(10) < 0.5 && !put('hedge', X(near, 10), y, d)) S.box(X(near, 10), y, d, 9, 9, 40, '#6aa257', '#7ab566');
            else if (h(10) > 0.95) put('postbox', X(near, 10), y, d, { turn: T });
          }
        } else if (key === 'road' || key === 'school') {
          const mount = i === 7;
          for (let n = 0; n < (mount ? 3 : 2); n++) if (h(n) < 0.7) Tree(X(tall, 26 + n * 60 + h(n + 5) * 40), d + h(n + 9) * 30, 42 + h(n + 2) * 34, mount ? 'cedar' : h(n + 4) < 0.3 ? 'ginkgo' : 'tree');
          if (mount && k % 4 === 0) S.cyl(X(tall, 330 + h(3) * 90), y - 10, d, 170, 0, 190 + h(4) * 90, '#5d8a57', 6);
          if (key === 'road' && !put('guardrail', X(near, 7), y, d + 24, { turn: side > 0 ? Math.PI : 0 })) { S.box(X(near, 7), y, d, 2.4, 13, 2.4, '#e9ecef'); S.box(X(near, 7), y + 9, d + 24, 2, 5, 48, '#f6f7f8'); }
          if (key === 'road' && k % 12 === 5 && side < 0) put('streetsign', X(near, 20), y, d);
          if (key === 'school' && k % 2 === 0 && !put('cone', X(near, 10), y, d)) { S.cyl(X(near, 10), y, d, 5, 1.2, 15, '#f07a2b', 7, '#fff'); S.cyl(X(near, 10), y + 6, d, 3.7, 2.9, 3, '#ffffff', 7); }
          if (key === 'school' && k % 4 === 1) put('flowerbed', X(near, 12), y, d);
        } else if (key === 'sea') {
          if (side > 0) {
            if (k % 3 === 0) { // ヤシの木
              const x = X(tall, 34 + h(1) * 40);
              if (!put('tree_palm', x, y, d, { s: 0.9 + h(6) * 0.25, turn: h(5) * 6.28 })) {
                S.cyl(x, y, d, 4, 2.6, 62, '#a77a4f', 6);
                for (let a = 0; a < 7; a++) { const t = a / 7 * 6.283, p = S.at(x, y + 62, d); S.tri(p, S.at(x + Math.cos(t) * 30, y + 52, d + Math.sin(t) * 30), S.at(x + Math.cos(t + 0.5) * 22, y + 62, d + Math.sin(t + 0.5) * 22), color('#3f9a58')); }
              }
            }
            if (k % 4 === 1) { const x = X(tall, 70 + h(2) * 60); if (!put('umbrella', x, y, d, { turn: h(3) * 6.28 })) { S.cyl(x, y, d, 1, 1, 26, '#fff', 5); S.cyl(x, y + 20, d, 24, 0, 11, at(['#ff7a6b', '#4fb0e0', '#ffd15c'], h(3)), 8); } }
            if (k % 12 === 6) put('beach_house', X(tall, 130), y, d, { turn: T });
            if (k % 5 === 2) put(pick(['surfboard', 'beach_ball'], 8), X(near, 30 + h(9) * 20), y, d, { turn: h(4) * 6.28 });
          } else {
            if (k % 6 === 0) { // ヨット
              const x = X(tall, 260 + h(4) * 260);
              if (!put('yacht', x, -5, d, { turn: h(5) * 2 - 1 })) { S.box(x, -4, d, 12, 6, 34, '#ffffff', '#d8a26a'); S.tri(S.at(x, 2, d + 12), S.at(x, 2, d - 14), S.at(x, 58, d + 6), color('#fff8ec')); }
            }
            if (k % 40 === 20) put('lighthouse', X(tall, 210), -5, d);
          }
        } else if (key === 'night') {
          if (k % 2 === 0) Bldg(X(tall, 64 + h(1) * 30), 70 + h(2) * 80, 3, ['night_apartment', 'night_neon', 'night_tower']);
          if (k % 3 === 0) Bldg(X(tall, 200 + h(4) * 90), 130 + h(5) * 130, 6, ['night_tower', 'night_apartment']);
          if (k % 40 === 17 && side > 0) put('night_tokyo', X(tall, 330), y, d);
          if (k % 4 === 1) Lamp(true);
        } else if (key === 'izumo') {
          for (let n = 0; n < 3; n++) if (h(n) < 0.85) Tree(X(tall, 34 + n * 52 + h(n + 5) * 26), d + h(n + 9) * 30, 76 + h(n + 2) * 44, 'cedar');
          if (k % 3 === 0) put('lantern', X(near, 13), y, d, { turn: T }) || stoneLantern(S, L, X(near, 13), y, d);
          if (k % 14 === 7) put('komainu', X(near, 24), y, d, { turn: T * 0.6 });
        } else if (key === 'moon') {
          if (h(1) < 0.6 && !put('moon_crater', X(near, 62 + h(2) * 120), y, d, { s: 0.6 + h(3) * 0.7, turn: h(8) * 6.28 })) S.cyl(X(near, 40 + h(2) * 120), y - 3, d, 20 + h(3) * 26, 15 + h(3) * 20, 7, '#8b8fa0', 10, '#71758a');
          if (h(4) < 0.35 && !put(pick(['moon_rock_a', 'moon_rock_b', 'moon_crystal'], 6), X(tall, 60 + h(5) * 170), y, d, { s: 0.8 + h(7) * 0.7, turn: h(9) * 6.28 })) S.box(X(tall, 70 + h(5) * 190), y, d, 24 + h(6) * 26, 22 + h(7) * 34, 24, '#b4b9c9', '#c6cbd9', 0.55);
          if (k % 26 === 13) put('moon_palace', X(tall, 170), y, d, { s: 1.3, turn: T * 0.55 });
          if (k % 9 === 0 && !put('moon_rabbit', X(near, 28), y, d, { turn: T * 0.6 })) { // うさぎ
            const x = X(near, 26);
            S.ball(x, y + 8, d, 8, '#ffffff', 0.9); S.ball(x, y + 19, d - 3, 5.5, '#ffffff');
            for (const q of [-2.4, 2.4]) S.box(x + q, y + 23, d - 3, 2.2, 11, 2, '#ffffff', '#ffc2d2');
          }
        } else if (key === 'plaza') {
          if (k % 2 === 0) Tree(X(near, 30), d, 58, 'cherry');
          if (k % 3 === 0) Bldg(X(near, 150), 100 + h(1) * 60, 2, ['bldg_hotel', 'bldg_office']);
          if (k % 4 === 1 && !put('bench', X(near, 14), y, d, { turn: T })) S.box(X(near, 12), y, d, 10, 7, 30, '#a8734a', '#c08a5c');
          if (k % 4 === 3) put('flowerbed', X(near, 12), y, d);
        }
      }
      if (key === 'izumo' && k % 24 === 12) { const f = r + 11 + 190; putBig(group, 'shrine', f, y, d, { turn: -0.7 }); }
      if (key === 'izumo' && k % 11 === 0 && d - stageStart[i] > 60) torii(S, group, d);
      yield;
    }
  }

  // ---------- 道と縁石 ----------
  // 縁石ブロック。上が見えやすいように、背は低く、まわりより明るくする
  function block(S, L, o) {
    const st = STYLES[G.styleKeyAt(o.kind === 'rect' ? o.d0 : o.cd - o.rad)];
    if (o.kind === 'circle') {
      S.cyl(o.cx, 0, o.cd, o.rad, o.rad - 1.5, CURB_H, st.curb, 28);
      S.cyl(o.cx, CURB_H, o.cd, o.rad - 7, o.rad - 8, 2.5, '#5f9f47', 24, '#74b659');
      for (let i = 0; i < 8; i++) S.ball(o.cx + Math.cos(i * 0.785) * (o.rad - 14), 13, o.cd + Math.sin(i * 0.785) * (o.rad - 14), 3.4, i % 2 ? '#ff8fb1' : '#ffd34d');
      S.cyl(o.cx, 11, o.cd, 7, 6, 6, '#d8d8d0', 10, '#8fd0ea');
      return;
    }
    const x = (o.x0 + o.x1) / 2, d = (o.d0 + o.d1) / 2, w = o.x1 - o.x0, l = o.d1 - o.d0;
    const bars = (y, h, c1, c2, size) => {
      const n = Math.max(1, Math.round(w / size));
      for (let i = 0; i < n; i++) S.box(o.x0 + (i + 0.5) * w / n, y, d, w / n, h, l, i % 2 ? c2 : c1);
    };
    switch (o.look) {
      case 'stop':
        S.box(x, 0, d, w, 9, l, '#e4dfd2', '#efeadd', 0.94);
        S.box(x, 9, d, Math.max(2, w - 8), 0.8, 5, '#f0c02c');
        break;
      case 'hurdle': {   // とびこえ縁石。黄色と黒のしましまと、手前の路面の矢印で「跳ぶところ」だと伝える
        bars(0, 9, '#ffd23f', '#26282e', 13);
        const c = color('#ffd23f');
        for (const q of [40, 78, 116]) for (const k of [-1, 1]) {
          const y = 0.6, y0 = o.d0 - q;
          S.quad(S.at(x, y, y0 + 20), S.at(x, y, y0 + 9), S.at(x + k * 24, y, y0 - 11), S.at(x + k * 24, y, y0), c);
        }
        break;
      }
      case 'lantern': stoneLantern(S, L, x, 0, d); S.box(x, 0, d, w, 6, l, '#c4beb0'); break;
      case 'barrier': bars(6, 12, '#ffffff', '#e0392f', 9); S.box(x, 0, d, w, 6, l, '#8b2a22'); break;
      case 'slalom': bars(0, 11, st.curb, st.stripe || '#d8433a', 12); break;
      case 'moon':
        L.box(x, 1, d, w + 6, 1.4, l + 6, '#8fb4ff');
        S.box(x, 3, d, w, 11, l, '#dfe6f7', '#ffffff', 0.95);
        break;
      default: {
        S.box(x, 0, d, w, CURB_H + 1, l, st.curb);
        if (w > 14 && l > 14) S.box(x, CURB_H + 1, d, w - 9, 1.6, l - 9, o.look === 'notch' ? st.out : '#63a64b');
        if (o.look === 'island') for (let q = o.d0 + 16; q < o.d1 - 8; q += 26) S.ball(x, 14, q, Math.min(8, w * 0.28), '#4f9440', 0.8);
      }
    }
  }

  function roadName(group, i) {
    const name = STAGES[i].name, st = STYLES[STAGES[i].style];
    for (let k = 0; k < name.length; k++) {
      const d = stageStart[i] + (i ? 40 : 130) + (name.length - 1 - k) * 94, e = G.edgeAt(d);
      const t = canvasTexture(64, 64, c => {
        c.fillStyle = st.paint; c.font = '900 56px "Hiragino Sans", "Noto Sans JP", sans-serif';
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name[k], 32, 35);
      });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(34, 92), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
      m.rotation.x = -Math.PI / 2;
      m.position.set((e.l + e.r) / 2 - W / 2, 0.5, -d);
      m.renderOrder = 1;
      group.add(m);
    }
  }

  // yield のところで区切って、何コマかに分けて作れるようにしてある
  function* buildTile(k) {
    const d0 = k * TILE, d1 = d0 + TILE;
    const S = new Shape3(d0), L = new Shape3(d0), group = new THREE.Group();
    placing = group.userData.props = [];
    // 縁石のしましま（12px ごと）と、道の曲がり角・ステージの境目で区切る
    const cuts = new Set([d0, d1, ...[...stageStart, GOAL_D - 40].filter(d => d > d0 && d < d1)]);
    for (let d = d0; d < d1; d += 12) cuts.add(d);
    for (const p of G.pts) if (p.d > d0 && p.d < d1) cuts.add(p.d);
    const ds = [...cuts].sort((a, b) => a - b);
    const cols = {};
    const cc = c => cols[c] || (cols[c] = color(c));
    for (let i = 0; i + 1 < ds.length; i++) {
      if (i % 8 === 7) yield;
      const a = ds[i], b = ds[i + 1], m = (a + b) / 2;
      if (b - a < 0.01) continue;
      const key = G.styleKeyAt(m), st = STYLES[key], A = G.edgeAt(a), B = G.edgeAt(b);
      const quad = (xa, ya, xa2, ya2, xb, yb, xb2, yb2, c) => S.quad(S.at(xa, ya, a), S.at(xa2, ya2, a), S.at(xb2, yb2, b), S.at(xb, yb, b), cc(c));
      const band = Math.floor(m / 12);
      quad(A.l, 0, A.r, 0, B.l, 0, B.r, 0, st.road);
      const curb = st.stripe && band % 2 ? st.stripe : st.curb;
      const sky2 = key === 'milky';
      for (const s of [-1, 1]) {
        const p = s < 0 ? A.l : A.r, q = s < 0 ? B.l : B.r;
        const f = (off0, y0, off1, y1, c) => quad(p + s * off0, y0, p + s * off1, y1, q + s * off0, y0, q + s * off1, y1, c);
        f(-3, 0, -1.5, CURB_H, curb);                    // 縁石の内側の面
        f(-1.5, CURB_H, 11, CURB_H, curb);               // 上の面
        f(11, CURB_H, 11, sky2 ? -16 : 0, st.curbDark);  // 外側の面
        if (sky2) continue;                              // 天の川は、道の外に地面がない
        const land = LAND[key][Math.floor(m / 48) % 2 ? 1 : 0];
        if (key === 'sea' && s < 0) {
          f(11, LAND_H, 60, LAND_H, land);
          f(60, LAND_H, 78, -5, '#dcc48c');
          f(78, -5, 90, -5.5, '#e9f7fb');
          f(90, -5.5, 1700, -6, Math.floor(m / 24) % 2 ? '#3a8fc9' : '#3f96cf');
        } else f(11, LAND_H, 1700, LAND_H, land);
      }
      // 路面の白い点線。流れて見えるので速さが伝わる
      if (key !== 'plaza' && band % 6 < 3 && A.r - A.l > 104 && B.r - B.l > 104) {
        const s = stageStart[stageAt(m)], named = m - s < 60 + STAGES[stageAt(m)].name.length * 94;
        const hit = G.islands.some(o => (o.kind === 'rect' ? o.d0 - 30 < m && o.d1 + 30 > m : Math.abs(o.cd - m) < o.rad + 30));
        if (!named && !hit) quad((A.l + A.r) / 2 - 1.6, 0.4, (A.l + A.r) / 2 + 1.6, 0.4, (B.l + B.r) / 2 - 1.6, 0.4, (B.l + B.r) / 2 + 1.6, 0.4, st.paint3d);
      }
    }
    yield;
    // 路面のつぶ
    const bits = [];
    for (let d = d0; d < d1; d += 14) {
      const e = G.edgeAt(d), key = G.styleKeyAt(d);
      for (let j = 0; j < 2; j++) bits.push([e.l + 8 + hash(d * 3 + j) * (e.r - e.l - 16), d + hash(d + j * 9) * 14, key]);
    }
    for (const [x, d, key] of bits) (key === 'milky' ? L : S).quad(S.at(x, 0.3, d), S.at(x + 2, 0.3, d), S.at(x + 2, 0.3, d + 5), S.at(x, 0.3, d + 5), cc(key === 'milky' ? '#cfd0ff' : STYLES[key].bit3d));
    // 天の川：橋の灯りと、まわりに浮かぶランタン
    for (let d = Math.ceil(d0 / 180) * 180; d < d1; d += 180) if (G.styleKeyAt(d) === 'milky') {
      const e = G.edgeAt(d + 20);
      for (const k of [-1, 1]) {
        put('bridge_lamp', (k < 0 ? e.l : e.r) + k * 6, CURB_H, d + 20);
        for (let j = 0; j < 2; j++) { const q = n => hash(d + k * 31 + j * 57 + n); put('star_lantern', (k < 0 ? e.l : e.r) + k * (60 + q(1) * 230), -20 + q(2) * 95, d + q(3) * 150, { s: 1 + q(4) * 0.9, turn: q(5) * 6.28 }); }
      }
    }
    // 橋のふちに、かささぎが並ぶ
    for (let d = Math.ceil(d0 / 36) * 36; d < d1; d += 36) if (G.styleKeyAt(d) === 'milky') { const e = G.edgeAt(d); for (const [x, dd, k] of [[e.l - 6, d, -1], [e.r + 6, d + 10, 1]]) put('magpie', x, CURB_H, dd, { turn: k < 0 ? 0.6 : -0.6 }) || magpie(S, x, CURB_H, dd, k); }
    yield;
    for (const o of G.islands) { const s = o.kind === 'rect' ? o.d0 : o.cd - o.rad; if (s >= d0 && s < d1) block(S, L, o); }
    for (const s of G.signs) if (s.d >= d0 && s.d < d1) {
      const e = G.edgeAt(s.d), x = e.l > W - e.r ? e.l - 40 : e.r + 40;
      S.cyl(x, LAND_H, s.d, 1.8, 1.8, 38, '#8b939c', 6);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTexture(180, 200, c => { c.scale(3, 3); c.translate(30, 26); G.drawSignFace(c, s); }), fog: false, depthWrite: false }));
      sp.scale.set(60, 66, 1);
      sp.position.set(x - W / 2, LAND_H + 56, -s.d);
      group.add(sp);
    }
    if (d0 <= GOAL_D && GOAL_D < d1) goalLine(S, group);
    if (d0 <= GOAL_D + 400 && GOAL_D + 400 < d1) clockTower(S, L, group);
    yield* scenery(S, L, group, d0, d1);
    stageStart.forEach((s, i) => { if (s >= d0 && s < d1) roadName(group, i); });
    yield;
    const ground = S.mesh(solid, true);
    ground.castShadow = castTiles;
    ground.renderOrder = 1;   // 地面は、上に立つ物のあとに描く
    group.add(ground);
    if (L.p.length) group.add(L.mesh(light, false));
    scene.add(group);
    return group;
  }

  function goalLine(S, group) {
    for (let i = 0; i < 34; i++) for (let j = 0; j < 3; j++) S.box(G.PLAZA_L + 5 + i * 10, 0, GOAL_D + 5 + j * 10, 10, 0.6, 10, (i + j) % 2 ? '#26282e' : '#ffffff');
    // ゴールの門と風船
    if (putBig(group, 'balloon_arch', W / 2, 0, GOAL_D + 15, { w: (G.PLAZA_R - G.PLAZA_L + 8) / 348 })) return;
    for (const x of [G.PLAZA_L - 4, G.PLAZA_R + 4]) {
      S.cyl(x, 0, GOAL_D + 15, 4, 4, 96, '#ff7aa8', 8);
      for (let q = 0; q < 5; q++) S.ball(x + (q % 2 ? 9 : -9), 70 + q * 9, GOAL_D + 15, 9, ['#ffd34d', '#7cc8e8', '#ff8fc8', '#ffffff', '#6ad18a'][q]);
    }
    arch(group, GOAL_D + 15, A => A.box(W / 2, 94, GOAL_D + 15, G.PLAZA_R - G.PLAZA_L + 14, 13, 4, '#ff7aa8'));
  }
  function clockTower(S, L, group) {
    const d = GOAL_D + 400, x = W / 2;
    for (const k of [-1, 1]) putBig(group, 'fountain', x + k * 112, 0, d - 10);
    if (putBig(group, 'clock_tower', x, 0, d)) return;
    S.box(x, 0, d, 78, 9, 78, '#cdbb98', '#ddcdac');
    S.box(x, 9, d, 46, 118, 46, '#c98a5b');
    for (const q of [-1, 1]) for (const r of [-1, 1]) S.box(x + q * 22, 9, d + r * 22, 7, 122, 7, '#f3e3c6');
    S.box(x, 127, d, 56, 8, 56, '#f3e3c6');
    S.box(x, 135, d, 50, 40, 50, '#7e4b2b', '#7e4b2b', 0.08);
    S.box(x, 92, d - 24, 34, 34, 2, '#fff8e6');
    S.box(x, 108, d - 25.6, 2.6, 14, 1, '#333333');
    S.box(x + 5, 107, d - 25.6, 11, 2.6, 1, '#333333');
    S.box(x, 9, d - 23.6, 16, 28, 2, '#6b4328');
  }

  // 路面の点線と粒の色（半透明の色は使えないので、道の色と混ぜておく）
  for (const k of Object.keys(STYLES)) {
    const st = STYLES[k], road = color(st.road);
    const blend = (c, t) => '#' + road.clone().lerp(color(c), t).getHexString();
    st.paint3d = blend(k === 'izumo' ? '#a08a63' : '#ffffff', 0.65);
    st.bit3d = blend(k === 'izumo' || k === 'plaza' ? '#8a7450' : '#ffffff', 0.14);
  }

  // ---------- 車（水色のコンパクトカー。背が高く、ボンネットが短い 5 ドア） ----------
  function makeCar() {
    const g = model('car', ['body', 'tail', 'spin', 'wheelFL', 'wheelFR', 'wheelRL', 'wheelRR']);
    if (g) {
      const wheels = ['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'].map(n => ({ w: g.getObjectByName(n), spin: g.getObjectByName(n).getObjectByName('spin') }));
      return { car: g, body: g.getObjectByName('body'), wheels, tail: g.getObjectByName('tail').material };
    }
    const car = new THREE.Group(), body = new THREE.Group();
    car.add(body);
    const m = (c, extra) => new THREE.MeshPhongMaterial({ color: c, shininess: 24, specular: '#1d262b', ...extra });
    const paint = m('#7cc8e8'), glass = m('#1c2c3a', { shininess: 40, specular: '#16242e' }), dark = new THREE.MeshLambertMaterial({ color: '#22262d' });
    // 横から見た形を、車の幅に押し出す。上に行くほど少しすぼめて丸みを出す
    const slim = y => 1 - Math.max(0, y - 14) * 0.0125;
    function side(points, width, mat, bevel = 0) {
      const s = new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y)));
      const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3, steps: 1 });
      g.translate(0, 0, -(width / 2 - bevel));
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const z = p.getX(i), y = p.getY(i), x = p.getZ(i); p.setXYZ(i, x * slim(y), y, -z); }
      g.computeVertexNormals();
      const mesh = new THREE.Mesh(g, mat);
      mesh.castShadow = true;
      body.add(mesh);
      return mesh;
    }
    // 前が +。ボンネットからフロントガラス、屋根までが 1 本の線でつながる形
    side([[-23.5, 6], [23.5, 6], [24, 10], [22.5, 14], [15, 17], [4.5, 25.4], [-2, 27], [-15, 26.4], [-22, 19], [-23.8, 13]], 29, paint, 2);
    side([[12.6, 18], [4.2, 24.6], [-1.6, 25.8], [-14, 25.2], [-18.6, 18.4]], 29.9, glass);                       // 横の窓
    for (const [z, w] of [[-1.2, 1.7], [-12.2, 2.2]]) side([[z, 17.6], [z + w, 17.6], [z + w, 26.4], [z, 26.4]], 30.3, paint);   // 窓の柱
    side([[15.4, 17.7], [5.2, 25.9], [4, 25.2], [14.2, 16.8]], 23.5, glass);                                        // フロントガラス
    side([[-16, 26.2], [-22.5, 19.4], [-21.4, 18.8], [-15.2, 25.2]], 22.5, glass);                                // リアガラス
    side([[-13, 27.8], [-18.8, 27.6], [-18.8, 26.7], [-13, 26.7]], 23, paint);                                    // 屋根の後ろの小さな羽根
    const add = (g, mat, x, y, z) => { const q = new THREE.Mesh(g, mat); q.position.set(x, y, z); q.castShadow = true; body.add(q); return q; };
    const box = (w, h, l) => new THREE.BoxGeometry(w, h, l);
    const lens = new THREE.MeshBasicMaterial({ color: '#fffbe2' }), tail = new THREE.MeshBasicMaterial({ color: '#ff2f33' });
    for (const s of [-1, 1]) {
      add(box(6.5, 3, 2.4), lens, s * 9.8, 14, -23.4).rotation.y = s * 0.28;    // ヘッドライト
      add(box(3, 8.6, 2), tail, s * 12.2, 16.4, 24.2);                          // 縦長のテールランプ
      add(box(3.4, 3, 3), paint, s * 16.2, 18.4, -10.6);                        // ミラー
      add(box(0.5, 1, 4), dark, s * 14.7, 15.4, 1.5);                           // ドアの取っ手
    }
    add(box(25, 3.4, 2), dark, 0, 7.4, 25);          // 後ろのバンパー
    add(box(22, 3, 2), dark, 0, 7.6, -25.2);         // 前のバンパー
    add(box(9, 3.4, 0.8), new THREE.MeshLambertMaterial({ color: '#f4f6f4' }), 0, 11.6, 25.7);   // ナンバー（何も書かない）
    const wheels = [];
    const tire = new THREE.CylinderGeometry(6, 6, 4.6, 18), hub = new THREE.CylinderGeometry(3.4, 3.4, 4.9, 6);
    const hubMat = m('#cfd6db');
    // 並びは当たり判定のタイヤと同じ（左前・右前・左後ろ・右後ろ）
    for (const [x, z] of [[-12.6, -16], [12.6, -16], [-12.6, 16], [12.6, 16]]) {
      const w = new THREE.Group(), spin = new THREE.Group();
      for (const [g, mat] of [[tire, dark], [hub, hubMat]]) { const q = new THREE.Mesh(g, mat); q.rotation.z = Math.PI / 2; q.castShadow = true; spin.add(q); }
      w.add(spin); w.position.set(x, 6, z); car.add(w);
      wheels.push({ w, spin });
    }
    return { car, body, wheels, tail };
  }
  const C = makeCar();
  scene.add(C.car);
  // 車の下の影と、夜のヘッドライトの明かり
  const flat = (w, l, tex, extra) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, ...extra })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; return m; };
  const softTex = canvasTexture(128, 128, c => glow(c, 64, 64, 8, 62, 'rgba(0,0,0,.6)', 'rgba(0,0,0,0)'));
  const under = flat(46, 70, softTex, { opacity: 0.75 });
  const beam = flat(230, 330, canvasTexture(128, 192, c => {
    for (const x of [48, 80]) { const g = c.createRadialGradient(x, 188, 4, x, 120, 110); g.addColorStop(0, 'rgba(255,244,200,.85)'); g.addColorStop(1, 'rgba(255,244,200,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, 190); c.lineTo(x - 48, 0); c.lineTo(x + 48, 0); c.fill(); }
  }), { blending: THREE.AdditiveBlending, fog: false });
  beam.position.set(0, 0.9, -188);
  const carBase = new THREE.Group();
  carBase.add(under, beam);
  scene.add(carBase);

  // 動く物の影。形を日ざしの向きに地面へつぶして描く。重なっても濃くならないように、同じ所は 1 回だけ塗る
  const SUN = { x: -210, y: 430, z: 220 }, FLAT_Y = 0.8;
  const flatten = new THREE.Matrix4().set(1, -SUN.x / SUN.y, 0, 0, 0, 0, 0, FLAT_Y, 0, -SUN.z / SUN.y, 1, 0, 0, 0, 0, 1);
  const shadeMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -5,
    stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilZPass: THREE.IncrementStencilOp });
  const tmpV = new THREE.Vector3();
  function flatShadow(root) {
    const made = new Map();
    root.traverse(o => { o.castShadow = false; });
    return () => {
      for (const q of made.values()) q.visible = false;
      root.updateMatrixWorld();
      root.traverseVisible(o => {
        if (!o.isMesh || o.material.transparent) return;
        let q = made.get(o);
        if (!q) {
          // 小さな部品の影は、ほかの影にまぎれるので描かない
          if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
          if (o.geometry.boundingSphere.radius * o.getWorldScale(tmpV).x < 5) { q = new THREE.Object3D(); made.set(o, q); return; }
          q = new THREE.Mesh(o.geometry, shadeMat);
          q.matrixAutoUpdate = false; q.frustumCulled = false; q.renderOrder = 2;
          made.set(o, q); scene.add(q);
        }
        if (!q.isMesh) return;
        q.visible = true;
        q.matrix.multiplyMatrices(flatten, o.matrixWorld);
        q.matrixWorldNeedsUpdate = true;
      });
    };
  }
  const movers = [flatShadow(C.car)];
  let shadowOld = true, shadowZ = Infinity, shadowX = 0;
  function updateShadows(stale) {
    const lit = sun.intensity * SUN.y / Math.hypot(SUN.x, SUN.y, SUN.z);
    shadeMat.opacity = lit / (lit + hemi.intensity);
    for (const f of movers) f();
    const z = -G.pd;
    if (G.state === 'play' && !stale && Math.abs(z - shadowZ) < 120 && Math.abs(cam.x - shadowX) < 40) return;
    shadowZ = z; shadowX = cam.x;
    sun.target.position.set(cam.x, 0, z - 130);
    sun.position.set(cam.x + SUN.x, SUN.y, z - 130 + SUN.z);
    renderer.shadowMap.needsUpdate = true;
  }

  // ---------- 待っている相手 ----------
  const partner = new THREE.Group(), waiting = model('partner', ['body', 'arm', 'head']);
  const arm = waiting ? waiting.getObjectByName('arm') : new THREE.Group();
  partner.scale.setScalar(1.35);
  partner.position.set(0, 0, -(GOAL_D + 300));
  if (waiting) { waiting.scale.setScalar(0.88); partner.add(waiting); }
  else {
    const add = (g, c, x, y, z, to = partner) => { const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: c })); m.position.set(x, y, z); m.castShadow = true; to.add(m); return m; };
    for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(1.7, 1.7, 9, 8), '#f4c7a1', s * 3, 4.5, 0); add(new THREE.BoxGeometry(3.6, 2.4, 6), '#b04a5a', s * 3, 1.2, 1); }
    add(new THREE.CylinderGeometry(4.6, 10.5, 17, 14), '#ff8fb1', 0, 16, 0);
    add(new THREE.CylinderGeometry(1.6, 1.6, 13, 8), '#f4c7a1', -7, 18.5, 0).rotation.z = -0.35;
    add(new THREE.SphereGeometry(8.4, 20, 16), '#f7d0ae', 0, 32, 0);
    add(new THREE.SphereGeometry(9, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), '#4a3326', 0, 32.6, -1.2).rotation.x = -0.42;
    add(new THREE.SphereGeometry(7.4, 16, 12), '#4a3326', 0, 28.5, -4);
    for (const s of [-1, 1]) { add(new THREE.SphereGeometry(1, 8, 8), '#2a1c16', s * 3, 31.6, 8); add(new THREE.SphereGeometry(1.5, 8, 8), '#ffa9b4', s * 5, 29.2, 6.6); }
    add(new THREE.CylinderGeometry(1.6, 1.6, 14, 8), '#f4c7a1', 0, 7, 0, arm);
    add(new THREE.SphereGeometry(2.2, 8, 8), '#f4c7a1', 0, 14.5, 0, arm);
    arm.position.set(5, 22, 0);
    partner.add(arm);
  }
  scene.add(partner);
  // 写真があるときは、顔のところに丸く出す
  const faceMat = new THREE.SpriteMaterial({ transparent: true });
  const face = new THREE.Sprite(faceMat);
  face.scale.set(26, 26, 1);
  if (waiting) { const q = waiting.getObjectByName('head').position; face.position.set(q.x * 0.88, q.y * 0.88, q.z * 0.88 + 13); }
  else face.position.set(0, 33, 9);
  face.visible = false;
  partner.add(face);
  let faceNow = null, bossNow = null;
  function updateFaces() {
    const p = G.photo('partner'), b = G.photo('boss');
    if (p !== faceNow) {
      faceNow = p;
      face.visible = !!p;
      if (faceMat.map) faceMat.map.dispose();
      faceMat.map = p && canvasTexture(256, 256, c => {
        c.save(); c.beginPath(); c.arc(128, 128, 118, 0, 7); c.clip(); c.drawImage(p, 8, 8, 240, 240); c.restore();
        c.strokeStyle = '#ff7aa8'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.stroke();
      });
      faceMat.needsUpdate = true;
    }
    if (b !== bossNow) {
      bossNow = b;
      photoHead.visible = !!b;
      drawnHead.visible = !b;
      if (photoMat.map) photoMat.map.dispose();
      photoMat.map = photoMat.emissiveMap = b && canvasTexture(512, 512, c => c.drawImage(b, 0, 0, 512, 512));
      photoMat.needsUpdate = true;
    }
  }

  // ---------- ビールおやじと軽トラ ----------
  const ball = (r, w = 18, h = 14) => new THREE.SphereGeometry(r, w, h);
  const mugModel = model('mug');
  function makeMug() {
    if (mugModel) return mugModel.clone();
    const g = new THREE.Group(), lam = c => new THREE.MeshLambertMaterial({ color: c });
    const add = (geo, c, x, y, z) => { const m = new THREE.Mesh(geo, lam(c)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
    add(new THREE.CylinderGeometry(6.4, 5.8, 13, 14), '#f5a81c', 0, 0, 0);
    add(new THREE.CylinderGeometry(6.9, 6.9, 2, 14), '#ffe9b0', 0, -6.4, 0);
    add(new THREE.TorusGeometry(4.4, 1.3, 8, 14), '#ffefc4', 7.6, 0, 0);
    for (const [x, y, z, r] of [[0, 7.4, 0, 6], [-4, 8, 2, 3.6], [4, 8.2, -1, 3.8], [1, 9, 4, 3.2], [-1, 9.4, -4, 3.2]]) add(ball(r, 10, 8), '#fffaf0', x, y, z);
    return g;
  }
  // 写真は、夜のステージでも顔がわかるように少し光らせる
  const photoMat = new THREE.MeshLambertMaterial({ color: '#b8b8b8', emissive: '#6a6a6a' });
  const boss = new THREE.Group(), throwArm = new THREE.Group(), bossHead = new THREE.Group(), drawnHead = new THREE.Group(), photoHead = new THREE.Group(), bossMan = new THREE.Group();
  const plain = new THREE.Group(), bands = [];   // plain：衣装のモデルがないときの体 / bands：そのときの、ねじりはちまき
  {
    const lam = c => new THREE.MeshLambertMaterial({ color: c });
    const add = (to, geo, c, x, y, z) => { const m = new THREE.Mesh(geo, lam(c)); m.position.set(x, y, z); m.castShadow = true; to.add(m); return m; };
    const bx = (w, h, l) => new THREE.BoxGeometry(w, h, l);
    // 軽トラ（前が奥、荷台が手前）
    const truck = model('truck');
    if (truck) boss.add(truck);
    else {
      add(boss, bx(46, 26, 26), '#f3f5f6', 0, 22, -36);
      add(boss, bx(42, 11, 20), '#2b3f50', 0, 36, -35);
      add(boss, bx(44, 3, 22), '#f3f5f6', 0, 43, -35);
      add(boss, bx(48, 4, 62), '#cfd6da', 0, 13, 7);
      for (const x of [-23, 23]) add(boss, bx(2.6, 10, 62), '#f3f5f6', x, 19, 7);
      add(boss, bx(48, 10, 2.6), '#f3f5f6', 0, 19, 37);
      for (const x of [-20, 20]) add(boss, bx(5, 4, 1), '#ff3b3b', x, 12.5, 38);
      for (const x of [-20, 20]) for (const z of [-32, 22]) { const w = add(boss, new THREE.CylinderGeometry(7.5, 7.5, 6, 16), '#23262b', x, 7.5, z); w.rotation.z = Math.PI / 2; }
      // ビールだる
      for (const [x, z] of [[-14, -10], [14, -10]]) { add(boss, new THREE.CylinderGeometry(7, 7, 15, 14), '#b9c2c8', x, 22, z); add(boss, new THREE.CylinderGeometry(7.4, 7.4, 2, 14), '#8b959c', x, 26, z); }
    }
    // おやじ：青いはっぴ、つるつる頭、ねじりはちまき、ひげ
    boss.add(bossMan);
    bossMan.position.set(0, 15, 12);
    bossMan.add(plain);
    add(plain, new THREE.CylinderGeometry(9.5, 13, 25, 16), '#2f63b5', 0, 13, 0);
    add(plain, bx(4, 24, 1.5), '#ffffff', 0, 13, 12).rotation.x = -0.14;
    add(plain, new THREE.CylinderGeometry(12.6, 13, 3.4, 16), '#e0392f', 0, 7, 0);
    bossMan.add(bossHead);
    bossHead.position.set(0, 38, 0);
    const skin = '#f6bf97', hair = '#33231b';
    add(drawnHead, ball(17, 26, 20), skin, 0, 0, 0);
    for (const k of [-1, 1]) {
      add(drawnHead, ball(4.2), skin, k * 16.6, -1, 0);
      add(drawnHead, ball(5.4), hair, k * 13.6, 6, -4);
      const brow = add(drawnHead, bx(8.4, 2.4, 2.4), hair, k * 6.4, 4.6, 15.4); brow.rotation.z = k * -0.22; brow.rotation.y = k * 0.38;
      const eye = add(drawnHead, new THREE.TorusGeometry(2.7, 0.8, 6, 12, Math.PI), '#1e1512', k * 6.2, -0.2, 16); eye.rotation.y = k * 0.38;
      add(drawnHead, ball(3.6), '#ff9a86', k * 10.4, -5.4, 11.6).scale.z = 0.5;
      const st = add(drawnHead, ball(4.4), hair, k * 3.8, -7, 15.2); st.scale.set(1.35, 0.55, 0.6); st.rotation.z = k * 0.2;
    }
    add(drawnHead, ball(4), '#ee8671', 0, -2.6, 17.6);
    add(drawnHead, ball(4.8), '#8a1f1c', 0, -11, 12.6).scale.set(1.25, 0.7, 0.6);
    add(drawnHead, bx(8, 1.8, 1), '#ffffff', 0, -9.4, 15.8);
    for (const h of [drawnHead, photoHead]) { const g = new THREE.Group(); h.add(g); bands.push(g); }
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, q = add(bands[0], bx(5.8, 4.4, 3), i % 2 ? '#e0392f' : '#ffffff', Math.sin(a) * 15.4, 9.4, Math.cos(a) * 15.4); q.rotation.y = a; q.rotation.z = 0.1; }
    for (const k of [-1, 1]) { const q = add(bands[0], bx(8, 3, 2), '#ffffff', 18, 10 + k * 3, 4); q.rotation.z = k * 0.6; }
    bossHead.add(drawnHead, photoHead);
    // 写真の頭：丸い頭の前半分に、写真を正面から映すように貼る。後ろと上は髪、ねじりはちまきは写真の上のふち
    const R = 23, front = new THREE.SphereGeometry(R, 40, 30, 0, Math.PI), at = front.attributes.position, uv = front.attributes.uv;
    for (let i = 0; i < at.count; i++) uv.setXY(i, 0.5 + at.getX(i) / (R * 2.04), clamp((at.getY(i) + R) / (R * 1.84), 0, 1));
    const f = new THREE.Mesh(front, photoMat);
    f.castShadow = true;
    const back = new THREE.Mesh(new THREE.SphereGeometry(R + 0.3, 30, 20, Math.PI, Math.PI), lam(hair));
    const top = new THREE.Mesh(new THREE.SphereGeometry(R + 0.4, 30, 8, 0, Math.PI * 2, 0, 0.62), lam(hair));
    back.castShadow = true;
    photoHead.add(f, back, top);
    for (const k of [-1, 1]) add(photoHead, ball(5), '#dba488', k * (R - 0.4), -2, -1).scale.set(0.6, 1.15, 0.9);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, q = add(bands[1], bx(6, 4.6, 3), i % 2 ? '#e0392f' : '#ffffff', Math.sin(a) * 15.6, 18.2, Math.cos(a) * 15.6); q.rotation.y = a; q.rotation.z = 0.1; }
    for (const k of [-1, 1]) { const q = add(bands[1], bx(9, 3, 2), '#ffffff', 18.5, 19 + k * 3, 3); q.rotation.z = k * 0.6; }
    photoHead.position.y = 5;
    photoHead.visible = false;
    // 左手は腰、右手で投げる
    const l = add(plain, new THREE.CylinderGeometry(3.4, 3, 16, 10), '#2f63b5', -13.6, 15, 1); l.rotation.z = -0.55;
    add(plain, ball(3.6), skin, -17.8, 8.4, 2);
    throwArm.position.set(11, 22, 0);
    add(throwArm, new THREE.CylinderGeometry(3.4, 3.4, 17, 10), '#2f63b5', 0, 7, 0);
    add(throwArm, ball(3.8), skin, 0, 16.5, 0);
    const mug = makeMug(); mug.position.set(0, 24, 0); throwArm.add(mug);
    plain.add(throwArm);
    boss.scale.setScalar(1.12);
    boss.visible = false;
  }
  // 場所ごとの衣装。首から下・投げる腕・かぶりものの 3 つに分かれている
  const SUITS = { 3: 'suit_matsuri', 5: 'suit_road', 8: 'suit_beach', 10: 'suit_shrine' };
  const suits = {};
  for (const [stage, name] of Object.entries(SUITS)) {
    const g = model(name, ['torso', 'throwArm', 'headgear']);
    if (!g) continue;
    const arm = g.getObjectByName('throwArm'), cap = g.getObjectByName('headgear'), mug = makeMug();
    mug.position.set(0, 24, 0);
    arm.add(mug);
    bossMan.add(g);
    bossHead.add(cap);
    cap.position.set(0, 5, 0);   // 頭の中心
    suits[stage] = { g, arm, cap };
  }
  let wearing = null;
  function dress(stage) {
    wearing = suits[stage] || Object.values(suits)[0] || null;
    plain.visible = !wearing;
    for (const b of bands) b.visible = !wearing;
    for (const q of Object.values(suits)) q.g.visible = q.cap.visible = q === wearing;
    // 絵の顔は少し小さいので、かぶりものに合わせて大きくする
    drawnHead.scale.setScalar(wearing ? 1.35 : 1);
    drawnHead.position.y = wearing ? 5 : 0;
  }
  dress(3);

  const bossShadow = flat(74, 120, softTex, { opacity: 0.75 });
  scene.add(boss, bossShadow);
  movers.push(flatShadow(boss));
  const flying = [makeMug(), makeMug(), makeMug(), makeMug()];
  for (const m of flying) { m.scale.setScalar(1.45); m.visible = false; scene.add(m); movers.push(flatShadow(m)); }

  let dressed = null;
  function updateBoss(t) {
    const b = G.boss;
    boss.visible = bossShadow.visible = !!b;
    if (b) {
      if (b.zone !== dressed) { dressed = b.zone; dress(b.zone.stage); }
      const z = -(G.pd + G.BOSS_AHEAD);
      boss.position.set(b.x - W / 2, b.lift, z);
      boss.rotation.set(b.phase === 'go' ? 0.35 : 0, 0, b.phase === 'throw' ? Math.cos(b.t * 2.1) * -0.05 : 0);
      bossMan.position.y = 15 + Math.abs(Math.sin(t * 9)) * 2;
      bossHead.rotation.set(Math.sin(t * 9) * 0.05, Math.sin(t * 2.3) * 0.12, Math.sin(t * 5) * 0.08);
      // 投げる直前に振りかぶって、手前へ振り下ろす
      (wearing ? wearing.arm : throwArm).rotation.set(-0.35 + (b.arm > 0 ? Math.sin(b.arm * Math.PI) * 1.9 : 0), 0, -0.3);
      bossShadow.position.set(b.x - W / 2, 0.8, z);
      bossShadow.material.opacity = 0.75 * clamp(1 - b.lift / 400, 0.1, 1);
    }
    flying.forEach((g, i) => {
      const m = G.mugs[i];
      g.visible = !!m;
      if (!m) return;
      const q = G.mugAt(m);
      g.position.set(q.x - W / 2, q.h, -q.d);
      g.rotation.set(m.t * m.spin, 0, Math.sin(m.t * 4) * 0.5);
    });
  }

  // ---------- ハート ----------
  const heartMat = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(G.heartSprite), fog: false, depthWrite: false });
  const hearts = new Map();
  function dropHeart(g) {
    scene.remove(g);
    g.children[1].geometry.dispose();
    g.children[1].material.dispose();
  }
  function updateHearts(t) {
    for (const [h, g] of hearts) if (h.got || !G.hearts.includes(h)) { dropHeart(g); hearts.delete(h); }
    for (const h of G.hearts) {
      if (h.got || h.d > G.pd + FAR) continue;
      let g = hearts.get(h);
      if (!g) {
        g = new THREE.Group();
        const sp = new THREE.Sprite(heartMat), sh = flat(30, 30, softTex, { opacity: 0.6 });
        sp.scale.set(66, 66, 1);
        sh.position.y = 0.6;
        g.add(sp, sh);
        g.position.set(h.x - W / 2, 0, -h.d);
        scene.add(g);
        hearts.set(h, g);
      }
      g.children[0].position.y = 20 + Math.sin(t * 4 + h.d) * 2.5;
    }
  }

  // ---------- タイルの出し入れ ----------
  const tiles = new Map();
  let castTiles = true;   // 縁石などの影
  let world = -1, buildMax = 0, making = null;   // making：作りかけのタイル
  function drop(group) {
    scene.remove(group);
    group.traverse(o => { if (o.userData.shared) { if (o.userData.arch !== undefined) o.material.dispose(); return; } if (o.geometry && o.type === 'Mesh') o.geometry.dispose(); if (o.material && o.material !== solid && o.material !== light) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } });
  }
  function updateTiles() {
    if (world !== G.worldId) {
      world = G.worldId;
      for (const g of tiles.values()) drop(g);
      tiles.clear();
      if (props) props.dirty = true;
      making = null;
      for (const g of hearts.values()) dropHeart(g);
      hearts.clear();
      cam.ready = false;
    }
    const first = Math.floor((G.pd - 380) / TILE), last = Math.floor((G.pd + FAR) / TILE);
    for (const [k, g] of tiles) if (k < first) { drop(g); tiles.delete(k); if (props) props.dirty = true; }
    for (const g of tiles.values()) for (const m of g.children) {
      if (m.userData.arch === undefined) continue;
      m.material.opacity = clamp((m.userData.arch - G.pd - 10) / 130, 0, 1) * (m.userData.clear ?? 1);
      m.visible = m.material.opacity > 0.01;
    }
    // 走っているあいだは 1 コマに 3 ミリ秒ずつ作って、カクつかないようにする
    const t0 = performance.now(), slice = G.state === 'play' ? 3 : Infinity;
    while (performance.now() - t0 < slice) {
      if (!making) {
        let k = first;
        while (k <= last && tiles.has(k)) k++;
        if (k > last || (k + 1) * TILE + CLEAR > G.genD) break;
        making = { k, steps: buildTile(k) };
      }
      const r = making.steps.next();
      if (r.done) { tiles.set(making.k, r.value); making = null; if (props) props.dirty = true; }
    }
    if (slice < Infinity) buildMax = Math.max(buildMax, performance.now() - t0);
  }

  // ---------- カメラ ----------
  const HIGH = 215, BACK = 300;         // 車からの高さと、後ろへの距離
  const VIEW_W = 252;                   // 車の位置で見える横幅（px）
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cam = { ready: false, x: 0, boost: 0, end: 0 };
  let cw = 1, ch = 1, ratio = Math.min(window.devicePixelRatio || 1, 2);
  function resize(w, h) {
    cw = w; ch = h;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, true);
  }
  function moveCamera(dt, playing) {
    const car = G.car, aspect = cw / ch;
    const tx = (car.x - W / 2) * 0.72;
    if (!cam.ready) { cam.ready = true; cam.x = tx; cam.boost = 0; cam.end = 0; }
    cam.x += (tx - cam.x) * Math.min(1, dt * 9);
    const push = calm ? 0 : clamp((G.turboMul - 1) / 0.5, 0, 1);
    cam.boost += (push - cam.boost) * Math.min(1, dt * 7);
    const arrive = G.state === 'arrive' || G.state === 'clear';
    cam.end += ((arrive ? 1 : 0) - cam.end) * Math.min(1, dt * 1.6);
    const e = cam.end * cam.end * (3 - 2 * cam.end);
    const back = BACK + cam.boost * 14, high = HIGH - cam.boost * 26;
    const dist = Math.hypot(back, high);
    // 横幅が決まった広さになるように、画面の縦横比から画角を決める
    const half = clamp(VIEW_W / 2 / dist / aspect, 0.4, 0.86) * (1 + cam.boost * 0.1);
    camera.fov = Math.atan(half) * 2 * 180 / Math.PI;
    camera.aspect = aspect;
    // 車が、指に隠れない高さ（真上の画面と同じあたり）に来るように見下ろす
    const ndc = 1 - 2 * (G.carY() - 6) / G.H;
    const pitch = Math.atan2(high, back) - Math.atan(-ndc * half);
    const z = -G.pd;
    camera.position.set(mix(cam.x, 64, e), mix(high, 74, e), z + mix(back, 128, e));
    if (e < 0.001) { camera.rotation.set(-pitch, 0, 0); }
    else {
      const far = 400, a = new THREE.Vector3(cam.x, high - Math.tan(pitch) * far, z + back - far), b = new THREE.Vector3(0, 52, -(GOAL_D + 330));
      camera.up.set(0, 1, 0);
      camera.lookAt(a.lerp(b, e));
    }
    if (!calm) {
      camera.rotation.z -= playing ? clamp(car.vx / 460, -1, 1) * 0.022 : 0;
      if (G.shake > 0) camera.position.add(new THREE.Vector3((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake, 0));
    }
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }

  // ---------- 空と光を、ステージの境目でなめらかに変える ----------
  const tmp = new THREE.Color();
  function updateSky() {
    // 遠くの景色が先に変わるように、少し先の場所で決める
    const d = G.pd + 260, i = lookAt(d), start = i === LOOKS.length - 1 ? GOAL_D - 40 : stageStart[i];
    const t = i ? clamp((d - start) / 320, 0, 1) : 1, A = LOOKS[Math.max(0, i - 1)], B = LOOKS[i];
    sky.material.uniforms.top.value.copy(A.top).lerp(B.top, t);
    sky.material.uniforms.low.value.copy(A.low).lerp(B.low, t);
    scene.fog.color.copy(sky.material.uniforms.low.value);
    hemi.intensity = mix(A.amb, B.amb, t);
    sun.intensity = mix(A.sunI, B.sunI, t);
    sun.color.copy(tmp.copy(A.sun).lerp(B.sun, t));
    starMat.opacity = mix(A.stars, B.stars, t);
    beam.material.opacity = mix(A.beam, B.beam, t) * 0.42;
    beam.visible = beam.material.opacity > 0.01;
    for (const k of Object.keys(ridges)) {
      const o = mix(A.ridge === k ? 1 : 0, B.ridge === k ? 1 : 0, t);
      ridges[k].visible = o > 0.01;
      ridges[k].material.opacity = o;
      ridges[k].material.color.copy(A.ridge === k ? A.ridgeC : B.ridgeC).lerp(B.ridge === k ? B.ridgeC : A.ridgeC, t);
    }
    for (const k of Object.keys(discs)) {
      const o = mix(A.disc === k ? 1 : 0, B.disc === k ? 1 : 0, t);
      discs[k].visible = o > 0.01;
      discs[k].material.opacity = o;
    }
    backdrop.position.copy(camera.position);
  }

  function updateCar(dt) {
    const car = G.car, crash = G.state === 'crash' || G.state === 'over', x = car.x - W / 2, z = -G.pd;
    const hop = crash ? Math.max(0, Math.sin(Math.min(1, G.crashT / 0.45) * Math.PI)) * 16 : 0;
    const up = G.carH, k01 = up / G.JUMP_H, rising = car.air > 0 ? (car.air / 0.66 - 0.5) * 2 : 0;   // rising：1 → 上り、-1 → 下り
    C.car.position.set(x, hop + up, z);
    C.car.rotation.set(0, -(car.th + car.spin), 0);
    carBase.position.set(x, 0.7, z);
    carBase.rotation.y = -(car.th + car.spin);
    under.scale.setScalar(1 - k01 * 0.3);
    under.material.opacity = 0.75 - k01 * 0.35;
    beam.visible = beam.visible && !crash;
    // 曲がると外側へ傾き、ターボで鼻が上がる。パンクしたら、つぶれたタイヤのほうへ傾く
    const roll = calm ? 0 : clamp(car.vx / 460, -1, 1) * 0.1, lift = (calm ? 0 : cam.boost * 0.035) + rising * 0.17;
    const fx = car.flat < 0 ? 0 : (car.flat % 2 ? 1 : -1), fz = car.flat < 0 ? 0 : (car.flat < 2 ? -1 : 1);
    const k = Math.min(1, dt * 12);
    C.body.rotation.z += ((crash ? -fx * 0.09 : roll) - C.body.rotation.z) * k;
    C.body.rotation.x += ((crash ? fz * 0.06 : lift) - C.body.rotation.x) * k;
    C.wheels.forEach((w, i) => {
      w.spin.rotation.x -= G.v * dt / 6;
      w.w.rotation.y = i < 2 && !crash ? -car.th * 0.35 : 0;
      const flatNow = crash && i === car.flat;
      w.w.scale.set(flatNow ? 1.5 : 1, flatNow ? 0.55 : 1, 1);
      w.w.position.y = flatNow ? 3.4 : 6 - k01 * 2.4;   // 浮くと、タイヤが少し下がる
    });
    C.tail.color.set(G.state === 'arrive' || crash ? '#ff6a5c' : '#e0262b');
  }

  // ---------- 重いスマホでは、画質を自動で下げる ----------
  // 重い機種では、見た目への影響が小さい順に軽くしていく。軽くした段は、その日のあいだ覚えておく
  let slow = 0, seen = 0, level = 0;
  function setLevel(n) {
    level = n;
    if (level >= 1) ratio = Math.min(ratio, 1.5);
    if (level >= 2) {
      if (props) props.lighten({ shadows: false, reach: 1300 });
      castTiles = false;
      for (const g of tiles.values()) for (const m of g.children) m.castShadow = false;
    }
    if (level >= 3) { ratio = 1; if (props) props.lighten({ shadows: false, reach: 900 }); }
    resize(cw, ch);
  }
  const QUALITY = 'enseki-yoke-quality', dayKey = new Date().toDateString();
  function watchSpeed(ms) {
    if (G.state !== 'play' || ms > 200) return;
    slow += ms; seen++;
    if (seen < 60) return;
    const avg = slow / seen;
    slow = seen = 0;
    if (avg < 19 || level >= 3) return;   // 60 コマ/秒なら 16.7
    setLevel(level + 1);
    try { localStorage.setItem(QUALITY, JSON.stringify([dayKey, level])); } catch (_) {}
  }

  // まだ画面に出ていない物（おやじ・相手・鳥居・夜空など）の描き方と絵も、タイトル画面のうちに GPU へ送っておく
  let warmed = false;
  function warm() {
    warmed = true;
    const spare = new THREE.Group(), tri = new THREE.BufferGeometry();
    for (const [k, n] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) tri.setAttribute(k, new THREE.Float32BufferAttribute(new Array(n * 3).fill(0), n));
    // 走りながら作られる物と同じ種類の質感。捨てると描き方も消えるので、見えないまま残しておく
    const pic = canvasTexture(4, 4, () => {});
    for (const m of [light, solid,
      new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, forceSinglePass: true }),
      new THREE.MeshBasicMaterial({ map: pic, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })]) {
      for (const shadow of [true, false]) { const q = new THREE.Mesh(tri, m); q.receiveShadow = shadow; spare.add(q); }
    }
    spare.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: pic, fog: false, depthWrite: false })), new THREE.Sprite(heartMat));
    for (const g of Object.values(bigs)) if (g) {
      const q = g.clone();
      spare.add(q);
      // 近づくと透けて消える横木は、透ける描き方も用意する
      const beams = q.getObjectByName('beams');
      if (beams) beams.traverse(o => { if (o.isMesh) { const t = new THREE.Mesh(tri, o.material.clone()); t.material.transparent = true; spare.add(t); } });
    }
    spare.position.y = -9000;
    scene.add(spare);
    // 隠れている物も全部見えることにして、画面の外で 1 回だけ描く
    const back = [];
    scene.traverse(o => { back.push([o, o.visible, o.frustumCulled]); o.visible = true; o.frustumCulled = false; });
    renderer.setScissorTest(true);
    renderer.setScissor(0, 0, 1, 1);
    renderer.render(scene, camera);
    renderer.setScissorTest(false);
    for (const [o, v, f] of back) { o.visible = v; o.frustumCulled = f; }
    spare.visible = false;
  }

  const v3 = new THREE.Vector3();
  const api = {
    resize,
    // ゲームの場所を、画面の位置にする（煙・光の筋・吹き出しは、重ねた 2D の画面に描く）。s は 1px が何 px に見えるか
    place(x, d, h = 0) {
      v3.set(x - W / 2, h, -d).applyMatrix4(camera.matrixWorldInverse);
      const depth = -v3.z;
      if (depth < 20) return null;
      const s = G.H / 2 / Math.tan(camera.fov * Math.PI / 360) / depth;
      return { x: W / 2 + v3.x * s, y: G.H / 2 - v3.y * s, s };
    },
    render(dt, ms) {
      const t = performance.now() / 1000;
      moveCamera(dt, G.state === 'play');
      updateTiles();
      const stale = shadowOld;
      shadowOld = false;
      // 道ばたの物が入れ替わったら、影は次のコマで作り直す（同じコマに重い仕事を重ねない）
      if (props) { if (props.update(tiles.values(), -G.pd)) shadowOld = true; if (G.state !== 'play' && !warmed && !props.prepare(PROP_ORDER) && !prepareBig()) warm(); }
      updateSky();
      updateCar(dt);
      updateHearts(t);
      updateBoss(t);
      updateFaces();
      partner.visible = G.pd > GOAL_D - FAR;
      if (partner.visible) { arm.rotation.z = -0.5 + Math.sin(t * 8) * 0.45; partner.position.y = Math.abs(Math.sin(t * 5)) * (cam.end > 0.4 ? 5 : 0); }
      updateShadows(stale);
      renderer.render(scene, camera);
      watchSpeed(ms);
    },
    // タイトルに出す車の絵（ななめ前から）
    portrait(w, h) {
      const s = new THREE.Scene(), one = makeCar();
      const c = new THREE.PerspectiveCamera(26, w / h, 1, 1000), k = new THREE.DirectionalLight('#ffffff', 0.7);
      one.car.rotation.y = Math.PI - 0.62;
      k.position.set(60, 120, 90);
      s.add(one.car, new THREE.HemisphereLight('#ffffff', '#9fb6c6', 0.75), k);
      c.position.set(0, 62, 158); c.lookAt(0, 12, 0);
      const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
      r.setSize(w, h);
      r.render(s, c);
      const url = r.domElement.toDataURL();
      r.dispose();
      r.forceContextLoss();
      return url;
    },
    get stats() { return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, tiles: tiles.size, level, buildMax, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures }; },
  };
  try {
    const q = JSON.parse(localStorage.getItem(QUALITY));
    if (q && q[0] === dayKey && q[1] > 0) setLevel(Math.min(3, q[1]));
  } catch (_) {}
  return api;
};
