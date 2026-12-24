// ep42 ครอบฟัน ทำยังไง? — cut3d episode (L = tools/cut3d/lib.js)
// Set: the x=0 molar in the cut jaw. Half the tooth breaks off -> a huge filling? -> the thin walls crack when chewing ->
// so a "hat" for the whole tooth = a crown -> slipped on as-is it sits too high -> the dentist trims the tooth smaller ->
// impression / scan -> sensitive while waiting -> temporary crown -> the real crown: try-in, check, dental cement ->
// plaque at the crown margin, the tooth underneath decays -> brush 2x fluoride, floss, check-ups ->
// myth "a crowned tooth can't decay" (the crown can't, the tooth under it can) -> payoff: chewing comfortably again.
let ct, tm, frag, fil, cracks = [], cap, capMat, temp, ghost, scanner, scanBeam, drill, plaqueRing, cementRing, spot, colds = [], floss;
const PREP = [.74, .8, .74];                         // crown scale of the trimmed tooth
const ENAMEL = '#fbf8f1', DENTIN = '#f2d9a4';

export function setup(L) {
  const { THREE, scene, tooth, rnd } = L;
  tm = L.enamel.clone(); ct = tooth(0, true, tm);
  // the broken-off piece (hook)
  frag = new THREE.Mesh(new THREE.DodecahedronGeometry(.9, 0), L.enamel); frag.castShadow = true; scene.add(frag);
  // big filling (grey-ish so it reads)
  fil = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 18), new THREE.MeshPhysicalMaterial({ color: '#8f9cab', roughness: .25, metalness: .3, clearcoat: 1 })); fil.castShadow = true; scene.add(fil);
  // crack lines on the front of the crown
  const crm = new THREE.MeshBasicMaterial({ color: '#4b3a2c', side: THREE.DoubleSide });
  [[-.7, 2.7, .35], [.55, 2.5, -.4], [0, 1.9, .1]].forEach(([x, y, r]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.07, 1.3), crm); m.position.set(x, y, 1.53); m.rotation.z = r; scene.add(m); cracks.push(m); });
  // the crown (ceramic cap)
  capMat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .12, clearcoat: 1, clearcoatRoughness: .05, sheen: .5, sheenColor: new THREE.Color('#cfe8ff'), transparent: true, opacity: 1 });
  cap = new THREE.Mesh(L.CROWN, capMat); cap.castShadow = true; scene.add(cap);
  temp = new THREE.Mesh(L.CROWN, new THREE.MeshStandardMaterial({ color: '#e9dcc0', roughness: .75 })); temp.castShadow = true; scene.add(temp);
  ghost = new THREE.Mesh(L.CROWN, new THREE.MeshBasicMaterial({ color: '#4fe6ff', wireframe: true, transparent: true, opacity: .8 })); scene.add(ghost);
  // intraoral scanner + beam
  scanner = new THREE.Group(); scene.add(scanner);
  { const wm = new THREE.MeshPhysicalMaterial({ color: '#f4f6f8', roughness: .25, clearcoat: 1 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(.55, 6, 8, 16), wm); body.rotation.z = Math.PI / 2; body.position.set(3.6, 1.2, 0); scanner.add(body);
    const head = new THREE.Mesh(new L.RoundedBoxGeometry(1.4, .9, 1.1, 3, .2), wm); scanner.add(head); }
  scanBeam = new THREE.Mesh(new THREE.BoxGeometry(4.2, .08, 3.2), new THREE.MeshBasicMaterial({ color: '#5ff0ff', transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(scanBeam);
  // dental drill (as ep36)
  drill = new THREE.Group(); scene.add(drill);
  { const wm = new THREE.MeshPhysicalMaterial({ color: '#e9eef3', roughness: .25, clearcoat: 1 });
    const head = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .8, 24), wm); head.position.y = 1.9; drill.add(head);
    const neck = new THREE.Mesh(new THREE.CapsuleGeometry(.32, 5, 8, 16), wm); neck.rotation.z = Math.PI / 2; neck.position.set(2.9, 1.95, 0); drill.add(neck);
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 1.3, 12), L.titanium); shank.position.y = .95; drill.add(shank);
    const bur = new THREE.Mesh(new THREE.SphereGeometry(.22, 16, 12), new THREE.MeshStandardMaterial({ color: '#d9b24a', metalness: 1, roughness: .3 })); bur.position.y = .2; drill.add(bur); }
  // plaque ring at the crown margin, cement glow ring, decay spot on the trimmed tooth
  plaqueRing = new THREE.Mesh(new THREE.TorusGeometry(1, .16, 12, 48), new THREE.MeshPhysicalMaterial({ color: '#f2d35a', roughness: .6, transparent: true, opacity: 0 }));
  plaqueRing.rotation.x = Math.PI / 2; plaqueRing.position.set(0, 1.35, 0); plaqueRing.scale.set(1.62, 1.4, 1); scene.add(plaqueRing);
  cementRing = new THREE.Mesh(new THREE.TorusGeometry(1, .1, 12, 48), new THREE.MeshBasicMaterial({ color: '#fff0a8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  cementRing.rotation.x = Math.PI / 2; cementRing.position.set(0, 1.3, 0); cementRing.scale.set(1.6, 1.38, 1); scene.add(cementRing);
  spot = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshStandardMaterial({ color: '#4a2c16', roughness: .8 })); scene.add(spot);
  // cold drops (sensitivity)
  const cm = new THREE.MeshPhysicalMaterial({ color: '#8fd6ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .9, emissive: '#1a5aa0', emissiveIntensity: .4 });
  for (let i = 0; i < 8; i++) { const d = new THREE.Mesh(new THREE.OctahedronGeometry(.22, 0), cm); d.userData = { x: -1.1 + rnd() * 2.2, z: -.5 + rnd(), d: i * .09 }; scene.add(d); colds.push(d); }
  // floss
  floss = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 7, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .4, emissive: '#bbbbbb', emissiveIntensity: .3 }));
  floss.rotation.z = Math.PI / 2; scene.add(floss);
  Object.assign(L.SHOTS, {
    tooth: [[4, 6.8, 21.5], [0, 1.6, 0]],
    toothW: [[6.5, 8.5, 29], [0, 1.0, 0]],
    hover: [[3.4, 9.5, 23], [0, 3.8, 0]],
    biteS: [[3.4, 6, 21], [0, 2.8, 0]],
    margin: [[3, 4.2, 15.5], [0, 1.2, 0]],
  });
  L.onReset(() => {
    L.centerTooth.visible = false; L.upper.position.y = 40;
    ct.visible = true; ct.position.set(0, .7, 0); ct.rotation.set(0, 0, 0);
    tm.color.set(ENAMEL); tm.emissive.set('#000000'); prep(0);
    [frag, fil, cap, temp, ghost, scanner, scanBeam, drill, spot, floss, ...cracks, ...colds].forEach(o => o.visible = false);
    cap.position.set(0, .7, 0); cap.rotation.set(0, 0, 0); cap.scale.setScalar(1.02); capMat.opacity = 1; capMat.depthWrite = true;
    temp.position.set(0, .7, 0); temp.rotation.set(0, 0, 0); temp.scale.setScalar(1.02);
    plaqueRing.material.opacity = 0; cementRing.material.opacity = 0;
    L.brush.rotation.set(0, 0, 0);
  });
}

