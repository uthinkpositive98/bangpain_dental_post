// ep44 แปรงฟันเสร็จ บ้วนน้ำเยอะๆ ยิ่งสะอาด? — cut3d episode (L = tools/cut3d/lib.js)
// Set: the x=0 tooth cut in half (back half 3D, front = flat cross-section: enamel, dentin, pulp), as in ep43, with a blue
// "fluoride shield" film that builds up on the crown and can be washed off.
// Chain: brush, then rinse 5 times — cleaner? -> but fluoride must stay on the tooth to work; lots of water washes it off ->
// just spit the foam, no rinse -> but brushing only 10 s misses plaque -> brush at least 2 minutes, every tooth, every side ->
// but snacking right after: germs get sugar, acid -> no food or drink for 2 hours after brushing -> but mouthwash right after
// brushing washes fluoride off too -> use it at another time (after lunch) -> summary "แปรงฟัน 2-2-2" ->
// myth: more foam = cleaner? no — what matters is brushing everywhere and long enough -> payoff.
// Sources: กรมอนามัย "แปรงฟัน 2-2-2" (2 times a day with fluoride toothpaste, ≥2 min, no food/drink 2 h after);
// NHS "how to keep your teeth clean" (spit out, don't rinse; no mouthwash straight after brushing).
let ct, sec = {}, plaque, P, shield, shieldMat, fp = [], foam = [], waves = [], drops = [], glass, paste, cookie, crumbs = [], bottle, mwDrops = [], card;

