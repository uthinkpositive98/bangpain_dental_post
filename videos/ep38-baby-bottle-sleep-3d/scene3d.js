// ep38 ลูกหลับคาขวดนม — cut3d episode (L = tools/cut3d/lib.js)
// Set: the x=0 baby tooth cut in half (enamel, dentin, pulp; as ep35) + a baby milk bottle floating above it.
// Falls asleep sucking the bottle -> milk sugar sits on the tooth, plaque germs make acid -> asleep: milk stays all
// night, acid soaks the tooth (dark) -> night after night: white spot, then a hole = baby bottle tooth decay ->
// finish milk before bed, take the bottle out -> milk film still on the teeth: parent brushes with a smear of fluoride
// toothpaste -> can't spit yet: wipe the foam with a damp clean cloth -> still hooked on the bottle: practise a cup,
// stop the bottle at 1–1½ years -> myth: plain milk is fine to sleep with? no -> payoff.
let ct, sec = {}, spot, spot3, hole, plaque, film, P, bottle, drops = [], milk = [], foam = [], paste, cloth, cup;

function outline() {
  const R = [[0.18, -1.3], [0.54, -5.9], [0.72, -6.05], [0.9, -5.9], [1.12, -3], [1.38, -0.6], [1.32, 0], [1.6, 0.7], [1.74, 1.6], [1.68, 2.35], [1.5, 2.85], [1.15, 3.18], [0.7, 2.95], [0.25, 2.82]];
  return [[0, -1.1], ...R, [0, 2.8], ...R.slice().reverse().map(([x, y]) => [-x, y])];
}
const shapeOf = (THREE, pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
function blobGeo(THREE, seed) { const g = new THREE.CircleGeometry(1, 48); const p = g.attributes.position;
  for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); const r = 1 + .13 * Math.sin(5 * a + seed) + .08 * Math.sin(9 * a + seed * 2); p.setXY(i, Math.cos(a) * r, Math.sin(a) * r); }
  return g; }
