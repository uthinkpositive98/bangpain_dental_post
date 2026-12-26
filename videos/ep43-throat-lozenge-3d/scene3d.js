// ep43 อมลูกอมแก้เจ็บคอทั้งวัน ฟันว่าไง? — cut3d episode (L = tools/cut3d/lib.js)
// Set: the x=0 tooth cut in half (back half 3D, front = flat cross-section: enamel, dentin, pulp), as in ep26, plus a
// throat lozenge floating at the upper right that slowly melts and drips sweet syrup on the crown.
// Chain: sore throat, lozenges all day — fine? -> but most contain sugar, melting slowly: plaque germs eat it, acid ->
// a new one before saliva catches up (counter 1..9) -> chalky white spot (early decay) -> pick sugar-free (read the label),
// germs get nothing -> but sour lemon ones are acids themselves: erosion -> rinse with plain water after -> but crunching a
// hard candy may chip the tooth -> let it melt, don't chew; brush with fluoride toothpaste before bed and stop sucking ->
// myth: herbal lozenges aren't candy so no decay? no — with sugar, they decay too -> payoff.
let ct, sec = {}, spot, spot3, plaque, P, candy, candyMat, wrap, syrup = [], drops = [], spit = [], cubes = [], shards = [], frag, label, glass, paste;

function outline() {
  const R = [[0.18, -1.3], [0.54, -5.9], [0.72, -6.05], [0.9, -5.9], [1.12, -3], [1.38, -0.6], [1.32, 0], [1.6, 0.7], [1.74, 1.6], [1.68, 2.35], [1.5, 2.85], [1.15, 3.18], [0.7, 2.95], [0.25, 2.82]];
  return [[0, -1.1], ...R, [0, 2.8], ...R.slice().reverse().map(([x, y]) => [-x, y])];
}
const shapeOf = (THREE, pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
function blobGeo(THREE, seed) { const g = new THREE.CircleGeometry(1, 48); const p = g.attributes.position;
  for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); const r = 1 + .13 * Math.sin(5 * a + seed) + .08 * Math.sin(9 * a + seed * 2); p.setXY(i, Math.cos(a) * r, Math.sin(a) * r); }
  return g; }
const CANDY = [2.7, 6.0, 0.6];                       // lozenge position (upper right of the cut tooth)
const COL = { honey: '#f0a430', free: '#8fd3ff', lemon: '#ffe14d', herb: '#4f9a3a' };

