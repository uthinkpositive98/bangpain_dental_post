// ep46 เคลือบหลุมร่องฟัน คืออะไร? — cut3d episode (L = tools/cut3d/lib.js)
// Set: the x=0 first permanent molar cut in half (back half 3D, front = flat cross-section: enamel, dentin, pulp) with a
// deep pit-and-fissure groove in the chewing surface.
// New molar at ~6, no decay, right? -> deep pits & grooves hide food + germs -> brush harder? bristles are wider than the
// groove -> germs make acid, decay starts at the bottom -> seal it: "เคลือบหลุมร่องฟัน", no drilling -> wet tooth = sealant
// won't stick -> polish, mild acid, rinse, dry -> liquid sealant flows in, still soft -> curing light -> sealed: up to 80%
// fewer chewing-surface cavities in the first 2 years (CDC) -> myth "sealed = no brushing" (between teeth still decays;
// fluoride toothpaste + check the sealant) -> payoff: groove sealed, chewing happily.
let ct, sec = {}, fis3, seal3, sealV, sealCap, gelV, gel3, frost, decay, fat, cup, light, beam, scan, gapPl, paste;
const food = [], hidden = [], acid = [], spit = [];
const TOPY = 2.84, BOTY = 2.36;                                   // groove top / bottom (tooth-local y)
const SOFT = '#ffe27a', CURED = '#f2cf7e', DECAY = '#4a2c16';

function outline() {
  const R = [[0.18, -1.3], [0.54, -5.9], [0.72, -6.05], [0.9, -5.9], [1.12, -3], [1.38, -0.6], [1.32, 0], [1.6, 0.7], [1.74, 1.6], [1.68, 2.35], [1.5, 2.85], [1.15, 3.18], [0.7, 2.95], [0.25, 2.82]];
  return [[0, -1.1], ...R, [0, 2.8], ...R.slice().reverse().map(([x, y]) => [-x, y])];
}
const shapeOf = (THREE, pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
// the groove "V", bottom at y=0 (place with position.y = BOTY)
const VPTS = [[-0.04, 0], [-0.13, .24], [-0.33, TOPY - BOTY + .02], [0.33, TOPY - BOTY + .02], [0.13, .24], [0.04, 0]];
function blobGeo(THREE, seed) { const g = new THREE.CircleGeometry(1, 40); const p = g.attributes.position;
  for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); const r = 1 + .13 * Math.sin(5 * a + seed) + .08 * Math.sin(9 * a + seed * 2); p.setXY(i, Math.cos(a) * r, Math.sin(a) * r); }
  return g; }

