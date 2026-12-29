// ep45 แปรงสีฟันอันเดิม ใช้ทั้งปีได้ไหม? — cut3d episode (L = tools/cut3d/lib.js)
// Set: the jaw cut-away (gum, bone, roots) with an old toothbrush (bristles down, above the crowns) whose tufts splay with age,
// and a new soft brush. Plaque blobs at the gum line and between the teeth, gum recession (gum slab lowers), red gum, germs,
// a cup for upright storage, and a closed cap (myth) with moisture + germs inside.
// Chain: old brush used a whole year -> after 3–4 months bristles splay -> splayed bristles miss the gum line / between teeth,
// plaque stays -> press harder -> gums may recede, sensitive -> plaque left long -> gingivitis -> replace every 3–4 months or
// sooner if frayed -> soft bristles, gently at the gum line, twice a day, 2 minutes -> storage: rinse, upright, air dry ->
// myth: covering the brush is cleaner? no — a moist closed cover favours germs -> payoff.
// Sources: ADA "Toothbrushes" (ada.org, updated 2026-08) + MouthHealthy (ADA): replace every 3–4 months or sooner if frayed;
// worn brush less effective; soft bristles (firm may damage gums); rinse, store upright, air dry; do not routinely cover /
// closed containers (moist environment favours microbes). 2 min twice a day: ADA + กรมอนามัย (แปรงฟัน 2-2-2).
let oldB, newB, plq = [], cup, cap, capGerms = [], drops = [], wet = [];
const SP = 3.75;

function makeBrush(L, handleCol, bristleCol) {
  const { THREE, RoundedBoxGeometry, rnd } = L;
  const g = new THREE.Group(); L.scene.add(g);
  const hm = new THREE.MeshPhysicalMaterial({ color: handleCol, roughness: .3, clearcoat: 1 });
  const h = new THREE.Mesh(new THREE.CapsuleGeometry(.42, 9, 8, 16), hm); h.rotation.z = Math.PI / 2; h.position.set(6, .25, 0); h.castShadow = true; g.add(h);
  const head = new THREE.Mesh(new RoundedBoxGeometry(3.0, .5, 1.2, 4, .2), hm); head.castShadow = true; g.add(head);
  const bm = new THREE.MeshStandardMaterial({ color: bristleCol, roughness: .55 });
  const bm2 = new THREE.MeshStandardMaterial({ color: '#7fd3ff', roughness: .55 });
  const tufts = [];
  const geo = new THREE.CylinderGeometry(.12, .1, 1.15, 7); geo.translate(0, -.575, 0);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) {
    const p = new THREE.Group(); const dx = -1.2 + i * .3, dz = -.36 + j * .36; p.position.set(dx, -.25, dz);
    const m = new THREE.Mesh(geo, (i + j) % 3 ? bm : bm2); m.castShadow = true; p.add(m); g.add(p);
    p.userData = { dx, dz, jx: (rnd() - .5) * .9, jz: (rnd() - .5) * .9 }; tufts.push(p);
  }
  g.userData = { tufts, bm, bm2, base: new THREE.Color(bristleCol), worn: new THREE.Color('#d9cfa6') };
  return g;
}
function splay(b, k) {      // 0 = straight, 1 = badly splayed + yellowed
  b.userData.tufts.forEach(p => { const u = p.userData;
    p.rotation.z = -Math.sign(u.dx || .01) * k * (.25 + .6 * Math.abs(u.dx) / 1.2) + u.jx * k;
    p.rotation.x = Math.sign(u.dz || .01) * k * .55 + u.jz * k * .6; });
  b.userData.bm.color.copy(b.userData.base).lerp(b.userData.worn, k * .8);
}

