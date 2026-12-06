// ep35 กินขนมก่อนนอน ไม่แปรงฟัน — cut3d episode (L = tools/cut3d/lib.js)
// Set: the x=0 tooth cut in half (enamel, dentin, pulp; as ep25/ep26) + a cookie floating above it.
// Late-night snack, no brushing -> crumbs stick, plaque germs eat sugar, release acid -> asleep: saliva flow drops, acid
// soaks the tooth all night (scene goes dark) -> night after night: chalky white spot (early decay) -> brush before bed
// with fluoride toothpaste >= 2 min -> but snack again after brushing -> กรมอนามัย 2-2-2 -> crumbs in the gap the brush
// can't reach -> floss -> myth: rinsing with water is enough? no -> payoff (morning).
let ct, sec = {}, spot, spot3, plaque, P, cookie, drops = [], spit = [], crumbs = [], gapBits = [], floss, paste, moon;

function outline() {
  const R = [[0.18, -1.3], [0.54, -5.9], [0.72, -6.05], [0.9, -5.9], [1.12, -3], [1.38, -0.6], [1.32, 0], [1.6, 0.7], [1.74, 1.6], [1.68, 2.35], [1.5, 2.85], [1.15, 3.18], [0.7, 2.95], [0.25, 2.82]];
  return [[0, -1.1], ...R, [0, 2.8], ...R.slice().reverse().map(([x, y]) => [-x, y])];
}
const shapeOf = (THREE, pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
function blobGeo(THREE, seed) { const g = new THREE.CircleGeometry(1, 48); const p = g.attributes.position;
  for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); const r = 1 + .13 * Math.sin(5 * a + seed) + .08 * Math.sin(9 * a + seed * 2); p.setXY(i, Math.cos(a) * r, Math.sin(a) * r); }
  return g; }
const CK = [2.9, 6.3, 0.6];                          // cookie position (upper right of the cut tooth)
const NIGHT = 'brightness(.55) saturate(.75) hue-rotate(12deg)';

