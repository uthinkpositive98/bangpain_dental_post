// ep36 อุดฟัน ทำยังไง? — cut3d episode (L = tools/cut3d/lib.js)
// Set: the x=0 tooth cut in half (back half 3D, front = flat cross-section: enamel, dentin, pulp), as in ep25.
// A hole -> just patch over it? germs stay under it -> drill out all the decay -> saliva makes it fail -> dry + bonding ->
// tooth-coloured composite resin (soft) -> blue curing light, layer by layer -> too high, hurts to bite -> articulating paper
// + adjust -> plaque at the margin = decay again -> fluoride brushing, floss, 6-month check -> myth "a filling lasts forever"
// (it wears / cracks) -> payoff: chewing comfortably again.
let ct, sec = {}, ring, cav, cav3, fil, fil3, lump, bump, paper, light, beam, edgeCav, crack, plaque, paste, drill, scan, spit = [], hidden = [], P;
const K = .6;                                       // cavity size after drilling (0 = pit, 1 = touching the pulp)
const DECAY = '#4a2c16', CLEAN = '#b48a52', SOFT = '#fff1c2', CURED = '#f3e7c8';

function outline() {
  const R = [[0.18, -1.3], [0.54, -5.9], [0.72, -6.05], [0.9, -5.9], [1.12, -3], [1.38, -0.6], [1.32, 0], [1.6, 0.7], [1.74, 1.6], [1.68, 2.35], [1.5, 2.85], [1.15, 3.18], [0.7, 2.95], [0.25, 2.82]];
  return [[0, -1.1], ...R, [0, 2.8], ...R.slice().reverse().map(([x, y]) => [-x, y])];
}
const shapeOf = (THREE, pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
function blobGeo(THREE, seed) { const g = new THREE.CircleGeometry(1, 48); const p = g.attributes.position;
  for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); const r = 1 + .13 * Math.sin(5 * a + seed) + .08 * Math.sin(9 * a + seed * 2); p.setXY(i, Math.cos(a) * r, Math.sin(a) * r); }
  return g; }