const BT = [3.0, 6.6, 0.6];                          // bottle position (upper right of the cut tooth)
const TEAT = [1.3, 5.0, 0.4];                        // where milk drips from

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
  // a small dark hole (cavity) inside the white spot
  hole = new THREE.Mesh(blobGeo(THREE, 2.1), new THREE.MeshStandardMaterial({ color: '#6b4426', roughness: .9, side: THREE.DoubleSide })); hole.position.set(-0.95, 2.8, .03); ct.add(hole);
  const plm = new THREE.MeshPhysicalMaterial({ color: '#f2d35a', roughness: .6, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); plm.clippingPlanes = [P];
  plaque = new THREE.Mesh(L.CROWN, plm); plaque.scale.set(1.05, 1.03, 1.05); ct.add(plaque);
  const flm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .3, clearcoat: .6, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); flm.clippingPlanes = [P];
  film = new THREE.Mesh(L.CROWN, flm); film.scale.set(1.08, 1.05, 1.08); ct.add(film);

  // baby bottle: clear body with milk, aqua collar, teat — built along +y (teat on top), then tilted so the teat points at the tooth
  bottle = new THREE.Group(); scene.add(bottle);
  { const inner = new THREE.Group(); bottle.add(inner);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, 3.4, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: '#e8f6ff', roughness: .1, clearcoat: 1, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false }));
    inner.add(body);
    const bottom = new THREE.Mesh(new THREE.CylinderGeometry(.95, .95, .12, 40), new THREE.MeshPhysicalMaterial({ color: '#bfe7ff', roughness: .2, clearcoat: 1 })); bottom.position.y = -1.7; inner.add(bottom);
    sec.milkIn = new THREE.Mesh(new THREE.CylinderGeometry(.86, .86, 2.4, 40), new THREE.MeshStandardMaterial({ color: '#fffdf6', roughness: .4 })); sec.milkIn.position.y = -.45; sec.milkIn.castShadow = true; inner.add(sec.milkIn);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, .6, 40), new THREE.MeshPhysicalMaterial({ color: '#2EC4B6', roughness: .3, clearcoat: 1 })); collar.position.y = 1.95; collar.castShadow = true; inner.add(collar);
    const tp = [[0, 3.75], [.22, 3.72], [.32, 3.5], [.3, 3.1], [.42, 2.75], [.85, 2.4], [.95, 2.25], [0, 2.25]].map(([x, y]) => new THREE.Vector2(x, y)).reverse();
    const teat = new THREE.Mesh(new THREE.LatheGeometry(tp, 32), new THREE.MeshPhysicalMaterial({ color: '#f4d9a8', roughness: .35, clearcoat: .5, transparent: true, opacity: .92 })); teat.castShadow = true; inner.add(teat);
    // little hearts on the body
    const hm = new THREE.MeshBasicMaterial({ color: '#ff8fab', side: THREE.DoubleSide });
    const hs = new THREE.Shape(); hs.moveTo(0, -.25); hs.bezierCurveTo(-.45, .05, -.2, .35, 0, .15); hs.bezierCurveTo(.2, .35, .45, .05, 0, -.25);
    [[-.4, .2], [.3, -.7]].forEach(([y, a]) => { const h = new THREE.Mesh(new THREE.ShapeGeometry(hs), hm); h.position.set(Math.sin(a) * .97, y, Math.cos(a) * .97); h.rotation.y = a; inner.add(h); });
  }
  // milk drops (white) dripping from the teat onto the crown
  const mm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .15, clearcoat: 1, emissive: '#ffffff', emissiveIntensity: .15 });
  for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.2 + rnd() * .08, 14, 10), mm); c.castShadow = true;
    c.userData = { to: new THREE.Vector3(-1.3 + rnd() * 2.6, 3.5 + rnd() * .25, -1.1 + rnd() * 1.0), d: i * .08 }; scene.add(c); milk.push(c); }
  // acid drops
  const am = new THREE.MeshPhysicalMaterial({ color: '#c6f04a', roughness: .1, clearcoat: 1, transparent: true, opacity: .85, emissive: '#5a7a00', emissiveIntensity: .3 });
  for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), am); d.scale.set(1, 1.35, 1); d.userData = { x: -1.4 + rnd() * 2.6, z: -.9 + rnd() * .8, d: i * .06 }; scene.add(d); drops.push(d); }
  // toothpaste foam bubbles
  const fm = new THREE.MeshPhysicalMaterial({ color: '#f4fbff', roughness: .2, clearcoat: 1, transparent: true, opacity: .9 });
  for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.18 + rnd() * .16, 14, 10), fm); b.userData = { p: new THREE.Vector3(-1.4 + rnd() * 2.8, 3.55 + rnd() * .35, -1.2 + rnd() * 1.2), ph: rnd() * 6 }; scene.add(b); foam.push(b); }
  // tiny toothpaste smear on the brush ("แค่พอชื้น")
  paste = new THREE.Mesh(new THREE.SphereGeometry(.32, 16, 10), new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: .3, clearcoat: 1 })); paste.scale.set(1.6, .45, 1); L.brush.add(paste); paste.position.set(0, 0, -1.25);
  // damp clean cloth
  cloth = new THREE.Mesh(new RoundedBoxGeometry(3.0, .22, 2.0, 3, .1), new THREE.MeshStandardMaterial({ color: '#bde6ff', roughness: .9 })); cloth.castShadow = true; scene.add(cloth);
  { const stripe = new THREE.Mesh(new THREE.BoxGeometry(3.02, .24, .25), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .9 })); cloth.add(stripe); }
  // training cup with two handles
  cup = new THREE.Group(); scene.add(cup);
  { const cm = new THREE.MeshPhysicalMaterial({ color: '#ffd166', roughness: .3, clearcoat: 1, side: THREE.DoubleSide });
    const c = new THREE.Mesh(new THREE.CylinderGeometry(1.0, .82, 2.2, 36, 1, true), cm); c.castShadow = true; cup.add(c);
    const b = new THREE.Mesh(new THREE.CircleGeometry(.82, 36), cm); b.rotation.x = Math.PI / 2; b.position.y = -1.1; cup.add(b);
    const mk = new THREE.Mesh(new THREE.CircleGeometry(.93, 36), new THREE.MeshStandardMaterial({ color: '#fffdf6' })); mk.rotation.x = -Math.PI / 2; mk.position.y = .7; cup.add(mk);
    [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.TorusGeometry(.45, .12, 10, 24, Math.PI), cm); h.rotation.z = -s * Math.PI / 2; h.position.set(s * 1.0, .1, 0); cup.add(h); }); }
  Object.assign(L.SHOTS, {
    btW: [[2.6, 6.8, 23], [1.2, 4.6, 0]],        // tooth + bottle above it
    enam: [[0.4, 4.2, 8.5], [-0.4, 3.0, 0]],
    top: [[1.5, 8.5, 12], [0, 3.4, -.3]],
    sec: [[1.0, 3.0, 13], [0, 2.2, 0]],
  });
  L.onReset(() => {
    L.centerTooth.visible = false;
    ct.visible = true; ct.position.set(0, .7, 0); ct.rotation.set(0, 0, 0);
    [spot, spot3, hole, paste, bottle, cloth, cup, ...drops, ...milk, ...foam].forEach(o => o.visible = false);
    bottle.position.set(...BT); bottle.scale.setScalar(1); bottle.rotation.set(0, 0, 2.3);
    sec.milkIn.scale.y = 1; sec.milkIn.position.y = -.45;
    cup.position.set(-1.2, 6.4, 1.2); cup.scale.setScalar(1); cup.rotation.set(.25, 0, 0);
    plaque.material.opacity = 0; film.material.opacity = 0; spotMat.opacity = 1;
    sec.enamel.material.emissive.set('#000000');
    L.brush.rotation.set(0, 0, 0); L.brush.scale.setScalar(1);
  });
}