export function setup(L) {
  const { THREE, scene, rnd, canvasTex } = L;
  oldB = makeBrush(L, '#2EC4B6', '#ffffff');
  newB = makeBrush(L, '#FF7A9A', '#ffffff');
  // plaque: blobs at the front gum line of each crown + bigger blobs between teeth
  const pm = new THREE.MeshPhysicalMaterial({ color: '#f2d35a', roughness: .6, clearcoat: .3, transparent: true, opacity: .95 });
  const sg = new THREE.SphereGeometry(1, 18, 12);
  for (let i = -2; i <= 2; i++) {
    [-.75, 0, .75].forEach((o, k) => { const m = new THREE.Mesh(sg, pm); m.userData = { p: new THREE.Vector3(i * SP + o, 1.45 + (k % 2) * .12, 1.28), s: new THREE.Vector3(.42, .26, .18), d: rnd() * .5 }; scene.add(m); plq.push(m); });
    if (i < 2) { const m = new THREE.Mesh(sg, pm); m.userData = { p: new THREE.Vector3((i + .5) * SP, 2.0, .9), s: new THREE.Vector3(.38, .7, .45), d: rnd() * .5 }; scene.add(m); plq.push(m); }
  }
  // cup (upright storage)
  cup = new THREE.Group(); scene.add(cup);
  { const cm = new THREE.MeshPhysicalMaterial({ color: '#bfe9ff', roughness: .1, clearcoat: 1, transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.0, 3.2, 40, 1, true), cm); body.position.y = 1.6; cup.add(body);
    const bot = new THREE.Mesh(new THREE.CircleGeometry(1.0, 40), cm); bot.rotation.x = -Math.PI / 2; cup.add(bot); }
  // closed cap over the head (myth)
  cap = new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 2.4, 10, 24), new THREE.MeshPhysicalMaterial({ color: '#9fd8ff', roughness: .15, clearcoat: 1, transparent: true, opacity: .32, depthWrite: false }));
  scene.add(cap);
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(L.germGeo, L.germMat); m.userData = { o: new THREE.Vector3((rnd() - .5) * 1.1, (rnd() - .5) * 2.4, (rnd() - .5) * 1.0), d: i * .12, ph: rnd() * 6 }; scene.add(m); capGerms.push(m); }
  // water drops (rinse) + tiny moisture beads (inside cap)
  const wm = new THREE.MeshPhysicalMaterial({ color: '#8fd8ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .8, emissive: '#1a5a8a', emissiveIntensity: .25 });
  for (let i = 0; i < 16; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.2, 14, 10), wm); d.userData = { x: (rnd() - .5) * 1.6, z: (rnd() - .5) * 1.2, d: (i % 8) * .07 }; scene.add(d); drops.push(d); }
  for (let i = 0; i < 14; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), wm); d.userData = { o: new THREE.Vector3((rnd() - .5) * 1.7, (rnd() - .5) * 3, .85 * (rnd() < .5 ? 1 : -1)) }; scene.add(d); wet.push(d); }
  const calN = document.querySelector('#cal .n'); calN.style.fontSize = '62px'; calN.style.whiteSpace = 'nowrap';
  Object.assign(L.SHOTS, {
    top: [[5, 7.4, 23], [0, 3.1, 0]],          // brushing over the row
    head: [[2.5, 6.2, 13], [0, 4.9, 0]],       // brush head close-up
    front: [[1.5, 4.6, 19], [0, 2.4, 0]],      // gum line, front
    shelf: [[4.5, 10.6, 19], [3.4, 9.2, 0]],    // cup + upright brush above the teeth
  });
  L.onReset(() => {
    [oldB, newB, cup, cap, ...plq, ...capGerms, ...drops, ...wet].forEach(o => o.visible = false);
    [oldB, newB].forEach(b => { b.position.set(0, 5.05, 0); b.rotation.set(0, 0, 0); b.scale.setScalar(1); splay(b, 0); });
    L.gum.scale.y = 1; L.gum.position.y = L.GUM_TOP / 2; L.gumMatTop.color.set(GUMC);
    L.inflam.scale.set(3.2, .8, 1); L.inflamF.scale.set(3, 1, 1);
    cup.position.set(3.4, 6.4, .6); cup.scale.setScalar(1);
  });
}

