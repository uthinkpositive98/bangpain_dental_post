// ep31 ถอดเหล็กแล้ว ทำไมต้องใส่รีเทนเนอร์? — cut3d episode (L = tools/cut3d/lib.js).
// Braces off, teeth straight -> bone/gum not settled yet, teeth drift back (relapse) -> retainer locks them ->
// left on a tissue at lunch, thrown in the bin -> always put it in its case -> hot water warps it, won't fit ->
// rinse with plain water + soft brush -> fixed wire retainer collects plaque -> floss threaded under the wire ->
// myth: "one year then stop" — no, teeth can move for life, many wear it at night long-term -> payoff.
let ROW, BASEX, OFF, brackets = [], wire, ret, shells = [], shellMat, tissue, bin, caseB, caseLid, caseG, mug, steam = [], drops = [],
  fixWire, dots = [], plaque = [], floss;

export function setup(L) {
  const { THREE, scene, rnd, RoundedBoxGeometry, SP, CROWN, titanium } = L;
  ROW = [L.neighbors[0], L.neighbors[1], L.neighbors[2], L.centerTooth, L.neighbors[3], L.neighbors[4], L.neighbors[5]];
  BASEX = [-3, -2, -1, 0, 1, 2, 3].map(i => i * SP);
  OFF = [[.5, .3, .5, -.13], [.8, 1.6, -.65, .18], [.35, -1.0, .8, -.2], [0, 2.0, -.6, .22], [-.45, -.9, .75, -.17], [-.8, 1.4, -.75, .2], [-.4, .15, .5, .1]];
  // braces: a bracket on each crown + one wire
  const bm = new THREE.MeshStandardMaterial({ color: '#cfd6de', metalness: 1, roughness: .22 });
  ROW.forEach(tg => { const b = new THREE.Mesh(new RoundedBoxGeometry(1.0, .9, .42, 3, .12), bm); b.position.set(0, 1.55, 1.62); b.castShadow = true; tg.add(b); brackets.push(b); });
  wire = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 24, 8), bm); wire.rotation.z = Math.PI / 2; wire.position.set(0, 2.25, 1.86); scene.add(wire);
  // clear retainer: one shell per tooth (crown geometry, bottom flattened to a rim above the gum)
  const sg = CROWN.clone(); { const p = sg.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < .62) p.setY(i, .62); p.setX(i, p.getX(i) * 1.08); p.setZ(i, p.getZ(i) * 1.1); p.setY(i, p.getY(i) * 1.04 + .02); } sg.computeVertexNormals(); }
  shellMat = new THREE.MeshPhysicalMaterial({ color: '#a9dcff', roughness: .08, clearcoat: 1, transparent: true, opacity: .58, depthWrite: false, side: THREE.DoubleSide, emissive: '#2a7fb0', emissiveIntensity: .25 });
  ret = new THREE.Group(); scene.add(ret);
  BASEX.forEach(x => { const s = new THREE.Mesh(sg, shellMat); s.position.set(x, .7, 0); s.renderOrder = 5; ret.add(s); shells.push(s); });
  // tissue (crumpled white sheet) and a bin
  const tgeo = new THREE.PlaneGeometry(9, 6, 24, 16); { const p = tgeo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (rnd() - .5) * .25 + .15 * Math.sin(p.getX(i) * 2) * Math.cos(p.getY(i) * 1.7)); tgeo.computeVertexNormals(); }
  tissue = new THREE.Mesh(tgeo, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .9, side: THREE.DoubleSide })); tissue.rotation.x = -Math.PI / 2; tissue.receiveShadow = true; scene.add(tissue);
  bin = new THREE.Group(); scene.add(bin);
  { const m = new THREE.MeshStandardMaterial({ color: '#6c7a89', roughness: .5, metalness: .3, side: THREE.DoubleSide });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 1.6, 4.2, 32, 1, true), m); c.position.y = 2.1; c.castShadow = true; bin.add(c);
    const bt = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), m); bt.rotation.x = -Math.PI / 2; bt.position.y = .02; bin.add(bt);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.1, .12, 8, 40), m); rim.rotation.x = Math.PI / 2; rim.position.y = 4.2; bin.add(rim); }
  // retainer case: base + hinged lid
  caseG = new THREE.Group(); scene.add(caseG);
  { const cm = new THREE.MeshPhysicalMaterial({ color: '#2EC4B6', roughness: .3, clearcoat: 1 });
    caseB = new THREE.Mesh(new RoundedBoxGeometry(8, 1.6, 3.6, 4, .4), cm); caseB.position.y = .8; caseB.castShadow = true; caseG.add(caseB);
    const inner = new THREE.Mesh(new RoundedBoxGeometry(7.3, .2, 3.0, 2, .08), new THREE.MeshStandardMaterial({ color: '#e9fbf8', roughness: .7 })); inner.position.y = 1.62; caseG.add(inner);
    caseLid = new THREE.Group(); caseLid.position.set(0, 1.6, -1.8); caseG.add(caseLid);
    const lid = new THREE.Mesh(new RoundedBoxGeometry(8, 1.0, 3.6, 4, .4), cm); lid.position.set(0, .5, 1.8); lid.castShadow = true; caseLid.add(lid); }
  // mug of hot water with steam
  mug = new THREE.Group(); scene.add(mug);
  { const m = new THREE.MeshPhysicalMaterial({ color: '#ff6b6b', roughness: .3, clearcoat: .8, side: THREE.DoubleSide });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.1, 4.4, 40, 1, true), m); c.position.y = 2.2; mug.add(c);
    const b = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40), m); b.rotation.x = -Math.PI / 2; mug.add(b);
    const w = new THREE.Mesh(new THREE.CircleGeometry(2.3, 40), new THREE.MeshStandardMaterial({ color: '#9fd6f2', roughness: .1 })); w.rotation.x = -Math.PI / 2; w.position.y = 3.8; mug.add(w);
    const h = new THREE.Mesh(new THREE.TorusGeometry(1.1, .3, 12, 30, Math.PI), m); h.rotation.z = -Math.PI / 2; h.position.set(2.4, 2.3, 0); mug.add(h); }
  const stm = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .55, roughness: 1, depthWrite: false });
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.5 + rnd() * .4, 16, 12), stm); s.userData = { x: (rnd() - .5) * 3, z: (rnd() - .5) * 2, d: rnd() }; scene.add(s); steam.push(s); }
  const dm = new THREE.MeshPhysicalMaterial({ color: '#7fd3ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .8 });
  for (let i = 0; i < 24; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.16, 12, 10), dm); d.scale.y = 1.5; d.userData = { x: (rnd() - .5) * 6, z: (rnd() - .5) * 1.5, d: rnd() }; scene.add(d); drops.push(d); }
  // fixed (bonded) wire retainer on the back of the crowns
  const fm = new THREE.MeshStandardMaterial({ color: '#d7dde4', metalness: 1, roughness: .2 });
  fixWire = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 15.6, 8), fm); fixWire.rotation.z = Math.PI / 2; fixWire.position.set(0, 2.5, -1.55); scene.add(fixWire);
  [-2, -1, 0, 1, 2].forEach(i => { const d = new THREE.Mesh(new THREE.SphereGeometry(.38, 16, 12), new THREE.MeshStandardMaterial({ color: '#f3efe2', roughness: .35 })); d.scale.set(1.2, .9, .6); d.position.set(i * SP, 2.5, -1.5); scene.add(d); dots.push(d); });
  const pm = new THREE.MeshStandardMaterial({ color: '#e8c74a', roughness: .8, emissive: '#5a4200', emissiveIntensity: .15 });
  for (let i = 0; i < 26; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.22 + rnd() * .2, 10, 8), pm); p.scale.set(1.3, .8, .7); const x = -7.4 + rnd() * 14.8; p.userData = { at: new THREE.Vector3(x, 2.15 + rnd() * .75, -1.55 - rnd() * .2), d: rnd() }; scene.add(p); plaque.push(p); }
  floss = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, 6, 6), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .5, emissive: '#88ccff', emissiveIntensity: .25 })); scene.add(floss);

  L.SHOTS.front = [[0, 6, 50], [0, 2.6, 0]];
  L.SHOTS.table = [[2.5, 14, 20], [2.5, 2, -7]];
  L.SHOTS.tableC = [[2, 11, 12], [1.5, 2.5, -7]];
  L.SHOTS.back = [[3, 11, -16], [0, 2.2, 0]];
  L.SHOTS.backC = [[1.5, 8, -10.5], [0, 2.4, -1]];

  L.onReset(() => {
    pose(0);
    brackets.forEach(b => { b.visible = false; b.position.set(0, 1.55, 1.62); b.rotation.set(0, 0, 0); });
    wire.visible = false; wire.position.set(0, 2.25, 1.86); wire.rotation.set(0, 0, Math.PI / 2);
    ret.visible = false; ret.position.set(0, 0, 0); ret.rotation.set(0, 0, 0); ret.scale.setScalar(1); warp(0);
    [tissue, bin, caseG, mug, fixWire, floss, ...dots, ...plaque, ...steam, ...drops].forEach(o => o.visible = false);
    tissue.scale.set(1, 1, 1); tissue.position.set(0, 0, 0); tissue.rotation.set(-Math.PI / 2, 0, 0); caseLid.rotation.x = -1.9; caseG.scale.setScalar(1); tissue.scale.set(.75, .75, 1);
    L.halo.scale.set(14, 14, 1); L.brush.scale.setScalar(1); L.brush.rotation.set(0, 0, 0);
  });
}

