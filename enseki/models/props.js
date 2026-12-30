// 道ばたの部品（家・木・お店・街灯など）を、軽く、たくさん並べるための仕組み。
// ・1つの部品の質感を1枚の絵（アトラス）にまとめ、「不透明」「自分で光る」「透ける」の最大3回で描けるようにする
// ・同じ部品は InstancedMesh で一度に描く。影を落とすのは近くの物だけ
// ・モデルを作るのは少し時間がかかるので、タイトル画面のあいだに1つずつ済ませる（間に合わなければ、使うときに作る）
window.createProps = function (THREE, scene, baker) {
  'use strict';
  const NEAR = 620;        // ここまでの物は影を落とす
  const CELL = 256, COLS = 4;
  const made = new Map();  // 名前 → 部品の一覧 [{ geo, mat, shadow, near, far }]
  const tmp = new THREE.Object3D();

  // UV がはみ出している（模様をくり返している）部品は、アトラスに入れると崩れるので分けておく
  function repeats(m) {
    const t = m.material.map, uv = m.geometry.attributes.uv;
    if (!t || !uv) return false;
    t.updateMatrix();
    const v = new THREE.Vector2();
    for (let i = 0; i < uv.count; i++) { v.set(uv.getX(i), uv.getY(i)).applyMatrix3(t.matrix); if (v.x < -0.01 || v.x > 1.01 || v.y < -0.01 || v.y > 1.01) return true; }
    return false;
  }

  function build(name) {
    const root = baker.bake(window.MODELS[name](THREE), { small: true });
    root.updateMatrixWorld(true);
    const groups = new Map();
    root.traverse(m => {
      if (!m.isMesh) return;
      const mat = m.material, own = repeats(m) ? mat.map.uuid : '';
      const key = [mat.isMeshBasicMaterial ? 'glow' : 'lit', mat.transparent, mat.transparent ? mat.blending : '', own].join('|');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(m);
    });
    const parts = [];
    for (const list of groups.values()) {
      const m0 = list[0].material, maps = [...new Set(list.map(m => m.material.map).filter(Boolean))], own = repeats(list[0]);
      const pos = [], nor = [], col = [], uvs = [], idx = [];
      let atlas = null, rows = 1;
      if (own) atlas = maps[0];
      else if (maps.length) {
        // 0番のマスは白（模様のない部品用）
        rows = Math.ceil((maps.length + 1) / COLS);
        const c = document.createElement('canvas'), cols = Math.min(COLS, maps.length + 1);
        c.width = cols * CELL; c.height = rows * CELL;
        const x = c.getContext('2d');
        if (!m0.transparent) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
        x.fillStyle = '#fff'; x.fillRect(0, 0, CELL, CELL);
        maps.forEach((t, i) => x.drawImage(t.image, (i + 1) % COLS * CELL, Math.floor((i + 1) / COLS) * CELL, CELL, CELL));
        atlas = new THREE.CanvasTexture(c);
        atlas.anisotropy = 4;
        atlas.userData = { cols, rows };
      }
      const v = new THREE.Vector3(), u = new THREE.Vector2(), n3 = new THREE.Matrix3();
      for (const m of list) {
        const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, U = g.attributes.uv, base = pos.length / 3;
        const k = m.material.vertexColors ? null : m.material.color, cell = maps.indexOf(m.material.map) + 1, t = m.material.map;
        const glow = m.material.emissive && !m.material.vertexColors ? m.material.emissive : null;
        n3.getNormalMatrix(m.matrixWorld);
        if (t) t.updateMatrix();
        for (let i = 0; i < P.count; i++) {
          v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); pos.push(v.x, v.y, v.z);
          if (N) v.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); else v.set(0, 1, 0);
          nor.push(v.x, v.y, v.z);
          const a = C && m.material.vertexColors ? [C.getX(i), C.getY(i), C.getZ(i), C.itemSize === 4 ? C.getW(i) : 1] : [k.r + (glow ? glow.r * 0.6 : 0), k.g + (glow ? glow.g * 0.6 : 0), k.b + (glow ? glow.b * 0.6 : 0), 1];
          col.push(a[0], a[1], a[2]); if (m0.transparent) col.push(a[3] * m.material.opacity);
          if (atlas) {
            if (t && U) u.set(U.getX(i), U.getY(i)).applyMatrix3(t.matrix); else u.set(0.5, 0.5);
            if (!own) {
              // マスの端がにじまないよう、少し内側に寄せる
              const { cols, rows: r } = atlas.userData, e = 1.5 / CELL, q = e + Math.min(1, Math.max(0, u.x)) * (1 - e * 2), w = e + Math.min(1, Math.max(0, u.y)) * (1 - e * 2);
              u.set((cell % COLS + q) / cols, 1 - (Math.floor(cell / COLS) + 1 - w) / r);
            }
            uvs.push(own ? U.getX(i) : u.x, own ? U.getY(i) : u.y);
          }
        }
        const flip = m.matrixWorld.determinant() < 0, n = g.index ? g.index.count : P.count, at = i => base + (g.index ? g.index.getX(i) : i);
        for (let i = 0; i < n; i += 3) idx.push(at(i), at(i + (flip ? 2 : 1)), at(i + (flip ? 1 : 2)));
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, m0.transparent ? 4 : 3));
      if (atlas) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
      geo.setIndex(idx);
      const Mat = m0.isMeshBasicMaterial ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial;
      const mat = new Mat({ vertexColors: true, map: atlas, side: list.some(m => m.material.side === THREE.DoubleSide) ? THREE.DoubleSide : THREE.FrontSide, transparent: m0.transparent, depthWrite: !m0.transparent, blending: m0.blending });
      parts.push({ geo, mat, shadow: !m0.transparent, tris: idx.length / 3, near: null, far: null });
    }
    // 使い終わった元の形と絵を片づける
    root.traverse(m => { if (m.isMesh) { m.geometry.dispose(); const t = m.material.map; if (t && !parts.some(p => p.mat.map === t)) t.dispose(); m.material.dispose(); } });
    return parts;
  }

  function parts(name) {
    if (!made.has(name)) {
      let p = null;
      try { p = build(name); } catch (e) { console.warn('部品を作れませんでした', name, e); }
      made.set(name, p);
    }
    return made.get(name);
  }

  function fill(part, key, list, shadow) {
    let m = part[key];
    if (!m || m.instanceMatrix.count < list.length) {
      if (m) { scene.remove(m); m.dispose(); }
      m = part[key] = new THREE.InstancedMesh(part.geo, part.mat, Math.max(8, Math.ceil(list.length * 1.5)));
      m.frustumCulled = false;
      m.castShadow = shadow && part.shadow;
      m.receiveShadow = shadow && part.shadow;
      scene.add(m);
    }
    m.count = list.length;
    m.visible = list.length > 0;
    list.forEach((q, i) => {
      tmp.position.set(q.x, q.y, q.z); tmp.rotation.set(0, q.turn, 0); tmp.scale.set(q.w, q.h, q.l); tmp.updateMatrix();
      m.setMatrixAt(i, tmp.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }

  let last = Infinity;
  const api = {
    dirty: false,
    has: name => !!(window.MODELS && window.MODELS[name] && baker) && made.get(name) !== null,
    // タイトル画面のあいだに 1 つずつ作っておく。全部できたら false
    prepare(names) { for (const n of names) if (api.has(n) && !made.has(n)) { parts(n); return true; } return false; },
    update(tiles, z) {
      if (!api.dirty && Math.abs(z - last) < 90) return;
      api.dirty = false; last = z;
      const near = new Map(), far = new Map();
      for (const g of tiles) for (const q of g.userData.props || []) {
        if (q.z > z + 260) continue;   // 通りすぎた物は描かない
        const to = z - q.z < NEAR ? near : far;
        if (!to.has(q.name)) to.set(q.name, []);
        to.get(q.name).push(q);
      }
      for (const n of [...near.keys(), ...far.keys()]) parts(n);
      for (const [n, ps] of made) if (ps) for (const p of ps) {
        const a = near.get(n) || [], b = far.get(n) || [];
        if (a.length || p.near) fill(p, 'near', a, true);
        if (b.length || p.far) fill(p, 'far', b, false);
      }
    },
    info: () => [...made].map(([n, p]) => [n, p ? p.length : 0, p ? Math.round(p.reduce((t, q) => t + q.tris, 0)) : 0]),
  };
  return api;
};
