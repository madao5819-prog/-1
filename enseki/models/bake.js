// 部品の多いモデルを、見た目を変えずに少ない描画回数へまとめる。
// ・動かない部品は、同じ質感ごとに1つの形へつなぐ（色は頂点に焼き込む）
// ・動く部品（update で位置や濃さが変わるもの）は自動で見分けて、そのまま残す
// ビールよけ（10-10- の src3d/bake.js）から移したもの。読み込むと window.createBaker(THREE) が使える。
window.createBaker = function (THREE) {
  'use strict';
  const { BufferAttribute, BufferGeometry, Color, DoubleSide, Matrix3, Matrix4, Mesh, Vector3 } = THREE;

  const PROPS = ['transparent', 'opacity', 'side', 'blending', 'depthWrite', 'depthTest', 'fog', 'flatShading', 'alphaTest', 'toneMapped', 'polygonOffset',
    'polygonOffsetFactor', 'emissiveIntensity', 'bumpScale', 'visible'];
  const MAPS = ['map', 'alphaMap', 'emissiveMap', 'bumpMap', 'normalMap', 'specularMap'];
  const hex = c => c ? c.getHexString() : '';

  // small: 小さく映るもの（人物や器）向け。つやの差は平均し、ほんのり光る色と透け具合は頂点に焼き込んで、できるだけ1つにする
  function materialKey(m, small) {
    if (small) return [m.type === 'MeshBasicMaterial', m.transparent, m.blending, MAPS.map(p => m[p] && p !== 'bumpMap' ? m[p].uuid : '').join(), m.fog].join('|');
    return [m.type, PROPS.map(p => m[p]).join(), MAPS.map(p => m[p] ? m[p].uuid : '').join(), m.shininess, hex(m.specular), hex(m.emissive)].join('|');
  }

  // update を何度か動かして、変わったものを調べる
  function findMoving(root, update) {
    const moving = new Set(), live = new Set();
    if (!update) return { moving, live };
    const objs = [], mats = new Set();
    root.traverse(o => { objs.push(o); for (const m of [].concat(o.material || [])) mats.add(m); });
    const objState = o => {
      o.updateMatrix();
      const pos = o.geometry && o.geometry.attributes.position;
      return o.matrix.elements.map(v => v.toFixed(4)).join() + o.visible + (o.count ?? '') + (o.instanceMatrix ? o.instanceMatrix.version : '') + (pos ? (pos.version ?? pos.data.version) : '');
    };
    const matState = m => [m.opacity, hex(m.color), hex(m.emissive), m.visible, m.map && m.map.offset.toArray(), m.map && m.map.rotation].join();
    const was = new Map();
    for (const t of [0, 0.37, 1.9, 4.3, 7.7, 11.1, 23.6]) {
      update(t, { lightning: t % 1, heat: t % 1 });
      for (const [list, state, out] of [[objs, objState, moving], [mats, matState, live]]) for (const o of list) {
        const s = state(o);
        if (was.has(o) && was.get(o) !== s) out.add(o);
        was.set(o, s);
      }
    }
    return { moving, live };
  }

  const v = new Vector3(), c = new Color(), n3 = new Matrix3(), m4 = new Matrix4();
  function append(out, geo, matrix, color, tint, useUv, alpha) {
    const pos = geo.attributes.position, nor = geo.attributes.normal, col = tint && geo.attributes.color, uv = geo.attributes.uv, base = out.pos.length / 3;
    n3.getNormalMatrix(matrix);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(matrix); out.pos.push(v.x, v.y, v.z);
      if (nor) { v.fromBufferAttribute(nor, i).applyMatrix3(n3).normalize(); out.nor.push(v.x, v.y, v.z); } else out.nor.push(0, 1, 0);
      out.col.push(color.r * (col ? col.getX(i) : 1), color.g * (col ? col.getY(i) : 1), color.b * (col ? col.getZ(i) : 1));
      if (alpha !== undefined) out.col.push(alpha * (col && col.itemSize === 4 ? col.getW(i) : 1));
      if (useUv) out.uv.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
    }
    const n = geo.index ? geo.index.count : pos.count, flip = matrix.determinant() < 0;
    for (let i = 0; i < n; i += 3) {
      const [a, b, d] = [0, 1, 2].map(j => base + (geo.index ? geo.index.getX(i + j) : i + j));
      out.idx.push(a, flip ? d : b, flip ? b : d);
    }
  }

  // keep: 名前の付いた部品を、別々に動かせるように残す（例 ['armL', 'armR']）
  function bake(root, { small = false, keep = [] } = {}) {
    const update = root.userData.update;
    root.updateMatrixWorld(true);
    const { moving, live } = findMoving(root, update);
    root.updateMatrixWorld(true);
    const isPivot = o => o === root || moving.has(o) || keep.includes(o.name);
    const buckets = new Map(), done = [];
    root.traverse(o => {
      if (!o.isMesh || Array.isArray(o.material) || isPivot(o) || (o.renderOrder && !small) || o.geometry.morphAttributes.position) return;
      let hidden = false, pivot = o;
      for (let p = o; p; p = p.parent) if (!p.visible) hidden = true;
      if (hidden) return;
      while (!isPivot(pivot)) pivot = pivot.parent;
      const m = o.material, tris = (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
      if (o.isInstancedMesh && tris * o.count > 6000) return; // 数の多いくり返しは、もともと1回で描ける
      const key = pivot.uuid + (live.has(m) ? m.uuid : materialKey(m, small));
      if (!buckets.has(key)) buckets.set(key, { pivot, material: m, live: live.has(m), list: [] });
      buckets.get(key).list.push(o);
    });
    for (const { pivot, material, live: isLive, list } of buckets.values()) {
      if (list.length === 1 && !list[0].isInstancedMesh) continue;
      list.sort((a, b) => a.renderOrder - b.renderOrder); // 透ける部品は、もとの重ね順のままつなぐ
      const out = { pos: [], nor: [], col: [], uv: [], idx: [] }, useUv = MAPS.some(k => material[k]);
      const inv = new Matrix4().copy(pivot.matrixWorld).invert();
      const white = new Color(1, 1, 1), fade = small && !isLive && material.transparent;
      const alphaOf = m => fade ? m.opacity : undefined;
      for (const o of list) {
        const own = (isLive ? white : o.material.color || white).clone(), rel = new Matrix4().multiplyMatrices(inv, o.matrixWorld);
        if (small && !isLive && o.material.emissive) own.add(c.copy(o.material.emissive).multiplyScalar(0.6 * (o.material.emissiveIntensity ?? 1)));
        if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, m4);
          const col = own.clone();
          if (o.instanceColor) { o.getColorAt(i, c); col.multiply(c); }
          append(out, o.geometry, new Matrix4().multiplyMatrices(rel, m4), col, o.material.vertexColors, useUv, alphaOf(o.material));
        } else append(out, o.geometry, rel, own, o.material.vertexColors, useUv, alphaOf(o.material));
        done.push(o);
      }
      const geo = new BufferGeometry();
      geo.setAttribute('position', new BufferAttribute(new Float32Array(out.pos), 3));
      geo.setAttribute('normal', new BufferAttribute(new Float32Array(out.nor), 3));
      geo.setAttribute('color', new BufferAttribute(new Float32Array(out.col), fade ? 4 : 3));
      if (useUv) geo.setAttribute('uv', new BufferAttribute(new Float32Array(out.uv), 2));
      geo.setIndex(out.idx);
      const mat = isLive ? material : material.clone();
      if (!isLive && mat.color) mat.color.set('#ffffff');
      if (small && !isLive) {
        const mean = k => list.reduce((t, o) => t + (o.material[k] ?? 0), 0) / list.length;
        if (mat.shininess !== undefined) mat.shininess = mean('shininess');
        if (mat.specular) mat.specular.setScalar(list.reduce((t, o) => t + (o.material.specular ? (o.material.specular.r + o.material.specular.g + o.material.specular.b) / 3 : 0), 0) / list.length * 0.7);
        if (mat.emissive) mat.emissive.set('#000000');
        if (list.some(o => o.material.side === DoubleSide)) mat.side = DoubleSide;
        if (fade) { mat.opacity = 1; mat.depthWrite = false; }
      }
      mat.vertexColors = true; mat.needsUpdate = true;
      pivot.add(new Mesh(geo, mat));
    }
    for (const o of done) { while (o.children.length) o.parent.attach(o.children[0]); o.removeFromParent(); }
    // 空になった入れ物を片付ける
    const empty = [];
    root.traverse(o => { if (!o.isMesh && !o.isLine && !o.isPoints && !o.isSprite && !isPivot(o)) { let any = false; o.traverse(q => { any = any || q.isMesh || q.isLine || q.isPoints || q.isSprite || isPivot(q); }); if (!any) empty.push(o); } });
    empty.forEach(o => o.removeFromParent());
    return root;
  }

  // 重さの確認用
  function stats(root) {
    let draws = 0, tris = 0;
    root.traverse(o => { if (o.isMesh || o.isLine || o.isPoints) { draws++; const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
    return [draws, Math.round(tris)];
  }

  return { bake, stats };
};
