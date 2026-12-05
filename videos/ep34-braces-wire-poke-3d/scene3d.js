// ep34 จัดฟันแล้วลวดทิ่มแก้ม ทำยังไงดี? — cut3d episode (L = tools/cut3d/lib.js).
// Wire end pokes the cheek -> orthodontic wax over the tip -> cheek already sore: warm salt-water rinse ->
// wire still long: cut it yourself with nail clippers? no! -> call the clinic, the dentist trims it ->
// bit ice + sticky candy, a bracket pops off -> cut food small, avoid hard/sticky -> plaque hides around brackets,
// white spots -> interdental brush + fluoride toothpaste -> myth: soreness after adjusting = problem? no, a few days is normal -> payoff.
let ROW, BASEX, brackets = [], wire, tail, tailRod, cheek, sore, wax, drops = [], grains = [], clipper, pliers, cutBit,
  ice, iceBits = [], candy, bigFood, foodBits = [], plaque = [], spots = [], ipb;
const TIP = [13.9, 2.25, 1.86];

export function setup(L) {
  const { THREE, scene, rnd, RoundedBoxGeometry, SP, gumMatTop } = L;
  ROW = [L.neighbors[0], L.neighbors[1], L.neighbors[2], L.centerTooth, L.neighbors[3], L.neighbors[4], L.neighbors[5]];
  BASEX = [-3, -2, -1, 0, 1, 2, 3].map(i => i * SP);
  const metal = new THREE.MeshStandardMaterial({ color: '#cfd6de', metalness: 1, roughness: .22 });
  ROW.forEach(tg => { const b = new THREE.Mesh(new RoundedBoxGeometry(1.0, .9, .42, 3, .12), metal); b.position.set(0, 1.55, 1.62); b.castShadow = true; tg.add(b); brackets.push(b); });
  wire = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 22.6, 8), metal); wire.rotation.z = Math.PI / 2; wire.position.set(0, 2.25, 1.86); scene.add(wire);
  // wire tail sticking out past the last tooth, bent toward the cheek
  tail = new THREE.Group(); tail.position.set(11.3, 2.25, 1.86); tail.rotation.y = 0; scene.add(tail);
  tailRod = new THREE.Mesh(new THREE.CylinderGeometry(.08, .05, 2.6, 8), metal); tailRod.rotation.z = Math.PI / 2; tailRod.position.x = 1.3; tail.add(tailRod);
  // cheek (inner side) — a soft pink pad touching the tip
  cheek = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshPhysicalMaterial({ color: '#f39aac', roughness: .5, clearcoat: .5, clearcoatRoughness: .4 }));
  cheek.castShadow = true; cheek.receiveShadow = true; scene.add(cheek);
  sore = new THREE.Mesh(new THREE.SphereGeometry(.45, 24, 16), new THREE.MeshStandardMaterial({ color: '#e0475f', roughness: .5, transparent: true, opacity: 1 })); scene.add(sore);
  wax = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 3), new THREE.MeshPhysicalMaterial({ color: '#f4f1ea', roughness: .35, clearcoat: .6, transmission: .2, transparent: true, opacity: .95 })); wax.castShadow = true; scene.add(wax);
  const dm = new THREE.MeshPhysicalMaterial({ color: '#7fd3ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .8 });
  for (let i = 0; i < 22; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.17, 12, 10), dm); d.scale.y = 1.5; d.userData = { x: (rnd() - .5) * 5, z: (rnd() - .5) * 2.5, d: rnd() }; scene.add(d); drops.push(d); }
  const gm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .4 });
  for (let i = 0; i < 16; i++) { const g = new THREE.Mesh(new THREE.BoxGeometry(.14, .14, .14), gm); g.userData = { x: (rnd() - .5) * 4, z: (rnd() - .5) * 2, d: rnd() }; scene.add(g); grains.push(g); }
  // nail clipper (two jaws) and the dentist's wire cutter
  clipper = new THREE.Group(); scene.add(clipper);
  { const cm = new THREE.MeshStandardMaterial({ color: '#9aa4ae', metalness: .9, roughness: .3 });
    const j1 = new THREE.Mesh(new RoundedBoxGeometry(4.2, .25, 1.1, 3, .1), cm); j1.position.set(2.1, .3, 0); clipper.add(j1);
    const j2 = new THREE.Mesh(new RoundedBoxGeometry(4.2, .25, 1.1, 3, .1), cm); j2.position.set(2.1, -.3, 0); j2.rotation.z = .08; clipper.add(j2);
    const lev = new THREE.Mesh(new RoundedBoxGeometry(4.6, .2, .9, 3, .08), new THREE.MeshStandardMaterial({ color: '#ff6b6b', metalness: .3, roughness: .4 })); lev.position.set(2.6, .75, 0); lev.rotation.z = .12; clipper.add(lev); }
  pliers = new THREE.Group(); scene.add(pliers);
  { const pm = new THREE.MeshStandardMaterial({ color: '#c3c9d1', metalness: 1, roughness: .25 }); const hm = new THREE.MeshPhysicalMaterial({ color: '#2EC4B6', roughness: .3, clearcoat: 1 });
    [1, -1].forEach(s => { const arm = new THREE.Group(); arm.userData.s = s; pliers.add(arm);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(.28, 1.4, 12), pm); tip.rotation.z = Math.PI / 2; tip.position.set(-.7, 0, 0); arm.add(tip);
      const h = new THREE.Mesh(new THREE.CapsuleGeometry(.3, 4.2, 6, 12), hm); h.rotation.z = Math.PI / 2; h.position.set(2.4, 0, 0); arm.add(h); }); }
  cutBit = new THREE.Mesh(new THREE.CylinderGeometry(.08, .05, 2.0, 8), metal); scene.add(cutBit);
  // ice cube + sticky candy; small food pieces
  ice = new THREE.Mesh(new RoundedBoxGeometry(2.0, 2.0, 2.0, 3, .25), new THREE.MeshPhysicalMaterial({ color: '#dff4ff', roughness: .05, transmission: .6, transparent: true, opacity: .75, clearcoat: 1 })); ice.castShadow = true; scene.add(ice);
  for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.5, .5, .5), ice.material); b.userData = { v: new THREE.Vector3((rnd() - .5) * 8, 3 + rnd() * 4, (rnd() - .2) * 5), r: rnd() * 8 }; scene.add(b); iceBits.push(b); }
  candy = new THREE.Mesh(new RoundedBoxGeometry(1.9, 1.3, 1.6, 4, .45), new THREE.MeshPhysicalMaterial({ color: '#b5672c', roughness: .25, clearcoat: 1 })); candy.castShadow = true; scene.add(candy);
  const fm = new THREE.MeshStandardMaterial({ color: '#f0a64a', roughness: .6 });
  bigFood = new THREE.Mesh(new RoundedBoxGeometry(5, 2.4, 2.4, 4, .5), fm); bigFood.castShadow = true; scene.add(bigFood);
  for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(new RoundedBoxGeometry(.75, .75, .75, 3, .15), fm); f.castShadow = true; scene.add(f); foodBits.push(f); }
  // plaque around brackets + white spots on the crown faces
  const pqm = new THREE.MeshStandardMaterial({ color: '#e8c74a', roughness: .8, emissive: '#5a4200', emissiveIntensity: .15 });
  for (let i = 0; i < 34; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.2 + rnd() * .16, 10, 8), pqm); const ti = Math.floor(rnd() * 7); const a = rnd() * Math.PI * 2;
    p.userData = { at: new THREE.Vector3(BASEX[ti] + Math.cos(a) * (.75 + rnd() * .3), 1.55 + Math.sin(a) * (.65 + rnd() * .25), 1.62), d: rnd(), x: BASEX[ti] }; p.scale.set(1.2, .8, .5); scene.add(p); plaque.push(p); }
  const sm = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .9, emissive: '#ffffff', emissiveIntensity: .6, transparent: true, opacity: 0 });
  BASEX.forEach((x, i) => { if (i % 2 === 0) return; const s = new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 10), sm); s.scale.set(1.3, .8, .3); s.position.set(x - .3, .7, 1.62); scene.add(s); spots.push(s); });
  // interdental brush
  ipb = new THREE.Group(); scene.add(ipb);
  { const hm = new THREE.MeshPhysicalMaterial({ color: '#ff8fb1', roughness: .3, clearcoat: 1 });
    const h = new THREE.Mesh(new THREE.CapsuleGeometry(.22, 4, 6, 12), hm); h.position.set(0, 0, 2.6); h.rotation.x = Math.PI / 2; ipb.add(h);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.2, 6), new THREE.MeshStandardMaterial({ color: '#cfd6de', metalness: 1, roughness: .3 })); stem.rotation.x = Math.PI / 2; stem.position.z = .2; ipb.add(stem);
    const bri = new THREE.Mesh(new THREE.ConeGeometry(.3, 1.0, 12, 4), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .8 })); bri.rotation.x = -Math.PI / 2; bri.position.z = -.6; ipb.add(bri);
    const paste = new THREE.Mesh(new THREE.SphereGeometry(.26, 12, 10), new THREE.MeshStandardMaterial({ color: '#7fd3ff', roughness: .4, emissive: '#2a7fb0', emissiveIntensity: .2 })); paste.position.set(0, .15, -.5); ipb.add(paste); }

  L.SHOTS.front = [[0, 6, 50], [0, 2.6, 0]];
  L.SHOTS.braces = [[1, 7, 28], [0, 3.6, 1]];
  L.SHOTS.cheek = [[5.5, 10.5, 25], [12.6, 4.3, 1.8]];
  L.SHOTS.cheekC = [[9.5, 8.5, 15], [13.8, 3.9, 1.9]];
  L.SHOTS.biteR = [[-2, 7.5, 24], [3.75, 4.4, 1]];

  L.onReset(() => {
    ROW.forEach((tg, i) => { tg.position.set(BASEX[i], .7, 0); tg.rotation.set(0, 0, 0); });
    brackets.forEach(b => { b.visible = true; b.position.set(0, 1.55, 1.62); b.rotation.set(0, 0, 0); });
    wire.visible = true; wire.material.emissive && wire.material.emissive.set('#000000');
    tail.visible = true; tailRod.scale.set(1, 1, 1); tailRod.position.x = 1.3;
    cheek.visible = true; cheek.position.set(15.7, 2.4, 1.86); cheek.scale.set(1.8, 2.4, 1.8);
    sore.visible = false; sore.position.set(14.0, 2.25, 2.3); sore.material.opacity = 1; sore.scale.setScalar(1);
    wax.visible = false; wax.scale.setScalar(1); wax.position.set(...TIP);
    [...drops, ...grains, clipper, pliers, cutBit, ice, ...iceBits, candy, bigFood, ...foodBits, ...plaque, ipb].forEach(o => o.visible = false);
    spots.forEach(s => s.visible = false); sm.opacity = 0;
    clipper.rotation.set(0, 0, 0); pliers.rotation.set(0, 0, 0); pliers.scale.setScalar(1);
    L.upper.position.y = 40;
  });
}