export function setup(L) {
  const { THREE, scene, tooth, rnd, RoundedBoxGeometry, canvasTex } = L;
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
  // early lesion: chalky white spot (section + chewing surface)
  const spotMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: 1, side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: .25 });
  spot = new THREE.Mesh(blobGeo(THREE, .7), spotMat); spot.position.set(-0.95, 2.86, .026); spot.scale.set(.34, .2, 1); ct.add(spot);
  spot3 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), spotMat); spot3.position.set(-.85, 2.96, -.5); spot3.scale.set(.42, .06, .32); ct.add(spot3);
  sec.spotMat = spotMat;
  // plaque film over the crown
  const plm = new THREE.MeshPhysicalMaterial({ color: '#f2d35a', roughness: .6, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); plm.clippingPlanes = [P];
  plaque = new THREE.Mesh(L.CROWN, plm); plaque.scale.set(1.05, 1.03, 1.05); ct.add(plaque);
  // chipped corner of the crown (a small enamel wedge that flies off) — hidden by default
  frag = new THREE.Mesh(new THREE.TetrahedronGeometry(.42, 0), L.enamel); frag.castShadow = true; scene.add(frag);

  // the lozenge: a glossy translucent disc (colour = flavour) + a twist wrapper that can open
  candyMat = new THREE.MeshPhysicalMaterial({ color: COL.honey, roughness: .08, clearcoat: 1, transmission: .25, thickness: .8, emissive: '#5a2a00', emissiveIntensity: .12 });
  candy = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), candyMat); candy.castShadow = true; scene.add(candy);
  wrap = new THREE.Group(); scene.add(wrap);
  { const wm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .25, clearcoat: 1, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false });
    [-1, 1].forEach(s => { const c = new THREE.Mesh(new THREE.ConeGeometry(.75, 1.3, 7, 1, true), wm); c.rotation.z = s * Math.PI / 2; c.position.x = s * 1.7; c.userData.s = s; wrap.add(c); }); }
  // sweet syrup drops (candy -> crown)
  const sm0 = new THREE.MeshPhysicalMaterial({ color: COL.honey, roughness: .1, clearcoat: 1, transparent: true, opacity: .9 });
  for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.18, 14, 10), sm0); d.scale.set(1, 1.3, 1); d.userData = { x: -1.2 + rnd() * 2.2, z: -.9 + rnd() * .8, d: i * .07 }; scene.add(d); syrup.push(d); }
  sec.syrupMat = sm0;
  // acid drops
  const am = new THREE.MeshPhysicalMaterial({ color: '#c6f04a', roughness: .1, clearcoat: 1, transparent: true, opacity: .85, emissive: '#5a7a00', emissiveIntensity: .3 });
  for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), am); d.scale.set(1, 1.35, 1); d.userData = { x: -1.4 + rnd() * 2.6, z: -.9 + rnd() * .8, d: i * .06 }; scene.add(d); drops.push(d); }
  // saliva / water drops (blue)
  const wm2 = new THREE.MeshPhysicalMaterial({ color: '#8fd8ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .75, emissive: '#1a5a8a', emissiveIntensity: .25 });
  for (let i = 0; i < 18; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.24, 16, 12), wm2); d.userData = { x: -2.2 + rnd() * 4.4, z: -1 + rnd() * 1.6, d: i * .05, w: rnd() * 6 }; scene.add(d); spit.push(d); }
  // sugar cubes
  const cm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .7, sheen: .5, emissive: '#ffffff', emissiveIntensity: .08 });
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new RoundedBoxGeometry(.62, .62, .62, 2, .08), cm); c.castShadow = true; scene.add(c); cubes.push(c); }
  // candy shards when it is crunched
  const shm = new THREE.MeshPhysicalMaterial({ color: COL.lemon, roughness: .1, clearcoat: 1, transmission: .2 });
  for (let i = 0; i < 12; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(.28 + rnd() * .2, 0), shm); const a = rnd() * Math.PI * 2;
    s.userData = { v: new THREE.Vector3(Math.cos(a) * (2 + rnd() * 3), 3 + rnd() * 4, Math.sin(a) * 2 + 1.5), r: rnd() * 8 }; scene.add(s); shards.push(s); }
  // "SUGAR FREE 0" label card next to the sugar-free lozenge
  const lt = canvasTex(512, 320, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2EC4B6'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18);
    g.fillStyle = '#1d6f8a'; g.font = 'bold 64px sans-serif'; g.textAlign = 'center'; g.fillText('SUGAR', w / 2, 92); g.fillText('FREE', w / 2, 160);
    g.fillStyle = '#2EC4B6'; g.font = 'bold 110px sans-serif'; g.fillText('0 g', w / 2, 268); });
  label = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.5, .12, 3, .06), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: '#ffffff' })).concat([new THREE.MeshBasicMaterial({ map: lt, toneMapped: false }), new THREE.MeshStandardMaterial({ color: '#ffffff' })]));
  label.castShadow = true; scene.add(label);
  // glass of plain water
  glass = new THREE.Group(); scene.add(glass);
  { const gm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transmission: .6, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.0, .8, 2.8, 40, 1, true), gm); body.position.y = 1.4; glass.add(body);
    const wg = new THREE.CylinderGeometry(.95, .78, 2.4, 40); wg.translate(0, 1.2, 0);
    const water = new THREE.Mesh(wg, new THREE.MeshPhysicalMaterial({ color: '#8fd8ff', roughness: .05, transparent: true, opacity: .7 })); water.position.y = .05; glass.add(water); glass.userData.water = water; }
  // toothpaste on the brush
  paste = new THREE.Mesh(new THREE.CapsuleGeometry(.35, 1.8, 8, 16), new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: .3, clearcoat: 1 })); paste.rotation.z = Math.PI / 2; L.brush.add(paste); paste.position.set(0, 0, -1.25);
  Object.assign(L.SHOTS, {
    candyW: [[2.6, 6.4, 22], [1.1, 4.4, 0]],     // tooth + lozenge above it
    enam: [[0.4, 4.2, 8.5], [-0.4, 3.0, 0]],
    top: [[1.5, 8.5, 12], [0, 3.4, -.3]],
    sky: [[2.2, 5.2, 17], [0.8, 4.4, 0]],
    biteC: [[5.5, 6.2, 15], [0, 3.8, 0]],        // crunch close-up
  });
  L.onReset(() => {
    L.centerTooth.visible = false;
    ct.visible = true; ct.position.set(0, .7, 0); ct.rotation.set(0, 0, 0);
    [spot, spot3, paste, frag, label, glass, candy, wrap, ...syrup, ...drops, ...spit, ...cubes, ...shards].forEach(o => o.visible = false);
    candy.position.set(...CANDY); candy.rotation.set(0, 0, 0); candy.scale.set(1, .5, 1); candyMat.color.set(COL.honey); sec.syrupMat.color.set(COL.honey);
    wrap.position.set(...CANDY); wrap.children.forEach(c => { c.position.x = c.userData.s * 1.7; c.scale.setScalar(1); });
    glass.position.set(2.4, 5.0, .8); glass.rotation.set(0, 0, 0); glass.scale.setScalar(1); glass.userData.water.scale.y = 1;
    plaque.material.opacity = 0; spotMat.opacity = 1;
    sec.enamel.material.emissive.set('#000000'); sec.enamel.material.color.set('#fbf8f1');
    L.brush.rotation.set(0, 0, 0); L.brush.scale.setScalar(1);
  });
}