export function setup(L) {
  const { THREE, scene, tooth, rnd } = L;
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
  // cavity (section + chewing surface) and filling
  const cm = new THREE.MeshStandardMaterial({ color: DECAY, roughness: .8, side: THREE.DoubleSide, emissive: '#000000' }); sec.cavMat = cm;
  cav = new THREE.Mesh(blobGeo(THREE, 1.3), cm); cav.position.z = .024; ct.add(cav);
  cav3 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), cm); ct.add(cav3);
  const fm = new THREE.MeshPhysicalMaterial({ color: CURED, roughness: .3, clearcoat: 1, side: THREE.DoubleSide, emissive: '#000000' }); sec.filMat = fm;
  fil = new THREE.Mesh(blobGeo(THREE, 2.1), fm); fil.position.z = .028; ct.add(fil);
  fil3 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), fm); ct.add(fil3);
  ring = new THREE.Mesh(blobGeo(THREE, 2.1), new THREE.MeshBasicMaterial({ color: '#29b6c8', side: THREE.DoubleSide })); ring.position.z = .026; ct.add(ring);
  // grey patch slapped over the hole (hook)
  lump = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), new THREE.MeshStandardMaterial({ color: '#9aa1ab', roughness: .5 })); lump.castShadow = true; ct.add(lump);
  // germs hidden under the patch (in front of the cut face)
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(L.germGeo, L.germMat); m.userData = { a: i / 6 * Math.PI * 2, r: .12 + (i % 2) * .16, ph: rnd() * 6 }; ct.add(m); hidden.push(m); }
  // the "too high" bump on the filling + articulating paper
  bump = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 14), fm.clone()); ct.add(bump); sec.bumpMat = bump.material;
  paper = new THREE.Mesh(new THREE.PlaneGeometry(5, 3.2), new THREE.MeshStandardMaterial({ color: '#2f5bd8', roughness: .7, side: THREE.DoubleSide })); paper.rotation.x = -Math.PI / 2; scene.add(paper);
  // recurrent decay at the filling margin + crack line (myth)
  edgeCav = new THREE.Mesh(blobGeo(THREE, .4), new THREE.MeshStandardMaterial({ color: '#4a2c16', roughness: .8, side: THREE.DoubleSide })); edgeCav.position.z = .034; ct.add(edgeCav);
  crack = new THREE.Mesh(new THREE.PlaneGeometry(.05, 1), new THREE.MeshBasicMaterial({ color: '#5a4a3a', side: THREE.DoubleSide })); crack.position.z = .036; ct.add(crack);
  // plaque film
  const plm = new THREE.MeshPhysicalMaterial({ color: '#f2d35a', roughness: .6, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }); plm.clippingPlanes = [P];
  plaque = new THREE.Mesh(L.CROWN, plm); plaque.scale.set(1.05, 1.03, 1.05); ct.add(plaque);
  // saliva drops
  const sm = new THREE.MeshPhysicalMaterial({ color: '#8fd6ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .85 });
  for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), sm); d.scale.set(1, 1.3, 1); d.userData = { x: -1.3 + rnd() * 1.1, z: -.6 + rnd() * .9, d: i * .1 }; scene.add(d); spit.push(d); }
  paste = new THREE.Mesh(new THREE.CapsuleGeometry(.35, 1.8, 8, 16), new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: .3, clearcoat: 1 })); paste.rotation.z = Math.PI / 2; L.brush.add(paste); paste.position.set(0, 0, -1.25);
  // dental drill
  drill = new THREE.Group(); scene.add(drill);
  { const wm = new THREE.MeshPhysicalMaterial({ color: '#e9eef3', roughness: .25, clearcoat: 1 });
    const head = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .8, 24), wm); head.position.y = 1.9; drill.add(head);
    const neck = new THREE.Mesh(new THREE.CapsuleGeometry(.32, 5, 8, 16), wm); neck.rotation.z = Math.PI / 2; neck.position.set(2.9, 1.95, 0); drill.add(neck);
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 1.3, 12), L.titanium); shank.position.y = .95; drill.add(shank);
    const bur = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 12), new THREE.MeshStandardMaterial({ color: '#d9b24a', metalness: 1, roughness: .3 })); bur.position.y = .2; drill.add(bur); }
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
    enam: [[0.6, 4.4, 9.5], [-0.5, 2.9, 0]],
    top: [[1.5, 8.5, 12], [0, 3.4, -.3]],
    bite2: [[1.6, 4.3, 12.5], [-0.4, 3.8, 0]],
  });
  L.onReset(() => {
    L.centerTooth.visible = false;
    ct.visible = true; ct.position.set(0, .7, 0); ct.rotation.set(0, 0, 0);
    [cav, cav3, fil, fil3, ring, lump, bump, paper, light, edgeCav, crack, drill, scan, paste, ...spit, ...hidden].forEach(o => o.visible = false);
    plaque.material.opacity = 0; beam.material.opacity = 0;
    sec.cavMat.color.set(DECAY); sec.cavMat.emissive.set('#000000');
    sec.filMat.color.set(CURED); sec.filMat.emissive.set('#000000'); sec.bumpMat.color.set(CURED);
    L.brush.rotation.set(0, 0, 0); L.brush.scale.setScalar(1); light.children[0].visible = true;
  });
}

// cavity stage k; colour c (hex) — section blob + chewing-surface pit
function setCavity(L, k, c) {
  cav.visible = cav3.visible = k > 0; if (c) sec.cavMat.color.set(c);
  const r = L.lerp(.2, .7, k); cav.position.set(L.lerp(-0.98, -0.56, k), L.lerp(2.72, 2.12, k), .024); cav.scale.set(r, r, 1);
  cav3.position.set(-.85, 2.93, -.5); cav3.scale.set(L.lerp(.25, .6, k), .1, L.lerp(.2, .45, k));
}
// filling for cavity stage k, fill progress s (0..1), optional wobble
function setFilling(L, s, k, wob = 0) { fil.visible = fil3.visible = s > 0; const r = L.lerp(.2, .7, k) * 1.08;
  const sx = s * (1 + wob), sy = s * (1 - wob);
  fil.position.set(L.lerp(-0.98, -0.56, k), L.lerp(2.72, 2.12, k), .028); fil.scale.set(r * sx, r * sy, 1);
  fil3.position.set(-.85, 2.95, -.5); fil3.scale.set(L.lerp(.27, .62, k) * sx, .11, L.lerp(.22, .47, k) * sx);
  ring.visible = s > 0; ring.position.set(fil.position.x, fil.position.y, .026); ring.scale.set(r * sx * 1.13, r * sy * 1.13, 1); }