function outline() {
  const R = [[0.18, -1.3], [0.54, -5.9], [0.72, -6.05], [0.9, -5.9], [1.12, -3], [1.38, -0.6], [1.32, 0], [1.6, 0.7], [1.74, 1.6], [1.68, 2.35], [1.5, 2.85], [1.15, 3.18], [0.7, 2.95], [0.25, 2.82]];
  return [[0, -1.1], ...R, [0, 2.8], ...R.slice().reverse().map(([x, y]) => [-x, y])];
}
const shapeOf = (THREE, pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
const SRC = [2.7, 6.2, 0.6];                          // where things come from (upper right of the cut tooth)

export function setup(L) {
  const { THREE, scene, tooth, rnd, RoundedBoxGeometry, canvasTex } = L;
  L.renderer.localClippingEnabled = true;
  P = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
  const en = L.enamel.clone(); en.clippingPlanes = [P]; en.clipShadows = true; en.side = THREE.DoubleSide;
  const rm = L.rootMat.clone(); rm.clippingPlanes = [P]; rm.clipShadows = true; rm.side = THREE.DoubleSide;
  ct = tooth(0, true, en); ct.children[1].material = rm;
  const O = outline();
  const flat = (pts, color, z) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, pts)), new THREE.MeshStandardMaterial({ color, roughness: .55, side: THREE.DoubleSide })); m.position.z = z; ct.add(m); return m; };
  sec.base = flat(O, '#efdcae', .006);
  const crownPts = O.filter(([x, y]) => y > .25); crownPts.unshift([1.45, .3]); crownPts.push([-1.45, .3]);
  sec.enamel = flat(crownPts.sort((a, b) => Math.atan2(a[1] - 1.2, a[0]) - Math.atan2(b[1] - 1.2, b[0])), '#fbf8f1', .010);
  const dent = O.map(([x, y]) => y > -0.6 ? [x * .82, y > 2 ? 2 + (y - 2) * .72 : y] : [Math.sign(x) * (.72 + (Math.abs(x) - .72) * .62), y * .975]);
  sec.dentin = flat(dent, '#f2d9a4', .014);
  const pulpPts = [[-0.55, 0.1], [-0.62, 1.2], [-0.5, 1.8], [-0.25, 1.45], [0, 1.5], [0.25, 1.45], [0.5, 1.8], [0.62, 1.2], [0.55, 0.1]];
  const pm = new THREE.MeshStandardMaterial({ color: '#f0788a', roughness: .45, side: THREE.DoubleSide });
  [pulpPts, [[-0.62, 0.2], [-0.32, 0.2], [-0.69, -5.6], [-0.77, -5.6]], [[0.62, 0.2], [0.32, 0.2], [0.69, -5.6], [0.77, -5.6]]]
    .forEach(pts => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, pts)), pm); m.position.z = .018; ct.add(m); });
  // plaque film over the crown
  const plm = new THREE.MeshPhysicalMaterial({ color: '#f2d35a', roughness: .6, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); plm.clippingPlanes = [P];
  plaque = new THREE.Mesh(L.CROWN, plm); plaque.scale.set(1.05, 1.03, 1.05); ct.add(plaque);
  // fluoride shield: a glowing blue film over the crown (+ a blue band along the cut enamel edge)
  shieldMat = new THREE.MeshPhysicalMaterial({ color: '#5cc8ff', roughness: .15, clearcoat: 1, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, emissive: '#1f8fe0', emissiveIntensity: .55 });
  shieldMat.clippingPlanes = [P];
  shield = new THREE.Mesh(L.CROWN, shieldMat); shield.scale.set(1.08, 1.05, 1.08); ct.add(shield);
  const edge = O.filter(([x, y]) => y > .3).map(([x, y]) => [x * 1.06, y > 2 ? y + .1 : y]);
  sec.edge = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, edge)), shieldMat); sec.edge.position.z = .004; ct.add(sec.edge);
  // fluoride "F" tokens
  const ft = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#2f9ee8'; g.beginPath(); g.arc(64, 64, 58, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.stroke();
    g.fillStyle = '#ffffff'; g.font = 'bold 80px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('F', 64, 68); });
  for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ft, transparent: true, depthWrite: false })); s.scale.set(.45, .45, 1);
    const a = (i / 16) * Math.PI * .9 + .12; s.userData = { to: new THREE.Vector3(Math.cos(a) * 1.8, 1.05 + Math.sin(a) * 2.55, .35 + (i % 3) * .12), from: new THREE.Vector3(SRC[0] + (rnd() - .5) * 2, SRC[1] + rnd() * 1.6, SRC[2] + rnd()), d: (i % 8) * .06, w: rnd() * 6 };
    scene.add(s); fp.push(s); }
  // toothpaste foam bubbles around the crown
  const fm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .15, clearcoat: 1, transparent: true, opacity: .85, emissive: '#cfefff', emissiveIntensity: .15 });
  for (let i = 0; i < 34; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), fm); const a = rnd() * Math.PI;
    b.userData = { p: new THREE.Vector3(Math.cos(a) * (1.4 + rnd() * .9), 3.4 + Math.sin(a) * 1.2 + rnd() * .5, (rnd() - .3) * 1.6 + .4), r: .2 + rnd() * .28, d: rnd() * .5, w: rnd() * 6 };
    scene.add(b); foam.push(b); }
  // rinse water: blue drops pouring down over the crown
  const wm = new THREE.MeshPhysicalMaterial({ color: '#8fd8ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .78, emissive: '#1a5a8a', emissiveIntensity: .25 });
  for (let i = 0; i < 22; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.26, 16, 12), wm); d.userData = { x: -2.2 + rnd() * 4.4, z: -1 + rnd() * 1.8, d: (i % 11) * .05, w: rnd() * 6 }; scene.add(d); waves.push(d); }
  // acid drops
  const am = new THREE.MeshPhysicalMaterial({ color: '#c6f04a', roughness: .1, clearcoat: 1, transparent: true, opacity: .85, emissive: '#5a7a00', emissiveIntensity: .3 });
  for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.17, 14, 10), am); d.scale.set(1, 1.35, 1); d.userData = { x: -1.4 + rnd() * 2.6, z: -.9 + rnd() * .8, d: i * .06 }; scene.add(d); drops.push(d); }
  // glass of water
  glass = new THREE.Group(); scene.add(glass);
  { const gm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transmission: .6, transparent: true, opacity: .35, side: THREE.DoubleSide, depthWrite: false });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.0, .8, 2.8, 40, 1, true), gm); body.position.y = 1.4; glass.add(body);
    const wg = new THREE.CylinderGeometry(.95, .78, 2.4, 40); wg.translate(0, 1.2, 0);
    const water = new THREE.Mesh(wg, new THREE.MeshPhysicalMaterial({ color: '#8fd8ff', roughness: .05, transparent: true, opacity: .7 })); water.position.y = .05; glass.add(water); glass.userData.water = water; }
  // toothpaste stripe on the brush (blue-white)
  paste = new THREE.Mesh(new THREE.CapsuleGeometry(.35, 1.8, 8, 16), new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: .3, clearcoat: 1, emissive: '#5cc8ff', emissiveIntensity: .15 }));
  paste.rotation.z = Math.PI / 2; L.brush.add(paste); paste.position.set(0, 0, -1.25);
  // cookie + crumbs
  cookie = new THREE.Group(); scene.add(cookie);
  { const cm = new THREE.MeshStandardMaterial({ color: '#d9a15a', roughness: .8 }); const c = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .32, 36), cm); c.castShadow = true; cookie.add(c);
    const chm = new THREE.MeshStandardMaterial({ color: '#5a3418', roughness: .6 });
    for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.15, 10, 8), chm); const a = i * 2.4, r = .25 + (i % 3) * .28; s.position.set(Math.cos(a) * r, .17, Math.sin(a) * r); cookie.add(s); }
    for (let i = 0; i < 10; i++) { const s = new THREE.Mesh(new THREE.DodecahedronGeometry(.16 + rnd() * .1, 0), cm); s.userData = { x: -1.2 + rnd() * 2.4, z: -.6 + rnd() * 1, d: i * .06 }; scene.add(s); crumbs.push(s); } }
  // mouthwash bottle (green) + green rinse drops
  bottle = new THREE.Group(); scene.add(bottle);
  { const bm = new THREE.MeshPhysicalMaterial({ color: '#45d18a', roughness: .1, clearcoat: 1, transmission: .3, transparent: true, opacity: .85 });
    const b = new THREE.Mesh(new RoundedBoxGeometry(1.4, 2.6, .9, 4, .3), bm); b.position.y = 1.3; bottle.add(b);
    const nk = new THREE.Mesh(new THREE.CylinderGeometry(.32, .45, .5, 24), bm); nk.position.y = 2.8; bottle.add(nk);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .45, 24), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .3, clearcoat: 1 })); cap.position.y = 3.25; bottle.add(cap); bottle.userData.cap = cap;
    const gd = new THREE.MeshPhysicalMaterial({ color: '#6be8a6', roughness: .05, clearcoat: 1, transparent: true, opacity: .8, emissive: '#1a8a4a', emissiveIntensity: .25 });
    for (let i = 0; i < 18; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.24, 14, 10), gd); d.userData = { x: -2 + rnd() * 4, z: -1 + rnd() * 1.6, d: (i % 9) * .05, w: rnd() * 6 }; scene.add(d); mwDrops.push(d); } }
  // "2-2-2" card
  const ct2 = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2EC4B6'; g.lineWidth = 34; g.strokeRect(17, 17, w - 34, h - 34);
    g.fillStyle = '#16324F'; g.font = 'bold 300px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('2-2-2', w / 2, h / 2 + 14); });
  card = new THREE.Mesh(new RoundedBoxGeometry(5.2, 2.6, .22, 3, .08), [0, 1, 2, 3].map(() => new THREE.MeshStandardMaterial({ color: '#ffffff' })).concat([new THREE.MeshBasicMaterial({ map: ct2, toneMapped: false }), new THREE.MeshStandardMaterial({ color: '#ffffff' })]));
  card.castShadow = true; scene.add(card);
  const calN = document.querySelector('#cal .n'); calN.style.fontSize = '104px'; calN.style.whiteSpace = 'nowrap';
  Object.assign(L.SHOTS, {
    side: [[2.6, 6.4, 22], [1.1, 4.4, 0]],       // tooth + space at the upper right
    enam: [[0.6, 4.6, 10], [0, 3.2, 0]],
    top: [[1.5, 8.5, 12], [0, 3.4, -.3]],
    sky: [[2.2, 5.6, 17], [0.8, 4.6, 0]],
    row: [[3, 8, 27], [0, 3, 0]],                // brushing across several teeth
  });
  L.onReset(() => {
    L.centerTooth.visible = false;
    ct.visible = true; ct.position.set(0, .7, 0); ct.rotation.set(0, 0, 0);
    [paste, glass, cookie, bottle, card, ...fp, ...foam, ...waves, ...drops, ...crumbs, ...mwDrops].forEach(o => o.visible = false);
    plaque.material.opacity = 0; shieldMat.opacity = 0;
    glass.position.set(2.6, 5.2, .8); glass.rotation.set(0, 0, 0); glass.scale.setScalar(1); glass.userData.water.scale.y = 1;
    cookie.position.set(...SRC); cookie.rotation.set(0, 0, 0); cookie.scale.setScalar(1);
    bottle.position.set(2.8, 4.6, .8); bottle.rotation.set(0, 0, 0); bottle.scale.setScalar(1);
    L.brush.rotation.set(0, 0, 0); L.brush.scale.setScalar(1);
  });
}

