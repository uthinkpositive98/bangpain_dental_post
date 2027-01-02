// ep47 ชีสกับนม ฮีโร่ลับของฟัน? — cut3d episode (L = tools/cut3d/lib.js)
// Set: the x=0 molar cut in half (back half 3D, front = flat cross-section: enamel, dentin, pulp).
// Sweet snack, teeth just a bit dirty, fine? -> germs in plaque eat the sugar and release acid -> acid pulls minerals out of
// the enamel (demineralisation), enamel turns chalky/weak -> a hero: a little piece of cheese! -> chewing cheese = lots of
// saliva, washes the acid away, mouth less acidic -> weak enamel? calcium + phosphate in cheese and milk go back in
// (remineralisation) -> sweet flavoured milk then? added sugar feeds germs -> choose plain milk -> myth: cheese = no need to
// brush? no! brush twice a day with fluoride toothpaste -> payoff: strong glossy enamel, cheese + milk as friends.
let ct, en3, sec = {}, plaque, spitFilm, cookie, cheese, glassW, glassP, glassA, paste, cookie2;
const crumbs = [], acid = [], mins = [], spit = [], cubes = [], cheeseBits = [];
const SOFT_EN = '#fbf8f1', CHALK = '#e6e1d4';

function outline() {
  const R = [[0.18, -1.3], [0.54, -5.9], [0.72, -6.05], [0.9, -5.9], [1.12, -3], [1.38, -0.6], [1.32, 0], [1.6, 0.7], [1.74, 1.6], [1.68, 2.35], [1.5, 2.85], [1.15, 3.1], [0.7, 2.95], [0.25, 2.88]];
  return [[0, -1.1], ...R, [0, 2.86], ...R.slice().reverse().map(([x, y]) => [-x, y])];
}
const shapeOf = (THREE, pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };

function makeGlass(L, color) {
  const { THREE } = L; const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(.62, .52, 1.8, 32, 1, true), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, clearcoat: 1, transparent: true, opacity: .32, side: THREE.DoubleSide, depthWrite: false }));
  shell.position.y = .9; g.add(shell);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(.56, .49, 1.35, 32), new THREE.MeshPhysicalMaterial({ color, roughness: .35, clearcoat: .6 }));
  liq.position.y = .72; liq.castShadow = true; g.add(liq);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.62, .035, 8, 40), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .1, clearcoat: 1, transparent: true, opacity: .6 }));
  rim.rotation.x = Math.PI / 2; rim.position.y = 1.8; g.add(rim);
  L.scene.add(g); return g;
}

