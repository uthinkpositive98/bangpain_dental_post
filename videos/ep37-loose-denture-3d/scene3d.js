// ep37 ฟันปลอมหลวม กดเจ็บ ทำยังไงดี? — cut3d episode (L = tools/cut3d/lib.js)
// Set: the jaw cut in half, the x=0 tooth missing; a small removable denture (pink acrylic base + tooth + wire clasps
// around the neighbours) sits on a gum/bone ridge. Loose & rocking -> rubs -> sore spot -> why: bone + gum shrink ->
// glue = only temporary -> DIY filing = warp / break -> dentist adjusts + relines -> worn all night = gums never rest ->
// take out at night, soak in water -> hot water warps it; brush daily, soft brush + lukewarm water ->
// myth "no dentist needed once you have dentures" -> payoff: fits snugly, chewing comfortably.
let den, base, crownD, liner, ridgeB, ridgeG, sore, soreTop, tube, glue, file, cracks = [], glass, water, bubbles = [], steam = [], scan, baseMat;
const HB_FIT = .5, CAP = .3;                                  // ridge bone height when it fitted / gum cap thickness
const ridgeTop = hb => 1.2 + hb + CAP;
const FIT_Y = ridgeTop(HB_FIT) + .35;                         // denture group height on the original ridge (= relined height)