// trim the natural crown: k 0 = full tooth, 1 = prepared stump (smaller, dentin-coloured)
function prep(k) {
  const c = ct.children[0]; const sx = 1 + (PREP[0] - 1) * k, sy = 1 + (PREP[1] - 1) * k;
  c.scale.set(sx, sy, sx); c.position.y = -.6 * (1 - sy);
  tm.color.set(ENAMEL).lerp(new (tm.color.constructor)(DENTIN), k);
}
function showFill(s) { fil.visible = s > 0; fil.position.set(.15, 3.25, .45); fil.scale.set(1.5 * s, .75 * s, 1.2 * s); }
function seat(m, lift = 0) { m.visible = true; m.position.set(0, .7 + lift, 0); }
const hit = (t, h, a = .3) => t > h ? a * Math.exp(-(t - h) * 10) : 0;

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, setCam, chip, sparkleAt, warn, halo, brush } = L;
  let blur = 0, flash = 0;
  const whip = i => (t < bs(i) + .35 ? (1 - seg(t, bs(i), bs(i) + .35)) * 13 : 0);
  const LB = 1150, LB2 = 1290, LB3 = 1430;

  if (t < be(0)) {                                   // hook: half the tooth breaks -> fill a big lump?
    const a = bs(0), d = B[0].dur, cr = mk(0, 'crack', .05), f = mk(0, 'fill', .45), q = mk(0, 'ask', .8);
    const kb = eout(seg(t, cr + .1, cr + 1.1));
    frag.visible = kb < 1; frag.position.set(.6 + kb * 6, 3.6 + kb * 3 - kb * kb * 6, .3 + kb * 3); frag.rotation.set(kb * 6, kb * 4, 0);
    if (t > f) { const k = seg(t, f + .1, f + .6); const sq = t > f + .6 ? .25 * Math.exp(-(t - f - .6) * 8) : 0;
      fil.visible = true; fil.position.set(.15, lerp(8, 3.25, ein(k)), .45); fil.scale.set(1.5 * (1 + sq), .75 * (1 - sq), 1.2 * (1 + sq)); }
    if (t > q) sparkleAt(.2, 4.4, .6, seg(t, q, q + .8), 2);
    flash = Math.max(hit(t, cr + .1, .3), hit(t, f + .6, .2));
    setCam('toothW', 'tooth', ease(seg(t, a, a + d * .6)), t > cr + .1 && t < cr + .4 ? .1 : 0, t);
    chip('h1', '💥 ฟันแตกไปครึ่งซี่', 'red', LB, t, cr + .1, be(0) - .1);
    chip('h2', 'อุดก้อนใหญ่ๆ ก็จบ?', 'dark', LB2, t, f + .5, be(0) - .1, -3);
  } else if (t < be(1)) {                            // thin walls -> chewing hard -> cracks
    const a = bs(1), d = B[1].dur, th = mk(1, 'thin', .25), cw = mk(1, 'chew', .55), cr = mk(1, 'crack', .75);
    showFill(1);
    if (t > th) { halo.material.opacity = .25 * (.6 + .4 * Math.sin(t * 6)); halo.position.set(-1.3, 2.6, 1.6); halo.scale.set(3, 3, 1); }
    let uy = 40;
    if (t > cw - .6) { const k = seg(t, cw - .6, cw - .1); uy = lerp(40, 11, eout(k)); if (t > cw - .1) uy = 11 - 7.6 * Math.max(0, Math.sin((t - cw + .1) * 6)); }
    L.upper.position.y = uy;
    if (t > cr) cracks.forEach((m, i) => { const s = eout(seg(t, cr + i * .15, cr + i * .15 + .4)); m.visible = s > 0; m.scale.set(1, s, 1); });
    if (t > cr) { warn.material.opacity = .85 * (.5 + .5 * Math.sin((t - cr) * 10)); warn.position.set(0, 2.6, 1.9); warn.scale.setScalar(.9); }
    flash = hit(t, cw + .15, .25);
    blur = whip(1);
    setCam('tooth', 'toothW', ease(seg(t, cw - .8, cw)), t > cw && t < cr + .5 ? .08 : 0, t);
    chip('t1', '⚠️ เนื้อฟันเหลือบาง', 'dark', LB, t, th, be(1) - .1);
    chip('t2', 'เคี้ยวแรงๆ แตกร้าว!', 'red', LB2, t, cr, be(1) - .1, 3);
  } else if (t < be(2)) {                            // a hat for the whole tooth = a crown
    const a = bs(2), d = B[2].dur, cp = mk(2, 'cap', .1), tr = mk(2, 'term', .6);
    showFill(1); cracks.forEach(m => m.visible = true);
    seat(cap, lerp(8, 3.6, eout(seg(t, cp, cp + .8))) + Math.sin(t * 3) * .15); cap.rotation.y = Math.sin(t * 1.5) * .3;
    if (t > tr) { halo.material.opacity = .35 * eout(seg(t, tr, tr + .4)); halo.position.set(0, 5.5, .5); halo.scale.set(7, 7, 1); sparkleAt(0, 5.6, .6, seg(t, tr, tr + .9), 2.6); }
    blur = whip(2);
    setCam('toothW', 'hover', ease(seg(t, a, a + d * .6)));
    chip('c1', '🎩 สวมหมวกทั้งซี่', 'dark', LB, t, cp + .2, be(2) - .1);
    chip('c2', 'ครอบฟัน (Crown)', 'green', LB2, t, tr, be(2) - .1);
  } else if (t < be(3)) {                            // slipped on as-is: too high -> trim the tooth first
    const a = bs(3), d = B[3].dur, on = mk(3, 'on', .1), bt = mk(3, 'bite', .35), so = mk(3, 'so', .6), dr = mk(3, 'drill', .8);
    const kp = ease(seg(t, dr, dr + 1.1));
    prep(kp); showFill(1 - eout(seg(t, dr, dr + .6))); cracks.forEach(m => m.visible = kp < .2);
    if (t < so) { const k = eout(seg(t, a, on + .5)); seat(cap, lerp(3.6, 1.0, k)); }
    else { const k = eout(seg(t, so, so + .5)); seat(cap, 1.0 + k * 10); }
    let uy = 40;
    if (t > bt - .7 && t < so + .2) { uy = lerp(40, 11, eout(seg(t, bt - .7, bt - .2))); if (t > bt - .2) uy = lerp(11, 4.4, ein(seg(t, bt - .2, bt + .1))); uy += 6.6 * seg(t, so - .3, so + .2); }
    L.upper.position.y = uy;
    if (t > bt + .1 && t < so) { warn.material.opacity = .9 * Math.exp(-(t - bt - .1) * 1.5); warn.position.set(0, 4.4, 1.9); warn.scale.setScalar(.9); }
    if (t > dr - .5 && t < dr + 1.4) { drill.visible = true; const kd = eout(seg(t, dr - .5, dr)) * (1 - ein(seg(t, dr + 1.1, dr + 1.4)));
      drill.position.set(lerp(-1, 1, (Math.sin(t * 5) + 1) / 2), lerp(10, 3.3, kd), .9); drill.children[3].rotation.y = t * 50; }
    if (t > dr + 1.1) sparkleAt(0, 3.0, .6, seg(t, dr + 1.1, dr + 1.9), 2);
    flash = hit(t, bt + .1, .3);
    blur = whip(3);
    setCam(t < so ? 'biteS' : 'tooth', t < so ? 'biteS' : 'tooth', 0, t > bt + .1 && t < bt + .5 ? .12 : 0, t);
    chip('p1', '⬆ ครอบสูงเกิน', 'dark', LB, t, on + .4, so - .05);
    chip('p2', '😣 กัดไม่ลง!', 'red', LB2, t, bt + .1, so - .05, -3);
    chip('p3', '👩‍⚕️ กรอแต่งฟันให้เล็กลง', 'green', LB, t, dr, be(3) - .1);
  } else if (t < be(4)) {                            // impression / scan -> the crown is made to fit
    const a = bs(4), d = B[4].dur, sc = mk(4, 'scan', .1), ft = mk(4, 'fit', .55);
    prep(1);
    const ks = seg(t, sc + .2, ft);
    if (t > sc && t < ft + .4) { scanner.visible = true; const kin = eout(seg(t, sc, sc + .4)) * (1 - ein(seg(t, ft, ft + .4)));
      scanner.position.set(lerp(-1.4, 1.4, (Math.sin(ks * Math.PI * 2) + 1) / 2), lerp(9, 4.6, kin), .3);
      scanBeam.visible = t > sc + .2 && t < ft; scanBeam.position.set(0, lerp(3.6, .9, (ks * 3) % 1), 0); }
    if (t > sc + .4) { ghost.visible = true; ghost.position.set(0, 5.8 + Math.sin(t * 2) * .15, 0); ghost.rotation.y = t * .8; ghost.material.opacity = .8 * seg(t, sc + .4, sc + .9);
      const sk = seg(t, ft, ft + .7); ghost.visible = sk < 1;
      if (t > ft) { cap.visible = true; cap.position.set(0, 5.8 + Math.sin(t * 2) * .15, 0); cap.rotation.y = t * .8; cap.scale.setScalar(1.02 * back(sk)); } }
    if (t > ft + .3) sparkleAt(0, 7.3, .6, seg(t, ft + .3, ft + 1.1), 2.4);
    blur = whip(4);
    setCam('tooth', 'hover', ease(seg(t, sc + .3, ft + .3)));
    chip('s1', '📷 พิมพ์ปาก / สแกนฟัน', 'dark', LB, t, sc + .1, be(4) - .1);
    chip('s2', '✓ ทำให้พอดีกับซี่นี้', 'green', LB2, t, ft + .2, be(4) - .1);
  } else if (t < be(5)) {                            // sensitive while waiting -> temporary crown
    const a = bs(5), d = B[5].dur, se = mk(5, 'sens', .15), so = mk(5, 'so', .6);
    prep(1);
    const off = seg(t, so + .55, so + .9);
    colds.forEach(c => { const k = seg(t, se + c.userData.d, se + .6 + c.userData.d); c.visible = k > 0 && t < so + .3; c.position.set(c.userData.x, lerp(7, 3.1, ein(k)), c.userData.z + .6); c.rotation.set(t * 3, t * 2, 0); });
    if (t > se + .4 && t < so + .6) { const g = .5 + .5 * Math.sin(t * 14); tm.emissive.setRGB(.05 * g, .15 * g, .45 * g); ct.position.x = Math.sin(t * 60) * .04; }
    if (t > so) { seat(temp, lerp(7, 0, eout(seg(t, so + .05, so + .55)))); }
    if (t > so + .55) sparkleAt(0, 4, .6, off, 2);
    blur = whip(5);
    setCam('hover', 'tooth', ease(seg(t, a, a + .9)));
    chip('w1', '🥶 ระหว่างรอ อาจเสียว', 'red', LB, t, se + .2, so - .05);
    chip('w2', '🦷 ครอบฟันชั่วคราว', 'yel', LB, t, so + .4, be(5) - .1);
  } else if (t < be(6)) {                            // real crown: try-in, check, dental cement
    const a = bs(6), d = B[6].dur, on = mk(6, 'on', .2), ck = mk(6, 'check', .5), ce = mk(6, 'cement', .8);
    prep(1);
    if (t < a + .7) { const k = eout(seg(t, a, a + .6)); temp.visible = true; temp.position.set(-k * 5, .7 + k * 6, 0); temp.rotation.z = k * 2; }
    seat(cap, lerp(9, 0, back(seg(t, a + .35, Math.min(on + .2, ck - .7)))));
    let uy = 40;
    if (t > ck - .6 && t < ce) { uy = lerp(40, 11, eout(seg(t, ck - .6, ck - .1))); if (t > ck - .1) uy = 11 - 7.7 * Math.max(0, Math.sin((t - ck + .1) * 5)); }
    L.upper.position.y = uy;
    if (t > ce) { cementRing.material.opacity = .9 * (.6 + .4 * Math.sin(t * 9)) * eout(seg(t, ce, ce + .3)); halo.material.opacity = .3; halo.position.set(0, 2.2, 1); halo.scale.set(6, 6, 1); }
    if (t > ce + .1) sparkleAt(0, 2.2, .8, seg(t, ce + .1, ce + .9), 2.2);
    blur = whip(6);
    setCam('tooth', t > ce ? 'margin' : 'toothW', ease(seg(t, t > ce ? ce - .2 : on, t > ce ? ce + .6 : ck)));
    chip('r1', '👑 ครอบตัวจริง', 'dark', LB, t, on + .3, be(6) - .1);
    chip('r2', '✓ เช็กว่าพอดี', 'green', LB2, t, ck, be(6) - .1);
    chip('r3', 'ซีเมนต์ทันตกรรม', 'yel', LB3, t, ce, be(6) - .1, 2);
  } else if (t < be(7)) {                            // plaque at the margin -> the tooth underneath decays
    const a = bs(7), d = B[7].dur, ed = mk(7, 'edge', .1), pl = mk(7, 'plaque', .4), dc = mk(7, 'decay', .75);
    prep(1); seat(cap);
    if (t > ed) { halo.material.opacity = .3 * (.6 + .4 * Math.sin(t * 6)); halo.position.set(0, 1.5, 1.6); halo.scale.set(3, 3, 1); }
    if (t > pl) { plaqueRing.material.opacity = .9 * seg(t, pl, pl + .6); L.germsArrive(t, pl); }
    if (t > dc) { capMat.opacity = lerp(1, .32, seg(t, dc, dc + .5)); capMat.depthWrite = false;
      spot.visible = true; const s = eout(seg(t, dc + .2, dc + .9)); spot.position.set(.45, 1.05, .9); spot.scale.set(.42 * s, .3 * s, .2 * s);
      warn.material.opacity = .85 * (.5 + .5 * Math.sin((t - dc) * 10)); warn.position.set(.45, 1.6, 1.9); warn.scale.setScalar(.6); }
    blur = whip(7);
    setCam('tooth', 'margin', ease(seg(t, a, a + d * .5)));
    chip('e1', '🔍 ขอบครอบฟัน', 'dark', LB, t, ed, be(7) - .1);
    chip('e2', '🦠 คราบจุลินทรีย์เกาะ', 'yel', LB2, t, pl, be(7) - .1);
    chip('e3', 'ฟันข้างใต้ผุได้!', 'red', LB3, t, dc, be(7) - .1, 3);
  } else if (t < be(8)) {                            // brush 2x fluoride, floss, check-ups
    const a = bs(8), d = B[8].dur, br = mk(8, 'brush', .05), fl = mk(8, 'floss', .5), ck = mk(8, 'check', .8);
    prep(1); seat(cap);
    plaqueRing.material.opacity = .9 * (1 - seg(t, br + .4, fl - .2));
    if (t < fl) L.germsClear(t, br + .3, fl - .2);
    brush.visible = t < fl + .3;
    brush.position.set(lerp(-7, 0, eout(seg(t, br, br + .5))) + (t > br + .5 ? Math.sin(t * 14) * .9 : 0) + ein(seg(t, fl - .1, fl + .3)) * 12, 2.2, 2.4);
    if (t > fl) { floss.visible = true; floss.rotation.set(0, 0, 0); floss.position.set(SPH, lerp(7, 3.2, eout(seg(t, fl, fl + .4))) - Math.max(0, Math.sin((t - fl) * 7)) * 1.6, .3); }
    if (t > ck) sparkleAt(0, 3.6, .6, seg(t, ck, ck + .8), 2.4);
    blur = whip(8);
    setCam('margin', 'toothW', ease(seg(t, a, br + .8)));
    chip('f1', '🪥 วันละ 2 ครั้ง + ฟลูออไรด์', 'green', LB, t, br + .1, be(8) - .1);
    chip('f2', '🧵 ไหมขัดฟัน', 'dark', LB2, t, fl, be(8) - .1);
    chip('f3', '📅 ตรวจตามนัด', 'yel', LB3, t, ck, be(8) - .1, 2);
  } else if (t < be(9)) {                            // myth: crowned = can't decay? the crown can't, the tooth under it can
    const a = bs(9), d = B[9].dur, no = mk(9, 'no', .4), un = mk(9, 'under', .65);
    prep(1); seat(cap);
    if (t > un) { capMat.opacity = lerp(1, .3, seg(t, un, un + .4)); capMat.depthWrite = false;
      spot.visible = true; const s = .6 + .4 * Math.sin(t * 6) * 0 ; spot.position.set(.45, 1.05, .9); spot.scale.set(.42 * s * eout(seg(t, un, un + .5)), .3 * s * eout(seg(t, un, un + .5)), .12);
      halo.material.opacity = .3; halo.position.set(.45, 1.1, 1.6); halo.scale.set(2.5, 2.5, 1); }
    flash = hit(t, no, .25);
    blur = whip(9);
    setCam('toothW', 'margin', ease(seg(t, no, un + .4)));
    chip('m1', 'ครอบแล้ว ไม่ผุอีก?', 'dark', LB, t, a + .3, no - .05);
    chip('m2', '✕ ไม่ใช่นะ!', 'red', LB, t, no, be(9) - .1, -4);
    chip('m3', 'ครอบไม่ผุ แต่ฟันข้างใต้ผุได้', 'dark', LB2, t, un, be(9) - .1);
  } else if (t < be(10)) {                           // payoff: chewing comfortably again
    const a = bs(10), d = B[10].dur, ch = mk(10, 'chew', .45);
    prep(1); seat(cap);
    L.upper.position.y = t < ch ? lerp(40, 11, eout(seg(t, a + .2, a + 1))) : 11 - 7.6 * Math.max(0, Math.sin((t - ch) * 7));
    L.confetti(t, a); sparkleAt(0, 4.2, .8, seg(t, a, a + .9), 2.6);
    halo.material.opacity = .3 * eout(seg(t, a, a + .6)); halo.position.set(0, 3, -1);
    if (t < a + .3) flash = .5 * (1 - seg(t, a, a + .3));
    setCam('tooth', 'gap', ease(seg(t, a, a + d * .8)));
    chip('y1', '🎉 ยินดีด้วย!', 'green', 190, t, mk(10, 'yay', .1), be(10) - .1);
    chip('y2', '😁 กลับมาเคี้ยวได้สบาย', 'dark', 330, t, ch, be(10) - .1);
  } else {                                           // under the end card
    prep(1); seat(cap); L.upper.position.y = 11; setCam('gap', 'gap', 0);
  }
  return { blur, flash };
}
const SPH = 3.75 / 2;                                 // floss goes in the gap between the crown and the next tooth

// cover: the crown hovering above the trimmed tooth, sparkling
export function cover(t, L) {
  const { lerp, clamp, cam, sparkleAt, halo } = L;
  prep(1); seat(cap, 2.6 + Math.sin(t * 3) * .12); cap.rotation.y = .3;
  halo.material.opacity = .3; halo.position.set(0, 4.6, .5); halo.scale.set(6, 6, 1);
  sparkleAt(0, 4.6, .6, (t * .8) % 1, 2.4);
  const k = clamp(t / 2);
  cam.position.set(lerp(4.2, 3.8, k), lerp(5.6, 5.4, k), lerp(23, 22.2, k)); cam.lookAt(0, 3.0, 0);
  return [
    { text: 'ครอบฟัน', at: [1.6, 5.0, 0.5], dx: 60, dy: 60 },
    { text: 'ฟันที่กรอแต่ง', at: [-1.1, 2.0, 0.6], dx: -300, dy: 40 },
    { text: 'เหงือก', at: [2.2, 0.9, 1.0], dx: 40, dy: 60 },
    { text: 'กระดูก', at: [-3, -3.5, 0.2], dx: -60, dy: 0 },
  ];
}