export function setup(L) {
  const { THREE, scene, tooth, rnd } = L;
  L.renderer.localClippingEnabled = true;
  const P = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  en3 = L.enamel.clone(); en3.clippingPlanes = [P]; en3.clipShadows = true; en3.side = THREE.DoubleSide;
  const rm = L.rootMat.clone(); rm.clippingPlanes = [P]; rm.clipShadows = true; rm.side = THREE.DoubleSide;
  ct = tooth(0, true, en3); ct.children[1].material = rm;
  const O = outline();
  const flat = (pts, color, z, opts = {}) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, pts)), new THREE.MeshStandardMaterial({ color, roughness: .55, side: THREE.DoubleSide, ...opts })); m.position.z = z; ct.add(m); return m; };
  flat(O, '#efdcae', .006);
  const crownPts = O.filter(([x, y]) => y > .25); crownPts.unshift([1.45, .3]); crownPts.push([-1.45, .3]);
  const cp = crownPts.sort((a, b) => Math.atan2(a[1] - 1.2, a[0]) - Math.atan2(b[1] - 1.2, b[0]));
  sec.enamel = flat(cp, SOFT_EN, .010);
  sec.chalk = flat(cp, '#ffffff', .012, { transparent: true, opacity: 0, roughness: 1 });
  const dent = O.map(([x, y]) => y > -0.6 ? [x * .82, y > 1.6 ? 1.6 + (y - 1.6) * .55 : y] : [Math.sign(x) * (.72 + (Math.abs(x) - .72) * .62), y * .975]);
  flat(dent, '#f2d9a4', .014);
  const pulpPts = [[-0.55, 0.1], [-0.62, 1.2], [-0.5, 1.7], [-0.25, 1.4], [0, 1.45], [0.25, 1.4], [0.5, 1.7], [0.62, 1.2], [0.55, 0.1]];
  const pm = new THREE.MeshStandardMaterial({ color: '#f0788a', roughness: .45, side: THREE.DoubleSide });
  [pulpPts, [[-0.62, 0.2], [-0.32, 0.2], [-0.69, -5.6], [-0.77, -5.6]], [[0.62, 0.2], [0.32, 0.2], [0.69, -5.6], [0.77, -5.6]]]
    .forEach(pts => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, pts)), pm); m.position.z = .018; ct.add(m); });
  // chalky dots on the cut enamel (demineralisation)
  sec.dots = [];
  const dm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 });
  for (let i = 0; i < 16; i++) { const a = (i / 15) * Math.PI * .9 + Math.PI * .05; const r = 1.55 + rnd() * .1;
    const d = new THREE.Mesh(new THREE.CircleGeometry(.07 + rnd() * .05, 12), dm); d.position.set(Math.cos(a) * r * .98, 1.2 + Math.sin(a) * r * .95, .02); ct.add(d); sec.dots.push(d); }
  sec.dotMat = dm;
  // plaque film + saliva film (slightly bigger crowns)
  const pmF = new THREE.MeshPhysicalMaterial({ color: '#f2d35a', roughness: .7, transparent: true, opacity: 0, clippingPlanes: [P], side: THREE.DoubleSide, depthWrite: false });
  plaque = new THREE.Mesh(L.CROWN, pmF); plaque.scale.set(1.05, 1.04, 1.05); ct.add(plaque);
  const smF = new THREE.MeshPhysicalMaterial({ color: '#7fd3ff', roughness: .05, clearcoat: 1, transparent: true, opacity: 0, clippingPlanes: [P], side: THREE.DoubleSide, depthWrite: false });
  spitFilm = new THREE.Mesh(L.CROWN, smF); spitFilm.scale.set(1.09, 1.07, 1.09); ct.add(spitFilm);
  // cookie + crumbs
  cookie = new THREE.Group(); scene.add(cookie);
  { const cm = new THREE.MeshStandardMaterial({ color: '#c98a4a', roughness: .75 }); const chm = new THREE.MeshStandardMaterial({ color: '#4a2c16', roughness: .6 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, .4, 36), cm); b.castShadow = true; cookie.add(b);
    for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(.13, 0), chm); const a = rnd() * 7, r = rnd() * .9; c.position.set(Math.cos(a) * r, .2, Math.sin(a) * r); cookie.add(c); } }
  const crm = new THREE.MeshStandardMaterial({ color: '#c98a4a', roughness: .75 });
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.09 + rnd() * .07, 0), crm); const a = rnd() * Math.PI;
    m.userData = { to: new THREE.Vector3(Math.cos(a) * (.3 + rnd() * 1.2), 3.75 + rnd() * .15, -Math.sin(a) * .8 + .25), v: new THREE.Vector3((rnd() - .5) * 4, 2 + rnd() * 2, rnd() * 2), d: rnd() * .2 }; scene.add(m); crumbs.push(m); }
  // acid drops (tooth-local, around the crown)
  const am = new THREE.MeshBasicMaterial({ color: '#ff8a3d', transparent: true, opacity: .95 });
  for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), am); const th = rnd() * Math.PI, y = 1.4 + rnd() * 1.7, r = 1.9 + rnd() * .3;
    m.userData = { p: new THREE.Vector3(Math.cos(th) * r, y, i % 3 === 0 ? .35 : -Math.sin(th) * r * .86), ph: rnd() * 7, d: rnd() * .5 }; ct.add(m); acid.push(m); }
  // minerals: surface point on the enamel <-> a point outside (tooth-local); white = calcium, light blue = phosphate
  const mw = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .3, emissive: '#666666' }), mb = new THREE.MeshStandardMaterial({ color: '#8fd6ff', roughness: .3, emissive: '#1d4d80' });
  for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.11, 0), i % 2 ? mb : mw);
    const a = rnd() * Math.PI * .9 + Math.PI * .05; const front = i % 3 === 0;
    const s = front ? new THREE.Vector3(Math.cos(a) * 1.62, 1.2 + Math.sin(a) * 1.5, .3) : (() => { const th = rnd() * Math.PI; const y = 1.2 + rnd() * 1.6; return new THREE.Vector3(Math.cos(th) * 1.65, y, -Math.sin(th) * 1.42); })();
    const dir = new THREE.Vector3(s.x, s.y - 1.2, front ? .6 : s.z).normalize();
    m.userData = { s, o: s.clone().addScaledVector(dir, 1.6 + rnd() * 1.4).add(new THREE.Vector3(0, .6, front ? .6 : 0)), d: rnd() * .5, ph: rnd() * 7 };
    ct.add(m); mins.push(m); }
  // saliva drops
  const spm = new THREE.MeshPhysicalMaterial({ color: '#8fd6ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .85 });
  for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), spm); d.scale.set(1, 1.3, 1); d.userData = { x: -1.6 + rnd() * 3.2, z: -.8 + rnd() * 1.4, d: rnd() }; scene.add(d); spit.push(d); }
  // cheese hero: wedge with holes, eyes and a smile
  cheese = new THREE.Group(); scene.add(cheese);
  { const sh = new THREE.Shape(); sh.moveTo(-1.1, 0); sh.lineTo(1.1, 0); sh.lineTo(-1.1, 1.2); sh.closePath();
    [[-.8, .28, .13], [.4, .15, .1], [-.85, .78, .1]].forEach(([x, y, r]) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, Math.PI * 2, true); sh.holes.push(h); });
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 16 }); geo.translate(0, 0, -.55);
    const cm = new THREE.MeshPhysicalMaterial({ color: '#ffc93c', roughness: .45, clearcoat: .3 });
    const w = new THREE.Mesh(geo, cm); w.castShadow = true; cheese.add(w);
    const eye = new THREE.MeshStandardMaterial({ color: '#16324F', roughness: .3 }), hi = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    [-.5, -.12].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(.085, 14, 10), eye); e.position.set(x, .52, .62); cheese.add(e);
      const h = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), hi); h.position.set(x + .03, .56, .69); cheese.add(h); });
    const sm = new THREE.Mesh(new THREE.TorusGeometry(.13, .025, 8, 20, Math.PI), eye); sm.rotation.z = Math.PI; sm.position.set(-.31, .36, .62); cheese.add(sm);
    const bm = new THREE.MeshBasicMaterial({ color: '#ff9aa8', transparent: true, opacity: .8 });
    [-.72, .1].forEach(x => { const b = new THREE.Mesh(new THREE.CircleGeometry(.08, 14), bm); b.position.set(x, .4, .62); cheese.add(b); }); }
  const cbm = new THREE.MeshPhysicalMaterial({ color: '#ffc93c', roughness: .45 });
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.16, .12, .16), cbm); m.userData = { x: (rnd() - .5) * 2, z: rnd() * .8, v: 1 + rnd() * 2, r: rnd() * 6 }; scene.add(m); cheeseBits.push(m); }
  // milk glasses: plain (white) and sweet flavoured (pink) + sugar cubes
  glassW = makeGlass(L, '#fbfbf6'); glassP = makeGlass(L, '#ff9ec4'); glassA = makeGlass(L, '#a8e2ff');
  cookie2 = cookie.clone(); scene.add(cookie2);
  const sgm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .6, clearcoat: .3 });
  for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new L.RoundedBoxGeometry(.34, .34, .34, 2, .05), sgm); c.castShadow = true; c.userData = { dx: (i - 2) * .45, d: i * .12, r: rnd() * 3 }; scene.add(c); cubes.push(c); }
  paste = new THREE.Mesh(new THREE.CapsuleGeometry(.35, 1.8, 8, 16), new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: .3, clearcoat: 1 })); paste.rotation.z = Math.PI / 2; L.brush.add(paste); paste.position.set(0, 0, -1.25);
  Object.assign(L.SHOTS, {
    secW: [[2.2, 0.6, 19.5], [0, -0.6, 0]],
    secC: [[1.6, 3.2, 14], [0, 2.1, 0]],
    crownC: [[1.2, 3.9, 8.8], [0, 2.9, 0]],
    heroS: [[-1.6, 4.6, 16], [-1.2, 2.9, 0]],
    props: [[0.4, 5.0, 21], [0, 2.7, 0]],
    chew: [[2.2, 4.8, 12.5], [0, 3.6, 0]],
    wideP: [[3, 7, 22], [0, 2.6, 0]],
  });
  L.onReset(() => {
    L.centerTooth.visible = false;
    ct.visible = true; ct.position.set(0, .7, 0); ct.rotation.set(0, 0, 0); ct.scale.setScalar(1);
    [cookie, cookie2, cheese, glassW, glassP, glassA, paste, ...crumbs, ...acid, ...mins, ...spit, ...cubes, ...cheeseBits].forEach(o => o.visible = false);
    plaque.material.opacity = 0; spitFilm.material.opacity = 0; setDemin(0); en3.emissive.set('#000000');
    cheese.rotation.set(0, 0, 0); cheese.scale.setScalar(1); glassW.scale.setScalar(1); glassP.scale.setScalar(1); glassA.scale.setScalar(1); cookie.scale.setScalar(1); glassW.rotation.set(0, 0, 0); glassP.rotation.set(0, 0, 0);
    L.brush.rotation.set(0, 0, 0); L.brush.scale.setScalar(1);
  });
}