function setSpot(k) { spot.visible = spot3.visible = k > .01; sec.spotMat.opacity = k; spot.scale.set(.34 * (.6 + .4 * k), .2 * (.6 + .4 * k), 1); }
function showCandy(L, t, flavour, s = 1) {
  candy.visible = s > .01; candyMat.color.set(COL[flavour]); sec.syrupMat.color.set(COL[flavour]);
  candy.position.set(CANDY[0], CANDY[1] + Math.sin(t * 2.2) * .12, CANDY[2]); candy.rotation.set(.35 + Math.sin(t * .9) * .15, t * .6, .2);
  candy.scale.set(s, s * .5, s);
}
// sweet syrup drips from the lozenge onto the crown (one drip burst starting at t0)
function drip(L, t, t0, dur = .9) {
  syrup.forEach(d => { const kk = L.seg(t, t0 + d.userData.d, t0 + dur * .7 + d.userData.d); d.visible = kk > 0 && kk < 1;
    d.position.set(L.lerp(CANDY[0] - .6, d.userData.x, kk), L.lerp(CANDY[1] - .3, 3.7, L.ein(kk)), L.lerp(CANDY[2], d.userData.z, kk)); });
}
function acidRain(L, t, t0, n = 12) { drops.forEach((dp, i) => { if (i >= n) return; const k = L.seg(t, t0 + dp.userData.d, t0 + .6 + dp.userData.d); dp.visible = k > 0 && k < 1; dp.position.set(dp.userData.x, L.lerp(6.5, 3.6, L.ein(k)), dp.userData.z); }); }
function salivaWash(L, t, t0) { spit.forEach(d => { const k = L.seg(t, t0 + d.userData.d, t0 + 1.1 + d.userData.d); d.visible = k > 0 && k < 1;
  d.position.set(d.userData.x + Math.sin(k * 6 + d.userData.w) * .3, L.lerp(7, 1.6, L.ease(k)), d.userData.z); d.scale.setScalar(1 - .5 * k); }); }