const sq = (x, y, z) => cheek.scale.set(x, y, z);

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, clamp, setCam, chip, sparkleAt, upper, warn, halo } = L;
  let blur = 0, flash = 0;
  const whip = a => (t < a + .35 ? (1 - seg(t, a, a + .35)) * 13 : 0);
  const ring = (on, x = TIP[0], y = TIP[1], z = TIP[2] + .6, s = 1.1) => { warn.position.set(x, y, z); warn.scale.setScalar(s + .06 * Math.sin(t * 12)); warn.material.opacity = on ? .75 * (.5 + .5 * Math.sin(t * 12)) : 0; };
  const flinch = t0 => { const k = t > t0 ? Math.exp(-(t - t0) * 4) * Math.sin((t - t0) * 30) : 0; sq(1.8 - .2 * Math.abs(k), 2.4 + .1 * k, 1.8); };

  if (t < be(0)) {                          // hook — the wire tail pokes the cheek
    const a = bs(0), d = B[0].dur; const pk = mk(0, 'poke', .3);
    flinch(pk);
    tailRod.position.x = 1.3 + .15 * Math.sin(Math.max(0, t - pk) * 25) * Math.exp(-Math.max(0, t - pk) * 4);
    ring(t > pk);
    flash = t > pk ? .25 * Math.exp(-(t - pk) * 9) : 0;
    setCam('front', 'cheek', ease(seg(t, a + .2, pk + .2)), t > pk && t < pk + .3 ? .1 : 0, t);
    chip('braces', 'เหล็กจัดฟัน + ลวด', 'dark', 190, t, a + .3, pk - .05);
    chip('poke', '⚡ ลวดทิ่มแก้ม! เจ็บจี๊ด', 'red', 190, t, pk, be(0) - .05, -2);
    chip('ask', 'ต้องทนถึงวันนัด?', 'dark', 330, t, mk(0, 'ask', .7), be(0) - .05, 2);
  } else if (t < be(1)) {                   // orthodontic wax over the tip
    const a = bs(1), d = B[1].dur; const st = mk(1, 'stick', .35);
    const k = seg(t, st - .5, st + .1);
    wax.visible = t > mk(1, 'so', 0) - .1;
    const roll = seg(t, mk(1, 'so', 0), st - .5);
    wax.position.set(lerp(TIP[0] - 2.5, TIP[0], ein(k)), lerp(8, TIP[1], ein(k)), lerp(TIP[2] + 2, TIP[2], k));
    const sp = t > st + .1 ? 1 + .25 * Math.exp(-(t - st - .1) * 6) : 1;
    wax.scale.set(sp * (1 + .2 * Math.sin(roll * 20) * (1 - k)), (1 / sp) * (1 - .2 * Math.sin(roll * 20) * (1 - k)), sp);
    if (t > st + .1) sparkleAt(TIP[0], TIP[1], TIP[2], seg(t, st + .1, st + .8), 2);
    blur = whip(a);
    setCam('cheek', 'cheekC', ease(seg(t, a, st)));
    chip('wax', '🕯 ปั้นขี้ผึ้งเม็ดเล็กๆ', 'dark', 190, t, mk(1, 'so', 0) + .1, st - .05);
    chip('term', 'Orthodontic wax = ขี้ผึ้งจัดฟัน', 'yel', 190, t, st, be(1) - .05);
    chip('ok', '✓ แก้มไม่โดนทิ่ม', 'green', 330, t, mk(1, 'term', .6) + .6, be(1) - .05);
  } else if (t < be(2)) {                   // sore spot -> warm salt-water rinse
    const a = bs(2), d = B[2].dur; const so2 = mk(2, 'sore', .2), so = mk(2, 'so', .55);
    wax.visible = true; wax.position.set(...TIP);
    const out = eout(seg(t, so2 - .2, so2 + .4));
    const heal = ease(seg(t, so + .8, be(2) - .3));
    sore.visible = out > 0; sore.scale.setScalar(.2 + .8 * out + .05 * Math.sin(t * 10) * (1 - heal)); sore.material.opacity = 1 - heal; sore.position.set(14.0, 2.25, 2.3);
    ring(out > 0 && t < so, 14.0, 2.25, 3.2, 1.2);
    drops.forEach(dp => { const u = ((t - so) * 1.2 + dp.userData.d) % 1; dp.visible = t > so && t < be(2) - .2; dp.position.set(14.2 + dp.userData.x * .5, 9 - u * 6.5, 3.0 + dp.userData.z * .5); });
    grains.forEach(g => { const u = ((t - so) * .9 + g.userData.d) % 1; g.visible = t > so && t < be(2) - .2; g.position.set(14.2 + g.userData.x * .5, 9.5 - u * 6.5, 3.0 + g.userData.z * .5); g.rotation.set(t * 3, t * 2, 0); });
    if (t > be(2) - .6) sparkleAt(14.0, 2.4, 2.7, seg(t, be(2) - .6, be(2)), 2.2);
    blur = whip(a);
    setCam('cheekC', 'cheekC', 0);
    chip('sore', '🔥 แผลในปาก แสบ!', 'red', 190, t, so2, so - .05, -2);
    chip('salt', '💧 บ้วนน้ำเกลืออุ่นๆ', 'green', 190, t, so, be(2) - .05);
  } else if (t < be(3)) {                   // cut it yourself with nail clippers? NO
    const a = bs(3), d = B[3].dur; const cl = mk(3, 'clip', .2), no = mk(3, 'no', .7);
    const inK = eout(seg(t, cl, cl + .8)); const outK = ein(seg(t, no + .25, no + .8));
    clipper.visible = t > cl; clipper.position.set(lerp(20, 13.4, inK) + 8 * outK, lerp(7, 2.6, inK) + 6 * outK, lerp(6, 2.9, inK));
    clipper.rotation.set(0, .9, (t > no ? Math.sin((t - no) * 30) * .25 * Math.exp(-(t - no) * 4) : 0) + outK * 2);
    tailRod.scale.set(1, 1.0, 1);
    ring(t > no && t < no + 1.2, 13.6, 2.6, 3.4, 1.6);
    blur = whip(a);
    setCam('cheekC', 'cheek', ease(seg(t, a, a + .9)), t > no && t < no + .3 ? .12 : 0, t);
    chip('long', 'ลวดยังยื่นยาว…', 'dark', 190, t, a + .3, cl - .05);
    chip('clip', '✂ ตัดเองด้วยกรรไกรตัดเล็บ?', 'dark', 190, t, cl, no - .05);
    chip('no', '✕ อย่าตัดเองนะ!', 'red', 190, t, no, be(3) - .05, -3);
  } else if (t < be(4)) {                   // call the clinic — the dentist trims the wire
    const a = bs(4), d = B[4].dur; const ct = mk(4, 'cut', .5);
    const inK = eout(seg(t, ct, ct + .7)); const snap = seg(t, ct + .75, ct + .9); const outK = ein(seg(t, ct + 1.4, ct + 2));
    pliers.visible = t > ct && outK < 1; pliers.position.set(lerp(19, 12.1, inK) + 6 * outK, lerp(7, 2.25, inK) + 4 * outK, lerp(5, 2.0, inK));
    pliers.rotation.set(0, -.25, -.15 + .6 * (1 - inK)); pliers.children.forEach(arm => arm.rotation.z = arm.userData.s * .22 * (1 - snap));
    const cut = t > ct + .85;
    tailRod.scale.set(1, cut ? .12 : 1, 1); tailRod.position.x = cut ? .16 : 1.3;
    if (cut) { const f = t - ct - .85; cutBit.visible = f < 1.5; cutBit.position.set(12.6 + f * 1.2, 2.25 - 9 * f * f, 2.2 + f); cutBit.rotation.set(f * 6, 0, Math.PI / 2 + f * 5); }
    flash = cut ? .25 * Math.exp(-(t - ct - .85) * 10) : 0;
    if (t > ct + 1.2) sparkleAt(11.5, 2.3, 2, seg(t, ct + 1.2, ct + 1.9), 2.2);
    blur = whip(a);
    setCam('cheek', 'cheek', 0);
    L.calendar('โทรนัดก่อนได้', '📞', t > be(4) - .3 ? 1 - seg(t, be(4) - .3, be(4)) : (t > a + .4 ? back(seg(t, a + .4, a + .8)) * (t < ct + .2 ? 1 : 1 - seg(t, ct + .2, ct + .5)) : 0));
    chip('call', '📞 โทรหาคลินิก ก่อนวันนัดได้', 'green', 520, t, mk(4, 'call', .1) + .2, ct - .05);
    chip('cut', '👩‍⚕️ คุณหมอตัดลวดให้พอดี', 'dark', 190, t, ct, be(4) - .05);
  } else if (t < be(5)) {                   // bit ice + sticky candy — a bracket pops off
    const a = bs(5), d = B[5].dur; const ic = mk(5, 'ice', .25), cd = mk(5, 'candy', .5), pp = mk(5, 'pop', .7);
    tailRod.scale.set(1, .12, 1); tailRod.position.x = .16;
    const bite1 = Math.sin(clamp(seg(t, ic, ic + .7)) * Math.PI), bite2 = Math.sin(clamp(seg(t, cd + .1, cd + .9)) * Math.PI);
    upper.position.y = lerp(11, 6.1, Math.max(bite1, bite2));
    const crushed = t > ic + .35;
    ice.visible = t > a + .2 && !crushed; ice.position.set(3.75, lerp(9, 4.7, eout(seg(t, a + .2, a + .6))), 0);
    iceBits.forEach(b => { const f = t - ic - .35; b.visible = crushed && f < 1.4; b.position.set(3.75 + b.userData.v.x * f, 4.6 + b.userData.v.y * f - 9 * f * f, b.userData.v.z * f); b.rotation.set(f * b.userData.r, f * 3, 0); });
    candy.visible = t > cd - .3; candy.position.set(3.75, lerp(9, 4.4, eout(seg(t, cd - .3, cd + .1))), 0); candy.scale.set(1 + .3 * bite2, 1 - .35 * bite2, 1);
    const b4 = brackets[4]; const f = t - pp;
    if (f > 0) { b4.position.set(0 + f * 1.5, 1.55 + 6 * f - 10 * f * f, 1.62 + 4 * f); b4.rotation.set(f * 9, f * 5, 0); b4.visible = f < 1.2; }
    ring(f > 0 && f < 2, 3.75, 2.2, 2.4, 1.3);
    flash = t > ic + .35 ? .2 * Math.exp(-(t - ic - .35) * 9) : 0;
    blur = whip(a);
    setCam('biteR', 'biteR', 0, (t > ic + .35 && t < ic + .6) || (f > 0 && f < .25) ? .12 : 0, t);
    chip('ice', '🧊 กัดน้ำแข็ง', 'dark', 190, t, ic, cd - .05);
    chip('candy', '🍬 ขนมเหนียว', 'dark', 190, t, cd, pp - .05);
    chip('pop', '😱 แบร็กเก็ตหลุด!', 'red', 190, t, pp, be(5) - .05, -3);
  } else if (t < be(6)) {                   // cut food small, avoid hard / sticky
    const a = bs(6), d = B[6].dur; const ct = mk(6, 'cut', .1), av = mk(6, 'avoid', .55);
    tailRod.scale.set(1, .12, 1); tailRod.position.x = .16;
    const fix = seg(t, be(6) - .8, be(6) - .5);
    brackets[4].visible = fix > 0; brackets[4].position.set(0, 1.55 + 6 * (1 - eout(fix)), 1.62 + 3 * (1 - fix));
    if (fix >= 1) sparkleAt(3.75, 2.3, 1.8, seg(t, be(6) - .5, be(6)), 2);
    const split = ease(seg(t, ct + .2, ct + 1.1));
    bigFood.visible = t > a + .15 && split <= 0; bigFood.position.set(0, lerp(11, 8.2, eout(seg(t, a + .15, a + .5))), 2);
    foodBits.forEach((b, i) => { b.visible = split > 0; const ang = i / 6 * Math.PI * 2; b.position.set(Math.cos(ang) * 2.4 * split + (i - 2.5) * .3 * (1 - split), 8.2 + Math.sin(ang) * 1.2 * split, 2); b.rotation.set(t * 1.5 + i, t + i, 0); });
    const ax = seg(t, av - .1, av + .3);
    ice.visible = t > av - .1; ice.position.set(-4.2, 5.6, 2.5); ice.scale.setScalar(.8 * back(ax));
    candy.visible = t > av - .1; candy.position.set(4.2, 5.6, 2.5); candy.scale.setScalar(.8 * back(ax));
    blur = whip(a);
    setCam('biteR', 'braces', ease(seg(t, a, a + .9)));
    upper.position.y = 40;
    chip('small', '🔪 หั่นชิ้นเล็ก', 'green', 190, t, ct + .2, be(6) - .05);
    chip('avoid', '✕ เลี่ยงของแข็ง ของเหนียว', 'red', 330, t, av, be(6) - .05);
  } else if (t < be(7)) {                   // plaque around brackets, white spots -> interdental brush + fluoride paste
    const a = bs(7), d = B[7].dur; const pq = mk(7, 'plaque', .15), sp = mk(7, 'spot', .35), so = mk(7, 'so', .55);
    tailRod.scale.set(1, .12, 1); tailRod.position.x = .16;
    const brushK = seg(t, so + .5, be(7) - .4);
    plaque.forEach(p => { const kin = back(seg(t, pq + p.userData.d * .5, pq + .3 + p.userData.d * .5)); const kx = lerp(so + .5, be(7) - .4, (p.userData.x + 11.25) / 22.5);
      const s = kin * (1 - eout(seg(t, kx, kx + .25))); p.visible = s > .01; p.position.copy(p.userData.at); p.scale.set(1.2 * s, .8 * s, .5 * s); });
    const so_ = spots[0].material; so_.opacity = .9 * eout(seg(t, sp, sp + .5)); spots.forEach(s => s.visible = so_.opacity > .01);
    ipb.visible = t > so + .1 && brushK < 1;
    const gapI = Math.min(5, Math.floor(brushK * 6)), gx = (gapI - 2.5) * 3.75, wig = Math.sin(t * 22) * .35;
    ipb.position.set(t < so + .5 ? lerp(-12, -9.4, eout(seg(t, so + .1, so + .5))) : gx, 2.0, 2.2 + wig); ipb.rotation.set(0, 0, 0);
    if (t > be(7) - .5) sparkleAt(0, 2, 2, seg(t, be(7) - .5, be(7)), 7);
    blur = whip(a);
    setCam('braces', 'braces', 0);
    chip('pq', '⚠ คราบซ่อนรอบแบร็กเก็ต', 'red', 190, t, pq, sp - .05, -2);
    chip('spot', 'รอยด่างขาว (White spot)', 'yel', 190, t, sp, so - .05);
    chip('ipb', '🪥 แปรงซอกฟัน', 'green', 190, t, so + .2, be(7) - .05);
    chip('fl', '+ ยาสีฟันฟลูออไรด์', 'dark', 330, t, mk(7, 'paste', .75), be(7) - .05);
  } else if (t < be(8)) {                   // myth: sore after adjustment = problem? no, a few days is normal
    const a = bs(8), d = B[8].dur; const no = mk(8, 'no', .5), few = mk(8, 'few', .7);
    tailRod.scale.set(1, .12, 1); tailRod.position.x = .16;
    const tight = seg(t, a + .5, no) * (1 - seg(t, few + .3, few + 1.2));
    ROW.forEach((tg, i) => { tg.position.x = BASEX[i] + Math.sin(t * 28 + i) * .05 * tight; });
    wire.material.emissive.set(tight > .2 ? '#552222' : '#000000');
    const day = Math.min(3, 1 + Math.floor(seg(t, a + .9, no) * 2.99));
    if (t > a + .8) L.calendar('วันที่', day, t > be(8) - .3 ? 1 - seg(t, be(8) - .3, be(8)) : back(seg(t, a + .8, a + 1.15)));
    if (t > few + .4) sparkleAt(0, 3, 1, seg(t, few + .4, few + 1.1), 7);
    blur = whip(a);
    setCam('front', 'front', 0);
    chip('m1', 'ปวดตึงหลังปรับลวด = มีปัญหา?', 'dark', 500, t, a + .2, no - .05);
    chip('m2', '✕ ไม่ใช่!', 'red', 500, t, no, few - .05, -4);
    chip('m3', '✓ ตึงไม่กี่วัน ถือว่าปกติ', 'green', 500, t, few, be(8) - .05);
  } else if (t < be(9)) {                   // congratulations
    const a = bs(9), d = B[9].dur;
    tailRod.scale.set(1, .12, 1); tailRod.position.x = .16;
    L.confetti(t, a);
    sparkleAt(0, 3, 1, seg(t, a, a + .9), 8);
    halo.material.opacity = .25 * Math.sin(seg(t, a, be(9)) * Math.PI); halo.position.set(0, 3, -1);
    setCam('braces', 'wide', ease(seg(t, a, a + d * .8)));
  } else {
    tailRod.scale.set(1, .12, 1); tailRod.position.x = .16;
    setCam('wide', 'wide', 0);
  }
  return { blur, flash };
}

// cover: braces row, the wire tail poking the cheek with a red warning ring
export function cover(t, L) {
  const { lerp, clamp, cam, warn } = L;
  warn.position.set(TIP[0], TIP[1], TIP[2] + .6); warn.scale.setScalar(1.1 + .08 * Math.sin(t * 10)); warn.material.opacity = .8;
  sq(1.8 - .08 * Math.abs(Math.sin(t * 6)), 2.4, 1.8);
  const k = clamp(t / 2);
  cam.position.set(lerp(6, 6.5, k), lerp(10, 9.6, k), lerp(27, 25, k)); cam.lookAt(10, 4.2, 1.5);
  return [
    { text: 'แก้ม', at: [15.7, 4.6, 1.9], dx: -40, dy: -60 },
    { text: 'ลวดจัดฟัน', at: [5, 2.3, 1.9], dx: -120, dy: 50 },
  ];
}