export function setup(L) {
  const { THREE, scene, tooth, rnd, RoundedBoxGeometry } = L;
  L.renderer.localClippingEnabled = true;
  P = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const en = L.enamel.clone(); en.clippingPlanes = [P]; en.clipShadows = true; en.side = THREE.DoubleSide;
  const rm = L.rootMat.clone(); rm.clippingPlanes = [P]; rm.clipShadows = true; rm.side = THREE.DoubleSide;
  ct = tooth(0, true, en); ct.children[1].material = rm;
  const O = outline();
  const flat = (pts, color, z) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, pts)), new THREE.MeshStandardMaterial({ color, roughness: .55, side: THREE.DoubleSide, emissive: '#000000' })); m.position.z = z; ct.add(m); return m; };
  sec.base = flat(O, '#efdcae', .006);
  const crownPts = O.filter(([x, y]) => y > .25); crownPts.unshift([1.45, .3]); crownPts.push([-1.45, .3]);
  sec.enamel = flat(crownPts.sort((a, b) => Math.atan2(a[1] - 1.2, a[0]) - Math.atan2(b[1] - 1.2, b[0])), '#fbf8f1', .010);
  const dent = O.map(([x, y]) => y > -0.6 ? [x * .82, y > 2 ? 2 + (y - 2) * .72 : y] : [Math.sign(x) * (.72 + (Math.abs(x) - .72) * .62), y * .975]);
  sec.dentin = flat(dent, '#f2d9a4', .014);
  const pulpPts = [[-0.55, 0.1], [-0.62, 1.2], [-0.5, 1.8], [-0.25, 1.45], [0, 1.5], [0.25, 1.45], [0.5, 1.8], [0.62, 1.2], [0.55, 0.1]];
  const pm = new THREE.MeshStandardMaterial({ color: '#f0788a', roughness: .45, side: THREE.DoubleSide });
  [pulpPts, [[-0.62, 0.2], [-0.32, 0.2], [-0.69, -5.6], [-0.77, -5.6]], [[0.62, 0.2], [0.32, 0.2], [0.69, -5.6], [0.77, -5.6]]]
    .forEach(pts => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, pts)), pm); m.position.z = .018; ct.add(m); });
  const spotMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 1, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: .25 });
  spot = new THREE.Mesh(blobGeo(THREE, .7), spotMat); spot.position.set(-0.95, 2.86, .026); spot.scale.set(.34, .2, 1); ct.add(spot);
  spot3 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), spotMat); spot3.position.set(-.85, 2.96, -.5); spot3.scale.set(.42, .06, .32); ct.add(spot3);
  sec.spotMat = spotMat;
  const plm = new THREE.MeshPhysicalMaterial({ color: '#f2d35a', roughness: .6, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); plm.clippingPlanes = [P];
  plaque = new THREE.Mesh(L.CROWN, plm); plaque.scale.set(1.05, 1.03, 1.05); ct.add(plaque);

  // chocolate-chip cookie (with a bite taken out)
  cookie = new THREE.Group(); scene.add(cookie);
  { const cg = new THREE.CylinderGeometry(1.5, 1.5, .42, 40); const p = cg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z); if (r > .1) { const k = 1 + .06 * Math.sin(7 * a) + .04 * Math.sin(13 * a); p.setX(i, x * k); p.setZ(i, z * k); } }
    cg.computeVertexNormals();
    const body = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: '#d79b52', roughness: .8 })); body.castShadow = true; cookie.add(body);
    const chm = new THREE.MeshStandardMaterial({ color: '#4a2a17', roughness: .5 });
    for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.17, 10, 8), chm); const a = i * 2.3, r = .35 + (i % 3) * .35; c.position.set(Math.cos(a) * r, .2, Math.sin(a) * r); c.scale.y = .6; cookie.add(c); }
    cookie.rotation.x = 1.1; }
  // crumbs (fall on the crown) — brown bits
  const crm = new THREE.MeshStandardMaterial({ color: '#c98a45', roughness: .85 });
  for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.DodecahedronGeometry(.17 + rnd() * .1, 0), crm); c.castShadow = true;
    c.userData = { to: new THREE.Vector3(-1.3 + rnd() * 2.6, 3.55 + rnd() * .3, -1.1 + rnd() * 1.0), d: i * .05, r: rnd() * 6 }; scene.add(c); crumbs.push(c); }
  // crumbs wedged in the gap between the cut tooth and its right neighbour
  [[1.9, 3.3, .3], [1.95, 2.8, -.3], [1.88, 3.6, -.8]].forEach(p => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(.3, 0), crm); m.userData.to = new THREE.Vector3(...p); scene.add(m); gapBits.push(m); });
  // acid drops
  const am = new THREE.MeshPhysicalMaterial({ color: '#c6f04a', roughness: .1, clearcoat: 1, transparent: true, opacity: .85, emissive: '#5a7a00', emissiveIntensity: .3 });
  for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), am); d.scale.set(1, 1.35, 1); d.userData = { x: -1.4 + rnd() * 2.6, z: -.9 + rnd() * .8, d: i * .06 }; scene.add(d); drops.push(d); }
  // saliva / water drops (blue)
  const sm = new THREE.MeshPhysicalMaterial({ color: '#8fd8ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .75, emissive: '#1a5a8a', emissiveIntensity: .25 });
  for (let i = 0; i < 18; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.24, 16, 12), sm); d.userData = { x: -2.2 + rnd() * 4.4, z: -1 + rnd() * 1.6, d: i * .05, w: rnd() * 6 }; scene.add(d); spit.push(d); }
  floss = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 7, 8), new THREE.MeshStandardMaterial({ color: '#e8fbff', emissive: '#4fc3f7', emissiveIntensity: .7 })); floss.rotation.x = Math.PI / 2; scene.add(floss);
  paste = new THREE.Mesh(new THREE.CapsuleGeometry(.35, 1.8, 8, 16), new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: .3, clearcoat: 1 })); paste.rotation.z = Math.PI / 2; L.brush.add(paste); paste.position.set(0, 0, -1.25);
  // crescent moon (night beats): a glowing disc with a darker disc offset
  moon = new THREE.Group(); scene.add(moon);
  { const m1 = new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#fff3b0' })); moon.add(m1);
    const m2 = new THREE.Mesh(new THREE.CircleGeometry(.92, 40), new THREE.MeshBasicMaterial({ color: '#3d5a86' })); m2.position.set(.45, .3, .01); moon.add(m2); }
  Object.assign(L.SHOTS, {
    ckW: [[2.6, 6.6, 22], [1.1, 4.4, 0]],        // tooth + cookie above it
    enam: [[0.4, 4.2, 8.5], [-0.4, 3.0, 0]],
    top: [[1.5, 8.5, 12], [0, 3.4, -.3]],
    gapR: [[4.2, 6.2, 11], [1.2, 3.0, -.2]],
    sec: [[1.0, 3.0, 13], [0, 2.2, 0]],
  });
  L.onReset(() => {
    L.centerTooth.visible = false;
    ct.visible = true; ct.position.set(0, .7, 0); ct.rotation.set(0, 0, 0);
    [spot, spot3, paste, floss, moon, cookie, ...drops, ...spit, ...crumbs, ...gapBits].forEach(o => o.visible = false);
    cookie.position.set(...CK); cookie.scale.setScalar(1); cookie.rotation.set(1.1, 0, 0);
    plaque.material.opacity = 0; spotMat.opacity = 1;
    sec.enamel.material.emissive.set('#000000');
    L.brush.rotation.set(0, 0, 0); L.brush.scale.setScalar(1);
  });
}