function setChipped(L, k) { // the right cusp corner is gone after the crunch: frag rests there at k=0, flies away by k=1
  frag.visible = k < 1; const e = L.eout(k);
  frag.position.set(1.25 + 3 * e, 3.55 + 2.5 * Math.sin(k * Math.PI) - 4 * k * k, .2 + 2 * e); frag.rotation.set(k * 9, k * 6, .4);
}

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, setCam, chip, sparkleAt, warn, halo, brush } = L;
  let blur = 0, flash = 0;
  const whip = i => (t < bs(i) + .35 ? (1 - seg(t, bs(i), bs(i) + .35)) * 13 : 0);
  const hit = (h, a = .3) => t > h ? a * Math.exp(-(t - h) * 10) : 0;
  const LB = 1150, LB2 = 1290, LB3 = 1430;
  L.upper.position.y = 40;

  if (t < be(0)) {                                   // hook: sore throat, lozenges all day... fine?
    const a = bs(0), d = B[0].dur, sr = mk(0, 'sore', .05), su = mk(0, 'suck', .25), ok = mk(0, 'ok', .55), ask = mk(0, 'ask', .85);
    L.upper.position.y = lerp(11, 40, ease(seg(t, a, a + d * .5)));
    const op = seg(t, su, su + .6);                   // the wrapper twists open
    showCandy(L, t, 'honey', back(seg(t, sr + .1, sr + .6)));
    wrap.visible = op < 1 && t > sr + .1; wrap.position.copy(candy.position);
    wrap.children.forEach(c => { c.position.x = c.userData.s * (1.7 + 3 * ein(op)); c.scale.setScalar(1 - op); });
    if (t > ok) drip(L, t, ok, 1.0);
    if (t > ask) sparkleAt(CANDY[0], CANDY[1] + .6, CANDY[2], seg(t, ask, ask + .8), 2.4);
    setCam('wide', 'candyW', ease(seg(t, a, a + d * .55)));
    chip('h1', '🍬 อมทั้งวัน คอชุ่ม', 'dark', LB, t, su, be(0) - .1);
    chip('h2', '= ฟันไม่เป็นไร ?', 'green', LB2, t, ok + .3, be(0) - .1, -2);
  } else if (t < be(1)) {                            // most contain sugar; slow melt -> plaque germs eat it -> acid
    const a = bs(1), d = B[1].dur, sg = mk(1, 'sugar', .05), ml = mk(1, 'melt', .25), gm = mk(1, 'germ', .45), et = mk(1, 'eat', .62), ac = mk(1, 'acid', .75);
    showCandy(L, t, 'honey', 1 - .25 * seg(t, ml, be(1)));
    cubes.forEach((c, i) => { if (i > 4) return; const k = back(seg(t, sg + .2 + i * .08, sg + .6 + i * .08)); const go = seg(t, et, et + .6);
      c.visible = k > 0 && go < 1; c.position.set(lerp(CANDY[0] - 1.6 + i * .8, -1 + i * .5, ease(go)), lerp(CANDY[1] + 1.4, 3.9, ease(go)), lerp(CANDY[2], -.3, go)); c.rotation.set(t * 2 + i, t * 3, 0); c.scale.setScalar(.6 * k * (1 - ein(go) * .7)); });
    if (t > ml) drip(L, t, ml, 1.0);
    if (t > gm) L.germsArrive(t, gm);
    plaque.material.opacity = .55 * seg(t, gm + .3, gm + 1.2);
    if (t > ac) acidRain(L, t, ac);
    if (t > ac + .5) { warn.material.opacity = .8 * Math.exp(-(t - ac - .5) * 1.4); warn.position.set(-.8, 3.6, .2); warn.scale.setScalar(.6); }
    flash = hit(ac + .5, .2);
    blur = whip(1);
    setCam('candyW', 'top', ease(seg(t, a + .3, ac)));
    chip('su', '🍬 ลูกอมส่วนใหญ่มีน้ำตาล', 'dark', LB, t, sg + .1, be(1) - .1);
    chip('pl', '🦠 คราบจุลินทรีย์ กินน้ำตาล', 'yel', LB2, t, gm, ac - .05);
    chip('ac', '💧 ปล่อยกรด กัดเคลือบฟัน', 'red', LB2, t, ac, be(1) - .1, -2);
  } else if (t < be(2)) {                            // a new one before saliva catches up -> white spot
    const a = bs(2), d = B[2].dur, nw = mk(2, 'new', .05), lt = mk(2, 'late', .35), wh = mk(2, 'white', .6), er = mk(2, 'early', .85);
    const per = Math.max(.45, (wh - nw) / 8), n = Math.max(1, Math.min(9, 1 + Math.floor((t - nw) / per)));
    const kk = ((t - nw) % per) / per;                // each lozenge pops in and melts
    showCandy(L, t, 'honey', t > nw ? back(seg(kk, 0, .25)) * (1 - .5 * kk) : 1);
    for (let k = 0; k < 9; k++) if (t > nw + k * per) { drip(L, t, nw + k * per, per); acidRain(L, t, nw + k * per + .2, 6); }
    L.germsArrive(t, a - 3);
    if (t > lt) salivaWash(L, t, lt);
    plaque.material.opacity = .5;
    setSpot(ease(seg(t, wh, wh + 1)));
    if (t > wh) { halo.material.opacity = .08 * eout(seg(t, wh, wh + .4)); halo.position.set(-.9, 3.6, .5); halo.scale.set(2.5, 2.5, 1); }
    if (t > nw) L.calendar('เม็ดที่', String(n), t > be(2) - .3 ? 1 - seg(t, be(2) - .3, be(2)) : 1 + .12 * (1 - seg(t, nw + (n - 1) * per, nw + (n - 1) * per + .2)));
    if (t > er) { warn.material.opacity = .7 * Math.exp(-(t - er) * 1.2); warn.position.set(-.9, 3.6, .3); warn.scale.setScalar(.55); }
    blur = whip(2);
    setCam('top', 'candyW', ease(seg(t, a, a + .8)));
    if (t > wh - .3) setCam('candyW', 'enam', ease(seg(t, wh - .3, wh + .8)));
    chip('nw', '🔁 อมเม็ดใหม่ไม่หยุด', 'red', LB, t, nw + .2, be(2) - .1);
    chip('lt', '💦 น้ำลายล้างกรดไม่ทัน', 'dark', LB2, t, lt, be(2) - .1, -2);
    chip('ws', '⚪ จุดขาวขุ่น = ฟันผุระยะแรก', 'yel', LB3, t, wh + .4, be(2) - .1, 2);
  } else if (t < be(3)) {                            // fix: sugar-free lozenge, read the label -> germs get nothing
    const a = bs(3), d = B[3].dur, pk = mk(3, 'pick', .05), lb = mk(3, 'label', .4), sv = mk(3, 'starve', .65);
    setSpot(1 - .3 * seg(t, sv, be(3)));
    const sw = seg(t, pk + .1, pk + .5);
    showCandy(L, t, sw < .5 ? 'honey' : 'free', sw < .5 ? 1 - ein(sw * 2) : back((sw - .5) * 2));
    if (t > lb) { label.visible = true; const k = back(seg(t, lb, lb + .45)); label.position.set(-.3, 6.3 + Math.sin(t * 2) * .08, .6); label.scale.setScalar(k); label.rotation.set(0, -.25 + Math.sin(t) * .08, 0); }
    if (t < sv) L.germsArrive(t, a - 3); else L.germsClear(t, sv, be(3) - .3);
    plaque.material.opacity = .5 * (1 - seg(t, sv, be(3)));
    if (t > sv) sparkleAt(-.3, 3.8, .3, seg(t, sv + .3, sv + 1.1), 2);
    flash = t < a + .3 ? .5 * (1 - seg(t, a, a + .3)) : 0;
    setCam('enam', 'sky', ease(seg(t, a, a + .8)));
    if (t > sv - .2) setCam('sky', 'top', ease(seg(t, sv - .2, sv + .8)));
    chip('pk', '✓ ลูกอมไม่มีน้ำตาล (Sugar-free)', 'green', LB, t, pk + .2, be(3) - .1);
    chip('lb', '🔍 ดูฉลากก่อน', 'dark', LB2, t, lb, sv - .05);
    chip('sv', '🦠 เชื้อโรคไม่ได้กินน้ำตาล', 'dark', LB2, t, sv, be(3) - .1, -2);
  } else if (t < be(4)) {                            // but sour lemon flavours are acids themselves -> erosion
    const a = bs(4), d = B[4].dur, so = mk(4, 'sour', .05), lm = mk(4, 'lemon', .3), ac = mk(4, 'acid', .5), tm = mk(4, 'term', .8);
    setSpot(.7);
    showCandy(L, t, t < lm ? 'free' : 'lemon', t < lm ? 1 : back(seg(t, lm, lm + .4)));
    if (t > lm) candy.position.x += Math.sin(t * 40) * .05 * Math.exp(-(t - lm) * 2);   // "จี๊ด" shiver
    for (let k = 0; k < 4; k++) if (t > ac + k * .55) acidRain(L, t, ac + k * .55, 8);
    const er = seg(t, ac + .3, tm + .8);
    sec.enamel.material.color.set('#fbf8f1').lerp(new L.THREE.Color('#e6d6b2'), er);
    sec.enamel.material.emissive.setRGB(.25 * er * (.5 + .5 * Math.sin(t * 8)), 0, 0);
    if (t > tm) { warn.material.opacity = .7 * Math.exp(-(t - tm) * 1.2); warn.position.set(0, 3.5, .3); warn.scale.setScalar(.8); }
    flash = hit(ac, .2);
    blur = whip(4);
    setCam('top', 'candyW', ease(seg(t, a, a + .7)));
    if (t > ac) setCam('candyW', 'enam', ease(seg(t, ac, ac + .9)));
    chip('so', '🍋 รสเปรี้ยวจี๊ด = กรด', 'red', LB, t, lm, be(4) - .1);
    chip('tm', 'ฟันกร่อน (Erosion)', 'yel', LB2, t, tm, be(4) - .1, -2);
  } else if (t < be(5)) {                            // fix: after the lozenge, drink plain water and rinse
    const a = bs(5), d = B[5].dur, dn = mk(5, 'done', .05), wt = mk(5, 'water', .3), rs = mk(5, 'rinse', .6);
    setSpot(.6);
    showCandy(L, t, 'lemon', 1 - ein(seg(t, dn + .1, dn + .6)));
    const er = 1 - .6 * seg(t, rs, be(5));
    sec.enamel.material.color.set('#fbf8f1').lerp(new L.THREE.Color('#e6d6b2'), er);
    glass.visible = t > wt - .2; glass.scale.setScalar(back(seg(t, wt - .2, wt + .2)) * (1 - ein(seg(t, be(5) - .4, be(5)))));
    glass.position.y = 5.0 + Math.sin(t * 2) * .08; glass.rotation.z = .5 * Math.sin(Math.PI * seg(t, wt + .2, rs + .2));
    glass.userData.water.scale.y = Math.max(.05, 1 - .9 * seg(t, wt + .3, rs + .2));
    if (t > wt + .3) salivaWash(L, t, wt + .3);
    if (t > rs) salivaWash(L, t, rs);
    if (t > rs + .4) sparkleAt(-.2, 3.8, .3, seg(t, rs + .4, rs + 1.2), 2);
    flash = t < a + .3 ? .4 * (1 - seg(t, a, a + .3)) : 0;
    setCam('enam', 'candyW', ease(seg(t, a, a + .8)));
    chip('wt', '💧 ดื่มน้ำเปล่า', 'green', LB, t, wt, be(5) - .1);
    chip('rs', '😮‍💨 บ้วนปาก ล้างกรด', 'dark', LB2, t, rs, be(5) - .1, -2);
  } else if (t < be(6)) {                            // but crunching a hard candy may chip the tooth
    const a = bs(6), d = B[6].dur, sk = mk(6, 'suck', .05), cr = mk(6, 'crunch', .35), cp = mk(6, 'chip', .65);
    setSpot(.5);
    const fall = seg(t, sk + .2, cr - .1);            // the lemon lozenge drops onto the chewing surface
    candy.visible = t < cr + .05; candyMat.color.set(COL.lemon); candy.scale.set(.75, .4, .75);
    candy.position.set(lerp(CANDY[0], .6, ease(fall)), lerp(CANDY[1], 4.05, ease(fall)), lerp(CANDY[2], .2, fall)); candy.rotation.set(.2, t, 0);
    const bite = t < cr ? ein(seg(t, cr - .45, cr)) : 1 - ease(seg(t, cr + .25, cr + 1.1));
    L.upper.position.y = lerp(14, 4.15, bite);
    shards.forEach(s => { const dt = t - cr; s.visible = dt > 0 && dt < 1.6; if (!s.visible) return; const v = s.userData.v;
      s.position.set(.6 + v.x * dt * .6, 4.2 + v.y * dt * .6 - 4.9 * dt * dt * .6, .2 + v.z * dt * .4); s.rotation.set(dt * s.userData.r, dt * 5, 0); });
    if (t > cr) setChipped(L, seg(t, cr + .05, cr + 1.1));
    if (t > cr) { warn.material.opacity = .8 * Math.exp(-(t - cr) * 1.2); warn.position.set(1.25, 3.6, .3); warn.scale.setScalar(.6); }
    flash = hit(cr, .55);
    blur = whip(6);
    setCam('enam', 'biteC', ease(seg(t, a, a + .8)), t > cr && t < cr + .4 ? .25 * (1 - seg(t, cr, cr + .4)) : 0, t);
    chip('cr', '💥 กัดกร๊วม!', 'red', LB, t, cr, be(6) - .1, -4);
    chip('cp', 'เม็ดแข็ง → ฟันบิ่น', 'yel', LB2, t, cp, be(6) - .1, 2);
  } else if (t < be(7)) {                            // fix: let it melt, don't chew; brush with fluoride before bed, then no more
    const a = bs(7), d = B[7].dur, ml = mk(7, 'melt', .05), nc = mk(7, 'nochew', .25), ni = mk(7, 'night', .4), br = mk(7, 'brush', .5), st = mk(7, 'stop', .85);
    setSpot(.5 - .3 * seg(t, br, st)); setChipped(L, 1);
    if (t < ni) { showCandy(L, t, 'free', (1 - .7 * seg(t, ml, ni)) * back(seg(t, ml - .1, ml + .3))); if (t > ml + .2) drip(L, t, ml + .2, 1.2); }
    if (t > nc && t < ni) { warn.material.opacity = .6; warn.position.set(CANDY[0], CANDY[1], CANDY[2] + .5); warn.scale.setScalar(.75); }
    if (t > br) { brush.visible = t < st + .3; paste.visible = t < br + 1.2; paste.scale.setScalar(1 - .7 * seg(t, br + .3, br + 1.2));
      brush.position.set(lerp(-6, 0, eout(seg(t, br, br + .4))) + (t > br + .4 ? Math.sin(t * 14) * .9 : 0), 4.9, -.4); brush.rotation.set(Math.PI / 2, 0, 0);
      if (t > st - .1) brush.position.x += ein(seg(t, st - .1, st + .3)) * 12; }
    if (t > st) { showCandy(L, t, 'honey', 1 - ein(seg(t, st + .5, st + .9)) ); candy.position.set(1.0, 5.4, .2); warn.material.opacity = .8; warn.position.set(1.0, 5.4, .7); warn.scale.setScalar(.75); }
    if (t > br + .6) sparkleAt(-.2, 3.8, .3, seg(t, br + .6, br + 1.4), 2);
    blur = whip(7);
    setCam('biteC', 'candyW', ease(seg(t, a, a + .7)));
    if (t > ni - .2) setCam('candyW', 'top', ease(seg(t, ni - .2, ni + .6)));
    chip('ml', '✓ อมให้ละลายเอง อย่าเคี้ยว', 'green', LB, t, ml + .1, ni - .05);
    chip('br', '🌙 ก่อนนอน แปรงฟัน + ยาสีฟันฟลูออไรด์', 'green', LB, t, ni, be(7) - .1);
    chip('st', '🚫 แปรงแล้ว ไม่อมต่อ', 'dark', LB2, t, st, be(7) - .1, -2);
  } else if (t < be(8)) {                            // myth: herbal lozenges aren't candy -> no decay? no — with sugar they do
    const a = bs(8), d = B[8].dur, th = mk(8, 'think', .1), no = mk(8, 'no', .5), sg = mk(8, 'sugar', .7);
    setSpot(.3); setChipped(L, 1);
    showCandy(L, t, 'herb', back(seg(t, th, th + .4)));
    if (t > sg) { cubes.forEach((c, i) => { if (i > 5) return; const k = back(seg(t, sg + i * .07, sg + .4 + i * .07)); c.visible = k > 0;
        c.position.set(CANDY[0] - 1.9 + i * .75, CANDY[1] + 1.4 + (i % 2) * .5, CANDY[2]); c.scale.setScalar(.55 * k); c.rotation.set(t + i, t * 1.4, 0); });
      L.germsArrive(t, sg + .3); drip(L, t, sg + .2, 1.1); }
    flash = hit(no, .25);
    blur = whip(8);
    setCam('top', 'candyW', ease(seg(t, a, a + .8)));
    chip('m1', '🌿 ลูกอมสมุนไพร ไม่ใช่ขนม = ไม่ผุ?', 'dark', LB, t, th, no - .05);
    chip('m2', '✕ ไม่ใช่นะ!', 'red', LB, t, no, be(8) - .1, -4);
    chip('m3', 'มีน้ำตาล ก็ผุได้เหมือนกัน', 'yel', LB2, t, sg, be(8) - .1, 2);
  } else if (t < be(9)) {                            // payoff
    const a = bs(9), d = B[9].dur;
    L.upper.position.y = lerp(40, 11, eout(seg(t, a + .5, a + 1.5)));
    L.confetti(t, a); sparkleAt(0, 4, 1, seg(t, a, a + .9), 3);
    halo.material.opacity = .3 * eout(seg(t, a, a + .6)); halo.position.set(0, 3, -1);
    if (t < a + .3) flash = .5 * (1 - seg(t, a, a + .3));
    setCam('candyW', 'gap', ease(seg(t, a, a + d * .8)));
    chip('y1', '🎉 คอชุ่ม', 'green', 190, t, mk(9, 'throat', .3), be(9) - .1);
    chip('y2', '😁 ฟันก็ปลอดภัย', 'dark', 330, t, mk(9, 'safe', .6), be(9) - .1);
  } else {
    L.upper.position.y = 11; setCam('gap', 'gap', 0);
  }
  return { blur, flash };
}