// teeth drift toward their old crooked positions: k = 0 straight .. 1 crooked
function pose(k) { ROW.forEach((tg, i) => { const o = OFF[i]; tg.position.set(BASEX[i] + o[0] * k, .7, o[1] * k); tg.rotation.set(0, o[2] * k, o[3] * k); }); }
// retainer warped by hot water: w = 0 .. 1
function warp(w) { shells.forEach((s, i) => { const ph = i * 1.7; s.position.set(BASEX[i] + Math.sin(ph) * .4 * w, .7 + Math.sin(ph * 1.3 + 1) * .9 * w, Math.cos(ph) * .7 * w); s.rotation.set(Math.sin(ph + 2) * .35 * w, Math.cos(ph) * .4 * w, Math.sin(ph * .7) * .45 * w); });
  shellMat.color.set(w > .5 ? '#e4ecef' : '#a9dcff'); }
// small retainer (scale s) held at (x, y, z)
function held(x, y, z, s, ry = 0) { ret.visible = true; ret.scale.setScalar(s); ret.position.set(x, y - .7 * s, z); ret.rotation.set(.35, ry, 0); }

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, clamp, setCam, chip, sparkleAt, upper, food, brush, warn, halo } = L;
  let blur = 0, flash = 0;
  const whip = a => (t < a + .35 ? (1 - seg(t, a, a + .35)) * 13 : 0);
  const seated = () => { ret.visible = true; };

  if (t < be(0)) {                         // hook — braces pop off, teeth straight and shiny
    const a = bs(0), d = B[0].dur; const off = a + 1.1;
    const k = seg(t, off, off + .9);
    brackets.forEach((b, i) => { b.visible = k < 1; b.position.set(0, 1.55 + 8 * eout(k) * (1 + i * .08), 1.62 + 6 * k); b.rotation.set(k * 6, k * (i - 3), k * 4); });
    wire.visible = k < 1; wire.position.set(0, 2.25 + 10 * eout(seg(t, off + .1, off + 1)), 1.86 + 4 * k);
    if (t > off + .6) sparkleAt(0, 3, 0, seg(t, off + .6, off + 1.5), 6);
    flash = t > off + .55 ? .2 * Math.exp(-(t - off - .55) * 9) : 0;
    setCam('gap', 'front', ease(seg(t, off + .3, a + d)));
    chip('pretty', '✨ ฟันเรียงสวยแล้ว!', 'green', 190, t, off + .7, mk(0, 'ask', .7) - .05);
    chip('done', 'จบแล้ว… ใช่ไหม?', 'dark', 190, t, mk(0, 'ask', .7), be(0) - .05, -2);
  } else if (t < be(1)) {                  // relapse — teeth walk back
    const a = bs(1), d = B[1].dur; const dr = mk(1, 'drift', .4);
    const k = ease(seg(t, dr - .6, mk(1, 'term', .85)));
    pose(k + .03 * Math.sin(t * 9) * (k > 0 && k < 1 ? 1 : 0));
    blur = whip(a);
    warn.position.set(0, 2.6, 2); warn.scale.setScalar(2.2 + .1 * Math.sin(t * 12)); warn.material.opacity = k > .5 ? .7 * (.5 + .5 * Math.sin(t * 12)) : 0;
    setCam('gap', 'front', ease(seg(t, a, a + 1.4)));
    chip('bone', 'กระดูก + เหงือก ยังไม่อยู่ตัว', 'dark', 190, t, a + .5, dr - .1);
    chip('walk', '↩ ฟันเดินกลับที่เดิม', 'red', 190, t, dr, be(1) - .05, -2);
    chip('rel', 'Relapse = ฟันคืนกลับ', 'yel', 330, t, mk(1, 'term', .82), be(1) - .05);
  } else if (t < be(2)) {                  // retainer locks them
    const a = bs(2), d = B[2].dur; const so = mk(2, 'so', 0);
    pose(1 - ease(seg(t, a, a + .5)));
    const drop = seg(t, so + .35, so + 1.2);
    ret.visible = true; ret.position.set(0, lerp(9, 0, ein(drop)), 0);
    if (drop >= 1) { sparkleAt(0, 3.2, 0, seg(t, so + 1.2, so + 1.9), 7); }
    flash = drop >= 1 ? .3 * Math.exp(-(t - so - 1.2) * 10) : 0;
    const lk = mk(2, 'lock', .5); if (t > lk) pose(.05 * Math.sin((t - lk) * 20) * Math.exp(-(t - lk) * 2.5));
    blur = whip(a);
    setCam('front', 'gap', ease(seg(t, lk - .3, be(2))));
    chip('ret', 'Retainer = เครื่องมือคงสภาพฟัน', 'dark', 190, t, so + 1.1, be(2) - .05);
    chip('lock', '🔒 ล็อกฟันไว้ที่เดิม', 'green', 330, t, lk, be(2) - .05);
    chip('doc', '👩‍⚕️ ใส่ตามที่คุณหมอบอก', 'yel', 460, t, mk(2, 'doc', .8), be(2) - .05);
  } else if (t < be(3)) {                  // lunch: on a tissue -> into the bin
    const a = bs(3), d = B[3].dur; const ti = mk(3, 'tissue', .3), tr = mk(3, 'trash', .65);
    upper.position.y = 40;
    food.visible = t > a + .2 && t < ti + 1; food.position.set(-5, lerp(10, 5.6, eout(seg(t, a + .2, a + .8))), 4);
    const up = eout(seg(t, ti - .4, ti + .5));
    const sx = lerp(1, .3, up);
    tissue.visible = t > ti - .3; tissue.position.set(1, 1.35, -7);
    const toBin = seg(t, tr + .15, tr + 1.0);
    const crum = seg(t, tr - .35, tr + .15);
    tissue.scale.set(lerp(.75, .14, ein(crum)), lerp(.75, .2, ein(crum)), lerp(1, 3, crum));
    if (t < tr - .35) held(lerp(0, 1, up), lerp(.7, 1.9 + 1.5 * Math.sin(up * Math.PI), up), lerp(0, -7, up), sx);
    else if (toBin <= 0) held(1, 1.9 + .4 * crum, -7, lerp(.3, .1, crum));
    else ret.visible = false;
    bin.visible = t > tr - 1; bin.position.set(lerp(16, 6.5, eout(seg(t, tr - 1, tr - .3))), 1.2, -8.5);
    if (toBin > 0) { tissue.position.set(lerp(1, 6.5, toBin), 1.9 + 5 * Math.sin(toBin * Math.PI) + 2.5 * toBin, lerp(-7, -8.5, toBin)); tissue.rotation.set(-Math.PI / 2 + toBin * 6, toBin * 4, 0); tissue.visible = toBin < 1; }
    if (toBin >= 1) sparkleAt(6.5, 5.6, -8.5, seg(t, tr + 1, tr + 1.5), 2.4);
    blur = whip(a);
    setCam('gap', 'table', ease(seg(t, a, ti + .4)), t > tr + 1 && t < tr + 1.3 ? .12 : 0, t);
    chip('tis', '🧻 ถอดวางบนทิชชู่…', 'dark', 190, t, ti, tr - .05);
    chip('bin', '😱 ทิ้งลงถังขยะ!', 'red', 190, t, tr, be(3) - .05, -3);
  } else if (t < be(4)) {                  // always into the case
    const a = bs(4), d = B[4].dur; const cs = mk(4, 'case', .3);
    upper.position.y = 40;
    caseG.visible = true; caseG.scale.setScalar(.85); caseG.position.set(1.5, lerp(-6, 1.25, back(seg(t, a, a + .5))), -7);
    const dn = seg(t, cs - .2, cs + .5);
    held(1.5, lerp(7, 2.85, ein(dn)), -7, .26, 0); ret.rotation.x = lerp(.35, 0, dn);
    caseLid.rotation.x = lerp(-1.9, 0, eout(seg(t, cs + .55, cs + 1.0)));
    if (t > cs + 1) sparkleAt(1.5, 3.2, -7, seg(t, cs + 1, cs + 1.6), 3);
    blur = whip(a);
    setCam('table', 'tableC', ease(seg(t, a, a + d)));
    chip('case', '📦 เก็บใส่กล่องทุกครั้ง', 'green', 190, t, cs, be(4) - .05);
  } else if (t < be(5)) {                  // hot water -> warped -> won't fit
    const a = bs(5), d = B[5].dur; const wp = mk(5, 'warp', .45), nf = mk(5, 'nofit', .8);
    upper.position.y = 40;
    const inMug = t < nf - .5;
    mug.visible = inMug; mug.position.set(1.5, 1.2, -7);
    steam.forEach(s => { const u = ((t * .6 + s.userData.d) % 1); s.visible = inMug; s.position.set(1.5 + s.userData.x * (1 + u * .6), 5.2 + u * 6, -7 + s.userData.z); s.scale.setScalar(.6 + u); s.material.opacity = .5 * (1 - u); });
    const dip = Math.sin(seg(t, a + .3, wp) * Math.PI);
    const w = eout(seg(t, wp - .5, wp + .3));
    if (inMug) { held(1.5, lerp(9.5, 5.2, dip), -7, .26, .2); warp(w); }
    else { const k = seg(t, nf - .5, nf); ret.visible = true; warp(1); ret.scale.setScalar(1); const stop = 1.4;
      ret.position.set(0, lerp(8, stop, eout(k)) + (k >= 1 ? Math.abs(Math.sin((t - nf) * 12)) * .5 * Math.exp(-(t - nf) * 3) : 0), 0);
      warn.position.set(0, 3.2, 2); warn.scale.setScalar(2.4); warn.material.opacity = k >= 1 ? .8 * (.5 + .5 * Math.sin(t * 14)) : 0; }
    blur = whip(a);
    if (inMug) setCam('table', 'table', 0, 0, t); else setCam('table', 'gap', ease(seg(t, nf - .5, nf + .2)), t > nf && t < nf + .3 ? .12 : 0, t);
    chip('hot', '🔥 ลวกน้ำร้อน', 'red', 190, t, a + .3, wp - .05);
    chip('warp', 'พลาสติกบิดเบี้ยว!', 'red', 190, t, wp, nf - .05, -3);
    chip('nofit', '✕ ใส่ไม่ลง', 'red', 190, t, nf, be(5) - .05, 3);
  } else if (t < be(6)) {                  // plain water + gentle brushing
    const a = bs(6), d = B[6].dur; const br = mk(6, 'brush', .5);
    upper.position.y = 40;
    held(1.5, 4.5, -7, .3, 0); ret.rotation.x = .9;
    drops.forEach(dp => { const u = ((t - a) * 1.3 + dp.userData.d) % 1; dp.visible = t > a + .2 && t < br + .3; dp.position.set(1.5 + dp.userData.x * .5, 11 - u * 6.5, -7 + dp.userData.z); });
    const bk = seg(t, br, be(6) - .4);
    brush.visible = bk > 0 && bk < 1; brush.scale.setScalar(.6); brush.position.set(1.5 + Math.sin(bk * Math.PI * 6) * 1.6, 5.4, -6.0); brush.rotation.set(-.6, 0, Math.sin(t * 30) * .03);
    if (t > be(6) - .5) sparkleAt(1.5, 4.7, -7, seg(t, be(6) - .5, be(6)), 2.6);
    blur = whip(a);
    setCam('table', 'tableC', ease(seg(t, a, a + d)));
    chip('wash', '💧 ล้างน้ำธรรมดา', 'green', 190, t, mk(6, 'wash', .1) + .3, be(6) - .05);
    chip('brush', '🪥 แปรงเบาๆ ทุกวัน', 'dark', 330, t, br, be(6) - .05);
  } else if (t < be(7)) {                  // fixed wire retainer: plaque -> floss threaded under the wire
    const a = bs(7), d = B[7].dur; const pq = mk(7, 'plaque', .3), so = mk(7, 'so', .55), th = mk(7, 'thread', .75);
    upper.position.y = 40;
    fixWire.visible = true; dots.forEach(o => o.visible = true);
    const fl = seg(t, th - .2, be(7) - .15);
    plaque.forEach(p => { const kin = back(seg(t, pq + p.userData.d * .6, pq + .3 + p.userData.d * .6)); const kill = 1 - eout(seg(t, lerp(th, be(7) - .4, (p.userData.at.x + 7.5) / 15), lerp(th, be(7) - .4, (p.userData.at.x + 7.5) / 15) + .2));
      const s = kin * (t > th ? kill : 1); p.visible = s > .01; p.position.copy(p.userData.at); p.scale.set(1.3 * s, .8 * s, .7 * s); });
    floss.visible = t > so && fl < 1;
    const fx = lerp(-7.5, 7.5, ease(fl)) ; floss.position.set(t > th ? fx : -9, t > th ? 2.2 + .25 * Math.sin(t * 18) : lerp(9, 4, eout(seg(t, so, so + .5))), -1.75); floss.rotation.set(0, 0, t > th ? Math.PI / 2 - .15 : .3);
    floss.scale.set(1, t > th ? .7 : 1, 1);
    blur = whip(a);
    setCam('back', 'backC', ease(seg(t, a, pq + .4)));
    chip('fix', 'รีเทนเนอร์ลวดติดหลังฟัน', 'dark', 190, t, a + .4, pq - .05);
    chip('pq', '⚠ คราบเกาะรอบลวด', 'red', 190, t, pq, so - .05, -2);
    chip('fl', '🧵 ร้อยไหมขัดฟันใต้ลวด', 'green', 190, t, th, be(7) - .05);
  } else if (t < be(8)) {                  // myth: one year then stop? no — teeth move for life; nights
    const a = bs(8), d = B[8].dur; const no = mk(8, 'no', .3), life = mk(8, 'life', .45), ni = mk(8, 'night', .7);
    const off = seg(t, a + .5, a + 1.1);
    const back2 = seg(t, ni, ni + .9);
    if (t < ni) { ret.visible = off < 1; ret.position.set(0, 9 * ein(off), 0); }
    else { ret.visible = true; ret.position.set(0, lerp(9, 0, ein(back2)), 0); }
    const drift = ease(seg(t, a + 1.2, ni)) * .85;
    pose(drift * (1 - ease(seg(t, ni + .8, ni + 1.6))));
    if (back2 >= 1) sparkleAt(0, 3.2, 0, seg(t, ni + .9, ni + 1.6), 7);
    const yr = Math.min(5, 1 + Math.floor(seg(t, a + 1.1, life + .8) * 4.99));
    if (t > a + .9) L.calendar('ปีที่', yr, t > be(8) - .3 ? 1 - seg(t, be(8) - .3, be(8)) : back(seg(t, a + .9, a + 1.25)));
    blur = whip(a);
    setCam('front', 'front', 0);
    chip('m1', 'ใส่ปีเดียว ก็เลิกได้?', 'dark', 500, t, a + .2, no - .05);
    chip('m2', '✕ ไม่จริง!', 'red', 500, t, no, life - .05, -4);
    chip('m3', 'ฟันขยับได้ตลอดชีวิต', 'yel', 500, t, life, ni - .05);
    chip('m4', '🌙 ใส่ตอนนอน ตามคุณหมอแนะนำ', 'green', 500, t, ni, be(8) - .05);
  } else if (t < be(9)) {                  // congratulations
    const a = bs(9), d = B[9].dur;
    L.confetti(t, a);
    sparkleAt(0, 3, 0, seg(t, a, a + .9), 8);
    halo.material.opacity = .25 * Math.sin(seg(t, a, be(9)) * Math.PI); halo.position.set(0, 3, -1);
    setCam('gap', 'wide', ease(seg(t, a, a + d * .8)));
  } else {                                 // under the end card
    setCam('wide', 'wide', 0);
  }
  return { blur, flash };
}

// cover: straight row with the clear retainer floating above it
export function cover(t, L) {
  const { lerp, clamp, upper, cam, halo, sparkleAt } = L;
  upper.position.y = 40;
  const f = Math.sin(t * 2.2);
  ret.visible = true; ret.position.set(0, 3.4 + .25 * f, 0); ret.rotation.set(.08, 0, 0);
  halo.material.opacity = .3; halo.position.set(0, 5.5, -1.5); halo.scale.set(22, 14, 1);
  sparkleAt(0, 5.5, 0, (t * .7) % 1, 6);
  const k = clamp(t / 2);
  cam.position.set(lerp(9, 8, k), lerp(11, 10.5, k), lerp(44, 41, k)); cam.lookAt(0, 6.5, 0);
  return [
    { text: 'รีเทนเนอร์', at: [-3, 6.4, 0], dx: -60, dy: -60 },
    { text: 'ฟันเรียงสวย', at: [-3, 2.2, 2], dx: -60, dy: 10 },
  ];
}