export function setup(L) {
  const { THREE, scene, tooth, rnd } = L;
  L.renderer.localClippingEnabled = true;
  const P = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const en = L.enamel.clone(); en.clippingPlanes = [P]; en.clipShadows = true; en.side = THREE.DoubleSide;
  const rm = L.rootMat.clone(); rm.clippingPlanes = [P]; rm.clipShadows = true; rm.side = THREE.DoubleSide;
  ct = tooth(0, true, en); ct.children[1].material = rm;
  const O = outline();
  const flat = (pts, color, z, parent = ct) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, pts)), new THREE.MeshStandardMaterial({ color, roughness: .55, side: THREE.DoubleSide, emissive: '#000000' })); m.position.z = z; parent.add(m); return m; };
  sec.base = flat(O, '#efdcae', .006);
  const crownPts = O.filter(([x, y]) => y > .25); crownPts.unshift([1.45, .3]); crownPts.push([-1.45, .3]);
  sec.enamel = flat(crownPts.sort((a, b) => Math.atan2(a[1] - 1.2, a[0]) - Math.atan2(b[1] - 1.2, b[0])), '#fbf8f1', .010);
  const dent = O.map(([x, y]) => y > -0.6 ? [x * .82, y > 1.6 ? 1.6 + (y - 1.6) * .55 : y] : [Math.sign(x) * (.72 + (Math.abs(x) - .72) * .62), y * .975]);
  sec.dentin = flat(dent, '#f2d9a4', .014);
  const pulpPts = [[-0.55, 0.1], [-0.62, 1.2], [-0.5, 1.7], [-0.25, 1.4], [0, 1.45], [0.25, 1.4], [0.5, 1.7], [0.62, 1.2], [0.55, 0.1]];
  const pm = new THREE.MeshStandardMaterial({ color: '#f0788a', roughness: .45, side: THREE.DoubleSide });
  [pulpPts, [[-0.62, 0.2], [-0.32, 0.2], [-0.69, -5.6], [-0.77, -5.6]], [[0.62, 0.2], [0.32, 0.2], [0.69, -5.6], [0.77, -5.6]]]
    .forEach(pts => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, pts)), pm); m.position.z = .018; ct.add(m); });
  // the groove: dark V on the cut face + a dark line along the chewing surface (back half)
  const fisV = flat(VPTS, '#6a4a3a', .020); fisV.position.y = BOTY; sec.fisMat = fisV.material;
  fis3 = new THREE.Group(); ct.add(fis3);
  { const gm = new THREE.MeshStandardMaterial({ color: '#7a5a48', roughness: .8 });
    const a = new THREE.Mesh(new THREE.BoxGeometry(.1, .03, 1.3), gm); a.position.set(0, 2.9, -.7); fis3.add(a);
  }
  // decay spot at the bottom of the groove (what-if beat)
  decay = new THREE.Mesh(blobGeo(THREE, .7), new THREE.MeshStandardMaterial({ color: DECAY, roughness: .8, side: THREE.DoubleSide })); decay.position.set(0, BOTY + .02, .024); ct.add(decay);
  // food bits + germs hiding in the groove (in front of the cut face)
  const fm = new THREE.MeshStandardMaterial({ color: '#c98a4a', roughness: .6 });
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(.075, 1), fm); m.userData = { x: (i - 2) * .05, y: BOTY + .12 + i * .09, d: i * .1 }; ct.add(m); food.push(m); }
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(L.germGeo, L.germMat); m.userData = { x: (i % 2 ? 1 : -1) * .06, y: BOTY + .1 + i * .1, ph: rnd() * 6 }; ct.add(m); hidden.push(m); }
  const am = new THREE.MeshBasicMaterial({ color: '#ff8a3d', transparent: true, opacity: .9 });
  for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.035, 8, 6), am); m.userData = { a: rnd() * Math.PI * 2, d: rnd() }; ct.add(m); acid.push(m); }
  // sealant: V fill on the cut face (scale.y = fill), thin cap on top, strip along the 3D groove
  const sm = new THREE.MeshPhysicalMaterial({ color: SOFT, roughness: .25, clearcoat: 1, side: THREE.DoubleSide, emissive: '#000000' }); sec.sealMat = sm;
  sealV = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, VPTS)), sm); sealV.position.set(0, BOTY, .026); ct.add(sealV);
  sealCap = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, [[-0.5, 2.83], [-0.25, 2.8], [0, 2.79], [0.25, 2.8], [0.5, 2.83], [0.5, 2.91], [0.25, 2.88], [0, 2.87], [-0.25, 2.88], [-0.5, 2.91]])), sm); sealCap.position.z = .027; ct.add(sealCap);
  seal3 = new THREE.Group(); ct.add(seal3);
  { const a = new THREE.Mesh(new L.RoundedBoxGeometry(.45, .06, 1.35, 3, .025), sm); a.position.set(0, 2.91, -.7); seal3.add(a);
  }
  // blue etching gel + frosty etched patch
  const gm = new THREE.MeshPhysicalMaterial({ color: '#2f6bff', roughness: .25, clearcoat: 1, side: THREE.DoubleSide, transparent: true, opacity: .92 });
  gelV = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, VPTS)), gm); gelV.position.set(0, BOTY, .025); ct.add(gelV);
  gel3 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), gm); gel3.position.set(0, 2.95, -.6); ct.add(gel3);
  frost = new THREE.Mesh(new THREE.BoxGeometry(.9, .03, 1.5), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 0 })); frost.position.set(0, 2.96, -.75); ct.add(frost);
  // one fat bristle (too wide for the groove)
  fat = new THREE.Group(); ct.add(fat);
  { const bm = new THREE.MeshStandardMaterial({ color: '#7fd3ff', roughness: .5 });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, 3, 20), bm); c.position.y = 1.5; fat.add(c);
    const s = new THREE.Mesh(new THREE.SphereGeometry(.3, 20, 12), bm); fat.add(s); }
  // plaque between the teeth (myth beat)
  gapPl = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshPhysicalMaterial({ color: '#f2d35a', roughness: .6, transparent: true, opacity: .9 })); scene.add(gapPl);
  // saliva drops
  const spm = new THREE.MeshPhysicalMaterial({ color: '#8fd6ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .85 });
  for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), spm); d.scale.set(1, 1.3, 1); d.userData = { x: -.6 + rnd() * 1.2, z: -.6 + rnd() * .9, d: i * .09 }; scene.add(d); spit.push(d); }
  paste = new THREE.Mesh(new THREE.CapsuleGeometry(.35, 1.8, 8, 16), new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: .3, clearcoat: 1 })); paste.rotation.z = Math.PI / 2; L.brush.add(paste); paste.position.set(0, 0, -1.25);
  // polishing handpiece with a rubber cup
  cup = new THREE.Group(); scene.add(cup);
  { const wm = new THREE.MeshPhysicalMaterial({ color: '#e9eef3', roughness: .25, clearcoat: 1 });
    const head = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .8, 24), wm); head.position.y = 1.9; cup.add(head);
    const neck = new THREE.Mesh(new THREE.CapsuleGeometry(.32, 5, 8, 16), wm); neck.rotation.z = Math.PI / 2; neck.position.set(2.9, 1.95, 0); cup.add(neck);
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, 1.0, 12), L.titanium); shank.position.y = 1.1; cup.add(shank);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(.42, .3, .55, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#8fd0ff', roughness: .7, side: THREE.DoubleSide })); c.position.y = .3; cup.add(c); }
  // curing light: wand + blue beam
  light = new THREE.Group(); scene.add(light);
  { const wm = new THREE.MeshPhysicalMaterial({ color: '#f4f6f8', roughness: .25, clearcoat: 1 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.45, 6, 8, 16), wm); body.rotation.z = Math.PI / 2 - .35; body.position.set(3.3, 2.4, 0); light.add(body);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1.2, 24), new THREE.MeshPhysicalMaterial({ color: '#ff8a3d', roughness: .1, clearcoat: 1, transparent: true, opacity: .85 })); tip.position.set(0, 1.2, 0); light.add(tip);
    beam = new THREE.Mesh(new THREE.CylinderGeometry(.42, 1.0, 1.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#1d4dff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    beam.position.y = -.1; light.add(beam); }
  scan = new THREE.Mesh(new THREE.BoxGeometry(5, .08, 3), new THREE.MeshBasicMaterial({ color: '#5ff0ff', transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(scan);
  Object.assign(L.SHOTS, {
    secW: [[2.2, 0.3, 19.5], [0, -0.9, 0]],
    secC: [[1.6, 2.4, 12], [0, 1.2, 0]],
    fis: [[0.9, 4.2, 8.2], [0, 2.35, 0]],
    fisC: [[0.4, 3.6, 4.6], [0, 2.65, 0]],
    top: [[1.0, 7.6, 5.4], [0, 3.5, -.7]],
    gapS: [[3.2, 4.6, 9.5], [1.4, 2.6, 0]],
    bite2: [[1.6, 4.3, 12.5], [-0.4, 3.8, 0]],
  });
  L.onReset(() => {
    L.centerTooth.visible = false;
    ct.visible = true; ct.position.set(0, .7, 0); ct.rotation.set(0, 0, 0);
    [decay, sealV, sealCap, seal3, gelV, gel3, fat, cup, light, scan, gapPl, paste, ...food, ...hidden, ...acid, ...spit].forEach(o => o.visible = false);
    fis3.visible = true; frost.material.opacity = 0; beam.material.opacity = 0;
    sec.sealMat.color.set(CURED); sec.sealMat.emissive.set('#000000');
    sealV.scale.set(1, 1, 1); sealV.position.y = BOTY; sealV.rotation.set(0, 0, 0); sec.fisMat.emissive.set('#000000'); gelV.scale.set(1, 1, 1); seal3.scale.set(1, 1, 1); seal3.position.y = 0;
    L.brush.rotation.set(0, 0, 0); L.brush.scale.setScalar(1); light.children[0].visible = true;
  });
}

// sealant: fill k (0..1) of the groove, cap once k > .85
function setSeal(L, k, soft = 0) {
  if (k <= 0) return;
  sealV.visible = true; sealV.scale.y = Math.min(1, k * 1.15);
  sealCap.visible = k > .85; seal3.visible = true; seal3.scale.set(1, 1, L.clamp(k * 1.3)); seal3.position.z = 0;
  sec.sealMat.color.set(SOFT).lerp(new (sec.sealMat.color.constructor)(CURED), 1 - soft);
}
function setLight(L, t, x, y, on) { light.visible = true; light.position.set(x, y, -.2); beam.material.opacity = on * (.38 + .12 * Math.sin(t * 30)); }
function showFood(t, t0, L) { food.forEach(f => { const k = L.ein(L.seg(t, t0 + f.userData.d, t0 + f.userData.d + .45)); f.visible = k > 0; f.position.set(f.userData.x, L.lerp(5, f.userData.y, k), .3); }); }
function showGerms(t, t0, L, s = 1) { hidden.forEach((m, i) => { const k = L.back(L.seg(t, t0 + i * .12, t0 + i * .12 + .35)) * s; m.visible = k > .01; const u = m.userData;
  m.position.set(u.x + Math.sin(t * 3 + u.ph) * .02, u.y, .34); m.scale.setScalar(.2 * k); m.rotation.set(t * 3 + u.ph, t * 2, 0); }); }
const hit = (t, h, a = .3) => t > h ? a * Math.exp(-(t - h) * 10) : 0;

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, setCam, chip, sparkleAt, warn, halo, brush } = L;
  let blur = 0, flash = 0;
  const whip = i => (t < bs(i) + .35 ? (1 - seg(t, bs(i), bs(i) + .35)) * 13 : 0);
  const LB = 1150, LB2 = 1290, LB3 = 1430;
  const GY = .7 + TOPY;                               // groove top in world y
  L.upper.position.y = 40;

  if (t < be(0)) {                                    // hook: brand-new first molar at ~6 — no decay, right?
    const a = bs(0), d = B[0].dur, s6 = mk(0, 'six', .3), nw = mk(0, 'new', .55), ask = mk(0, 'ask', .8);
    ct.position.y = .7 - 3 * (1 - eout(seg(t, a, s6 + .6)));
    if (t > nw) sparkleAt(0, 4.4, .4, seg(t, nw, nw + .9), 2.2);
    halo.material.opacity = .25 * eout(seg(t, nw, nw + .5)); halo.position.set(0, 3.6, 1.6); halo.scale.set(6, 6, 1);
    setCam('secW', 'secC', ease(seg(t, a + .1, a + d * .7)));
    chip('h1', '🦷 ฟันกรามแท้ซี่แรก', 'dark', LB, t, a + .2, be(0) - .1);
    chip('h2', '🎂 ขึ้นราว 6 ขวบ', 'yel', LB2, t, s6, be(0) - .1, -2);
    chip('h3', 'ไม่ผุหรอก…ใช่ไหม?', 'dark', LB3, t, ask, be(0) - .1, 2);
  } else if (t < be(1)) {                             // deep pits & grooves: food + germs hide inside
    const a = bs(1), d = B[1].dur, sf = mk(1, 'surf', .1), pt = mk(1, 'pit', .3), fd = mk(1, 'food', .55), hd = mk(1, 'hide', .8);
    if (t > pt) { const g = .5 + .5 * Math.sin((t - pt) * 8); sec.fisMat.emissive.setRGB(.25 * g, .12 * g, 0); }
    showFood(t, fd, L); showGerms(t, hd, L);
    blur = whip(1);
    setCam('secC', 'fisC', ease(seg(t, a, fd)));
    chip('p1', '🔍 ด้านบดเคี้ยว', 'dark', LB, t, sf, be(1) - .1);
    chip('p2', 'หลุม + ร่องลึก', 'yel', LB2, t, pt, be(1) - .1, -2);
    chip('p3', '🦠 เศษอาหาร เชื้อโรคซ่อน', 'red', LB3, t, fd + .2, be(1) - .1);
  } else if (t < be(2)) {                             // brush harder? the bristle is wider than the groove
    const a = bs(2), d = B[2].dur, fx = mk(2, 'fix', .05), bt = mk(2, 'but', .4), ms = mk(2, 'miss', .7);
    showFood(t, a - 5, L); showGerms(t, a - 5, L);
    if (t < bt) { brush.visible = true; brush.rotation.set(Math.PI / 2, 0, 0); brush.position.set(Math.sin(t * 22) * 1.1, 4.75 + Math.abs(Math.sin(t * 22)) * .05, -.4); }
    if (t > bt - .1) { fat.visible = true; const k = eout(seg(t, bt, bt + .7)); const bump = t > bt + .7 ? .06 * Math.exp(-(t - bt - .7) * 6) * Math.sin((t - bt) * 40) : 0;
      fat.position.set(0, lerp(4.5, 3.06, k) + bump, .34); }
    if (t > ms) { warn.material.opacity = .85 * (.5 + .5 * Math.sin((t - ms) * 10)); warn.position.set(0, GY - .35, .6); warn.scale.setScalar(.25); }
    flash = hit(t, bt + .7, .18);
    blur = whip(2);
    if (t < bt) setCam('fis', 'fis', 0, .03, t); else setCam('fis', 'fisC', ease(seg(t, bt, bt + .6)));
    chip('b1', '💪 แปรงแรงขึ้น!', 'dark', LB, t, fx, bt - .05);
    chip('b2', 'ขนแปรงใหญ่กว่าร่อง', 'red', LB, t, bt, be(2) - .1);
    chip('b3', '✕ ลงไม่ถึงก้นร่อง', 'dark', LB2, t, ms, be(2) - .1, -3);
  } else if (t < be(3)) {                             // germs make acid -> decay starts at the bottom of the groove
    const a = bs(3), d = B[3].dur, ac = mk(3, 'acid', .3), dc = mk(3, 'decay', .65);
    showFood(t, a - 5, L); showGerms(t, a - 5, L);
    if (t > ac) acid.forEach(m => { const u = m.userData; const p = ((t - ac) * .9 + u.d) % 1; m.visible = true;
      m.position.set(Math.cos(u.a) * .25 * p, BOTY + .25 - p * .2, .36); m.scale.setScalar(1 - p * .5); });
    if (t > dc) { decay.visible = true; const s = eout(seg(t, dc, dc + 1)); decay.scale.set(.2 * s, .14 * s, 1);
      warn.material.opacity = .85 * (.5 + .5 * Math.sin((t - dc) * 10)); warn.position.set(0, .7 + BOTY, .6); warn.scale.setScalar(.25); }
    blur = whip(3);
    setCam('fisC', 'fisC', 0);
    chip('a1', '⏳ ถ้าปล่อยไว้…', 'dark', LB, t, a + .2, be(3) - .1);
    chip('a2', '🦠 เชื้อโรคปล่อยกรด', 'yel', LB2, t, ac, be(3) - .1);
    chip('a3', 'ผุจากก้นร่อง!', 'red', LB3, t, dc + .2, be(3) - .1, 3);
  } else if (t < be(4)) {                             // seal it! "เคลือบหลุมร่องฟัน" — no drilling
    const a = bs(4), d = B[4].dur, fx = mk(4, 'fix', .05), tm = mk(4, 'term', .4), nd = mk(4, 'nodrill', .75);
    const rew = seg(t, a, a + .6);                    // rewind: before any decay
    showGerms(t, a - 5, L, 1 - rew);
    food.forEach(f => { f.visible = rew < 1; f.position.set(f.userData.x, f.userData.y + ein(rew) * 3, .3); });
    if (t > tm) { const g = .5 + .5 * Math.sin(t * 6); setSeal(L, 1, 0); sec.sealMat.emissive.setRGB(.15 * g, .12 * g, .02 * g); sealV.material.opacity = 1;
      sealV.scale.y = back(seg(t, tm, tm + .5)); seal3.scale.z = back(seg(t, tm, tm + .5)); sealCap.visible = t > tm + .4; }
    if (t > tm) sparkleAt(0, GY + .3, .4, seg(t, tm, tm + .8), 1.4);
    flash = .35 * (1 - seg(t, a, a + .3));
    blur = whip(4);
    setCam('fisC', 'fis', ease(seg(t, a + .3, tm + .4)));
    chip('s1', '🛡️ ปิดร่องไว้ก่อนผุ!', 'green', LB, t, fx, be(4) - .1);
    chip('s2', 'เคลือบหลุมร่องฟัน (Sealant)', 'yel', LB2, t, tm, be(4) - .1);
    chip('s3', '✓ ไม่ต้องกรอฟัน', 'dark', LB3, t, nd, be(4) - .1, 2);
  } else if (t < be(5)) {                             // wet = won't stick -> polish, mild acid, rinse, dry
    const a = bs(5), d = B[5].dur, wt = mk(5, 'wet', .05), fl = mk(5, 'fail', .2), so = mk(5, 'so', .4), et = mk(5, 'etch', .55), rn = mk(5, 'rinse', .7), dr = mk(5, 'dry', .85);
    spit.forEach(s => { const k = seg(t, wt + s.userData.d, wt + .5 + s.userData.d); const gone = 1 - seg(t, so, so + .4);
      s.visible = k > 0 && gone > 0; s.position.set(s.userData.x, lerp(7, GY + .12, ein(k)), .3 + s.userData.z * .5); s.scale.set(gone, 1.3 * gone * (k < 1 ? 1 : .55), gone); });
    if (t > fl - .2 && t < so) { const k2 = seg(t, fl + .3, fl + 1.1); setSeal(L, 1, 1); sealCap.visible = false;
      sealV.position.y = BOTY + k2 * 2.5; seal3.position.y = k2 * 2.5; sealV.rotation.z = k2 * 1.5; }
    if (t > so - .3 && t < et) { cup.visible = true; const k = eout(seg(t, so - .3, so + .1)) * (1 - ein(seg(t, et - .35, et)));
      cup.position.set(Math.sin(t * 9) * .25, lerp(9, GY + .02, k), -.4); cup.children[3].rotation.y = t * 40; }
    if (t > et && t < rn + .4) { const g = eout(seg(t, et, et + .4)) * (1 - seg(t, rn, rn + .4)); gelV.visible = gel3.visible = g > .01; gelV.scale.set(1, g, 1); gel3.scale.set(.6 * g, .2 * g, .9 * g); }
    if (t > rn && t < dr) spit.forEach(s => { const k = ((t - rn) * 1.6 + s.userData.d * 3) % 1; s.visible = true; s.position.set(s.userData.x * 1.4, lerp(6, GY + .1, k), .3 + s.userData.z * .5); s.scale.set(.8, 1.1, .8); });
    if (t > rn + .3) frost.material.opacity = .55 * seg(t, rn + .3, dr + .3);
    if (t > dr) sparkleAt(0, GY + .5, .3, seg(t, dr, dr + .8), 1.6);
    blur = whip(5);
    setCam('fis', 'fis', 0);
    chip('w1', '💦 ฟันเปียกน้ำลาย', 'dark', LB, t, wt, so - .05);
    chip('w2', '✕ สารเคลือบยึดไม่อยู่', 'red', LB2, t, fl + .3, so - .05, -3);
    chip('w3', '✨ ขัดให้สะอาด', 'green', LB, t, so, be(5) - .1);
    chip('w4', 'ทากรดอ่อนๆ → ล้างออก', 'yel', LB2, t, et, be(5) - .1);
    chip('w5', '🌬️ เป่าให้แห้ง', 'dark', LB3, t, dr, be(5) - .1, 2);
  } else if (t < be(6)) {                             // liquid sealant flows into the groove, still soft -> curing light
    const a = bs(6), d = B[6].dur, pn = mk(6, 'paint', .05), fw = mk(6, 'flow', .25), sf = mk(6, 'soft', .5), li = mk(6, 'light', .7), hd = mk(6, 'hard', .85);
    frost.material.opacity = .55 * (1 - seg(t, fw, fw + 1));
    const k = ease(seg(t, pn + .2, sf));
    setSeal(L, k, t < hd ? 1 : 1 - seg(t, hd, hd + .6));
    if (t > sf && t < li) { const w = .06 * Math.sin(t * 16); sealV.scale.x = 1 + w; }
    const on = t > li + .4 ? 1 : 0, kin = eout(seg(t, li, li + .45));
    if (t > li - .1) setLight(L, t, 0, lerp(9, GY + .95, kin), on);
    if (on) { const p = .7 + .3 * Math.sin(t * 30); sec.sealMat.emissive.setRGB(.05, .12, .45 * p); halo.material.opacity = .14; halo.position.set(0, GY, 1.6); halo.scale.set(2.6, 2.6, 1); }
    flash = hit(t, hd, .25);
    blur = whip(6);
    setCam('fis', 'fisC', ease(seg(t, a, fw + .4)));
    chip('f1', '🖌️ สารเคลือบเหลวๆ', 'dark', LB, t, pn, be(6) - .1);
    chip('f2', '⬇ ไหลลงร่อง', 'green', LB2, t, fw, sf - .05);
    chip('f3', '🫠 ยังนิ่มอยู่…', 'yel', LB2, t, sf, li - .05, 3);
    chip('f4', '💡 ฉายแสง → แข็งตัว', 'green', LB2, t, li, be(6) - .1);
  } else if (t < be(7)) {                             // sealed: up to 80% fewer chewing-surface cavities in the first 2 years
    const a = bs(7), d = B[7].dur, hp = mk(7, 'help', .25), pc = mk(7, 'pct', .55), yr = mk(7, 'yrs', .8);
    setSeal(L, 1, 0);
    // food + germs bounce off the sealed surface
    food.forEach((f, i) => { const t0 = hp + i * .18, k = seg(t, t0, t0 + .5), k2 = seg(t, t0 + .5, t0 + 1.2); f.visible = k > 0 && k2 < 1;
      f.position.set(f.userData.x * 4 + (i - 2) * .3 * k2 * 4, k < 1 ? lerp(4.5, TOPY + .15, ein(k)) : TOPY + .15 + Math.sin(k2 * Math.PI) * 1.2, .3); });
    if (t > hp) { halo.material.opacity = .12 * (.7 + .3 * Math.sin(t * 5)); halo.position.set(0, GY, 1.6); halo.scale.set(2.6, 2.6, 1); }
    if (t > pc) L.calendar('ฟันผุด้านบดเคี้ยว ลดได้ถึง', '80%', t > be(7) - .3 ? 1 - seg(t, be(7) - .3, be(7)) : back(seg(t, pc, pc + .35)));
    blur = whip(7);
    setCam('fisC', 'fis', ease(seg(t, a, a + d * .5)));
    chip('e1', '🛡️ ร่องปิดสนิท', 'green', LB, t, a + .2, be(7) - .1);
    chip('e2', 'ใน 2 ปีแรก (CDC)', 'yel', LB2, t, yr, be(7) - .1, -2);
  } else if (t < be(8)) {                             // myth: sealed = no brushing? no! between teeth still decays
    const a = bs(8), d = B[8].dur, no = mk(8, 'no', .3), gp = mk(8, 'gap', .5), br = mk(8, 'brush', .7), ck = mk(8, 'check', .88);
    setSeal(L, 1, 0);
    if (t > gp && t < ck) { gapPl.visible = true; const s = eout(seg(t, gp, gp + .5)) * (1 - seg(t, ck - .6, ck)); gapPl.position.set(1.85, 2.4, .15); gapPl.scale.set(.32 * s, .6 * s, .45 * s);
      warn.material.opacity = (t < br ? .85 : 0) * (.5 + .5 * Math.sin((t - gp) * 10)); warn.position.set(1.87, 2.4, .6); warn.scale.setScalar(.35); }
    if (t > br - .2 && t < ck) { brush.visible = true; paste.visible = true; brush.rotation.set(Math.PI / 2, 0, 0);
      brush.position.set(lerp(-6, 1.2, eout(seg(t, br - .2, br + .3))) + (t > br + .3 ? Math.sin(t * 14) * .8 : 0) + ein(seg(t, ck - .3, ck)) * 12, 4.9, -.4); }
    if (t > ck) { scan.visible = t < ck + 1.2; scan.position.set(0, lerp(5, 2.5, seg(t, ck, ck + 1.2)), -.3); }
    flash = hit(t, no, .25);
    blur = whip(8);
    setCam('fis', 'gapS', ease(seg(t, gp - .3, gp + .4)));
    chip('m1', 'เคลือบแล้ว ไม่ต้องแปรง?', 'dark', LB, t, a + .3, no - .05);
    chip('m2', '✕ ไม่ใช่นะ!', 'red', LB, t, no, be(8) - .1, -4);
    chip('m3', '🦠 ซอกฟันยังผุได้', 'yel', LB2, t, gp, be(8) - .1);
    chip('m4', '🪥 ยาสีฟันฟลูออไรด์ + หมอเช็ก', 'green', LB3, t, br, be(8) - .1, 2);
  } else if (t < be(9)) {                             // payoff: groove sealed, chewing for years
    const a = bs(9), d = B[9].dur, ch = mk(9, 'chew', .55);
    setSeal(L, 1, 0);
    L.upper.position.y = t < ch ? lerp(40, 11, eout(seg(t, a + .2, a + 1))) : 11 - 7.5 * Math.max(0, Math.sin((t - ch) * 7));
    L.confetti(t, a); sparkleAt(0, GY + .4, .6, seg(t, a, a + .9), 2.4);
    halo.material.opacity = .3 * eout(seg(t, a, a + .6)); halo.position.set(0, 3, -1);
    if (t < a + .3) flash = .5 * (1 - seg(t, a, a + .3));
    setCam('fis', 'gap', ease(seg(t, a, a + d * .8)));
    chip('y1', '🎉 ยินดีด้วย!', 'green', 190, t, mk(9, 'yay', .1), be(9) - .1);
    chip('y2', '😁 ร่องฟันปิดสนิท', 'dark', 330, t, mk(9, 'seal', .35), be(9) - .1);
  } else {                                            // under the end card
    setSeal(L, 1, 0); L.upper.position.y = 11; setCam('gap', 'gap', 0);
  }
  return { blur, flash };
}

// cover: cut molar, sealant flowing into the groove under the blue curing light
export function cover(t, L) {
  const { lerp, clamp, cam, sparkleAt } = L;
  L.upper.position.y = 40;
  setSeal(L, 1, .4);
  setLight(L, t, 0, 3.54 + .95, 1); light.children[0].visible = false; sec.sealMat.emissive.setRGB(.05, .12, .4);
  sparkleAt(0, 3.9, .4, (t * .8) % 1, 1.6);
  const k = clamp(t / 2);
  cam.position.set(lerp(2.0, 1.8, k), lerp(4.5, 4.4, k), lerp(9.6, 9.0, k)); cam.lookAt(0, 4.35, 0);
  return [
    { text: 'หลุมร่องฟัน', at: [0, 3.1, 0.1], dx: -330, dy: 80 },
    { text: 'แสงสีฟ้า', at: [0.4, 4.6, 0], dx: 90, dy: 0 },
    { text: 'สารเคลือบ', at: [0.3, 3.55, 0.05], dx: 90, dy: 60 },
  ];
}