// enamel weakness 0 (healthy, glossy) .. 1 (chalky, lost minerals)
function setDemin(k) {
  en3.color.set(SOFT_EN).lerp(new (en3.color.constructor)(CHALK), k); en3.roughness = .22 + .6 * k; en3.clearcoat = 1 - .9 * k;
  sec.enamel.material.color.set(SOFT_EN).lerp(new (en3.color.constructor)(CHALK), k);
  sec.chalk.material.opacity = .35 * k; sec.dotMat.opacity = .95 * k;
}
const cheeseAt = (x, y, z, s, t, bob = 1) => { cheese.visible = true; cheese.position.set(x, y + bob * .08 * Math.abs(Math.sin(t * 5)), z); cheese.scale.setScalar(s); cheese.rotation.set(0, -.35, 0); };
const glassAt = (g, x, y, z, s) => { g.visible = s > .01; g.position.set(x, y, z); g.scale.setScalar(Math.max(.001, s)); };
function showAcid(t, L, k, t0 = 0) { acid.forEach(m => { const u = m.userData; const kk = L.eout(L.seg(t, t0 + u.d, t0 + u.d + .4)) * k; m.visible = kk > .01;
  m.position.copy(u.p); m.position.y += Math.sin(t * 5 + u.ph) * .06; m.scale.setScalar(kk); }); }