// ---- helpers
function recede(L, k) {            // k 0..1: gum slab lowers up to 30 %
  const s = 1 - .45 * k; L.gum.scale.y = s; L.gum.position.y = L.GUM_TOP * s / 2;
  L.inflam.position.y = L.GUM_TOP * s + .02; L.inflamF.scale.y = s; L.inflamF.position.y = L.GUM_TOP * s / 2;
}
const GUMC = '#ee8399';
function redGum(L, k) { L.inflam.material.opacity = .75 * k; L.inflamF.material.opacity = .7 * k; L.gumMatTop.color.set(GUMC).lerp(new L.THREE.Color('#d9364f'), .75 * k); }
function plaque(L, t, k, grow = 1) {
  plq.forEach(m => { const u = m.userData; const kk = L.back(L.seg(k, u.d, u.d + .5)); m.visible = kk > .01;
    m.position.copy(u.p); m.scale.copy(u.s).multiplyScalar(kk * grow * (1 + .04 * Math.sin(t * 4 + u.d * 9))); });
}
function scrub(L, b, t, t0, t1, cx = 0, amp = 2, y = 5.05, speed = 13, press = 0) {   // brush in, scrub, out
  if (t < t0 - .4 || t > t1 + .45) return; const { seg, eout, ein, lerp } = L;
  b.visible = true; const inK = eout(seg(t, t0 - .4, t0)), outK = ein(seg(t, t1, t1 + .45));
  b.position.set(lerp(-16, cx, inK) + (t > t0 ? Math.sin((t - t0) * speed) * amp : 0) + outK * 18, y - press, 0);
}
const SS = .45, HX = 3.4, HY = 11.3;
function upright(L, b, x, y, z) { b.visible = true; b.rotation.set(0, 0, -Math.PI / 2); b.position.set(x, y, z); b.scale.setScalar(SS); }   // head up, handle down

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, setCam, chip, sparkleAt, warn, halo } = L;
  let blur = 0, flash = 0;
  const whip = i => (t < bs(i) + .35 ? (1 - seg(t, bs(i), bs(i) + .35)) * 13 : 0);
  const hit = (h, a = .3) => t > h ? a * Math.exp(-(t - h) * 10) : 0;
  const LB = 1150, LB2 = 1290;
  L.upper.position.y = 40;
  // persistent state
  const REC = t > bs(3) ? ease(seg(t, mk(3, 'recede', .45), mk(3, 'neck', .65) + .3)) : 0;
  recede(L, REC);

  if (t < be(0)) {                                   // hook: old brush, a whole year... keep using it?
    const a = bs(0), d = B[0].dur, yr = mk(0, 'year', .3), st = mk(0, 'still', .55), ask = mk(0, 'ask', .85);
    L.upper.position.y = lerp(11, 40, ease(seg(t, a, a + d * .4)));
    scrub(L, oldB, t, a + .3, be(0) - .2, 0, 1.6, 5.05, 11);
    const k = seg(t, yr, st + .4); splay(oldB, .85 * ease(k));
    if (t > yr - .1) L.calendar('ใช้มาแล้ว', `${Math.max(1, Math.round(1 + 11 * ease(k)))} เดือน`, 1 + .1 * (1 - seg(t, st + .4, st + .7)));
    if (t > ask) sparkleAt(oldB.position.x, 5.6, .6, seg(t, ask, ask + .8), 2.4);
    setCam('wide', 'top', ease(seg(t, a, a + d * .6)));
    chip('h1', '🪥 แปรงอันเดิม ใช้มาทั้งปี', 'dark', LB, t, yr, be(0) - .1);
    chip('h2', 'ยังใช้ต่อได้ ?', 'green', LB2, t, ask, be(0) - .1, -2);
  } else if (t < be(1)) {                            // after 3–4 months the bristles start to splay
    const a = bs(1), d = B[1].dur, m34 = mk(1, 'm34', .05), sp = mk(1, 'splay', .3), tp = mk(1, 'tips', .65);
    oldB.visible = true; oldB.position.set(0, 5.05 + .15 * Math.sin(t * 2), 0); oldB.rotation.set(0, lerp(0, -.35, ease(seg(t, a, a + 1))), 0);
    const k = ease(seg(t, sp - .2, tp + .6)); splay(oldB, k);
    if (t > m34) L.calendar('ใช้ไปแล้ว', `${Math.round(lerp(0, 4, ease(seg(t, m34, sp)))) < 3 ? Math.round(lerp(0, 4, ease(seg(t, m34, sp)))) : '3–4'} เดือน`, back(seg(t, m34, m34 + .3)));
    if (t > tp) { warn.material.opacity = .8 * (.6 + .4 * Math.sin(t * 8)); warn.position.set(0, 4.3, .8); warn.scale.setScalar(.95); }
    blur = whip(1); flash = hit(tp, .15);
    setCam('top', 'head', ease(seg(t, a, a + .9)));
    chip('sp', '💥 ขนแปรงบาน', 'red', LB, t, sp, be(1) - .1);
    chip('tp', 'ปลายชี้ไปคนละทาง', 'dark', LB2, t, tp, be(1) - .1, -2);
  } else if (t < be(2)) {                            // splayed bristles miss the gum line + between teeth -> plaque stays
    const a = bs(2), d = B[2].dur, ms = mk(2, 'miss', .15), gm = mk(2, 'gum', .4), pq = mk(2, 'plaque', .6);
    splay(oldB, 1); scrub(L, oldB, t, a + .2, be(2) - .3, 0, 1.8, 5.05, 12);
    plaque(L, t, seg(t, ms, pq + .6));
    if (t > gm) { warn.material.opacity = .75 * (.6 + .4 * Math.sin(t * 8)); warn.position.set(SP / 2, 1.9, 1.3); warn.scale.setScalar(.55); }
    blur = whip(2);
    setCam('head', 'front', ease(seg(t, a, a + 1.0)));
    chip('ms', '🚫 เข้าไม่ถึงซอกฟัน + ขอบเหงือก', 'red', LB, t, ms + .2, be(2) - .1);
    chip('pq', '🟡 คราบจุลินทรีย์ (Plaque)', 'yel', LB2, t, pq, be(2) - .1, 2);
  } else if (t < be(3)) {                            // press harder -> gums may recede, neck shows, sensitive
    const a = bs(3), d = B[3].dur, fx = mk(3, 'fix', .02), bt = mk(3, 'but', .25), rc = mk(3, 'recede', .45), nk = mk(3, 'neck', .65), zg = mk(3, 'zing', .85);
    splay(oldB, 1); plaque(L, t, 1);
    const press = .35 * ease(seg(t, fx + .2, fx + .6));
    scrub(L, oldB, t, a + .1, be(3) - .3, 0, 1.8, 5.05, 22, press);
    if (t > bt) { redGum(L, .35 * seg(t, bt, rc)); }
    if (t > zg) { warn.material.opacity = .85 * Math.exp(-(t - zg) * 1.2); warn.position.set(0, 1.4, 1.4); warn.scale.setScalar(.9); }
    flash = hit(zg, .3); blur = whip(3);
    setCam('front', 'front', 0, t > fx && t < bt ? .12 : 0, t);
    chip('fx', '💪 กดแปรงแรงๆ', 'dark', LB, t, fx + .1, bt - .05);
    chip('rc', '⬇️ เหงือกร่น คอฟันโผล่', 'red', LB, t, rc, be(3) - .1, -2);
    chip('zg', '⚡ เสียวฟัน', 'yel', LB2, t, zg, be(3) - .1, 3);
  } else if (t < be(4)) {                            // plaque left long -> red swollen gums, bleed on brushing = gingivitis
    const a = bs(4), d = B[4].dur, sw = mk(4, 'swell', .3), bl = mk(4, 'bleed', .55), tm = mk(4, 'term', .75);
    plaque(L, t, 1, 1 + .15 * seg(t, a, sw));
    redGum(L, .35 + .65 * ease(seg(t, sw, sw + .8)));
    if (t > a + .2) L.germsArrive(t, a + .2);
    if (t > bl) { warn.material.opacity = .75 * (.6 + .4 * Math.sin(t * 8)); warn.position.set(0, 1.3, 1.2); warn.scale.setScalar(1.1); }
    flash = hit(tm, .25); blur = whip(4);
    setCam('front', 'gumline', ease(seg(t, a, a + 1.2)));
    chip('sw', '🔴 เหงือกบวมแดง แปรงแล้วเลือดออก', 'red', LB, t, sw, be(4) - .1);
    chip('tm', 'เหงือกอักเสบ (Gingivitis)', 'yel', LB2, t, tm, be(4) - .1, -2);
  } else if (t < be(5)) {                            // replace every 3–4 months, or sooner when frayed
    const a = bs(5), d = B[5].dur, fx = mk(5, 'fix', .02), mo = mk(5, 'months', .3), so = mk(5, 'sooner', .55);
    plaque(L, t, 1); redGum(L, 1); L.germsArrive(t, -10);
    // old brush spins away up-right, new brush drops in
    const out = ein(seg(t, fx + .1, fx + .8));
    oldB.visible = out < 1; splay(oldB, 1); oldB.position.set(lerp(0, 16, out), 5.05 + 9 * out, 0); oldB.rotation.set(0, 0, out * 4);
    const inn = back(seg(t, fx + .6, fx + 1.2));
    newB.visible = t > fx + .6; newB.position.set(0, lerp(14, 5.05, inn) + .1 * Math.sin(t * 2), 0); newB.rotation.set(0, -.25, 0);
    if (t > fx + .9) sparkleAt(0, 5.2, .8, seg(t, fx + .9, fx + 1.8), 3);
    if (t > mo - .1) L.calendar('เปลี่ยนทุก', '3–4 เดือน', back(seg(t, mo - .1, mo + .25)));
    if (t > so) { splay(newB, .55 * Math.max(0, Math.sin(Math.PI * seg(t, so, so + 1.4)))); }
    flash = t < fx + .3 && t > fx ? .4 * (1 - seg(t, fx, fx + .3)) : 0;
    setCam('gumline', 'head', ease(seg(t, a, a + .9)));
    chip('rp', '✓ เปลี่ยนแปรงใหม่ ทุก 3–4 เดือน', 'green', LB, t, mo, be(5) - .1);
    chip('so', 'ขนบานก่อน = เปลี่ยนเร็วขึ้น', 'dark', LB2, t, so, be(5) - .1, -2);
  } else if (t < be(6)) {                            // soft bristles, gently at the gum line, twice a day, 2 minutes
    const a = bs(6), d = B[6].dur, sf = mk(6, 'soft', .05), gt = mk(6, 'gentle', .25), tw = mk(6, 'twice', .55), mn = mk(6, 'min', .8);
    scrub(L, newB, t, gt - .2, be(6) - .3, 0, 5, 5.05, 7);
    if (t < gt - .2) { newB.visible = true; newB.position.set(0, 5.05 + .1 * Math.sin(t * 2), 0); newB.rotation.set(0, -.25 * (1 - seg(t, a, gt)), 0);
      newB.userData.tufts.forEach((p, i) => { p.rotation.z = .12 * Math.sin(t * 9 + i); }); }
    plaque(L, t, 1 - seg(t, gt, tw + .6)); redGum(L, 1 - ease(seg(t, gt + .5, mn + .6)));
    L.germsClear(t, gt, tw + .5);
    if (t > tw - .1) L.calendar('วันละ 2 ครั้ง', t > mn ? '2 นาที' : '2 ครั้ง', back(seg(t, t > mn ? mn : tw - .1, (t > mn ? mn : tw - .1) + .3)));
    if (t > mn + .3) sparkleAt(0, 3.6, 1, seg(t, mn + .3, mn + 1.2), 3);
    blur = whip(6);
    setCam('head', 'top', ease(seg(t, a, gt + .4)));
    chip('sf', '🪶 ขนแปรงนุ่ม', 'green', LB, t, sf + .2, gt - .05);
    chip('gt', '✓ แปรงเบาๆ ตรงขอบเหงือก', 'green', LB, t, gt, be(6) - .1);
    chip('mn', '⏱ ครั้งละ 2 นาที', 'dark', LB2, t, mn, be(6) - .1, -2);
  } else if (t < be(7)) {                            // storage: rinse, stand it upright, let it air dry
    const a = bs(7), d = B[7].dur, sto = mk(7, 'store', .2), fx = mk(7, 'fix', .4), rn = mk(7, 'rinse', .45), up = mk(7, 'up', .7), dr = mk(7, 'dry', .8);
    const s = back(seg(t, sto, sto + .4)); cup.visible = t > sto; cup.scale.setScalar(Math.max(.01, s));
    const k = ease(seg(t, a, Math.min(sto, rn)));
    const m2 = ease(seg(t, rn, up + .2));
    newB.visible = true; newB.rotation.set(0, 0, lerp(0, -Math.PI / 2, m2)); newB.scale.setScalar(lerp(1, SS, m2));
    newB.position.set(lerp(-1, HX, m2), lerp(9.5, HY, m2), .6);
    if (t < rn) newB.position.set(lerp(0, -1, k), lerp(5.05, 9.5, k), lerp(0, .6, k));
    if (t > rn && t < dr + .4) drops.forEach(dp => { const kk = seg(t, rn + dp.userData.d, rn + .7 + dp.userData.d); dp.visible = kk > 0 && kk < 1;
      dp.position.set(newB.position.x + dp.userData.x * .6, lerp(newB.position.y + 2.6, newB.position.y - 1.2, L.ein(kk)), newB.position.z + dp.userData.z * .6); dp.scale.setScalar(.7); });
    if (t > dr) { sparkleAt(HX, HY, .8, seg(t, dr, dr + .9), 2); halo.material.opacity = .25 * eout(seg(t, dr, dr + .5)); halo.position.set(HX, HY, .2); halo.scale.set(6, 6, 1); }
    blur = whip(7);
    setCam('top', 'shelf', ease(seg(t, a, a + 1.2)));
    chip('st', '🤔 แปรงเสร็จ เก็บยังไง?', 'dark', LB, t, sto, fx - .05);
    chip('rn', '💧 ล้างให้สะอาด', 'green', LB, t, rn, be(7) - .1);
    chip('dr', '⬆️ ตั้งขึ้น ให้แห้งเอง', 'yel', LB2, t, up, be(7) - .1, 2);
  } else if (t < be(8)) {                            // myth: cover it = cleaner? no — closed while damp, germs love it
    const a = bs(8), d = B[8].dur, th = mk(8, 'think', .15), no = mk(8, 'no', .5), dp = mk(8, 'damp', .6), gm = mk(8, 'germ', .8);
    cup.visible = true; upright(L, newB, HX, HY, .6);
    const hx = HX, hy = HY;                       // head centre when upright
    const capIn = back(seg(t, th, th + .45)), capOut = ein(seg(t, no, no + .5));
    const show = (t > th && t < no) || (t >= dp && t < be(8));
    if (t > th && t < no + .5) { cap.visible = true; cap.position.set(hx + capOut * 6, hy + lerp(3, 0, capIn) + capOut * 5, .6); cap.rotation.set(0, 0, capOut * 3); cap.scale.setScalar(.55 * Math.max(.01, capIn)); }
    if (t >= dp) { cap.visible = true; cap.position.set(hx, hy, .6); cap.rotation.set(0, 0, 0); cap.scale.setScalar(.55 * back(seg(t, dp, dp + .3))); }
    const wetK = t < no ? seg(t, th + .4, th + 1.2) : (t > dp ? seg(t, dp + .2, dp + .8) : 0);
    wet.forEach(w => { w.visible = wetK > 0 && cap.visible; w.position.set(hx + w.userData.o.x * .3, hy + w.userData.o.y * .35, .6 + w.userData.o.z * .55); w.scale.setScalar(wetK); });
    const gK = t < no ? seg(t, th + .8, no) : (t > dp ? seg(t, dp + .4, gm + 1) : 0);
    capGerms.forEach(g => { const u = g.userData; const kk = back(seg(gK, u.d, u.d + .3)); g.visible = kk > .01 && cap.visible;
      g.position.set(hx + u.o.x * .45, hy + u.o.y * .45, .6 + u.o.z * .45); g.scale.setScalar(.6 * kk * (1 + .1 * Math.sin(t * 9 + u.ph))); g.rotation.set(t * 2 + u.ph, t, 0); });
    if (t > no && t < dp) sparkleAt(hx, hy, .8, seg(t, no, no + .8), 1.8);
    if (t > gm) { warn.material.opacity = .8 * (.6 + .4 * Math.sin(t * 8)); warn.position.set(hx, hy, 1.4); warn.scale.setScalar(.75); }
    flash = hit(no, .3); blur = whip(8);
    setCam('shelf', 'shelf', 0, t > no && t < no + .3 ? .15 : 0, t);
    chip('th', '🧢 ครอบฝาปิด = สะอาดกว่า?', 'dark', LB, t, th, no - .05);
    chip('no', '✕ ไม่ใช่นะ!', 'red', LB, t, no, be(8) - .1, -4);
    chip('dp', '💧 ปิดตอนชื้น → เชื้อโรคชอบ', 'yel', LB2, t, dp, be(8) - .1, 2);
  } else if (t < be(9)) {                            // payoff: new brush, straight bristles, every gap, pink healthy gums
    const a = bs(9), d = B[9].dur, nw = mk(9, 'new', .15), gu = mk(9, 'gum', .6);
    scrub(L, newB, t, nw, gu - .1, 0, 5, 5.05, 8);
    if (t < nw) { newB.visible = true; const m3 = ease(seg(t, a, nw)); newB.position.set(lerp(HX, 0, m3), lerp(HY, 5.05, m3), lerp(.6, 0, m3)); newB.rotation.set(0, 0, lerp(-Math.PI / 2, 0, m3)); newB.scale.setScalar(lerp(SS, 1, m3)); cup.visible = m3 < 1; cup.scale.setScalar(Math.max(.01, 1 - m3)); }
    L.upper.position.y = t > gu ? lerp(40, 11, eout(seg(t, gu, gu + 1.2))) : 40;
    L.confetti(t, a); sparkleAt(0, 3.4, 1, seg(t, a, a + .9), 3);
    if (t > gu) { halo.material.opacity = .3 * eout(seg(t, gu, gu + .6)); halo.position.set(0, 2.5, -1); }
    if (t < a + .3) flash = .5 * (1 - seg(t, a, a + .3));
    setCam('top', 'wide', ease(seg(t, gu - .4, be(9)))); blur = whip(9);
    chip('y1', '🪥 แปรงใหม่ ขนตรง', 'green', 190, t, nw, be(9) - .1);
    chip('y2', '😁 เหงือกชมพู แข็งแรง', 'dark', 330, t, gu, be(9) - .1);
  } else {
    L.upper.position.y = 11; setCam('wide', 'wide', 0);
  }
  return { blur, flash };
}

// cover: a badly splayed old brush hovering over plaque-covered teeth with red gums
export function cover(t, L) {
  const { lerp, clamp, cam } = L;
  L.upper.position.y = 40;
  oldB.visible = true; splay(oldB, 1); oldB.position.set(-.4, 5.25 + .1 * Math.sin(t * 2), 0); oldB.rotation.set(0, -.3, .08);
  plaque(L, t, 1); redGum(L, .55);
  const k = clamp(t / 2);
  cam.position.set(lerp(5, 4.6, k), lerp(9.2, 9, k), lerp(25, 24, k)); cam.lookAt(0, 5.6, 0);
  return [
    { text: 'ขนแปรงบาน', at: [1.2, 4.4, 0.5], dx: 90, dy: -20 },
    { text: 'คราบจุลินทรีย์', at: [1.9, 2.0, 1.0], dx: 40, dy: 60 },
    { text: 'เหงือก', at: [-3.8, 1.0, 0.2], dx: -60, dy: 110 },
  ];
}