export function setup(L) {
  const { THREE, scene, RoundedBoxGeometry, rnd } = L;
  // ridge (bone core + gum cap) at x=0, front face on the cut plane z=0
  ridgeB = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1, 6), [0, 0, 0, 0, 0, 0].map((_, i) => new THREE.MeshStandardMaterial({ color: i === 4 ? '#e7d1a4' : '#d9c093', roughness: .85 })));
  ridgeB.receiveShadow = true; scene.add(ridgeB);
  ridgeG = new THREE.Mesh(new RoundedBoxGeometry(3.8, CAP, 6.1, 3, .12), L.gumMatTop); ridgeG.receiveShadow = true; ridgeG.castShadow = true; scene.add(ridgeG);
  const sm = new THREE.MeshStandardMaterial({ color: '#d8324c', roughness: .5, transparent: true, opacity: 0, emissive: '#5a0010', emissiveIntensity: .4 });
  sore = new THREE.Mesh(new THREE.CircleGeometry(.5, 32), sm); sore.scale.set(1.3, .35, 1); scene.add(sore);
  soreTop = new THREE.Mesh(new THREE.CircleGeometry(.75, 32), sm); soreTop.rotation.x = -Math.PI / 2; soreTop.scale.set(1.2, .9, 1); scene.add(soreTop);
  // the denture
  den = new THREE.Group(); scene.add(den);
  baseMat = new THREE.MeshPhysicalMaterial({ color: '#e4587a', roughness: .25, clearcoat: 1, clearcoatRoughness: .1, emissive: '#000000' });
  base = new THREE.Mesh(new RoundedBoxGeometry(3.7, .7, 3.4, 4, .3), baseMat); base.castShadow = true; den.add(base);
  crownD = new THREE.Mesh(L.CROWN, L.looseCrownMat); crownD.scale.set(.85, .6, .85); crownD.castShadow = true; den.add(crownD);
  liner = new THREE.Mesh(new RoundedBoxGeometry(3.6, .5, 3.3, 3, .15), new THREE.MeshPhysicalMaterial({ color: '#f59ab0', roughness: .35, clearcoat: .6 })); den.add(liner);
  const wire = new THREE.MeshStandardMaterial({ color: '#d5dbe2', metalness: 1, roughness: .2 });
  [-1, 1].forEach(s => { const c = new THREE.Mesh(new THREE.TorusGeometry(1.8, .08, 8, 40, Math.PI * .9), wire); c.rotation.x = Math.PI / 2; c.position.set(s * 3.75, .05, 0); c.scale.x = -s; den.add(c);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, .5, 8), wire); arm.rotation.z = Math.PI / 2; arm.position.set(s * 1.95, .05, 0); den.add(arm); });
  // cracks on the base front
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.06, .5), new THREE.MeshBasicMaterial({ color: '#4a1a22' })); m.position.set(.5 + i * .18, .05 - i * .12, 1.72); m.rotation.z = i % 2 ? -.6 : .6; den.add(m); cracks.push(m); }
  // adhesive tube + glue strip
  tube = new THREE.Group(); scene.add(tube);
  { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.55, 2.6, 8, 16), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .3, clearcoat: 1 })); b.rotation.z = Math.PI / 2; b.position.x = 2; tube.add(b);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(.58, .58, .9, 24), new THREE.MeshStandardMaterial({ color: '#2EC4B6', roughness: .4 })); band.rotation.z = Math.PI / 2; band.position.x = 2.2; tube.add(band);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(.3, .7, 20), new THREE.MeshStandardMaterial({ color: '#16324F', roughness: .4 })); cap.rotation.z = Math.PI / 2; cap.position.x = .1; tube.add(cap); }
  glue = new THREE.Mesh(new THREE.CapsuleGeometry(.16, 2.8, 6, 12), new THREE.MeshPhysicalMaterial({ color: '#fbfbf4', roughness: .2, clearcoat: 1 })); glue.rotation.z = Math.PI / 2; den.add(glue);
  // nail file
  file = new THREE.Group(); scene.add(file);
  { const blade = new THREE.Mesh(new THREE.BoxGeometry(4.2, .12, .55), new THREE.MeshStandardMaterial({ color: '#9aa1ab', metalness: .8, roughness: .45 })); blade.position.x = 2.1; file.add(blade);
    const h = new THREE.Mesh(new THREE.CapsuleGeometry(.3, 2, 8, 12), new THREE.MeshStandardMaterial({ color: '#7a4a2a', roughness: .6 })); h.rotation.z = Math.PI / 2; h.position.x = 5.4; file.add(h); }
  // glass of water
  glass = new THREE.Group(); scene.add(glass);
  { const g = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.3, 4, 40, 1, true), new THREE.MeshPhysicalMaterial({ color: '#e8f6ff', roughness: .05, transparent: true, opacity: .28, side: THREE.DoubleSide, depthWrite: false }));
    glass.add(g); const bot = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, .2, 40), g.material); bot.position.y = -1.95; glass.add(bot);
    water = new THREE.Mesh(new THREE.CylinderGeometry(2.45, 2.28, 3.1, 40), new THREE.MeshPhysicalMaterial({ color: '#7fd3ff', roughness: .05, transparent: true, opacity: .35, depthWrite: false })); water.position.y = -.4; glass.add(water); }
  const bm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, transparent: true, opacity: .7 });
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.1 + rnd() * .1, 10, 8), bm); b.userData = { x: (rnd() - .5) * 3.4, z: (rnd() - .5) * 2, d: rnd(), v: .8 + rnd() }; glass.add(b); bubbles.push(b); }
  const stm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, transparent: true, opacity: .55, depthWrite: false });
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(.5, 14, 10), stm); s.userData = { x: (rnd() - .5) * 5, z: (rnd() - .5) * 2.5, d: rnd(), ph: rnd() * 6 }; scene.add(s); steam.push(s); }
  scan = new THREE.Mesh(new THREE.BoxGeometry(5, .07, 4), new THREE.MeshBasicMaterial({ color: '#5ff0ff', transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(scan);
  Object.assign(L.SHOTS, {
    dW: [[7, 7, 24], [0, -0.2, 0]],
    dC: [[3.2, 4.6, 14.5], [0, 0.8, 0]],
    dF: [[1.2, 3.4, 13], [0, 0.5, 0]],
    air: [[3, 9, 19], [0, 4.7, 1.5]],
    hi: [[3, 9, 20], [0, 4.4, 1.5]],
  });
  L.onReset(() => {
    L.centerTooth.visible = false; L.upper.position.y = 40;
    setRidge(HB_FIT); den.visible = true; den.position.set(0, FIT_Y, 0); den.rotation.set(0, 0, 0); den.scale.setScalar(1);
    base.scale.set(1, 1, 1); base.rotation.set(0, 0, 0); baseMat.emissive.set('#000000'); crownD.position.set(0, 0, 0); crownD.rotation.set(0, 0, 0);
    setLiner(0); sore.material.opacity = 0; glue.visible = false; cracks.forEach(c => c.visible = false);
    [tube, file, glass, scan, ...steam].forEach(o => o.visible = false); bubbles.forEach(b => b.visible = false);
    L.brush.rotation.set(0, 0, 0);
  });
}
function setRidge(hb) {
  ridgeB.scale.y = Math.max(hb, .001); ridgeB.position.set(0, 1.2 + hb / 2, -3); ridgeB.visible = hb > .01;
  ridgeG.position.set(0, 1.2 + hb + CAP / 2, -3 + .05);
  const top = ridgeTop(hb); sore.position.set(.5, top - .16, .02); soreTop.position.set(.4, top + .01, -.6);
}
function setLiner(k) { liner.visible = k > .01; liner.scale.y = Math.max(k, .01); liner.position.y = -.35 - .25 * k + .02; }
function setSore(o) { sore.material.opacity = o; }
// loose denture resting on the shrunk ridge, rocking with amplitude a
function loose(t, a = 1) { const top = ridgeTop(0); den.position.set(.25 * a * Math.sin(t * 4.2), top + .35 + .1 + .14 * a * Math.abs(Math.sin(t * 4.2)), 0); den.rotation.z = .1 * a * Math.sin(t * 4.2 + .6); }
const hit = (t, h, a = .3) => t > h ? a * Math.exp(-(t - h) * 10) : 0;

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, setCam, chip, sparkleAt, warn, halo, brush } = L;
  let blur = 0, flash = 0, filter = '';
  const whip = i => (t < bs(i) + .35 ? (1 - seg(t, bs(i), bs(i) + .35)) * 13 : 0);
  const Y1 = 1150, Y2 = 1290, Y3 = 1430;
  const relined = () => { setRidge(0); setLiner(1); den.position.set(0, FIT_Y, 0); };

  if (t < be(0)) {                                   // hook: worn for years, now loose — just keep wearing it?
    const a = bs(0), d = B[0].dur, lo = mk(0, 'loose', .4), ask = mk(0, 'ask', .8);
    setRidge(0);
    const amp = seg(t, lo - .2, lo + .4);
    loose(t, amp); if (amp < 1) den.position.y = lerp(ridgeTop(0) + .35, den.position.y, amp);
    // a couple of bites push it around
    const bt = (t - a) % 1.6; L.upper.position.y = t > lo ? 11 - 6.6 * Math.max(0, Math.sin(bt / 1.6 * Math.PI * 2)) : 11;
    if (t > lo) { warn.material.opacity = .6 * (.5 + .5 * Math.sin((t - lo) * 9)); warn.position.set(0, 2.6, 1.9); warn.scale.setScalar(.9); }
    setCam('dW', 'dC', ease(seg(t, a + .1, a + d * .6)));
    chip('h1', '🦷 ฟันปลอมใส่มาหลายปี', 'dark', Y1, t, a + .2, be(0) - .1);
    chip('h2', '〰 หลวม ขยับไปมา', 'red', Y2, t, lo, be(0) - .1, -3);
    chip('h3', 'ทนใส่ต่อได้มั้ย?', 'yel', Y3, t, ask, be(0) - .1, 2);
  } else if (t < be(1)) {                            // rubs the gum -> sore spot
    const a = bs(1), d = B[1].dur, r = mk(1, 'rub', .3), so = mk(1, 'sore', .7);
    setRidge(0); loose(t * 1.3, 1.2);
    setSore(.9 * eout(seg(t, r + .2, so + .3)));
    if (t > so) { warn.material.opacity = .85 * (.5 + .5 * Math.sin((t - so) * 10)); warn.position.set(.5, ridgeTop(0), 1.2); warn.scale.setScalar(.5); }
    blur = whip(1);
    setCam('dC', 'dF', ease(seg(t, a, a + d * .5)));
    chip('s1', '↔ ฐานถูเหงือกไปมา', 'dark', Y1, t, r, be(1) - .1);
    chip('s2', '😣 แผลกดเจ็บ!', 'red', Y2, t, so, be(1) - .1, -3);
  } else if (t < be(2)) {                            // why: bone + gum shrink after tooth loss
    const a = bs(2), d = B[2].dur, lo = mk(2, 'lost', .3), sh = mk(2, 'shrink', .6);
    const k = ease(seg(t, sh - .2, sh + 1.6)); const hb = lerp(HB_FIT, 0, k); setRidge(hb);
    if (t < lo + .6) { L.centerTooth.visible = true; L.centerTooth.position.y = .7 + ein(seg(t, lo, lo + .6)) * 12; den.visible = false; }
    else { den.position.set(0, lerp(FIT_Y + 2, ridgeTop(hb) + .35, eout(seg(t, lo + .6, lo + 1.1))), 0); if (k > .5) loose(t, (k - .5) * 2 * .6); }
    if (t > sh) { halo.material.opacity = .3 * (.6 + .4 * Math.sin(t * 6)); halo.position.set(0, ridgeTop(hb) - .4, 1.5); halo.scale.set(5, 5, 1); }
    blur = whip(2);
    setCam('dW', 'dF', ease(seg(t, lo, sh + .6)));
    chip('b1', '🦷 ฟันหายไป', 'dark', Y1, t, lo, be(2) - .1);
    chip('b2', '⬇ กระดูก + เหงือกยุบลง', 'red', Y2, t, sh, be(2) - .1, 2);
    chip('b3', 'ฟันปลอมเลยหลวม', 'yel', Y3, t, sh + 1.2, be(2) - .1, -2);
  } else if (t < be(3)) {                            // lots of glue -> only temporary
    const a = bs(3), d = B[3].dur, g = mk(3, 'glue', .15), tp = mk(3, 'temp', .55), no = mk(3, 'no', .8);
    setRidge(0);
    if (t < tp) {
      den.position.set(0, lerp(ridgeTop(0) + 1.8, ridgeTop(0) + .35 + .12, eout(seg(t, g + .7, g + 1.1))), 0);
      tube.visible = t < g + 1.0; tube.position.set(lerp(9, 2.2, eout(seg(t, a, g))), ridgeTop(0) + 2.4, 1.2); tube.rotation.z = -.3;
      glue.visible = t > g + .2; glue.position.set(0, -.4, 0); glue.scale.set(1, eout(seg(t, g + .2, g + .7)), 1);
      if (t > g + 1.1) sparkleAt(0, ridgeTop(0) + .6, 1.6, seg(t, g + 1.1, g + 1.8), 2);
    } else { loose(t, eout(seg(t, tp, tp + .8)) * .9); glue.visible = true; glue.position.set(0, -.4, 0); glue.scale.set(1 - .5 * seg(t, tp, no), 1, 1); }
    setSore(.6);
    blur = whip(3);
    setCam('dC', 'dF', ease(seg(t, a, a + d * .6)));
    chip('g1', '🧴 กาวติดฟันปลอม', 'dark', Y1, t, g, be(3) - .1);
    chip('g2', '⏳ แค่ชั่วคราว', 'yel', Y2, t, tp, be(3) - .1, -2);
    chip('g3', '✕ ไม่ได้แก้ที่หลวม', 'red', Y3, t, no, be(3) - .1, 2);
  } else if (t < be(4)) {                            // DIY bending / filing -> may warp or break
    const a = bs(4), d = B[4].dur, f = mk(4, 'file', .1), st = mk(4, 'stop', .45), br = mk(4, 'break', .75);
    setRidge(0); setSore(.6);
    den.position.set(0, ridgeTop(0) + 1.2, 0);
    if (t < st + .4) { file.visible = true; file.position.set(lerp(9, 1.9, eout(seg(t, a, f + .2))) + (t > f + .2 ? .45 * Math.sin(t * 22) : 0), ridgeTop(0) + .85, 1.2); file.rotation.z = -.15;
      if (t > st) file.position.x += ein(seg(t, st, st + .4)) * 9; }
    if (t > st) { warn.material.opacity = .9 * Math.exp(-(t - st) * 1.2); warn.position.set(0, ridgeTop(0) + 1.6, 2); warn.scale.setScalar(1.2); }
    if (t > br) { cracks.forEach((c, i) => c.visible = t > br + i * .12); den.rotation.z = -.18 * back(seg(t, br, br + .5)); base.scale.set(1, 1, 1 - .06 * seg(t, br, br + .5)); }
    flash = Math.max(hit(t, st, .3), hit(t, br, .25));
    blur = whip(4);
    setCam('dC', 'dC', 0, t > br && t < br + .35 ? .1 : 0, t);
    chip('f1', '🔧 ดัด / ตะไบเองที่บ้าน?', 'dark', Y1, t, f, st - .05);
    chip('f2', '✕ อย่าแก้เอง!', 'red', Y1, t, st, be(4) - .1, -4);
    chip('f3', '💥 อาจเบี้ยว หรือหัก', 'yel', Y2, t, br, be(4) - .1, 2);
  } else if (t < be(5)) {                            // the dentist adjusts the pressure spot + relines the base
    const a = bs(5), d = B[5].dur, ad = mk(5, 'adj', .2), rl = mk(5, 'reline', .5), tm = mk(5, 'term', .8);
    setRidge(0);
    setSore(.6 * (1 - seg(t, ad + .2, rl)));
    if (t < rl) { den.position.set(0, ridgeTop(0) + 1.2 - .2 * eout(seg(t, a, a + .5)), 0); if (t > ad) sparkleAt(.5, ridgeTop(0), 1.4, seg(t, ad, ad + .8), 1.4); }
    else { const k = eout(seg(t, rl, rl + .9)); setLiner(k); den.position.set(0, lerp(ridgeTop(0) + 1, FIT_Y, ease(seg(t, rl + .5, rl + 1.3))), 0); }
    if (t > tm) { sparkleAt(0, FIT_Y - .3, 1.6, seg(t, tm, tm + .8), 2.4); halo.material.opacity = .25 * eout(seg(t, tm, tm + .4)); halo.position.set(0, FIT_Y - .4, 1.5); halo.scale.set(6, 6, 1); }
    flash = hit(t, tm, .25);
    blur = whip(5);
    setCam('dC', 'dF', ease(seg(t, rl, rl + 1)));
    chip('r1', '👩‍⚕️ คุณหมอปรับจุดที่กด', 'dark', Y1, t, ad, be(5) - .1);
    chip('r2', 'เสริมฐานให้แนบ', 'green', Y2, t, rl, be(5) - .1);
    chip('r3', 'รีไลน์ (Reline)', 'yel', Y3, t, tm, be(5) - .1, -2);
  } else if (t < be(6)) {                            // worn all night -> gums never rest -> inflamed
    const a = bs(6), d = B[6].dur, ni = mk(6, 'night', .2), in2 = mk(6, 'inflame', .75);
    relined();
    const dk = eout(seg(t, a, ni + .3));
    filter = `brightness(${(1 - .45 * dk).toFixed(2)}) saturate(${(1 - .3 * dk).toFixed(2)}) hue-rotate(${(-12 * dk).toFixed(0)}deg)`;
    setSore(.85 * eout(seg(t, in2 - .3, in2 + .4)));
    if (t > in2) { L.inflamF.material.opacity = 0; warn.material.opacity = .8 * (.5 + .5 * Math.sin((t - in2) * 8)); warn.position.set(0, FIT_Y + .3, 2); warn.scale.setScalar(1.1); }
    blur = whip(6);
    setCam('dW', 'dC', ease(seg(t, a, a + d * .6)));
    chip('n1', '🌙 ใส่นอนทั้งคืน', 'dark', Y1, t, ni, be(6) - .1);
    chip('n2', 'เหงือกไม่ได้พัก', 'yel', Y2, t, mk(6, 'rest', .45), be(6) - .1, -2);
    chip('n3', '⚠ เสี่ยงอักเสบ เป็นแผล', 'red', Y3, t, in2, be(6) - .1, 2);
  } else if (t < be(7)) {                            // take it out before bed, soak it so it doesn't dry out
    const a = bs(7), d = B[7].dur, ou = mk(7, 'out', .1), so = mk(7, 'soak', .45), dr = mk(7, 'dry', .8);
    setRidge(0); setLiner(1); glass.visible = true; glass.position.set(0, 7.3, 2.5);
    const k1 = ease(seg(t, ou, so)), k2 = eout(seg(t, so - .2, so + .5));
    den.position.set(0, lerp(FIT_Y, 8.6, k1) - 1.6 * k2, lerp(0, 2.5, k1)); den.scale.setScalar(lerp(1, .85, k1)); den.rotation.z = Math.sin(t * 3) * .05 * k1;
    if (t > so) bubbles.forEach(b => { const u = b.userData; const tt = ((t - so) * u.v + u.d) % 1; b.visible = true; b.position.set(u.x, -1.8 + tt * 2.8, u.z); });
    setSore(.85 * (1 - seg(t, so, dr + .5)));
    if (t > dr) sparkleAt(0, 7.3, 3, seg(t, dr, dr + .9), 2.8);
    filter = `brightness(${(.55 + .3 * seg(t, a, so)).toFixed(2)}) saturate(.85)`;
    blur = whip(7);
    setCam('dW', 'hi', ease(seg(t, ou, so)));
    chip('o1', '🌙 ถอดก่อนนอน', 'dark', Y1, t, ou, be(7) - .1);
    chip('o2', '💧 แช่น้ำ / น้ำยาแช่ฟันปลอม', 'green', Y2, t, so, be(7) - .1);
    chip('o3', '✓ ไม่ให้แห้ง', 'yel', Y3, t, dr, be(7) - .1, -2);
  } else if (t < be(8)) {                            // hot water -> warps; brush daily, soft brush + lukewarm water
    const a = bs(8), d = B[8].dur, ho = mk(8, 'hot', .1), wp = mk(8, 'warp', .3), so = mk(8, 'so', .55), sf = mk(8, 'soft', .8);
    setRidge(0); setLiner(1); den.position.set(0, 7.2, 2.5); den.scale.setScalar(.9);
    if (t < so) {
      steam.forEach(s => { const u = s.userData; const tt = ((t - ho) * .6 + u.d) % 1; s.visible = t > ho; s.position.set(u.x + Math.sin(t * 2 + u.ph) * .3, 5.5 + tt * 5, 2.5 + u.z); s.scale.setScalar(.4 + tt * 1.1); });
      const w = back(seg(t, wp, wp + .6)); den.rotation.set(.25 * w, 0, .22 * w); base.scale.set(1 + .08 * w, 1, 1 - .15 * w); crownD.rotation.z = -.2 * w;
      baseMat.emissive.setRGB(.25 * seg(t, ho, wp), .02, 0);
    } else {
      den.rotation.set(0, 0, 0);
      brush.visible = true; brush.rotation.set(-Math.PI / 2, 0, 0); brush.position.set(lerp(-8, 0, eout(seg(t, so, so + .4))) + (t > so + .4 ? Math.sin(t * 14) * 1.1 : 0), 9.9, 2.5);
      if (t > sf) sparkleAt(0, 7.6, 4, seg(t, sf, sf + .8), 2.4);
    }
    flash = hit(t, wp, .25);
    blur = whip(8);
    setCam('air', 'air', 0, t > wp && t < wp + .3 ? .08 : 0, t);
    chip('w1', '♨️ ลวกน้ำร้อนจัด', 'red', Y1, t, ho, so - .05);
    chip('w2', 'ฟันปลอมบิด ใส่ไม่ลง!', 'dark', Y2, t, wp, so - .05, -3);
    chip('w3', '🪥 แปรงทุกวัน', 'green', Y1, t, so, be(8) - .1);
    chip('w4', 'แปรงขนนุ่ม + น้ำอุ่น', 'yel', Y2, t, sf, be(8) - .1, 2);
  } else if (t < be(9)) {                            // myth: dentures = no more dentist? no — gums change; regular checks
    const a = bs(9), d = B[9].dur, no = mk(9, 'no', .4), gm = mk(9, 'gum', .6), ck = mk(9, 'check', .8);
    relined();
    if (t > gm) { halo.material.opacity = .3 * (.6 + .4 * Math.sin(t * 6)); halo.position.set(0, ridgeTop(0) - .3, 1.5); halo.scale.set(5, 5, 1); }
    if (t > ck) { scan.visible = t < ck + 1.3; scan.position.set(0, lerp(5, 1.2, seg(t, ck, ck + 1.3)), 0); sparkleAt(0, FIT_Y, 1.8, seg(t, ck + .8, ck + 1.6), 2.2); }
    flash = hit(t, no, .25);
    blur = whip(9);
    setCam('dW', 'dC', ease(seg(t, a, no + .5)));
    chip('m1', 'ใส่ฟันปลอมแล้ว ไม่ต้องหาหมอ?', 'dark', Y1, t, a + .3, no - .05);
    chip('m2', '✕ ไม่ใช่นะ!', 'red', Y1, t, no, be(9) - .1, -4);
    chip('m3', '🔄 เหงือกเปลี่ยนตามเวลา', 'dark', Y2, t, gm, be(9) - .1);
    chip('m4', '🔍 ให้คุณหมอตรวจเป็นประจำ', 'green', Y3, t, ck, be(9) - .1, 2);
  } else if (t < be(10)) {                           // payoff: fits snugly, chewing comfortably
    const a = bs(10), d = B[10].dur, ch = mk(10, 'chew', .45);
    relined();
    L.upper.position.y = t < ch ? lerp(40, 11, eout(seg(t, a + .2, a + 1))) : 11 - 7.1 * Math.max(0, Math.sin((t - ch) * 7));
    if (t > ch) { L.food.visible = true; L.food.position.set(0, 5.6 - .6 * Math.max(0, Math.sin((t - ch) * 7)), .2); L.food.scale.set(1.25 * (1 - .3 * seg(t, ch, ch + 2)), .8 * (1 - .4 * seg(t, ch, ch + 2)), 1); }
    L.confetti(t, a); sparkleAt(0, 4.4, .8, seg(t, a, a + .9), 2.6);
    halo.material.opacity = .3 * eout(seg(t, a, a + .6)); halo.position.set(0, 3, -1);
    if (t < a + .3) flash = .5 * (1 - seg(t, a, a + .3));
    setCam('dC', 'gap', ease(seg(t, a, a + d * .8)));
    chip('y1', '🎉 ยินดีด้วย!', 'green', 190, t, mk(10, 'yay', .1), be(10) - .1);
    chip('y2', '😁 แนบพอดี เคี้ยวสบาย', 'dark', 330, t, ch, be(10) - .1);
  } else {                                           // under the end card
    relined(); L.upper.position.y = 11; setCam('gap', 'gap', 0);
  }
  return { blur, flash, filter };
}

// cover: the denture lifted just above the sore ridge, close-up
export function cover(t, L) {
  const { lerp, clamp, cam, sparkleAt } = L;
  setRidge(0); setSore(.85);
  den.position.set(0, ridgeTop(0) + 1.1 + .08 * Math.sin(t * 4), 0); den.rotation.z = -.1;
  L.warn.material.opacity = .7; L.warn.position.set(.5, ridgeTop(0), 1.2); L.warn.scale.setScalar(.5);
  sparkleAt(0, 4.2, .8, (t * .8) % 1, 1.8);
  const k = clamp(t / 2);
  cam.position.set(lerp(3.4, 3.1, k), lerp(5.8, 5.6, k), lerp(14.6, 14, k)); cam.lookAt(0, 5.0, 0);
  return [
    { text: 'ฟันปลอม', at: [0, 4.3, 0.6], dx: 60, dy: -60 },
    { text: 'แผลกดเจ็บ', at: [.5, ridgeTop(0) - .1, .1], dx: 60, dy: 60 },
  ];
}