// ---- helpers
function setShield(k) { shieldMat.opacity = .5 * k; }
function fluor(L, t, mode, k) {      // mode 'in' (fly onto the crown, k=progress), 'on' (resting, k=visibility), 'off' (washed away, k=progress)
  fp.forEach(s => { const u = s.userData; s.visible = true; let p;
    if (mode === 'in') { const kk = L.eout(L.seg(k, u.d, u.d + .55)); p = u.from.clone().lerp(u.to, kk); s.visible = k > u.d; }
    else if (mode === 'on') { p = u.to.clone(); p.y += Math.sin(t * 3 + u.w) * .04; s.visible = k > .02; }
    else { const kk = L.ein(L.seg(k, u.d, u.d + .6)); p = u.to.clone(); p.y -= 6 * kk; p.x += (u.to.x > 0 ? 1 : -1) * 2.5 * kk; s.visible = kk < 1; }
    s.position.copy(p); const sc = .45 * (mode === 'on' ? Math.min(1, k) : 1); s.scale.set(sc, sc, 1); });
}
function brushOn(L, t, t0, t1, x0 = -1.5, x1 = 1.5, y = 4.9, speed = 14) {   // brush scrubbing over the crown between t0 and t1
  const { brush, seg, eout, ein, lerp } = L; if (t < t0 || t > t1 + .4) return;
  brush.visible = true; brush.rotation.set(Math.PI / 2, 0, 0);
  const inK = eout(seg(t, t0, t0 + .35)), outK = ein(seg(t, t1, t1 + .4));
  const mid = (x0 + x1) / 2, amp = (x1 - x0) / 2;
  brush.position.set(lerp(-7, mid, inK) + (t > t0 + .3 ? Math.sin(t * speed) * amp : 0) + outK * 12, y, -.4);
}
function foamUp(L, t, k, scale = 1) { foam.forEach(b => { const u = b.userData; const kk = L.back(L.seg(k, u.d, u.d + .5)); b.visible = kk > .01;
  b.position.copy(u.p); b.position.y += Math.sin(t * 2 + u.w) * .05; b.scale.setScalar(u.r * kk * scale * (1 + .06 * Math.sin(t * 5 + u.w))); }); }