// cover: the cut tooth with a honey lozenge above it dripping syrup; acid already on the enamel
export function cover(t, L) {
  const { lerp, clamp, cam, sparkleAt } = L;
  L.upper.position.y = 40;
  showCandy(L, t, 'honey', 1.05); candy.position.set(2.5, 5.4, .6);
  plaque.material.opacity = .4; setSpot(.8);
  drops.forEach((dp, i) => { if (i > 6) return; dp.visible = true; dp.position.set(dp.userData.x, 4.2 + (i % 3) * .5, dp.userData.z + .4); });
  syrup.forEach((d, i) => { if (i > 3) return; d.visible = true; d.position.set(2.0 - i * .35, 4.9 - i * .25, .5); });
  sparkleAt(2.5, 6.2, .6, (t * .8) % 1, 2);
  const k = clamp(t / 2);
  cam.position.set(lerp(2.6, 2.4, k), lerp(6.4, 6.2, k), lerp(18, 17, k)); cam.lookAt(0.9, 5.9, 0);
  return [
    { text: 'ลูกอม', at: [2.5, 5.6, 0.6], dx: 80, dy: -40 },
    { text: 'กรด!', at: [0.6, 4.6, 0.3], dx: -230, dy: -10 },
    { text: 'เคลือบฟัน', at: [-0.8, 3.4, 0.05], dx: 140, dy: 90 },
  ];
}