function setSpot(k) { spot.visible = spot3.visible = k > .01; sec.spotMat.opacity = k; spot.scale.set(.34 * (.6 + .4 * k), .2 * (.6 + .4 * k), 1); }
function setHole(k) { hole.visible = k > .01; hole.scale.set(.2 * k, .13 * k, 1); }
function bob(t) { bottle.position.y = BT[1] + Math.sin(t * 2.2) * .12; bottle.rotation.z = 2.3 + Math.sin(t * .9) * .08; }
function milkDrip(L, t, t0, n = 14) { milk.forEach((c, i) => { if (i >= n) return; const k = L.seg(t, t0 + c.userData.d, t0 + .6 + c.userData.d); c.visible = k > 0;
  c.position.set(L.lerp(TEAT[0], c.userData.to.x, k), L.lerp(TEAT[1], c.userData.to.y, L.ein(k)), L.lerp(TEAT[2], c.userData.to.z, k)); c.scale.set(1, 1 + .4 * (1 - k), 1); }); }
function milkSit(n = 14, s = 1) { milk.forEach((c, i) => { c.visible = i < n && s > .02; c.position.copy(c.userData.to); c.scale.set(1.3 * s, .55 * s, 1.3 * s); }); }
function acidRain(L, t, t0, n = 12) { drops.forEach((dp, i) => { if (i >= n) return; const k = L.seg(t, t0 + dp.userData.d, t0 + .6 + dp.userData.d); dp.visible = k > 0 && k < 1; dp.position.set(dp.userData.x, L.lerp(6.5, 3.6, L.ein(k)), dp.userData.z); }); }
function acidSit(t, n = 9, s = 1) { drops.forEach((dp, i) => { if (i >= n) return; dp.visible = s > .02; dp.position.set(dp.userData.x * .85, 3.6 + .03 * Math.sin(t * 3 + i), dp.userData.z); dp.scale.set(1.2 * s, .7 * s, 1.2 * s); }); }
function foamOn(t, s) { foam.forEach((b, i) => { b.visible = s > .02; b.position.copy(b.userData.p); b.position.y += .05 * Math.sin(t * 4 + b.userData.ph); b.scale.setScalar(s * (1 + .1 * Math.sin(t * 6 + i))); }); }

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, setCam, chip, sparkleAt, warn, halo, brush } = L;
  let blur = 0, flash = 0, filter = '';
  const whip = i => (t < bs(i) + .35 ? (1 - seg(t, bs(i), bs(i) + .35)) * 13 : 0);
  const hit = (h, a = .3) => t > h ? a * Math.exp(-(t - h) * 10) : 0;
  const LB = 1150, LB2 = 1290, LB3 = 1430;
  const fade = i => (t > be(i) - .3 ? 1 - seg(t, be(i) - .3, be(i)) : 1);
  L.upper.position.y = 40;

  if (t < be(0)) {                                   // hook: sleepy baby sucks the bottle until falling asleep
    const a = bs(0), d = B[0].dur, su = mk(0, 'suck', .25), sl = mk(0, 'sleep', .5), ask = mk(0, 'ask', .85);
    L.upper.position.y = lerp(11, 40, ease(seg(t, a, a + d * .5)));
    bottle.visible = true; bottle.scale.setScalar(back(seg(t, su - .3, su + .2))); bob(t);
    sec.milkIn.scale.y = 1 - .25 * seg(t, su, be(0)); sec.milkIn.position.y = -.45 - 1.2 * .25 * seg(t, su, be(0));
    if (t > su + .3) milkDrip(L, t, su + .3, 4);
    if (t > ask) sparkleAt(BT[0], BT[1] + 1.4, BT[2], seg(t, ask, ask + .8), 2.2);
    setCam('wide', 'btW', ease(seg(t, a, a + d * .55)));
    if (t > sl) filter = `brightness(${lerp(1, .7, seg(t, sl, sl + .6))})`;
    chip('h1', '🍼 ดูดนมจากขวด', 'dark', LB, t, su, be(0) - .1);
    chip('h2', '😴 หลับคาขวด สบายดี?', 'red', LB2, t, sl, be(0) - .1, -2);
  } else if (t < be(1)) {                            // milk has sugar, sits on the tooth; plaque germs make acid
    const a = bs(1), d = B[1].dur, ml = mk(1, 'milk', .08), st = mk(1, 'stick', .3), gm = mk(1, 'germ', .55), ac = mk(1, 'acid', .8);
    bottle.visible = true; bob(t); sec.milkIn.scale.y = .75; sec.milkIn.position.y = -.75;
    filter = 'brightness(.8)';
    if (t < st + .8) milkDrip(L, t, a); else milkSit(14, 1);
    film.material.opacity = .35 * seg(t, st, st + .8);
    if (t > gm) L.germsArrive(t, gm);
    plaque.material.opacity = .5 * seg(t, gm + .3, gm + 1.2);
    if (t > ac) acidRain(L, t, ac);
    blur = whip(1);
    setCam('btW', 'top', ease(seg(t, a + .2, gm)));
    chip('su', '🥛 นมมีน้ำตาลนม (แล็กโทส)', 'dark', LB, t, ml, gm - .05);
    chip('st', 'ค้างบนฟัน', 'yel', LB2, t, st, gm - .05, -2);
    chip('pl', '🦠 คราบจุลินทรีย์', 'yel', LB, t, gm, be(1) - .1);
    chip('ac', '💧 ปล่อยกรด', 'red', LB2, t, ac, be(1) - .1, -2);
  } else if (t < be(2)) {                            // asleep: milk stays all night, acid bites the baby tooth for hours
    const a = bs(2), d = B[2].dur, sl = mk(2, 'sleep', .05), nt = mk(2, 'night', .35), sk = mk(2, 'soak', .6);
    filter = `brightness(${lerp(.75, .55, seg(t, a, a + .6))}) saturate(.75) hue-rotate(12deg)`;
    bottle.visible = true; bottle.position.set(BT[0], BT[1] + Math.sin(t * 1.2) * .06, BT[2]);
    film.material.opacity = .35; plaque.material.opacity = .5; milkSit(14, 1);
    if (t < sk) L.germsArrive(t, a - 3); else L.germsClear(t, sk, sk + 1);
    if (t < sk) { for (let k = 0; k < 3; k++) if (t > a + k * 1.1) acidRain(L, t, a + k * 1.1, 6); }
    if (t > sk) acidSit(t, 9, eout(seg(t, sk, sk + .8)));
    if (t > sk) sec.enamel.material.emissive.setRGB(.18 * (.6 + .4 * Math.sin(t * 5)), .2 * (.6 + .4 * Math.sin(t * 5)), 0);
    if (t > nt) L.calendar('นมค้างในปาก', '🌙', back(seg(t, nt, nt + .4)) * fade(2));
    blur = whip(2);
    setCam('top', 'enam', ease(seg(t, a, a + d * .6)));
    chip('zz', '😴 ตอนหลับ', 'dark', LB, t, sl, be(2) - .1);
    chip('nt', 'นมค้างทั้งคืน', 'red', LB2, t, nt, sk - .05, -2);
    chip('sk', 'กรดกัดฟันน้ำนม หลายชั่วโมง', 'red', LB2, t, sk, be(2) - .1, -2);
  } else if (t < be(3)) {                            // night after night: white spot -> hole = baby bottle tooth decay
    const a = bs(3), d = B[3].dur, ev = mk(3, 'every', .1), wh = mk(3, 'white', .35), ho = mk(3, 'hole', .6), tm = mk(3, 'term', .8);
    const per = Math.max(.2, (wh - ev) / 5), n = Math.max(1, Math.min(7, 1 + Math.floor((t - ev) / per)));
    filter = t < wh ? `brightness(${.6 + .25 * Math.abs(Math.sin(((t - ev) / per) * Math.PI))}) saturate(.8)` : `brightness(${lerp(.6, .9, seg(t, wh, wh + .5))})`;
    film.material.opacity = .3; plaque.material.opacity = .5; milkSit(14, .6); acidSit(t, 9, 1);
    setSpot(ease(seg(t, ev, wh + .6)));
    setHole(back(seg(t, ho, ho + .5)));
    if (t > ev && t < ho) L.calendar('คืนที่', String(n), 1 + .12 * (1 - seg(t, ev + (n - 1) * per, ev + (n - 1) * per + .2)));
    if (t > ho) { warn.material.opacity = .7 * Math.exp(-(t - ho) * 1.2); warn.position.set(-.9, 3.6, .3); warn.scale.setScalar(.55); }
    flash = hit(ho, .2); blur = whip(3);
    setCam('enam', 'enam', 0);
    chip('ws', '⚪ จุดขาวขุ่น', 'yel', LB, t, wh + .1, ho - .05);
    chip('ho', '🕳 ผุเป็นรู', 'red', LB, t, ho, be(3) - .1, -2);
    chip('tm', 'ฟันผุจากขวดนม', 'yel', LB2, t, tm, be(3) - .1, 2);
  } else if (t < be(4)) {                            // fix: finish the milk before bed, take the bottle out
    const a = bs(4), d = B[4].dur, fi = mk(4, 'finish', .1), bd = mk(4, 'bed', .45), out = mk(4, 'out', .75);
    filter = `brightness(${lerp(.75, 1, seg(t, a, a + .5))})`;
    setSpot(.7); setHole(1); film.material.opacity = .3; milkSit(14, .5);
    bottle.visible = true;
    bottle.position.set(BT[0], BT[1], BT[2]); sec.milkIn.scale.y = Math.max(.05, .75 - .7 * seg(t, fi, bd)); sec.milkIn.position.y = -1.65 + 1.2 * sec.milkIn.scale.y;
    if (t > out) { const k = ein(seg(t, out, out + .7)); bottle.position.x += k * 9; bottle.position.y += k * 3; bottle.rotation.z = 2.3 - k * 2; }
    if (t > bd) L.calendar('ก่อนเข้านอน', '✓', back(seg(t, bd, bd + .4)) * fade(4));
    if (t > out) sparkleAt(1.2, 5, .5, seg(t, out + .3, out + 1.1), 2.2);
    flash = t < a + .3 ? .4 * (1 - seg(t, a, a + .3)) : 0;
    setCam('enam', 'btW', ease(seg(t, a, a + .8)));
    chip('fi', '🍼 กินนมให้เสร็จ ก่อนนอน', 'green', LB, t, fi, be(4) - .1);
    chip('ou', 'เอาขวดออกจากปาก', 'yel', LB2, t, out, be(4) - .1, -2);
  } else if (t < be(5)) {                            // milk film still there -> parent brushes, fluoride toothpaste, just a smear
    const a = bs(5), d = B[5].dur, rs = mk(5, 'residue', .05), br = mk(5, 'brush', .35), fl = mk(5, 'fluor', .6), sm = mk(5, 'smear', .82);
    setSpot(.7 - .2 * seg(t, fl, be(5))); setHole(1);
    film.material.opacity = .45 * (1 - seg(t, br + .3, fl + .6)) * (t < br ? (.7 + .3 * Math.sin(t * 8)) : 1);
    milkSit(14, .5 * (1 - seg(t, br + .2, br + .9)));
    if (t > br) foamOn(t, eout(seg(t, br + .3, br + 1)));
    if (t > br - .3) { brush.visible = true; paste.visible = t < fl + .8; paste.scale.set(1.6 * (1 - .6 * seg(t, br + .3, fl + .8)), .45, 1);
      brush.position.set(lerp(-9, 0, eout(seg(t, br - .3, br + .2))) + (t > br + .2 ? Math.sin(t * 14) * .9 : 0), 4.9, -.4); brush.rotation.set(Math.PI / 2, 0, 0); }
    if (t > fl) { sec.enamel.material.emissive.setRGB(0, .12, .32 * (.6 + .4 * Math.sin(t * 6))); sparkleAt(-.4, 3.8, .3, ((t - fl) * 1.2) % 1, 1.8); }
    if (t > sm) { brush.position.set(lerp(0, 1.5, ease(seg(t, sm, sm + .4))), lerp(4.9, 6.2, ease(seg(t, sm, sm + .4))), lerp(-.4, 1.5, ease(seg(t, sm, sm + .4)))); brush.rotation.set(Math.PI / 2 - .9 * ease(seg(t, sm, sm + .4)), 0, 0); }
    blur = whip(5);
    setCam('btW', t < sm ? 'top' : 'top', ease(seg(t, a, a + .8)));
    chip('rs', '🥛 คราบนมยังติดฟัน', 'dark', LB, t, rs, br - .05);
    chip('bb', '🪥 พ่อแม่แปรงให้ลูก', 'green', LB, t, br, be(5) - .1);
    chip('fl', 'ยาสีฟันฟลูออไรด์', 'yel', LB2, t, fl, be(5) - .1, -2);
    chip('sm', 'แค่พอชื้นขนแปรง', 'dark', LB3, t, sm, be(5) - .1, 2);
  } else if (t < be(6)) {                            // baby can't spit yet -> wipe the foam with a damp clean cloth
    const a = bs(6), d = B[6].dur, sp = mk(6, 'spit', .15), cl = mk(6, 'cloth', .45), wp = mk(6, 'wipe', .7);
    setSpot(.5); setHole(1);
    const wipeK = seg(t, wp, wp + 1.0);
    foamOn(t, 1 - ease(wipeK));
    if (t > sp && t < cl) { warn.material.opacity = .6 * (.5 + .5 * Math.sin((t - sp) * 9)); warn.position.set(0, 3.8, .3); warn.scale.setScalar(.7); }
    if (t > cl) { cloth.visible = true; const k = eout(seg(t, cl, cl + .5));
      cloth.position.set(lerp(-8, -1.2, k) + (t > wp ? Math.sin((t - wp) * 9) * 1.4 : 0), lerp(7, 4.0, k), -.5); cloth.rotation.set(0, 0, Math.sin(t * 3) * .08); }
    if (t > wp + .8) sparkleAt(0, 3.9, .4, seg(t, wp + .8, wp + 1.6), 2.2);
    blur = whip(6);
    setCam('top', 'top', 0);
    chip('sp', '👶 ลูกยังบ้วนไม่เป็น', 'dark', LB, t, sp, cl - .05);
    chip('cl', '🧻 ผ้าสะอาดชุบน้ำหมาดๆ', 'green', LB, t, cl, be(6) - .1);
    chip('wp', 'เช็ดฟองออก ไม่ต้องบ้วน', 'yel', LB2, t, wp, be(6) - .1, -2);
  } else if (t < be(7)) {                            // still hooked on the bottle -> practise a cup, stop the bottle at 1–1½ years
    const a = bs(7), d = B[7].dur, hk = mk(7, 'hooked', .05), cp = mk(7, 'cup', .35), qt = mk(7, 'quit', .6), ag = mk(7, 'age', .8);
    setSpot(.4); setHole(1);
    bottle.visible = t < qt + .8; bottle.scale.setScalar(back(seg(t, a, a + .4))); bob(t);
    if (t > qt) { const k = ein(seg(t, qt, qt + .8)); bottle.position.x += k * 10; bottle.rotation.z = 2.3 - k * 3; }
    if (t > hk && t < cp) { warn.material.opacity = .6 * Math.exp(-(t - hk) * 1.2); warn.position.set(BT[0], BT[1], BT[2] + .5); warn.scale.setScalar(.9); }
    if (t > cp) { cup.visible = true; cup.scale.setScalar(back(seg(t, cp, cp + .45))); cup.position.y = 6.4 + Math.sin(t * 2.4) * .1; cup.rotation.z = Math.sin(t * 1.3) * .08; }
    if (t > ag) L.calendar('เลิกขวดนม อายุ (ขวบ)', '1-1½', back(seg(t, ag, ag + .4)) * fade(7));
    flash = hit(ag, .2); blur = whip(7);
    setCam('top', 'btW', ease(seg(t, a, a + .8)));
    chip('hk', '🍼 ติดขวดไปเรื่อยๆ?', 'red', LB, t, hk, cp - .05);
    chip('cp', '🥤 ฝึกดื่มจากแก้ว', 'green', LB, t, cp, be(7) - .1);
    chip('qt', 'เลิกขวดนม', 'yel', LB2, t, qt, be(7) - .1, -2);
  } else if (t < be(8)) {                            // myth: plain milk is fine to sleep with? no — plain or breast milk all night is still a risk
    const a = bs(8), d = B[8].dur, th = mk(8, 'think', .1), no = mk(8, 'no', .45), mo = mk(8, 'mother', .65), rk = mk(8, 'risk', .85);
    setSpot(.4); setHole(1);
    bottle.visible = true; bottle.scale.setScalar(back(seg(t, th - .2, th + .2))); bob(t);
    if (t > th + .3) milkDrip(L, t, th + .3, 8);
    if (t > no && t < mo) { warn.material.opacity = .7 * (.5 + .5 * Math.sin((t - no) * 10)); warn.position.set(-.3, 3.7, .3); warn.scale.setScalar(.6); }
    if (t > rk) { acidRain(L, t, rk, 8); }
    flash = hit(no, .25); blur = whip(8);
    setCam('btW', 'btW', 0);
    chip('m1', '🥛 นมจืด ไม่หวาน หลับคาขวดได้?', 'dark', LB, t, th, no - .05);
    chip('m2', '✕ ไม่ใช่นะ!', 'red', LB, t, no, be(8) - .1, -4);
    chip('m3', 'นมจืด หรือนมแม่ ค้างทั้งคืน', 'yel', LB2, t, mo, be(8) - .1, 2);
    chip('m4', 'ก็เสี่ยงฟันผุ', 'red', LB3, t, rk, be(8) - .1, -2);
  } else if (t < be(9)) {                            // payoff
    const a = bs(9), d = B[9].dur;
    L.upper.position.y = lerp(40, 11, eout(seg(t, a + .5, a + 1.5)));
    L.confetti(t, a); sparkleAt(0, 4, 1, seg(t, a, a + .9), 3);
    halo.material.opacity = .3 * eout(seg(t, a, a + .6)); halo.position.set(0, 3, -1);
    if (t < a + .3) flash = .5 * (1 - seg(t, a, a + .3));
    setCam('enam', 'gap', ease(seg(t, a, a + d * .8)));
    chip('y1', '😴 ลูกหลับสบาย', 'green', 190, t, mk(9, 'happy', .25), be(9) - .1);
    chip('y2', '🦷 ฟันน้ำนมแข็งแรง', 'dark', 330, t, mk(9, 'strong', .5), be(9) - .1);
  } else {
    L.upper.position.y = 11; setCam('gap', 'gap', 0);
  }
  return { blur, flash, filter };
}

// cover: the cut baby tooth under a milk bottle, milk drops on the enamel, white spot starting
export function cover(t, L) {
  const { lerp, clamp, cam, sparkleAt } = L;
  L.upper.position.y = 40;
  bottle.visible = true; bottle.position.set(2.9, 5.8, .6); bottle.rotation.set(0, 0, 2.3 + .05 * Math.sin(t * 2));
  film.material.opacity = .3; plaque.material.opacity = .35; setSpot(.8); milkSit(10, 1); acidSit(t, 5, 1);
  sparkleAt(2.9, 7.2, .6, (t * .8) % 1, 2);
  const k = clamp(t / 2);
  cam.position.set(lerp(2.6, 2.4, k), lerp(6.4, 6.2, k), lerp(19, 18, k)); cam.lookAt(0.9, 5.4, 0);
  return [
    { text: 'ขวดนม', at: [2.4, 6.4, 0.6], dx: 120, dy: -40 },
    { text: 'นมค้าง!', at: [0.6, 3.9, 0.3], dx: 110, dy: -10 },
    { text: 'ฟันน้ำนม', at: [-0.8, 3.0, 0.05], dx: 150, dy: 110 },
  ];
}