function foamAway(L, t, k, dir = -1) { foam.forEach(b => { const u = b.userData; const kk = L.ein(L.seg(k, u.d * .6, u.d * .6 + .5)); b.visible = kk < 1;
  b.position.copy(u.p); b.position.x += dir * 9 * kk; b.position.y += 2 * kk; b.scale.setScalar(u.r * (1 - .6 * kk)); }); }
function pour(L, t, t0, set = waves) { set.forEach(d => { const k = L.seg(t, t0 + d.userData.d, t0 + 1.0 + d.userData.d); d.visible = k > 0 && k < 1;
  d.position.set(d.userData.x + Math.sin(k * 6 + d.userData.w) * .3, L.lerp(7, 1.4, L.ease(k)), d.userData.z); d.scale.setScalar(1 - .45 * k); }); }
function acidRain(L, t, t0, n = 12) { drops.forEach((dp, i) => { if (i >= n) return; const k = L.seg(t, t0 + dp.userData.d, t0 + .6 + dp.userData.d); dp.visible = k > 0 && k < 1; dp.position.set(dp.userData.x, L.lerp(6.5, 3.6, L.ein(k)), dp.userData.z); }); }
function showGlass(L, t, s, tilt) { glass.visible = s > .01; glass.scale.setScalar(s); glass.position.y = 5.2 + Math.sin(t * 2) * .08; glass.rotation.z = tilt; }

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, setCam, chip, sparkleAt, warn, halo } = L;
  let blur = 0, flash = 0;
  const whip = i => (t < bs(i) + .35 ? (1 - seg(t, bs(i), bs(i) + .35)) * 13 : 0);
  const hit = (h, a = .3) => t > h ? a * Math.exp(-(t - h) * 10) : 0;
  const LB = 1150, LB2 = 1290, LB3 = 1430;
  L.upper.position.y = 40;

  if (t < be(0)) {                                   // hook: brush, then rinse 5 times... cleaner?
    const a = bs(0), d = B[0].dur, ps = mk(0, 'paste', .05), rn = mk(0, 'rinse', .3), ts = mk(0, 'taste', .5), ask = mk(0, 'ask', .8);
    L.upper.position.y = lerp(11, 40, ease(seg(t, a, a + d * .4)));
    brushOn(L, t, ps, rn - .2); paste.visible = t < rn; paste.scale.setScalar(1 - .6 * seg(t, ps + .3, rn));
    if (t < rn + .3) foamUp(L, t, seg(t, ps + .3, rn - .2)); else foamAway(L, t, seg(t, rn + .3, rn + 1.2), 1);
    const per = Math.max(.35, (ask - rn) / 5), n = Math.max(1, Math.min(5, 1 + Math.floor((t - rn) / per)));
    if (t > rn - .3) { showGlass(L, t, back(seg(t, rn - .3, rn)) * (1 - ein(seg(t, be(0) - .3, be(0)))), .55 * Math.abs(Math.sin(Math.PI * (t - rn) / per)));
      glass.userData.water.scale.y = Math.max(.08, 1 - .18 * (t - rn) / per); }
    for (let k = 0; k < 5; k++) if (t > rn + k * per) pour(L, t, rn + k * per);
    if (t > rn) L.calendar('บ้วนรอบที่', String(n), 1 + .12 * (1 - seg(t, rn + (n - 1) * per, rn + (n - 1) * per + .2)));
    if (t > ask) sparkleAt(0, 4.2, .5, seg(t, ask, ask + .8), 2.4);
    setCam('wide', 'side', ease(seg(t, a, a + d * .5)));
    chip('h1', '💦 บ้วนน้ำ 5 รอบ', 'dark', LB, t, rn + .2, be(0) - .1);
    chip('h2', '= ยิ่งสะอาด ?', 'green', LB2, t, ask, be(0) - .1, -2);
  } else if (t < be(1)) {                            // fluoride must stay on the tooth; lots of water washes it off
    const a = bs(1), d = B[1].dur, fl = mk(1, 'fl', .02), st = mk(1, 'stick', .2), sg = mk(1, 'strong', .4), ws = mk(1, 'wash', .65), gn = mk(1, 'gone', .85);
    if (t < ws) fluor(L, t, 'in', seg(t, fl + .2, st + .9)); else fluor(L, t, 'off', seg(t, ws + .2, gn + .4));
    const sh = t < ws ? ease(seg(t, st, sg + .4)) : 1 - ease(seg(t, ws + .3, gn + .3));
    setShield(sh);
    if (t > sg && t < ws) sparkleAt(0, 4.2, .6, seg(t, sg, sg + .9), 2.4);
    if (t > ws) { showGlass(L, t, back(seg(t, ws - .3, ws)) * (1 - ein(seg(t, be(1) - .4, be(1)))), .6 * Math.abs(Math.sin(Math.PI * seg(t, ws, gn + .6) * 2))); pour(L, t, ws + .1); pour(L, t, ws + .9); }
    if (t > gn) { warn.material.opacity = .8 * Math.exp(-(t - gn) * 1.3); warn.position.set(0, 3.6, .4); warn.scale.setScalar(.85); }
    flash = hit(gn, .2); blur = whip(1);
    setCam('side', 'enam', ease(seg(t, a, st + .6)));
    if (t > ws - .2) setCam('enam', 'side', ease(seg(t, ws - .2, ws + .6)));
    chip('fl', '🛡️ ฟลูออไรด์ ช่วยให้ฟันแข็งแรง', 'green', LB, t, st, ws - .05);
    chip('ws', '💦 บ้วนน้ำเยอะ = ล้างออกหมด', 'red', LB, t, ws, be(1) - .1, -2);
  } else if (t < be(2)) {                            // fix: just spit the foam, no rinsing -> fluoride stays
    const a = bs(2), d = B[2].dur, fx = mk(2, 'fix', .02), sp = mk(2, 'spit', .25), nw = mk(2, 'nowater', .45), sy = mk(2, 'stay', .7);
    brushOn(L, t, fx, sp - .1); paste.visible = t < sp;
    if (t < sp) foamUp(L, t, seg(t, fx + .2, sp - .2)); else foamAway(L, t, seg(t, sp, sp + .9), -1);
    if (t < sy) fluor(L, t, 'in', seg(t, fx + .3, sp + .6)); else fluor(L, t, 'on', 1);
    setShield(ease(seg(t, fx + .5, sp + .6)));
    if (t > nw) { const s = back(seg(t, nw, nw + .35)) * (1 - ein(seg(t, sy, sy + .4))); showGlass(L, t, s, 0); glass.userData.water.scale.y = 1;
      warn.material.opacity = .85 * s; warn.position.set(2.6, 6.6, 1.2); warn.scale.setScalar(.9); }
    if (t > sy) { sparkleAt(0, 4.2, .6, seg(t, sy, sy + .9), 2.4); halo.material.opacity = .14 * eout(seg(t, sy, sy + .5)); halo.position.set(0, 3.8, .2); halo.scale.set(7, 7, 1); }
    flash = t < a + .3 ? .4 * (1 - seg(t, a, a + .3)) : 0;
    setCam('side', 'sky', ease(seg(t, a, a + .8)));
    chip('sp', '✓ บ้วนแค่ฟองทิ้ง', 'green', LB, t, sp, be(2) - .1);
    chip('nw', '🚫 ไม่ต้องบ้วนน้ำตาม', 'dark', LB2, t, nw, sy - .05, -2);
    chip('sy', '🛡️ ฟลูออไรด์อยู่ต่อ', 'yel', LB2, t, sy, be(2) - .1, 2);
  } else if (t < be(3)) {                            // but brushing only 10 s misses spots -> plaque left
    const a = bs(3), d = B[3].dur, tn = mk(3, 'ten', .02), ms = mk(3, 'miss', .35), pq = mk(3, 'plaque', .55);
    plaque.material.opacity = .6 - .2 * seg(t, tn + .3, ms);
    setShield(.35); fluor(L, t, 'on', .5);
    brushOn(L, t, tn + .1, ms - .2, -3, -1.2, 4.9, 22);
    if (t > tn + .2) L.calendar('แปรงไป', '10 วิ', back(seg(t, tn + .2, tn + .5)) * (t > be(3) - .3 ? 1 - seg(t, be(3) - .3, be(3)) : 1));
    if (t > pq) { warn.material.opacity = .75 * (.6 + .4 * Math.sin(t * 8)); warn.position.set(.6, 3.5, .5); warn.scale.setScalar(.7); }
    blur = whip(3);
    setCam('sky', 'enam', ease(seg(t, a, a + .9)));
    chip('tn', '⏱ แปรงแค่ 10 วิ', 'red', LB, t, tn + .3, be(3) - .1);
    chip('pq', '🟡 คราบจุลินทรีย์ยังเหลือ', 'yel', LB2, t, pq, be(3) - .1, 2);
  } else if (t < be(4)) {                            // fix: brush at least 2 minutes, every tooth, every side
    const a = bs(4), d = B[4].dur, fx = mk(4, 'fix', .02), tw = mk(4, 'two', .5), ev = mk(4, 'every', .75);
    plaque.material.opacity = .4 * (1 - seg(t, fx + .3, ev));
    setShield(.35 + .65 * seg(t, fx + .3, ev)); fluor(L, t, 'on', 1);
    brushOn(L, t, fx, be(4) - .3, -5, 5, 4.9, 9);
    const sec2 = Math.round(lerp(10, 120, ease(seg(t, fx + .2, tw + .3))));
    if (t > fx + .1) L.calendar('แปรงไป', `${Math.floor(sec2 / 60)}:${String(sec2 % 60).padStart(2, '0')}`, back(seg(t, fx + .1, fx + .4)) * (1 + .12 * (1 - seg(t, tw + .3, tw + .6))));
    if (t > ev) sparkleAt(0, 4.2, .6, seg(t, ev, ev + .9), 2.6);
    flash = t < a + .3 ? .4 * (1 - seg(t, a, a + .3)) : 0;
    setCam('enam', 'row', ease(seg(t, a, a + 1.0)));
    chip('tw', '✓ แปรงนานอย่างน้อย 2 นาที', 'green', LB, t, tw - .2, be(4) - .1);
    chip('ev', 'ทุกซี่ ทุกด้าน', 'dark', LB2, t, ev, be(4) - .1, -2);
  } else if (t < be(5)) {                            // but snacking right after: germs get sugar -> acid
    const a = bs(5), d = B[5].dur, dn = mk(5, 'done', .02), sn = mk(5, 'snack', .3), gm = mk(5, 'germ', .5), ac = mk(5, 'acid', .75);
    setShield(1 - .5 * seg(t, ac, be(5))); fluor(L, t, 'on', 1);
    const fall = seg(t, sn - .2, sn + .5);
    cookie.visible = t < sn + .9; cookie.position.set(lerp(SRC[0], .3, ease(fall)), lerp(SRC[1], 4.4, ease(fall)), lerp(SRC[2], .3, fall)); cookie.rotation.set(.5 * (1 - fall), t, .3 * (1 - fall));
    cookie.scale.setScalar(back(seg(t, dn + .1, dn + .5)) * (1 - ein(seg(t, sn + .5, sn + .9))));
    crumbs.forEach(c => { const k = seg(t, sn + .4 + c.userData.d, sn + 1.0 + c.userData.d); c.visible = k > 0; c.position.set(lerp(.3, c.userData.x, k), lerp(4.4, 3.75, eout(k)), lerp(.3, c.userData.z, k)); c.rotation.set(k * 5, k * 3, 0); });
    if (t > gm) L.germsArrive(t, gm);
    plaque.material.opacity = .45 * seg(t, gm + .2, gm + 1);
    if (t > ac) acidRain(L, t, ac);
    if (t > ac + .5) { warn.material.opacity = .8 * Math.exp(-(t - ac - .5) * 1.4); warn.position.set(0, 3.6, .3); warn.scale.setScalar(.75); }
    flash = hit(ac + .5, .2); blur = whip(5);
    setCam('row', 'side', ease(seg(t, a, a + .8)));
    chip('sn', '🍪 แปรงเสร็จ กินขนมต่อ', 'red', LB, t, sn, be(5) - .1);
    chip('ac', '🦠 ได้น้ำตาล → ปล่อยกรด', 'red', LB2, t, ac, be(5) - .1, -2);
  } else if (t < be(6)) {                            // fix: no food or drink for 2 hours after brushing
    const a = bs(6), d = B[6].dur, fx = mk(6, 'fix', .02), nf = mk(6, 'nofood', .35), hr = mk(6, 'hours', .7);
    L.germsClear(t, fx + .2, nf + .6); fluor(L, t, 'on', 1);
    plaque.material.opacity = .45 * (1 - seg(t, fx + .2, nf + .6));
    setShield(.5 + .5 * seg(t, nf, hr));
    if (t > nf - .2) { const s = back(seg(t, nf - .2, nf + .2)) * (1 - ein(seg(t, be(6) - .4, be(6)))); cookie.visible = s > .01; cookie.scale.setScalar(.8 * s); cookie.position.set(SRC[0], SRC[1], SRC[2]); cookie.rotation.set(.9, t * .6, 0);
      glass.visible = s > .01; glass.scale.setScalar(.7 * s); glass.position.set(SRC[0] - 2.6, SRC[1] - .9, SRC[2]);
      warn.material.opacity = .85 * s; warn.position.set(SRC[0] - 1.3, SRC[1] + .2, SRC[2] + .8); warn.scale.setScalar(1.25); }
    if (t > hr - .1) L.calendar('งดกิน งดดื่ม', '2 ชม.', back(seg(t, hr - .1, hr + .25)));
    if (t > hr) sparkleAt(0, 4.2, .6, seg(t, hr, hr + .9), 2.4);
    flash = t < a + .3 ? .4 * (1 - seg(t, a, a + .3)) : 0;
    setCam('side', 'sky', ease(seg(t, a, a + .8)));
    chip('nf', '✓ หลังแปรง งดกิน งดดื่ม 2 ชม.', 'green', LB, t, nf, be(6) - .1);
  } else if (t < be(7)) {                            // but mouthwash right after washes fluoride off too -> use it at another time
    const a = bs(7), d = B[7].dur, mw = mk(7, 'mw', .02), ws = mk(7, 'wash', .3), fx = mk(7, 'fix', .6), lu = mk(7, 'lunch', .75);
    const s = back(seg(t, mw + .1, mw + .5)) * (1 - ein(seg(t, fx, fx + .4)));
    bottle.visible = s > .01; bottle.scale.setScalar(s); bottle.position.y = 4.6 + Math.sin(t * 2) * .08; bottle.rotation.z = .9 * ease(seg(t, ws - .5, ws));
    bottle.userData.cap.visible = t < ws - .5;
    if (t > ws - .2 && t < fx + .8) { pour(L, t, ws - .2, mwDrops); pour(L, t, ws + .6, mwDrops); }
    if (t < fx) { setShield(1 - ease(seg(t, ws, fx - .2))); if (t < ws) fluor(L, t, 'on', 1); else fluor(L, t, 'off', seg(t, ws + .1, fx)); }
    else { setShield(ease(seg(t, fx + .2, lu + .5))); fluor(L, t, 'in', seg(t, fx + .1, lu + .6)); }
    if (t > ws + .4 && t < fx) { warn.material.opacity = .75 * (.6 + .4 * Math.sin(t * 8)); warn.position.set(0, 3.6, .4); warn.scale.setScalar(.85); }
    if (t > lu) sparkleAt(0, 4.2, .6, seg(t, lu + .2, lu + 1.1), 2.4);
    flash = hit(fx, .3); blur = whip(7);
    setCam('sky', 'side', ease(seg(t, a, a + .8)));
    chip('mw', '🧴 น้ำยาบ้วนปาก ทันทีหลังแปรง', 'red', LB, t, mw + .2, fx - .05);
    chip('ws', '= ล้างฟลูออไรด์ไปด้วย', 'red', LB2, t, ws + .2, fx - .05, -2);
    chip('lu', '✓ ใช้ตอนอื่น เช่น หลังมื้อเที่ยง', 'green', LB, t, fx + .1, be(7) - .1);
  } else if (t < be(8)) {                            // summary: แปรงฟัน 2-2-2
    const a = bs(8), d = B[8].dur, sm = mk(8, 'sum', .02), r1 = mk(8, 'r1', .1), r2 = mk(8, 'r2', .3), r3 = mk(8, 'r3', .5), tm = mk(8, 'term', .7);
    setShield(1); fluor(L, t, 'on', 1);
    brushOn(L, t, r1, r2 - .2, -1.5, 1.5, 4.9, 14);
    if (t > tm) { card.visible = true; const k = back(seg(t, tm, tm + .5)); card.scale.setScalar(1.5 * k); card.position.set(0, 8.6 + Math.sin(t * 2) * .1, 3); card.rotation.set(0, (1 - k) * Math.PI + Math.sin(t) * .08, 0);
      sparkleAt(0, 8.6, 3.2, seg(t, tm + .2, tm + 1.1), 3.6); }
    flash = hit(tm, .35); blur = whip(8);
    setCam('side', 'high', ease(seg(t, a, a + 1.2)));
    chip('r1', '🪥 วันละ 2 ครั้ง', 'dark', LB, t, r1 + .1, be(8) - .1, -2);
    chip('r2', '⏱ นาน 2 นาที', 'dark', LB2, t, r2, be(8) - .1, 2);
    chip('r3', '🍪 งดกิน 2 ชม.', 'dark', LB3, t, r3, be(8) - .1, -2);
  } else if (t < be(9)) {                            // myth: more foam = cleaner? no — brush everywhere, long enough
    const a = bs(9), d = B[9].dur, th = mk(9, 'think', .15), no = mk(9, 'no', .45), ky = mk(9, 'key', .6);
    setShield(1); fluor(L, t, 'on', 1);
    if (t < no) foamUp(L, t, seg(t, th - .2, th + .6), lerp(1, 2.3, ease(seg(t, th + .4, no - .1))));
    else foam.forEach(b => { const u = b.userData; const k = seg(t, no + u.d * .3, no + u.d * .3 + .15); b.visible = k < 1; b.position.copy(u.p); b.scale.setScalar(u.r * 2.3 * (1 + .5 * k)); b.material.opacity = .85; });
    if (t > no) sparkleAt(0, 4, .8, seg(t, no, no + .7), 3);
    brushOn(L, t, ky, be(9) - .3, -5, 5, 4.9, 10);
    if (t > ky + .5) sparkleAt(0, 4.2, .6, seg(t, ky + .5, ky + 1.4), 2.4);
    flash = hit(no, .3); blur = whip(9);
    setCam('high', 'side', ease(seg(t, a, a + .8)));
    if (t > ky) setCam('side', 'row', ease(seg(t, ky, ky + .8)));
    chip('m1', '🫧 ฟองยิ่งเยอะ = ยิ่งสะอาด?', 'dark', LB, t, th, no - .05);
    chip('m2', '✕ ไม่ใช่นะ!', 'red', LB, t, no, be(9) - .1, -4);
    chip('m3', 'แปรงให้ทั่ว + นานพอ', 'yel', LB2, t, ky, be(9) - .1, 2);
  } else if (t < be(10)) {                           // payoff
    const a = bs(10), d = B[10].dur;
    L.upper.position.y = lerp(40, 11, eout(seg(t, a + .5, a + 1.5)));
    setShield(1); fluor(L, t, 'on', 1 - seg(t, a + .5, a + 1.2));
    L.confetti(t, a); sparkleAt(0, 4, 1, seg(t, a, a + .9), 3);
    halo.material.opacity = .3 * eout(seg(t, a, a + .6)); halo.position.set(0, 3, -1);
    if (t < a + .3) flash = .5 * (1 - seg(t, a, a + .3));
    setCam('row', 'gap', ease(seg(t, a, a + d * .8)));
    chip('y1', '🛡️ ฟลูออไรด์อยู่ครบ', 'green', 190, t, mk(10, 'fl', .3), be(10) - .1);
    chip('y2', '😁 ฟันแข็งแรง', 'dark', 330, t, mk(10, 'strong', .6), be(10) - .1);
  } else {
    L.upper.position.y = 11; setShield(1); setCam('gap', 'gap', 0);
  }
  return { blur, flash };
}