function softToCured(k) { sec.filMat.color.set(SOFT).lerp(new (sec.filMat.color.constructor)(CURED), k); }
function setLight(L, t, x, y, on) { light.visible = true; light.position.set(x, y, -.2); beam.material.opacity = on * (.38 + .12 * Math.sin(t * 30)); }
const hit = (t, h, a = .3) => t > h ? a * Math.exp(-(t - h) * 10) : 0;

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, setCam, chip, sparkleAt, warn, halo, brush } = L;
  let blur = 0, flash = 0;
  const whip = i => (t < bs(i) + .35 ? (1 - seg(t, bs(i), bs(i) + .35)) * 13 : 0);
  const LB = 1150, LB2 = 1290, LB3 = 1430;
  L.upper.position.y = 40;

  if (t < be(0)) {                                   // hook: a hole — just patch over it?
    const a = bs(0), d = B[0].dur, f = mk(0, 'fill', .4), dn = mk(0, 'done', .7);
    setCavity(L, .55);
    if (t > f) { lump.visible = true; const k = seg(t, f + .2, f + .75); const sq = t > f + .75 ? .25 * Math.exp(-(t - f - .75) * 8) : 0;
      lump.position.set(-.8, lerp(7, 3.05, ein(k)), -.25); lump.scale.set(.85 * (1 + sq), .38 * (1 - sq), .75 * (1 + sq)); }
    if (t > dn) sparkleAt(-.8, 4.0, .4, seg(t, dn, dn + .8), 1.8);
    flash = hit(t, f + .75, .2);
    setCam('secW', 'secC', ease(seg(t, a + .1, a + d * .55)));
    chip('h1', '🕳️ ฟันผุเป็นรู', 'red', LB, t, a + .2, be(0) - .1);
    chip('h2', 'แปะทับก็จบ?', 'dark', LB2, t, f + .7, be(0) - .1, -3);
  } else if (t < be(1)) {                            // germs still hiding underneath -> decay spreads deeper
    const a = bs(1), d = B[1].dur, g = mk(1, 'germ', .3), dp = mk(1, 'deep', .65);
    const k = lerp(.55, .85, ease(seg(t, dp, dp + 1.4)));
    setCavity(L, k);
    lump.visible = true; lump.position.set(-.8, 3.05, -.25); lump.scale.set(.85, .38, .75);
    if (t > g) hidden.forEach((m, i) => { const s = back(seg(t, g + i * .12, g + i * .12 + .35)); m.visible = s > 0; const u = m.userData;
      m.position.set(cav.position.x + Math.cos(u.a + t) * u.r * (k + .2), cav.position.y + Math.sin(u.a + t) * u.r * (k + .2), .4); m.scale.setScalar(.38 * s); m.rotation.set(t * 3 + u.ph, t * 2, 0); });
    if (t > dp) { warn.material.opacity = .85 * (.5 + .5 * Math.sin((t - dp) * 10)); warn.position.set(-.6, 2.7, .6); warn.scale.setScalar(.7); }
    blur = whip(1);
    setCam('secC', 'secC', 0);
    chip('g1', '🦠 เชื้อซ่อนอยู่ข้างใต้', 'red', LB, t, g, be(1) - .1);
    chip('g2', '⬇ ผุลามลึกลงไป', 'dark', LB2, t, dp + .2, be(1) - .1, 2);
  } else if (t < be(2)) {                            // the dentist drills out all the decay first
    const a = bs(2), d = B[2].dur, dr = mk(2, 'drill', .25), cl = mk(2, 'clean', .7);
    const kc = seg(t, dr + .1, cl);
    setCavity(L, lerp(.55, K, kc));
    sec.cavMat.color.set(DECAY).lerp(new (sec.cavMat.color.constructor)(CLEAN), kc);
    if (t < a + .5) { lump.visible = true; const k = eout(seg(t, a, a + .5)); lump.position.set(-.8 - k * 4, 3.05 + k * 4, -.25); lump.scale.set(.85, .38, .75); lump.rotation.z = k * 3; }
    if (t > dr - .5 && t < cl + .4) { drill.visible = true; const kd = eout(seg(t, dr - .5, dr)) * (1 - ein(seg(t, cl, cl + .4)));
      drill.position.set(-.8 + Math.sin(t * 40) * .03, lerp(9, 3.1, kd), -.35); drill.children[3].rotation.y = t * 50; }
    if (t > cl) sparkleAt(-.75, 3.2, .4, seg(t, cl + .1, cl + .9), 1.6);
    blur = whip(2);
    setCam('secC', 'enam', ease(seg(t, a + .2, dr + .5)));
    chip('d1', '👩‍⚕️ กรอส่วนที่ผุออก', 'dark', LB, t, dr, be(2) - .1);
    chip('d2', '✓ เหลือแต่เนื้อฟันดี', 'green', LB2, t, cl, be(2) - .1);
  } else if (t < be(3)) {                            // saliva -> it won't stick -> dry + bonding agent
    const a = bs(3), d = B[3].dur, w = mk(3, 'wet', .2), fl = mk(3, 'fail', .4), so = mk(3, 'so', .6), bd = mk(3, 'bond', .8);
    setCavity(L, K, CLEAN);
    spit.forEach(s => { const k = seg(t, w + s.userData.d, w + .6 + s.userData.d); const dry = 1 - seg(t, so + .1, so + .6);
      s.visible = k > 0 && dry > 0; s.position.set(s.userData.x, lerp(7, 3.85, ein(k)), .3 + s.userData.z * .5); s.scale.set(dry, 1.3 * dry * (k < 1 ? 1 : .55), dry); });
    if (t > fl - .2 && t < so) { const k1 = seg(t, fl - .2, fl + .2), k2 = seg(t, fl + .5, fl + 1.3);
      setFilling(L, back(k1), K); softToCured(1); fil.position.y += k2 * 3; fil3.position.y += k2 * 3; fil.rotation.z = k2 * 2; fil3.rotation.z = k2 * 2; }
    if (t > bd) { const g = .5 + .5 * Math.sin(t * 9); sec.cavMat.emissive.setRGB(.28 * g, .22 * g, .02); sparkleAt(-.75, 3.3, .4, ((t - bd) * 1.3) % 1, 1.4); }
    if (t > so && t < bd) sparkleAt(-.7, 3.6, .4, seg(t, so, so + .7), 2);
    flash = hit(t, fl + .5, .2);
    blur = whip(3);
    setCam('enam', 'enam', 0);
    chip('w1', '💦 ฟันเปียกน้ำลาย', 'dark', LB, t, w, so - .05);
    chip('w2', '✕ วัสดุยึดไม่ติด', 'red', LB2, t, fl + .4, so - .05, -3);
    chip('w3', '🌬️ ทำให้ฟันแห้ง', 'green', LB, t, so, be(3) - .1);
    chip('w4', 'ทาสารยึดติด (Bonding)', 'yel', LB2, t, bd, be(3) - .1);
  } else if (t < be(4)) {                            // tooth-coloured composite resin, still soft
    const a = bs(4), d = B[4].dur, pt = mk(4, 'put', .2), tm = mk(4, 'term', .5), sf = mk(4, 'soft', .8);
    setCavity(L, K, CLEAN); sec.cavMat.emissive.setRGB(.1, .08, 0);
    softToCured(0);
    if (t > pt) setFilling(L, .62 * back(seg(t, pt, pt + .5)), K, t > sf ? .12 * Math.sin(t * 16) * Math.exp(-(t - sf) * 1.5) : 0);
    if (t > tm) { halo.material.opacity = .2 * eout(seg(t, tm, tm + .4)); halo.position.set(-.75, 3.1, .6); halo.scale.set(3, 3, 1); }
    blur = whip(4);
    setCam('enam', 'secC', ease(seg(t, a + .3, a + d * .8)));
    chip('c1', '🦷 วัสดุสีเหมือนฟัน', 'dark', LB, t, pt, be(4) - .1);
    chip('c2', 'คอมโพสิตเรซิน (Composite)', 'green', LB2, t, tm, be(4) - .1);
    chip('c3', '🫠 ยังนิ่มอยู่…', 'yel', LB3, t, sf, be(4) - .1, 3);
  } else if (t < be(5)) {                            // blue curing light, layer by layer
    const a = bs(5), d = B[5].dur, li = mk(5, 'light', .15), hd = mk(5, 'hard', .5), ly = mk(5, 'layer', .8);
    setCavity(L, K, CLEAN);
    const s1 = .62, s2 = .85, s3 = 1;
    let s = s1; if (t > hd) s = lerp(s1, s2, back(seg(t, hd, hd + .4))); if (t > ly) s = lerp(s2, s3, back(seg(t, ly, ly + .4)));
    setFilling(L, s, K);
    softToCured(t < hd ? 0 : t < ly ? .7 : seg(t, ly, ly + .6) * .3 + .7);
    const on = t > li + .5 && t < be(5) - .3 ? 1 : 0;
    const kin = eout(seg(t, li, li + .5)) * (1 - ein(seg(t, be(5) - .35, be(5))));
    setLight(L, t, -.75, lerp(9, 4.55, kin), on);
    if (on) { sec.filMat.emissive.setRGB(.05, .12, .45 * (.7 + .3 * Math.sin(t * 30))); halo.material.opacity = .25; halo.position.set(-.75, 3.3, .6); halo.scale.set(4, 4, 1); }
    flash = Math.max(hit(t, hd, .25), hit(t, ly, .25));
    blur = whip(5);
    setCam('secC', 'enam', ease(seg(t, a, li + .6)));
    chip('l1', '💡 ฉายแสงสีฟ้า', 'dark', LB, t, li, be(5) - .1);
    chip('l2', '✓ แข็งตัว', 'green', LB2, t, hd, be(5) - .1);
    chip('l3', '…ทีละชั้น', 'yel', LB3, t, ly, be(5) - .1, -2);
  } else if (t < be(6)) {                            // too high -> hurts to bite -> articulating paper + adjust
    const a = bs(6), d = B[6].dur, hi = mk(6, 'high', .1), bt = mk(6, 'bite', .3), pp = mk(6, 'paper', .6), tr = mk(6, 'trim', .8);
    setCavity(L, K, CLEAN); setFilling(L, 1, K);
    const bk = 1 - ease(seg(t, tr + .1, tr + .9));
    bump.visible = bk > .02; bump.position.set(-.8, 3.0, -.2); bump.scale.set(.6 * Math.max(bk, .3), .4 * bk, .5 * Math.max(bk, .3));
    sec.bumpMat.color.set(CURED); if (t > pp + .5) sec.bumpMat.color.set('#3d64d8');
    // jaw: open -> bites on the bump (stops high, shake) -> open -> bites on paper -> open -> trim -> bites level
    let uy = 11;
    if (t > bt - .4 && t < pp - .4) uy = lerp(11, 3.85, ein(seg(t, bt - .4, bt))) + seg(t, bt + .5, pp - .4) * 7.15;
    if (t > pp - .1 && t < tr) uy = lerp(11, 3.9, ein(seg(t, pp, pp + .4))) + seg(t, pp + .6, tr - .1) * 7.1;
    if (t > tr + 1) uy = lerp(11, 3.5, ein(seg(t, tr + 1, tr + 1.35)));
    L.upper.position.y = uy;
    if (t > pp - .5 && t < tr) { paper.visible = true; paper.position.set(lerp(9, -.8, eout(seg(t, pp - .5, pp))), 3.95, -.3); }
    if (t > bt && t < pp) { warn.material.opacity = .9 * Math.exp(-(t - bt) * 1.5); warn.position.set(-.8, 3.6, .6); warn.scale.setScalar(.6); }
    if (t > tr && t < tr + 1) { drill.visible = true; drill.position.set(-.8 + Math.sin(t * 40) * .03, lerp(9, 3.45, eout(seg(t, tr, tr + .3))) + ein(seg(t, tr + .7, tr + 1)) * 6, -.35); drill.children[3].rotation.y = t * 50; }
    if (t > tr + 1.35) sparkleAt(-.8, 3.9, .5, seg(t, tr + 1.35, tr + 2), 1.8);
    flash = hit(t, bt, .3);
    blur = whip(6);
    setCam('bite2', 'bite2', 0, t > bt && t < bt + .4 ? .12 : 0, t);
    chip('b1', '⬆ ที่อุดสูงไป', 'dark', LB, t, hi, pp - .1);
    chip('b2', '😣 กัดแล้วเจ็บ!', 'red', LB2, t, bt, pp - .1, -3);
    chip('b3', '📄 กระดาษกัด หาจุดสูง', 'yel', LB, t, pp, be(6) - .1);
    chip('b4', '✓ แต่งให้พอดี', 'green', LB2, t, tr + .3, be(6) - .1);
  } else if (t < be(7)) {                            // margin not cleaned -> plaque -> decay again
    const a = bs(7), d = B[7].dur, ed = mk(7, 'edge', .1), pl = mk(7, 'plaque', .4), dc = mk(7, 'decay', .8);
    setCavity(L, K, CLEAN); setFilling(L, 1, K);
    const r = L.lerp(.2, .7, K) * 1.08, fx = fil.position.x, fy = fil.position.y;
    if (t > ed) { halo.material.opacity = .3 * (.6 + .4 * Math.sin(t * 6)); halo.position.set(fx - r * .7, fy + r * .7 + .7, .6); halo.scale.set(2, 2, 1); }
    if (t > pl) { plaque.material.opacity = .55 * seg(t, pl + .2, pl + 1); }
    if (t > dc) { edgeCav.visible = true; const s = eout(seg(t, dc, dc + .8)); edgeCav.position.set(fx - r * .75, fy + r * .6, .034); edgeCav.scale.set(.2 * s, .16 * s, 1);
      warn.material.opacity = .85 * (.5 + .5 * Math.sin((t - dc) * 10)); warn.position.set(fx - r * .75, fy + r * .6 + .7, .6); warn.scale.setScalar(.45); }
    blur = whip(7);
    setCam('enam', 'secC', ease(seg(t, a, a + d * .5)));
    chip('e1', '🔍 ขอบที่อุด', 'dark', LB, t, ed, be(7) - .1);
    chip('e2', '🦠 คราบจุลินทรีย์เกาะ', 'yel', LB2, t, pl, be(7) - .1);
    chip('e3', 'ผุซ้ำได้!', 'red', LB3, t, dc, be(7) - .1, 3);
  } else if (t < be(8)) {                            // fluoride brushing, floss, check every 6 months
    const a = bs(8), d = B[8].dur, br = mk(8, 'brush', .05), fl = mk(8, 'floss', .5), ck = mk(8, 'check', .8);
    setCavity(L, K, CLEAN); setFilling(L, 1, K);
    plaque.material.opacity = .55 * (1 - seg(t, br + .4, fl));
    brush.visible = t < fl + .3; paste.visible = true; paste.scale.setScalar(1 - seg(t, br + .5, fl) * .7);
    brush.position.set(lerp(-6, 0, eout(seg(t, br, br + .5))) + (t > br + .5 ? Math.sin(t * 14) * .9 : 0) + ein(seg(t, fl - .1, fl + .3)) * 12, 4.9, -.4); brush.rotation.set(Math.PI / 2, 0, 0);
    if (t > fl) sparkleAt(-.5, 3.8, .3, seg(t, fl, fl + .8), 2);
    if (t > ck) L.calendar('ตรวจทุก (เดือน)', '6', t > be(8) - .3 ? 1 - seg(t, be(8) - .3, be(8)) : back(seg(t, ck, ck + .35)));
    blur = whip(8);
    setCam('secC', 'enam', ease(seg(t, a, br + .6)));
    chip('f1', '🪥 ยาสีฟันฟลูออไรด์', 'green', LB, t, br + .1, be(8) - .1);
    chip('f2', '🧵 ไหมขัดฟัน', 'dark', LB2, t, fl, be(8) - .1);
    chip('f3', '📅 ตรวจทุก 6 เดือน', 'yel', LB3, t, ck, be(8) - .1, 2);
  } else if (t < be(9)) {                            // myth: a filling lasts forever? no — it can wear or crack
    const a = bs(9), d = B[9].dur, no = mk(9, 'no', .4), wr = mk(9, 'wear', .6), ck = mk(9, 'check', .85);
    setCavity(L, K, CLEAN); setFilling(L, 1, K);
    if (t > wr) { crack.visible = true; const s = eout(seg(t, wr, wr + .6)); crack.position.set(fil.position.x + .1, fil.position.y + .15, .036); crack.rotation.z = .5; crack.scale.set(1, s * .9, 1);
      fil3.scale.y = .11 * (1 - .5 * seg(t, wr, wr + .8)); }
    if (t > ck) { scan.visible = t < ck + 1.2; scan.position.set(0, lerp(5, 1, seg(t, ck, ck + 1.2)), -.3); }
    flash = hit(t, no, .25);
    blur = whip(9);
    setCam('secC', 'enam', ease(seg(t, a, no + .5)));
    chip('m1', 'อุดแล้ว อยู่ได้ตลอดไป?', 'dark', LB, t, a + .3, no - .05);
    chip('m2', '✕ ไม่ใช่นะ!', 'red', LB, t, no, be(9) - .1, -4);
    chip('m3', 'ที่อุด สึก / แตกได้', 'dark', LB2, t, wr, be(9) - .1);
    chip('m4', '🔍 ให้คุณหมอคอยตรวจ', 'green', LB3, t, ck, be(9) - .1, 2);
  } else if (t < be(10)) {                           // payoff: chewing comfortably again
    const a = bs(10), d = B[10].dur, ch = mk(10, 'chew', .45);
    setCavity(L, K, CLEAN); setFilling(L, 1, K);
    L.upper.position.y = t < ch ? lerp(40, 11, eout(seg(t, a + .2, a + 1))) : 11 - 7.5 * Math.max(0, Math.sin((t - ch) * 7));
    L.confetti(t, a); sparkleAt(-.75, 3.6, .6, seg(t, a, a + .9), 2.4);
    halo.material.opacity = .3 * eout(seg(t, a, a + .6)); halo.position.set(0, 3, -1);
    if (t < a + .3) flash = .5 * (1 - seg(t, a, a + .3));
    setCam('enam', 'gap', ease(seg(t, a, a + d * .8)));
    chip('y1', '🎉 ยินดีด้วย!', 'green', 190, t, mk(10, 'yay', .1), be(10) - .1);
    chip('y2', '😁 กลับมาเคี้ยวได้สบาย', 'dark', 330, t, ch, be(10) - .1);
  } else {                                           // under the end card
    setCavity(L, K, CLEAN); setFilling(L, 1, K); L.upper.position.y = 11; setCam('gap', 'gap', 0);
  }
  return { blur, flash };
}

// cover: cut tooth, a tooth-coloured filling in the cavity under the blue curing light
export function cover(t, L) {
  const { lerp, clamp, cam, sparkleAt } = L;
  L.upper.position.y = 40;
  setCavity(L, K, CLEAN); setFilling(L, .9, K); softToCured(.6);
  setLight(L, t, -.75, 4.3, 1); light.children[0].visible = false; sec.filMat.emissive.setRGB(.05, .12, .4);
  sparkleAt(-.7, 3.2, .4, (t * .8) % 1, 1.6);
  const k = clamp(t / 2);
  cam.position.set(lerp(2.4, 2.1, k), lerp(4.6, 4.5, k), lerp(10.8, 10.2, k)); cam.lookAt(-0.1, 4.9, 0);
  return [
    { text: 'ที่อุดฟัน', at: [-0.75, 3.1, 0.1], dx: -230, dy: 70 },
    { text: 'แสงสีฟ้า', at: [-0.3, 4.1, 0], dx: 90, dy: 0 },
    { text: 'เคลือบฟัน', at: [1.4, 3.4, 0.05], dx: -250, dy: 110 },
  ];
}