// minerals: k=0 on the surface, 1 outside
function showMins(t, L, k, vis = 1) { mins.forEach(m => { const u = m.userData; const kk = L.clamp(k * 1.4 - u.d * .8); m.visible = vis > 0 && k > .02 && kk < 1.01;
  m.position.lerpVectors(u.s, u.o, L.ease(kk)); m.position.y += Math.sin(t * 4 + u.ph) * .05 * kk; m.rotation.set(t * 2 + u.ph, t * 3, 0); m.scale.setScalar(vis * (kk > .98 && k >= 1 ? 1 : 1)); }); }
function setCrumbs(t, L, t0, k) { crumbs.forEach(c => { const u = c.userData; const kk = L.seg(t, t0 + u.d, t0 + u.d + .5); if (kk <= 0 || k <= 0) return; c.visible = true;
  const fly = 1 - L.eout(kk); c.position.copy(u.to).addScaledVector(u.v, fly * .6); c.scale.setScalar(k); }); }
const germsA = (L, t, t0) => { L.germsArrive(t, t0); L.germs.forEach(g => g.scale.multiplyScalar(.55)); };
const germsC = (L, t, t0, t1) => { L.germsClear(t, t0, t1); L.germs.forEach(g => g.scale.multiplyScalar(.55)); };
const hit = (t, h, a = .3) => t > h ? a * Math.exp(-(t - h) * 10) : 0;

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, setCam, chip, sparkleAt, warn, halo, brush } = L;
  let blur = 0, flash = 0;
  const whip = i => (t < bs(i) + .35 ? (1 - seg(t, bs(i), bs(i) + .35)) * 13 : 0);
  const LB = 1150, LB2 = 1290, LB3 = 1430;
  L.upper.position.y = 40;

  if (t < be(0)) {                                    // hook: sweet snack, teeth just a bit dirty — fine, right?
    const a = bs(0), d = B[0].dur, sw = mk(0, 'sweet', .1), st = mk(0, 'stain', .45), ask = mk(0, 'ask', .8);
    const land = sw + .5;
    if (t < land + .5) { cookie.visible = true; const k = ein(seg(t, a + .1, land)); cookie.position.set(0, lerp(9, 4.0, k), .2); cookie.rotation.set(.3 * (1 - k), t * 2, 0);
      if (t > land) { const s = 1 - eout(seg(t, land, land + .5)); cookie.scale.set(s, s, s); } }
    if (t > land) { L.upper.position.y = lerp(11, 4.6, Math.max(0, Math.sin(seg(t, land - .2, land + .4) * Math.PI))) ; }
    setCrumbs(t, L, land, 1);
    plaque.material.opacity = .55 * eout(seg(t, st, st + .8));
    flash = hit(t, land, .2);
    setCam('secC', 'crownC', ease(seg(t, a + .2, a + d * .8)));
    chip('h1', '🍪 ขนมหวาน', 'dark', LB, t, a + .2, be(0) - .1);
    chip('h2', 'ฟันแค่เปื้อนนิดหน่อย', 'yel', LB2, t, st, be(0) - .1, -2);
    chip('h3', 'ไม่เป็นไร…ใช่ไหม?', 'dark', LB3, t, ask, be(0) - .1, 2);
  } else if (t < be(1)) {                             // germs in plaque eat the sugar -> acid
    const a = bs(1), d = B[1].dur, gm = mk(1, 'germ', .1), sg = mk(1, 'sugar', .4), ac = mk(1, 'acid', .65);
    plaque.material.opacity = .55;
    germsA(L, t, gm - .3);
    setCrumbs(t, L, a - 5, 1 - eout(seg(t, sg, sg + 1.2)));
    if (t > ac) showAcid(t, L, 1, ac);
    blur = whip(1);
    setCam('crownC', 'secC', ease(seg(t, a, a + d * .6)));
    chip('g1', '🦠 คราบจุลินทรีย์', 'dark', LB, t, gm, be(1) - .1);
    chip('g2', '🍬 กินน้ำตาล', 'yel', LB2, t, sg, be(1) - .1, -2);
    chip('g3', '⚠️ ปล่อยกรด!', 'red', LB3, t, ac, be(1) - .1, 2);
  } else if (t < be(2)) {                             // acid pulls minerals out of the enamel -> demineralisation, chalky weak
    const a = bs(2), d = B[2].dur, pl = mk(2, 'pull', .1), tm = mk(2, 'term', .45), wk = mk(2, 'weak', .8);
    plaque.material.opacity = .5; germsA(L, t, a - 5); showAcid(t, L, 1, a - 5);
    const k = ease(seg(t, pl, tm + .6)); showMins(t, L, k);
    setDemin(eout(seg(t, pl + .3, wk + .5)));
    if (t > wk) { warn.material.opacity = .85 * (.5 + .5 * Math.sin((t - wk) * 10)); warn.position.set(0, 3.2, .8); warn.scale.setScalar(.8); }
    blur = whip(2);
    setCam('secC', 'crownC', ease(seg(t, a + .2, tm)));
    chip('d1', '⬅ กรดดึงแร่ธาตุออก', 'dark', LB, t, pl, be(2) - .1);
    chip('d2', 'การสูญเสียแร่ธาตุ (Demineralization)', 'yel', LB2, t, tm, be(2) - .1);
    chip('d3', 'ผิวฟันอ่อนแอ', 'red', LB3, t, wk, be(2) - .1, 3);
  } else if (t < be(3)) {                             // a hero! a little piece of cheese
    const a = bs(3), d = B[3].dur, fx = mk(3, 'fix', .05), hr = mk(3, 'hero', .4), cz = mk(3, 'cheese', .7);
    plaque.material.opacity = .5; germsA(L, t, a - 5); showAcid(t, L, 1, a - 5); setDemin(1); showMins(t, L, 1);
    const ein2 = back(seg(t, hr - .2, hr + .5));
    if (t > hr - .2) { cheeseAt(lerp(-6, -2.3, ein2), 3.6, 1.6, .9 + .25 * eout(seg(t, cz, cz + .4)), t); cheese.rotation.y = -.35 + (1 - ein2) * 4; }
    if (t > cz) { halo.material.opacity = .45 * eout(seg(t, cz, cz + .4)); halo.position.set(-2.4, 4.2, 1); halo.scale.set(5, 5, 1); sparkleAt(-2.4, 4.1, 1.2, seg(t, cz, cz + .9), 2); }
    flash = hit(t, cz, .3);
    blur = whip(3);
    setCam('secC', 'heroS', ease(seg(t, a, hr + .3)));
    chip('c1', '🦸 ต้องมีฮีโร่!', 'green', LB, t, fx, be(3) - .1);
    chip('c2', '🧀 ชีสชิ้นเล็กๆ', 'yel', LB2, t, cz, be(3) - .1, -3);
  } else if (t < be(4)) {                             // chewing cheese: lots of saliva, washes acid, less acidic
    const a = bs(4), d = B[4].dur, cw = mk(4, 'chew', .05), sl = mk(4, 'saliva', .35), ws = mk(4, 'wash', .6), ph = mk(4, 'ph', .8);
    plaque.material.opacity = .5 * (1 - seg(t, ws, ws + 1)); setDemin(1); showMins(t, L, 1);
    // cheese slides onto the tooth, gets chewed
    const kk = ease(seg(t, a, cw + .3)), sq = seg(t, cw + .3, sl);
    if (t < sl + .2) { cheeseAt(lerp(-2.3, 0, kk), lerp(3.6, 3.85, kk), lerp(1.6, .1, kk), lerp(1.15, .75, kk) * (1 - ein(seg(t, sl - .1, sl + .2))), t, 0); cheese.scale.y *= 1 - .6 * sq; }
    if (t > cw + .3 && t < sl + .2) L.upper.position.y = 4.55 + 2.4 * Math.abs(Math.cos((t - cw - .3) * 5.5));
    else if (t < cw + .3) L.upper.position.y = lerp(12, 7, eout(seg(t, a, cw + .3)));
    else L.upper.position.y = lerp(7, 14, eout(seg(t, sl + .2, sl + .8)));
    cheeseBits.forEach(b => { const tt = t - cw - .5; if (tt < 0 || tt > 1.4) return; b.visible = true; const u = b.userData; b.position.set(u.x, 4 + u.v * tt - 4.9 * tt * tt, u.z); b.rotation.set(tt * u.r, tt * 3, 0); });
    // saliva
    if (t > sl) { spit.forEach(s => { const p = ((t - sl) * 1.3 + s.userData.d) % 1; s.visible = true; s.position.set(s.userData.x, lerp(7.5, 2.4, p), s.userData.z + .3); });
      spitFilm.material.opacity = .45 * eout(seg(t, sl, sl + .7)); }
    germsA(L, t, a - 5); L.germs.forEach(g => { if (t > ws) { const k = eout(seg(t, ws, ws + .8)); g.position.y -= k * 4; g.position.x += Math.sign(g.position.x || 1) * k * 2; g.visible = k < .98; } });
    showAcid(t, L, 1 - eout(seg(t, ws, ws + .7)), a - 5);
    if (t > ph) L.calendar('กรดในปาก', '↓', t > be(4) - .3 ? 1 - seg(t, be(4) - .3, be(4)) : back(seg(t, ph, ph + .35)));
    blur = whip(4);
    setCam('heroS', 'chew', ease(seg(t, a, cw + .4)));
    chip('s1', '😋 เคี้ยวชีส', 'dark', LB, t, cw, be(4) - .1);
    chip('s2', '💦 น้ำลายไหลเพียบ', 'green', LB2, t, sl, be(4) - .1, -2);
    chip('s3', 'ชะล้างกรด', 'yel', LB3, t, ws, be(4) - .1, 2);
  } else if (t < be(5)) {                             // weak enamel? calcium + phosphate in cheese & milk go back in: remineralisation
    const a = bs(5), d = B[5].dur, as = mk(5, 'ask', .05), ca = mk(5, 'ca', .3), fl = mk(5, 'fill', .55), tm = mk(5, 'term', .8);
    spitFilm.material.opacity = .45 * (1 - seg(t, a, a + .8));
    const back1 = ease(seg(t, fl - .2, tm + .4));
    showMins(t, L, 1 - back1); setDemin(1 - back1);
    if (t < fl && t > as) { warn.material.opacity = .85 * (.5 + .5 * Math.sin((t - as) * 10)); warn.position.set(0, 3.2, .8); warn.scale.setScalar(.8); }
    const pk = back(seg(t, ca - .2, ca + .3));
    if (t > ca - .2) { cheeseAt(-2.2, 3.2, 1.6, .62 * pk, t); glassAt(glassW, 2.2, 2.2, 1.6, pk); glassW.rotation.z = .05 * Math.sin(t * 5); }
    if (t > tm) { sparkleAt(0, 3.4, .4, seg(t, tm, tm + .9), 2.4); halo.material.opacity = .35 * eout(seg(t, tm, tm + .5)); halo.position.set(0, 3.3, 1.2); halo.scale.set(6, 6, 1); }
    flash = hit(t, tm, .22);
    blur = whip(5);
    setCam('chew', 'props', ease(seg(t, a, ca + .3)));
    chip('r0', 'ผิวฟันที่อ่อนแอล่ะ?', 'dark', LB, t, as, ca - .05);
    chip('r1', '🧀🥛 แคลเซียม + ฟอสเฟต', 'dark', LB, t, ca, be(5) - .1);
    chip('r2', '➡ เติมแร่ธาตุกลับเข้าฟัน', 'green', LB2, t, fl, be(5) - .1, -2);
    chip('r3', 'การคืนแร่ธาตุ (Remineralization)', 'yel', LB3, t, tm, be(5) - .1);
  } else if (t < be(6)) {                             // sweet flavoured milk then? added sugar feeds germs -> plain milk
    const a = bs(6), d = B[6].dur, sw = mk(6, 'sweet', .05), bt = mk(6, 'but', .35), gm = mk(6, 'germ', .55), pn = mk(6, 'plain', .8);
    cheeseAt(-2.2, 3.2, 1.6, .62, t);
    const kw = 1 - ein(seg(t, a, a + .35)), kp = back(seg(t, sw, sw + .45)) * (1 - ein(seg(t, pn, pn + .3)));
    if (t < pn) { glassAt(glassW, 2.2, 2.2, 1.6, kw); glassAt(glassP, 2.2, 2.2, 1.6, kp); glassP.rotation.z = .06 * Math.sin(t * 6); }
    else { glassAt(glassW, 2.2, 2.2, 1.6, back(seg(t, pn + .1, pn + .55))); glassAt(glassP, 2.2, 2.2, 1.6, kp); }
    if (t > bt && t < pn + .3) cubes.forEach(c => { const u = c.userData; const k = eout(seg(t, bt + u.d, bt + u.d + .5)); const gone = 1 - ein(seg(t, pn, pn + .3));
      c.visible = k > 0 && gone > 0; c.position.set(2.35 + u.dx * k, 4.2 + 1.2 * Math.sin(k * Math.PI * .8) , 1.6); c.rotation.set(t * 2 + u.r, t * 3, 0); c.scale.setScalar(gone); });
    if (t > gm && t < pn) { germsA(L, t, gm - .4); warn.material.opacity = .85 * (.5 + .5 * Math.sin((t - gm) * 10)); warn.position.set(0, 3.2, .8); warn.scale.setScalar(.8); }
    if (t >= pn) germsC(L, t, pn, pn + .6);
    if (t > pn) { sparkleAt(2.2, 3.3, 1.8, seg(t, pn + .1, pn + 1), 1.8); }
    flash = hit(t, pn + .1, .2);
    blur = whip(6);
    setCam('props', 'props', 0);
    chip('m1', '🍓 นมรสหวานก็ดีสิ!', 'dark', LB, t, sw, bt - .05);
    chip('m2', '✕ เติมน้ำตาล', 'red', LB, t, bt, pn - .05, -3);
    chip('m3', '🦠 เชื้อโรคได้อาหาร', 'yel', LB2, t, gm, pn - .05);
    chip('m4', '✓ เลือกนมจืด', 'green', LB, t, pn, be(6) - .1, 2);
  } else if (t < be(7)) {                             // myth: cheese = no brushing? no! brush twice a day with fluoride toothpaste
    const a = bs(7), d = B[7].dur, th = mk(7, 'think', .05), no = mk(7, 'no', .3), br = mk(7, 'brush', .55), fl = mk(7, 'fl', .8);
    cheeseAt(-2.2, 3.2, 1.6, .62, t); glassAt(glassW, 2.2, 2.2, 1.6, 1 - ein(seg(t, a, a + .4)));
    plaque.material.opacity = .45 * eout(seg(t, th + .3, no)) * (1 - seg(t, br + .3, fl));
    if (t > th + .2 && t < br + .2) germsA(L, t, th + .2);
    if (t >= br + .2) germsC(L, t, br + .2, fl);
    if (t > br - .2 && t < be(7) - .2) { brush.visible = true; paste.visible = true; brush.rotation.set(Math.PI / 2, 0, 0);
      brush.position.set(lerp(-7, 0, eout(seg(t, br - .2, br + .3))) + (t > br + .3 ? Math.sin(t * 14) * 1.1 : 0), 4.95, -.4); }
    if (t > fl) { const p = .5 + .5 * Math.sin(t * 8); en3.emissive.setRGB(.05 * p, .14 * p, .3 * p); }
    flash = hit(t, no, .25);
    blur = whip(7);
    setCam('props', 'secC', ease(seg(t, br - .5, br + .2)));
    chip('y1', 'กินชีสแล้ว ไม่ต้องแปรง?', 'dark', LB, t, th, no - .05);
    chip('y2', '✕ ไม่ใช่นะ!', 'red', LB, t, no, be(7) - .1, -4);
    chip('y3', '🪥 แปรงฟันวันละ 2 ครั้ง', 'green', LB2, t, br, be(7) - .1);
    chip('y4', '+ ยาสีฟันฟลูออไรด์', 'yel', LB3, t, fl, be(7) - .1, 2);
  } else if (t < be(8)) {                             // tip: after sweets finish with a piece of cheese, or rinse with plain water
    const a = bs(8), d = B[8].dur, ea = mk(8, 'eat', .2), cz = mk(8, 'cheese', .45), wt = mk(8, 'water', .7);
    const kc = back(seg(t, ea - .1, ea + .35)) * (1 - ein(seg(t, cz + .2, cz + .6)));
    if (kc > .01) { cookie2.visible = true; cookie2.position.set(-2.2, 3.3 + .1 * Math.sin(t * 5), 1.6); cookie2.scale.setScalar(.6 * kc); cookie2.rotation.set(1.2, t, 0); }
    if (t > cz) cheeseAt(-2.2, 3.2, 1.6, .62 * back(seg(t, cz + .2, cz + .6)), t);
    if (t > cz + .2) sparkleAt(-2.2, 3.6, 1.8, seg(t, cz + .3, cz + 1.1), 1.6);
    glassAt(glassA, 2.2, 2.2, 1.6, back(seg(t, wt - .1, wt + .35)));
    if (t > wt + .3) { spit.forEach(s => { const p = ((t - wt - .3) * 1.3 + s.userData.d) % 1; s.visible = true; s.position.set(s.userData.x, lerp(7.5, 2.4, p), s.userData.z + .3); });
      spitFilm.material.opacity = .35 * eout(seg(t, wt + .3, wt + .9)); }
    blur = whip(8);
    setCam('secC', 'props', ease(seg(t, a, a + .8)));
    chip('t1', '💡 ทริคเล็กๆ', 'dark', LB, t, a + .2, be(8) - .1);
    chip('t2', '🍪 ➜ 🧀 ตบท้ายด้วยชีส', 'yel', LB2, t, cz, be(8) - .1, -2);
    chip('t3', '💧 บ้วนปากด้วยน้ำเปล่า', 'green', LB3, t, wt, be(8) - .1, 2);
  } else if (t < be(9)) {                             // payoff: strong enamel, cheese + milk friends
    const a = bs(9), d = B[9].dur, sg = mk(9, 'strong', .3), fr = mk(9, 'friend', .6);
    L.confetti(t, a); sparkleAt(0, 3.8, .5, seg(t, a, a + .9), 2.6);
    halo.material.opacity = .32 * eout(seg(t, a, a + .6)); halo.position.set(0, 3.2, -1); halo.scale.set(10, 10, 1);
    const pk = back(seg(t, fr - .2, fr + .3));
    if (t > fr - .2) { cheeseAt(-2.2, 3.2 + .25 * Math.abs(Math.sin(t * 6)), 1.6, .62 * pk, t, 0); glassAt(glassW, 2.2, 2.2 + .2 * Math.abs(Math.sin(t * 6 + 1)), 1.6, pk); }
    if (t < a + .3) flash = .5 * (1 - seg(t, a, a + .3));
    setCam('secC', 'props', ease(seg(t, a, a + d * .7)));
    chip('p1', '🎉 ยินดีด้วย!', 'green', LB, t, mk(9, 'yay', .1), be(9) - .1);
    chip('p2', '💪 ผิวฟันแข็งแรง', 'dark', LB2, t, sg, be(9) - .1, -2);
    chip('p3', '🧀🥛 เพื่อนคู่ฟัน', 'yel', LB3, t, fr, be(9) - .1, 2);
  } else {                                            // under the end card
    cheeseAt(-2.2, 3.2, 1.6, .62, t); glassAt(glassW, 2.2, 2.2, 1.6, 1); setCam('props', 'props', 0);
  }
  return { blur, flash };
}

// cover: the cut molar with the cheese hero and a glass of plain milk
export function cover(t, L) {
  const { lerp, clamp, cam, halo, sparkleAt } = L;
  L.upper.position.y = 40;
  cheeseAt(-1.45, 4.6, 3.0, .6, t); glassAt(glassW, 1.55, 3.5, 3.0, .7);
  halo.material.opacity = .35; halo.position.set(0, 3.4, -1); halo.scale.set(9, 9, 1);
  sparkleAt(0, 3.9, .4, (t * .8) % 1, 2);
  const k = clamp(t / 2);
  cam.position.set(lerp(.5, .3, k), lerp(5.6, 5.5, k), lerp(17.5, 16.8, k)); cam.lookAt(0, 5.3, 0);
  return [
    { text: 'ชีส', at: [-1.45, 5.4, 3.0], dx: -40, dy: -80 },
    { text: 'นมจืด', at: [1.55, 4.9, 3.0], dx: -90, dy: -80 },
    { text: 'ผิวเคลือบฟัน', at: [0.9, 3.4, 0.3], dx: -60, dy: 120 },
  ];
}