// cover: the cut tooth with foam on it and a glass of water tipping over it, fluoride tokens sliding off
export function cover(t, L) {
  const { lerp, clamp, cam, sparkleAt } = L;
  L.upper.position.y = 40;
  setShield(.5); fluor(L, t, 'off', .25);
  foamUp(L, t, 1, .9);
  showGlass(L, t, 1.05, .6); glass.position.set(2.5, 5.6, .7); glass.userData.water.scale.y = .6;
  waves.forEach((d, i) => { if (i > 7) return; d.visible = true; d.position.set(1.8 - i * .45, 5.0 - (i % 3) * .5, .6); d.scale.setScalar(.9); });
  sparkleAt(2.5, 6.4, .6, (t * .8) % 1, 2);
  const k = clamp(t / 2);
  cam.position.set(lerp(2.6, 2.4, k), lerp(6.4, 6.2, k), lerp(18, 17, k)); cam.lookAt(0.9, 5.9, 0);
  return [
    { text: 'น้ำ', at: [2.5, 6.4, 0.7], dx: 90, dy: -40 },
    { text: 'ฟลูออไรด์', at: [1.4, 3.6, 0.4], dx: 120, dy: 60 },
    { text: 'ฟอง', at: [-1.6, 4.4, 0.4], dx: -60, dy: -110 },
  ];
}