function setSpot(k) { spot.visible = spot3.visible = k > .01; sec.spotMat.opacity = k; spot.scale.set(.34 * (.6 + .4 * k), .2 * (.6 + .4 * k), 1); }
function crumbFall(L, t, t0, n = 14) { crumbs.forEach((c, i) => { if (i >= n) return; const k = L.seg(t, t0 + c.userData.d, t0 + .6 + c.userData.d); c.visible = k > 0;
  c.position.set(L.lerp(CK[0] - .5, c.userData.to.x, k), L.lerp(CK[1] - .3, c.userData.to.y, L.ein(k)) + Math.sin(k * Math.PI) * 1.0, L.lerp(CK[2], c.userData.to.z, k)); c.rotation.set(c.userData.r + k * 4, k * 3, 0); c.scale.setScalar(1); }); }
function crumbsSit(n = 14, s = 1) { crumbs.forEach((c, i) => { c.visible = i < n && s > 0; c.position.copy(c.userData.to); c.rotation.set(c.userData.r, 0, 0); c.scale.setScalar(s); }); }
function acidRain(L, t, t0, n = 12) { drops.forEach((dp, i) => { if (i >= n) return; const k = L.seg(t, t0 + dp.userData.d, t0 + .6 + dp.userData.d); dp.visible = k > 0 && k < 1; dp.position.set(dp.userData.x, L.lerp(6.5, 3.6, L.ein(k)), dp.userData.z); }); }
// acid drops resting on the enamel (soaking), wobbling
function acidSit(t, n = 9, s = 1) { drops.forEach((dp, i) => { if (i >= n) return; dp.visible = s > .02; dp.position.set(dp.userData.x * .85, 3.6 + .03 * Math.sin(t * 3 + i), dp.userData.z); dp.scale.set(1.2 * s, .7 * s, 1.2 * s); }); }
function salivaWash(L, t, t0, n = 18, slow = 1) { spit.forEach((d, i) => { if (i >= n) return; const k = L.seg(t, t0 + d.userData.d * slow, t0 + 1.1 * slow + d.userData.d * slow); d.visible = k > 0 && k < 1;
  d.position.set(d.userData.x + Math.sin(k * 6 + d.userData.w) * .3, L.lerp(7, 1.6, L.ease(k)), d.userData.z); d.scale.setScalar(1 - .5 * k); }); }

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, setCam, chip, sparkleAt, warn, halo, brush } = L;
  let blur = 0, flash = 0, filter = '';
  const whip = i => (t < bs(i) + .35 ? (1 - seg(t, bs(i), bs(i) + .35)) * 13 : 0);
  const hit = (h, a = .3) => t > h ? a * Math.exp(-(t - h) * 10) : 0;
  const LB = 1150, LB2 = 1290, LB3 = 1430;
  const bob = () => { cookie.position.y = CK[1] + Math.sin(t * 2.2) * .12; cookie.rotation.z = Math.sin(t * .9) * .25; };
  const moonAt = (k) => { moon.visible = false; return; moon.position.set(-2.6, 6.6, -.5); moon.scale.setScalar(.9 * back(k)); moon.lookAt(L.cam.position); };
  L.upper.position.y = 40;

  if (t < be(0)) {                                   // hook: late night, sweet snack, sleepy... skip brushing?
    const a = bs(0), d = B[0].dur, sn = mk(0, 'snack', .2), nb = mk(0, 'nobrush', .5), ask = mk(0, 'ask', .88);
    L.upper.position.y = lerp(11, 40, ease(seg(t, a, a + d * .5)));
    cookie.visible = true; cookie.scale.setScalar(back(seg(t, sn - .2, sn + .3))); bob();
    if (t > sn + .4) crumbFall(L, t, sn + .4, 6);
    if (t > ask) sparkleAt(CK[0], CK[1] + 1.4, CK[2], seg(t, ask, ask + .8), 2.2);
    setCam('wide', 'ckW', ease(seg(t, a, a + d * .55)));
    if (t > nb) { filter = `brightness(${lerp(1, .7, seg(t, nb, nb + .6))})`; }
    chip('h1', '🌙 ดึกแล้ว กินขนมหวานๆ', 'dark', LB, t, a + .4, be(0) - .1);
    chip('h2', '😪 ไม่แปรงฟัน นอนเลย?', 'red', LB2, t, nb, be(0) - .1, -2);
  } else if (t < be(1)) {                            // crumbs stick, plaque germs eat sugar and release acid
    const a = bs(1), d = B[1].dur, cr = mk(1, 'crumb', .05), gm = mk(1, 'germ', .25), sg = mk(1, 'sugar', .5), ac = mk(1, 'acid', .65), bt = mk(1, 'bite', .85);
    cookie.visible = t < gm; bob();
    if (t < gm) crumbFall(L, t, a - .2); else crumbsSit(14, 1 - .5 * seg(t, sg, ac));
    if (t > gm) L.germsArrive(t, gm);
    plaque.material.opacity = .55 * seg(t, gm + .3, gm + 1.2);
    if (t > ac) acidRain(L, t, ac);
    if (t > bt) { warn.material.opacity = .8 * Math.exp(-(t - bt) * 1.4); warn.position.set(-.8, 3.6, .2); warn.scale.setScalar(.6); }
    flash = hit(bt, .2); blur = whip(1);
    setCam('ckW', 'top', ease(seg(t, a + .2, gm + .6)));
    chip('cr', '🍪 เศษขนมติดฟัน', 'dark', LB, t, cr + .1, gm - .05);
    chip('pl', '🦠 คราบจุลินทรีย์', 'yel', LB, t, gm, be(1) - .1);
    chip('su', '🍬 กินน้ำตาล', 'dark', LB2, t, sg, ac - .05);
    chip('ac', '💧 ปล่อยกรด กัดเคลือบฟัน', 'red', LB2, t, ac, be(1) - .1, -2);
  } else if (t < be(2)) {                            // asleep: saliva flow drops, nobody washes the acid -> soaks all night
    const a = bs(2), d = B[2].dur, sl = mk(2, 'sleep', .05), sv = mk(2, 'saliva', .2), nw = mk(2, 'nowash', .45), sk = mk(2, 'soak', .7);
    filter = `brightness(${lerp(.7, .55, seg(t, a, a + .6))}) saturate(.75) hue-rotate(12deg)`;
    moonAt(seg(t, sl, sl + .5));
    plaque.material.opacity = .5; if (t < nw) L.germsArrive(t, a - 3); else L.germsClear(t, nw, nw + 1); crumbsSit(14, .5);
    if (t > sv) salivaWash(L, t, sv, 3, 2.2);          // only a few slow drops
    if (t < sk) { for (let k = 0; k < 3; k++) if (t > a + k * 1.1) acidRain(L, t, a + k * 1.1, 6); }
    if (t > nw) acidSit(t, 9, eout(seg(t, nw, nw + .8)));
    if (t > sk) { sec.enamel.material.emissive.setRGB(.18 * (.6 + .4 * Math.sin(t * 5)), .2 * (.6 + .4 * Math.sin(t * 5)), 0); }
    blur = whip(2);
    setCam('top', 'enam', ease(seg(t, a, a + d * .6)));
    chip('zz', '😴 ตอนหลับ น้ำลายไหลน้อยลง', 'dark', LB, t, sv, be(2) - .1);
    chip('nw', 'ไม่มีใครล้างกรด', 'red', LB2, t, nw, sk - .05, -2);
    chip('sk', '🌙 กรดแช่ฟันทั้งคืน', 'red', LB2, t, sk, be(2) - .1, -2);
  } else if (t < be(3)) {                            // night after night -> chalky white spot = early decay
    const a = bs(3), d = B[3].dur, ev = mk(3, 'every', .15), wh = mk(3, 'white', .45), er = mk(3, 'early', .8);
    const per = (wh - ev) / 6, n = Math.max(1, Math.min(7, 1 + Math.floor((t - ev) / per)));
    const night = Math.sin(((t - ev) / per) * Math.PI);
    filter = t < wh ? `brightness(${.6 + .25 * Math.abs(night)}) saturate(.8)` : `brightness(${lerp(.6, .9, seg(t, wh, wh + .5))})`;
    moonAt(1);
    plaque.material.opacity = .5; crumbsSit(14, .45); acidSit(t, 9, 1);
    setSpot(ease(seg(t, ev, wh + .8)));
    if (t > wh) { halo.material.opacity = .1 * eout(seg(t, wh, wh + .4)); halo.position.set(-.9, 3.6, .5); halo.scale.set(2.5, 2.5, 1); }
    if (t > ev) L.calendar('คืนที่', String(n), t > be(3) - .3 ? 1 - seg(t, be(3) - .3, be(3)) : 1 + .12 * (1 - seg(t, ev + (n - 1) * per, ev + (n - 1) * per + .2)));
    if (t > er) { warn.material.opacity = .7 * Math.exp(-(t - er) * 1.2); warn.position.set(-.9, 3.6, .3); warn.scale.setScalar(.55); }
    blur = whip(3);
    setCam('enam', 'enam', 0);
    chip('ws', '⚪ จุดขาวขุ่น', 'yel', LB, t, wh + .2, be(3) - .1);
    chip('er', '= ฟันผุระยะแรก', 'red', LB2, t, er, be(3) - .1, -2);
  } else if (t < be(4)) {                            // fix: brush before bed with fluoride toothpaste, >= 2 minutes
    const a = bs(4), d = B[4].dur, br = mk(4, 'brush', .2), fl = mk(4, 'fluor', .45), two = mk(4, 'two', .8);
    filter = `brightness(${lerp(.6, 1, seg(t, a, a + .5))})`;
    setSpot(1 - .6 * ease(seg(t, fl, be(4))));
    L.germsClear(t, br + .2, fl + .8);
    plaque.material.opacity = .5 * (1 - seg(t, br + .2, fl + .8));
    crumbsSit(14, .45 * (1 - seg(t, br + .1, br + .9))); acidSit(t, 9, 1 - seg(t, br, fl));
    brush.visible = true; paste.visible = t < fl + 1; paste.scale.setScalar(1 - .7 * seg(t, br + .3, fl + 1));
    brush.position.set(lerp(-9, 0, eout(seg(t, a + .1, br + .2))) + (t > br + .2 ? Math.sin(t * 14) * .9 : 0), 4.9, -.4); brush.rotation.set(Math.PI / 2, 0, 0);
    if (t > fl) { sec.enamel.material.emissive.setRGB(0, .12, .32 * (.6 + .4 * Math.sin(t * 6))); sparkleAt(-.4, 3.8, .3, ((t - fl) * 1.2) % 1, 1.8); }
    if (t > two) L.calendar('นาที', '2', back(seg(t, two, two + .4)) * (t > be(4) - .3 ? 1 - seg(t, be(4) - .3, be(4)) : 1));
    flash = t < a + .3 ? .5 * (1 - seg(t, a, a + .3)) : 0;
    setCam('enam', 'top', ease(seg(t, a, a + .8)));
    chip('bb', '🪥 แปรงฟันก่อนนอน', 'green', LB, t, br - .1, be(4) - .1);
    chip('fl', 'ยาสีฟันฟลูออไรด์', 'yel', LB2, t, fl, be(4) - .1, -2);
  } else if (t < be(5)) {                            // but snacking again after brushing -> germs get food again
    const a = bs(5), d = B[5].dur, hg = mk(5, 'hungry', .2), ag = mk(5, 'again', .4), fd = mk(5, 'food', .7);
    setSpot(.4);
    cookie.visible = true; cookie.scale.setScalar(back(seg(t, hg, hg + .4))); bob();
    if (t > ag) crumbFall(L, t, ag, 10);
    if (t > fd) { L.germsArrive(t, fd - .4); plaque.material.opacity = .4 * seg(t, fd, fd + .8); warn.material.opacity = .7 * Math.exp(-(t - fd) * 1.2); warn.position.set(-.4, 3.7, .3); warn.scale.setScalar(.6); }
    flash = hit(fd, .2); blur = whip(5);
    setCam('top', 'ckW', ease(seg(t, a, a + .8)));
    chip('hg', '😋 แปรงเสร็จ แอบกินอีกรอบ', 'dark', LB, t, hg, be(5) - .1);
    chip('fd', '🦠 เชื้อโรคได้อาหารอีกแล้ว', 'red', LB2, t, fd, be(5) - .1, -2);
  } else if (t < be(6)) {                            // fix: กรมอนามัย 2-2-2
    const a = bs(6), d = B[6].dur, r = mk(6, 'rule', .15), x1 = mk(6, 'times', .45), x2 = mk(6, 'mins', .62), x3 = mk(6, 'nofood', .8);
    setSpot(.4);
    L.germsClear(t, a + .1, r + .4); plaque.material.opacity = .4 * (1 - seg(t, a + .1, r + .4));
    crumbsSit(10, 1 - ein(seg(t, a + .1, r)));
    cookie.visible = t < x3 + .8; cookie.position.set(CK[0], CK[1], CK[2]);
    if (t > x3) { cookie.position.x += ein(seg(t, x3, x3 + .8)) * 10; cookie.rotation.z = -seg(t, x3, x3 + .8) * 3; }
    if (t > r) L.calendar('กรมอนามัย', '222', back(seg(t, r, r + .4)) * (t > be(6) - .3 ? 1 - seg(t, be(6) - .3, be(6)) : 1));
    if (t > x3) sparkleAt(0, 4.2, .4, seg(t, x3 + .3, x3 + 1.1), 2.4);
    flash = hit(r, .25); blur = whip(6);
    setCam('ckW', 'ckW', 0);
    chip('r1', '🪥 แปรงวันละ 2 ครั้ง (เช้า+ก่อนนอน)', 'green', LB, t, x1, be(6) - .1);
    chip('r2', '⏱ นานอย่างน้อย 2 นาที', 'green', LB2, t, x2, be(6) - .1);
    chip('r3', '🚫 แปรงแล้ว งดกิน 2 ชั่วโมง', 'yel', LB3, t, x3, be(6) - .1);
  } else if (t < be(7)) {                            // crumbs in the gap, bristles can't reach -> floss
    const a = bs(7), d = B[7].dur, gp = mk(7, 'gap', .05), nr = mk(7, 'reach', .25), fs = mk(7, 'floss', .55), cl = mk(7, 'clean', .8);
    setSpot(.3);
    gapBits.forEach((p, i) => { const gone = cl + i * .15; const k = 1 - ein(seg(t, gone, gone + .3)); p.visible = k > 0; p.position.copy(p.userData.to); p.scale.setScalar(k * back(seg(t, gp + i * .1, gp + .4 + i * .1))); if (t > gone) p.position.y += 2 * seg(t, gone, gone + .3); });
    if (t > nr && t < fs) { brush.visible = true; brush.position.set(.2 + Math.sin(t * 14) * .7, 4.9, -.4); brush.rotation.set(Math.PI / 2, 0, 0);
      warn.material.opacity = .7 * Math.exp(-(t - nr - .4) * 1.2); warn.position.set(1.9, 3.2, .4); warn.scale.setScalar(.5); }
    if (t > fs) { floss.visible = true; const k = seg(t, fs, fs + .5); floss.position.set(1.88, lerp(6.5, 3.4, eout(k)) + (k >= 1 ? .35 * Math.sin((t - fs) * 10) : 0), Math.sin(t * 16) * .6); }
    if (t > cl) sparkleAt(1.9, 3.4, .3, seg(t, cl + .3, cl + 1), 1.6);
    blur = whip(7);
    setCam('top', 'gapR', ease(seg(t, a, a + .9)));
    chip('gp', '🍪 เศษติดซอกฟัน', 'dark', LB, t, gp + .2, fs - .05);
    chip('nr', 'ขนแปรงเข้าไม่ถึง', 'red', LB2, t, nr, fs - .05, -2);
    chip('fs', '🧵 ไหมขัดฟัน', 'green', LB, t, fs, be(7) - .1);
    chip('cl', 'เอาเศษออกให้หมด ✨', 'dark', LB2, t, cl, be(7) - .1, 2);
  } else if (t < be(8)) {                            // myth: rinsing with water is enough? no — water doesn't remove plaque
    const a = bs(8), d = B[8].dur, th = mk(8, 'think', .15), no = mk(8, 'no', .5), wt = mk(8, 'water', .7), mb = mk(8, 'must', .9);
    setSpot(.3);
    plaque.material.opacity = t < mb ? .5 : .5 * (1 - seg(t, mb, mb + .8));
    if (t > th) salivaWash(L, t, th + .2);
    if (t > wt) salivaWash(L, t, wt);
    if (t > no && t < mb) { warn.material.opacity = .7 * (.5 + .5 * Math.sin((t - no) * 10)); warn.position.set(-.3, 3.7, .3); warn.scale.setScalar(.6); }
    if (t > mb) { brush.visible = true; brush.position.set(lerp(-9, 0, eout(seg(t, mb, mb + .3))) + Math.sin(t * 14) * .9, 4.9, -.4); brush.rotation.set(Math.PI / 2, 0, 0); }
    flash = hit(no, .25); blur = whip(8);
    setCam('gapR', 'enam', ease(seg(t, a, a + .8)));
    chip('m1', '💧 บ้วนน้ำเปล่าก็พอ?', 'dark', LB, t, th, no - .05);
    chip('m2', '✕ ไม่ใช่นะ!', 'red', LB, t, no, be(8) - .1, -4);
    chip('m3', 'น้ำล้างคราบจุลินทรีย์ไม่ออก', 'yel', LB2, t, wt, be(8) - .1, 2);
  } else if (t < be(9)) {                            // payoff: good morning, healthy teeth
    const a = bs(9), d = B[9].dur;
    L.upper.position.y = lerp(40, 11, eout(seg(t, a + .5, a + 1.5)));
    L.confetti(t, a); sparkleAt(0, 4, 1, seg(t, a, a + .9), 3);
    halo.material.opacity = .3 * eout(seg(t, a, a + .6)); halo.position.set(0, 3, -1);
    if (t < a + .3) flash = .5 * (1 - seg(t, a, a + .3));
    setCam('enam', 'gap', ease(seg(t, a, a + d * .8)));
    chip('y1', '🌙 แปรงก่อนนอน', 'green', 190, t, mk(9, 'bed', .3), be(9) - .1);
    chip('y2', '☀️ ตื่นมา ฟันแข็งแรง', 'dark', 330, t, mk(9, 'wake', .6), be(9) - .1);
  } else {
    L.upper.position.y = 11; setCam('gap', 'gap', 0);
  }
  return { blur, flash, filter };
}

// cover: night, the cut tooth under a cookie; crumbs + acid on the enamel, white spot starting
export function cover(t, L) {
  const { lerp, clamp, cam, sparkleAt } = L;
  L.upper.position.y = 40;
  cookie.visible = true; cookie.position.set(2.8, 5.2, .6); cookie.rotation.set(1.1, 0, .2);
  plaque.material.opacity = .4; setSpot(.8); crumbsSit(10, 1); acidSit(t, 6, 1);
  sparkleAt(2.8, 6.4, .6, (t * .8) % 1, 2);
  const k = clamp(t / 2);
  cam.position.set(lerp(2.6, 2.4, k), lerp(6.4, 6.2, k), lerp(18, 17, k)); cam.lookAt(0.9, 5.6, 0);
  return [
    { text: 'ขนมก่อนนอน', at: [2.0, 5.2, 0.6], dx: -360, dy: -20 },
    { text: 'กรด!', at: [0.6, 3.9, 0.3], dx: 90, dy: -10 },
    { text: 'เคลือบฟัน', at: [-0.8, 3.4, 0.05], dx: 140, dy: 90 },
  ];
}
