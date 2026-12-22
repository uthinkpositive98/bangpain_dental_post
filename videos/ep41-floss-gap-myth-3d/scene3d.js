// ep41 ไหมขัดฟัน ทำฟันห่างจริงไหม? — cut3d episode (L = tools/cut3d/lib.js)
// Set: the standard jaw; the story lives in the gap between the x=0 tooth and its right neighbour (x = GX).
// brush only -> bristles miss the gap: food + plaque + germs hide there -> papilla swells (gingivitis) -> floss ->
// snapped into the gum: ouch -> slide gently, C-shape, up and down: gap clean -> plaque returns daily: floss once a day
// + brush twice -> still bleeding / pain: dentist -> myth: floss makes gaps? no, floss is thin -> payoff.
let GX, bits = [], plaque = [], papilla, papMat, flossS, flossC, mirror, gTo, PINK, RED;

export function setup(L) {
  const { THREE, scene, rnd, GUM_TOP, SP } = L;
  GX = SP / 2; PINK = new THREE.Color('#f08aa0'); RED = new THREE.Color('#e03a52');
  // food bits wedged in the gap (brown) + yellow plaque film
  const fm = new THREE.MeshStandardMaterial({ color: '#c98a45', roughness: .85 });
  [[GX, 2.7, 1.05], [GX - .05, 2.1, .85], [GX + .05, 1.65, 1.1], [GX, 3.2, .5], [GX + .04, 1.9, -.4]].forEach((p, i) => {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(.26 + (i % 2) * .06, 0), fm); m.castShadow = true;
    m.userData = { to: new THREE.Vector3(...p), r: rnd() * 6, d: i * .07 }; scene.add(m); bits.push(m); });
  const pm = new THREE.MeshPhysicalMaterial({ color: '#f2d35a', roughness: .6, transparent: true, opacity: 0, depthWrite: false });
  [[GX - .25, 1.55, 1.1], [GX + .25, 1.6, 1.0], [GX - .2, 2.3, 1.15], [GX + .22, 2.4, 1.1], [GX, 1.35, 1.25]].forEach((p, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(.42, 20, 12), pm); m.position.set(...p); m.scale.set(.55, .9, .45); scene.add(m); plaque.push(m); });
  // interdental papilla (the gum triangle between the teeth)
  papMat = new THREE.MeshPhysicalMaterial({ color: '#f08aa0', roughness: .45, clearcoat: .6 });
  papilla = new THREE.Mesh(new THREE.ConeGeometry(.62, 1.1, 24), papMat); papilla.scale.set(1, 1, 1.9); papilla.position.set(GX, GUM_TOP + .45, .1); papilla.castShadow = true; scene.add(papilla);
  // floss: straight U (through the contact) and C-shape (hugging the x=0 tooth's side)
  const fmat = new THREE.MeshStandardMaterial({ color: '#f4fdff', emissive: '#4fc3f7', emissiveIntensity: .8, roughness: .4 });
  const tube = pts => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .2), 200, .075, 8, false), fmat);
  flossS = tube([[GX + .4, 7, -4.5], [GX + .05, 1.2, -2.2], [GX, 0, -1.6], [GX, 0, 0], [GX, 0, 1.6], [GX + .05, 1.2, 2.2], [GX + .4, 7, 4.5]]);
  scene.add(flossS);
  const arc = []; for (let i = 0; i <= 12; i++) { const a = -1.25 + i / 12 * 2.5; arc.push([Math.cos(a) * 1.8, 0, Math.sin(a) * 1.58]); }
  flossC = tube([[GX + .5, 7, -4.5], [GX - .2, 1.2, -2.3], ...arc, [GX - .2, 1.2, 2.3], [GX + .5, 7, 4.5]]);
  scene.add(flossC);
  // dental mirror (dentist check)
  mirror = new THREE.Group(); scene.add(mirror);
  { const st = new THREE.MeshStandardMaterial({ color: '#c3c9d1', metalness: 1, roughness: .25 });
    const h = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, 7, 16), st); h.position.y = 4; mirror.add(h);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, .14, 32), st); rim.rotation.x = Math.PI / 2; mirror.add(rim);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(.75, 32), new THREE.MeshStandardMaterial({ color: '#dff4ff', metalness: 1, roughness: .05 })); gl.position.z = .08; mirror.add(gl); }
  gTo = g => new THREE.Vector3(GX + g.userData.to.x * .28, g.userData.to.y + .2, .6 + g.userData.to.z * .5);
  Object.assign(L.SHOTS, {
    pair: [[GX + 3, 7.5, 24], [GX, 2.2, 0]],
    gapC: [[GX + 2.2, 5.2, 11], [GX, 2.2, 0]],
    gapTop: [[GX + 1.5, 10, 9], [GX, 2.4, 0]],
    gapLow: [[GX + 3, 3.6, 9.5], [GX, 1.7, 0]],
  });
  L.onReset(() => {
    bits.forEach(b => { b.visible = false; b.position.copy(b.userData.to); b.scale.setScalar(1); b.rotation.set(b.userData.r, b.userData.r, 0); });
    plaque.forEach(p => p.visible = true); plaque[0].material.opacity = 0;
    papilla.scale.set(1, 1, 1.9); papMat.color.copy(PINK);
    flossS.visible = false; flossC.visible = false; flossS.position.set(0, 0, 0); flossC.position.set(0, 0, 0); flossC.scale.setScalar(1);
    mirror.visible = false; L.neighbors[3].position.x = SP; L.neighbors[3].rotation.set(0, 0, 0);
    L.inflam.position.set(GX, L.GUM_TOP + .02, -1.2); L.inflamF.position.set(GX, L.GUM_TOP / 2, .01); L.inflamF.scale.set(.6, 1, 1);
    L.warn.position.set(GX, 2.2, 1.7); L.warn.scale.setScalar(.6); L.warn.material.color.set('#ff3b47');
  });
}

const PL = (k) => plaque[0].material.opacity = .85 * k;          // plaque film (shared material)
function swell(L, k) { papilla.scale.set(1 + .3 * k, 1 + .25 * k, 1.9 + .4 * k); papMat.color.lerpColors(PINK, RED, k);
  L.inflam.material.opacity = .5 * k; L.inflamF.material.opacity = .45 * k; }
function showBits(t, k = 1) { bits.forEach(b => { b.visible = k > 0; b.scale.setScalar(k); b.rotation.set(b.userData.r + Math.sin(t * 3 + b.userData.r) * .2, b.userData.r, 0); }); }
function bitsOut(t, t0, t1) { bits.forEach((b, j) => { const s = t0 + j / bits.length * (t1 - t0); const k = seg2(t, s, s + .5); b.visible = k < 1; b.position.set(b.userData.to.x + k * 1.5, b.userData.to.y + k * 4, b.userData.to.z + k * 1.5); b.scale.setScalar(1 - k); }); }
const seg2 = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
function germsGap(L, t, t0, few = 8) { L.germs.forEach((g, j) => { if (j >= few) return; const k = L.eout(seg2(t, t0 + g.userData.d, t0 + 1.1 + g.userData.d)); g.visible = true;
  g.position.lerpVectors(g.userData.from, gTo(g), k); g.position.y += Math.sin(t * 6 + g.userData.ph) * .05; g.rotation.set(t * 2 + g.userData.ph, t * 1.5, 0); g.scale.setScalar(.55 + .06 * Math.sin(t * 9 + g.userData.ph)); }); }
function germsGapClear(L, t, t0, t1, few = 8) { L.germs.forEach((g, j) => { if (j >= few) return; const kill = t0 + (j / few) * (t1 - t0); const k = 1 - L.eout(seg2(t, kill, kill + .25)); g.visible = k > 0;
  g.position.copy(gTo(g)); g.scale.setScalar(.55 * k); }); }

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, lerp, clamp, GUM_TOP, setCam, chip, sparkleAt, brush, warn } = L;
  let blur = 0, flash = 0;
  const whip = (a) => t < a + .35 ? (1 - seg(t, a, a + .35)) * 13 : 0;

  if (t < be(0)) {                          // hook: brushing every day — clean everywhere?
    const a = bs(0), d = B[0].dur; showBits(t, .9);
    const b0 = mk(0, 'brush', .15), bk = seg(t, b0, b0 + d * .5);
    brush.visible = bk > 0 && bk < 1; brush.position.set(Math.sin(bk * Math.PI * 3) * 6, GUM_TOP + 1.5, 2.1); brush.rotation.z = Math.sin(t * 30) * .04;
    const c = mk(0, 'clean', .7); if (t > c) { sparkleAt(-3.75, 3.2, 0, seg(t, c, c + .7), 3.2); }
    setCam('wide', 'pair', ease(seg(t, a + .3, a + d)));
    chip('h1', 'แปรงแล้ว = สะอาดหมด?', 'dark', 190, t, c - .1, be(0) - .1);
  } else if (t < be(1)) {                   // bristles can't reach the gap: food, plaque, germs hide there
    const a = bs(1), d = B[1].dur; showBits(t);
    const r = mk(1, 'reach', .1), bk = seg(t, r - .2, r + 1.3);
    brush.visible = bk > 0 && bk < 1; brush.position.set(GX + Math.sin(bk * Math.PI * 3) * 2.2, GUM_TOP + 1.5, 2.3); brush.rotation.z = Math.sin(t * 30) * .04;
    warn.material.opacity = t > r + .9 ? .85 * (.5 + .5 * Math.sin((t - r) * 12)) * (1 - seg(t, mk(1, 'germ', .7), mk(1, 'germ', .7) + .4)) : 0;
    const h = mk(1, 'hide', .8); PL(seg(t, h - .6, h + .4));
    if (t > mk(1, 'germ', .65) - .3) germsGap(L, t, mk(1, 'germ', .65) - .3);
    blur = whip(a);
    setCam('pair', 'gapC', ease(seg(t, a, a + 1.2)));
    chip('r1', '✕ ขนแปรงเข้าไม่ถึงซอกฟัน', 'red', 190, t, r + .6, be(1) - .1, -2);
    chip('r2', 'เศษอาหาร + คราบจุลินทรีย์', 'yel', 330, t, mk(1, 'food', .5), be(1) - .1);
  } else if (t < be(2)) {                   // gum between the teeth swells: gingivitis
    const a = bs(2), d = B[2].dur; showBits(t); PL(1); germsGap(L, t, -10);
    const s0 = mk(2, 'swell', .1); const k = ease(seg(t, s0, s0 + 1.4)); swell(L, k);
    papilla.scale.x *= 1 + .04 * Math.sin(t * 8) * k;
    const bl = mk(2, 'bleed', .8);
    const bk = seg(t, bl - .3, bl + .9); brush.visible = bk > 0 && bk < 1; brush.position.set(GX + Math.sin(bk * Math.PI * 2) * 1.6, GUM_TOP + 1.3, 2.3);
    if (t > bl + .2) { warn.material.opacity = .8 * (.5 + .5 * Math.sin((t - bl) * 12)); warn.position.y = GUM_TOP + .6; }
    flash = t > bl + .2 ? .15 * Math.exp(-(t - bl - .2) * 10) : 0;
    setCam('gapC', 'gapLow', ease(seg(t, a, a + d * .7)));
    chip('g1', 'เหงือกอักเสบ (Gingivitis)', 'red', 190, t, mk(2, 'term', .55), be(2) - .1, 2);
    chip('g2', 'แปรงทีเลือดออก', 'dark', 330, t, bl, be(2) - .1);
  } else if (t < be(3)) {                   // so: dental floss into the gap
    const a = bs(3), d = B[3].dur; showBits(t); PL(1); germsGap(L, t, -10); swell(L, 1);
    const f = mk(3, 'floss', .3), i0 = mk(3, 'in', .5);
    flossS.visible = t > f - .3;
    const yIn = lerp(9, 3.4, eout(seg(t, f - .3, f + .4))) - 1.0 * ease(seg(t, i0, i0 + 1.2));
    flossS.position.set(0, yIn, Math.sin(t * 14) * .25 * seg(t, i0, i0 + .3) * (1 - seg(t, i0 + 1.2, i0 + 1.4)));
    if (t > i0 + 1.2) sparkleAt(GX, 2.6, .5, seg(t, i0 + 1.2, i0 + 1.9), 2);
    blur = whip(a);
    setCam('gapTop', 'gapC', ease(seg(t, a + .2, a + d)));
    chip('f1', '🧵 ไหมขัดฟัน (Dental floss)', 'yel', 190, t, f, be(3) - .1);
  } else if (t < be(4)) {                   // snapped into the gum: ouch
    const a = bs(4); showBits(t); PL(1); germsGap(L, t, -10); swell(L, 1);
    const s = mk(4, 'snap', .35) + .1; flossS.visible = true;
    flossS.position.y = t < s - .25 ? lerp(2.4, 3.0, eout(seg(t, a, s - .25))) : t < s ? lerp(3.0, 1.3, ein(seg(t, s - .25, s))) : lerp(1.3, 2.4, ease(seg(t, s + .9, s + 1.6)));
    if (t > s) { papilla.scale.y *= 1 - .25 * Math.exp(-(t - s) * 6); warn.material.opacity = .9 * (.5 + .5 * Math.sin((t - s) * 14)); warn.position.y = GUM_TOP + .5; }
    flash = t > s ? .4 * Math.exp(-(t - s) * 9) : 0;
    setCam('gapLow', 'gapLow', 0, t > s ? .35 * Math.exp(-(t - s) * 5) : 0, t);
    chip('s1', '⚠ อย่ากระแทกลงเหงือก!', 'red', 190, t, s, be(4) - .1, -3);
  } else if (t < be(5)) {                   // gently: slide, C-shape around the tooth, up and down
    const a = bs(5), d = B[5].dur; PL(1 - seg(t, mk(5, 'rub', .75), be(5) - .3)); swell(L, 1);
    const sl = mk(5, 'slide', .1), cs = mk(5, 'cshape', .5), rb = mk(5, 'rub', .75);
    if (t < cs) { flossS.visible = true; flossS.position.set(0, lerp(2.6, 2.2, ease(seg(t, sl, cs - .2))), Math.sin(t * 12) * .3 * seg(t, sl, sl + .3)); }
    else { flossC.visible = true; const k = back(seg(t, cs, cs + .4)); flossC.scale.set(1, 1, 1);
      flossC.position.set(0, 2.4 + (t > rb ? Math.sin((t - rb) * 9) * .75 : 0), 0); flossS.visible = t < cs + .2; if (flossS.visible) flossS.position.y = 2.2;
      flossC.scale.x = .6 + .4 * k; }
    showBits(t); if (t > cs - .3) bitsOut(t, cs - .3, rb + .6);
    germsGapClear(L, t, rb - .2, be(5) - .5);
    if (t > be(5) - .7) sparkleAt(GX, 2.4, .6, seg(t, be(5) - .7, be(5)), 2.4);
    blur = whip(a);
    setCam('gapC', 'gapTop', ease(seg(t, cs - .2, cs + 1.2)) * .6);
    chip('c1', 'ค่อยๆ ถูผ่านซอกฟัน', 'dark', 190, t, sl + .1, cs - .05);
    chip('c2', 'โอบเป็นตัว C รอบฟัน', 'yel', 190, t, cs, be(5) - .1);
    chip('c3', 'ถูขึ้นลงเบาๆ ✓', 'green', 330, t, rb, be(5) - .1);
  } else if (t < be(6)) {                   // plaque returns every day: floss once a day + brush twice a day
    const a = bs(6), d = B[6].dur;
    const day = seg(t, a + .2, a + d * .95) * 6.99, n = Math.floor(day) + 1, f = day % 1;
    PL(f < .5 ? seg(f, 0, .45) : 1 - seg(f, .55, .9));
    flossC.visible = f > .45 && f < .95; flossC.position.y = 2.4 + Math.sin(f * 30) * .7;
    swell(L, 1 - ease(seg(t, a + .3, be(6) - .3)));
    L.calendar('วันที่', n, t > be(6) - .3 ? 1 - seg(t, be(6) - .3, be(6)) : L.back(seg(t, a + .1, a + .45)));
    const br = mk(6, 'brush', .75); brush.visible = t > br && t < be(6) - .2; brush.position.set(GX + Math.sin(t * 9) * 3, GUM_TOP + 1.5, 2.3);
    blur = whip(a);
    setCam('gapC', 'pair', ease(seg(t, a, a + d)));
    chip('d1', '🧵 ไหมขัดฟัน วันละ 1 ครั้ง', 'yel', 560, t, mk(6, 'so', .45), be(6) - .1);
    chip('d2', '🪥 แปรงฟัน วันละ 2 ครั้ง', 'green', 680, t, br, be(6) - .1);
  } else if (t < be(7)) {                   // still bleeding often / floss hurts -> see the dentist
    const a = bs(7), d = B[7].dur;
    const bl = mk(7, 'bleed', .1), dc = mk(7, 'doc', .65);
    const p = .45 * (.5 + .5 * Math.sin((t - a) * 7)) * (1 - seg(t, dc + .6, be(7))); swell(L, p);
    mirror.visible = t > dc - .2; const mk2 = eout(seg(t, dc - .2, dc + .6)); mirror.position.set(GX + lerp(6, 1.6, mk2), lerp(10, 4.2, mk2), 2.6); mirror.rotation.set(-.5, 0, .4);
    if (t > dc + .6) sparkleAt(GX, 2.6, 1, seg(t, dc + .6, dc + 1.3), 2.2);
    blur = whip(a);
    setCam('pair', 'gapC', ease(seg(t, a, a + d * .8)));
    chip('b1', 'เลือดออกบ่อย / เจ็บ?', 'red', 190, t, bl + .2, be(7) - .1, 2);
    chip('b2', '🦷 ให้หมอฟันตรวจ', 'green', 330, t, dc, be(7) - .1);
  } else if (t < be(8)) {                   // myth: floss makes gaps? no — floss is thin
    const a = bs(8), d = B[8].dur;
    const my = mk(8, 'myth', .2), no = mk(8, 'no', .5), th = mk(8, 'thin', .75);
    const n3 = L.neighbors[3];
    n3.position.x = L.SP + (t < no ? 1.8 * eout(seg(t, my + .2, my + 1.0)) : 1.8 * (1 - back(seg(t, no, no + .45))));
    n3.rotation.z = t < no ? -.08 * eout(seg(t, my + .2, my + 1.0)) : 0;
    if (t > th - .2) { flossS.visible = true; flossS.position.set(0, lerp(9, 2.4, eout(seg(t, th - .2, th + .6))), 0); }
    flash = t > no ? .35 * Math.exp(-(t - no) * 9) : 0;
    blur = whip(a);
    setCam('pair', 'gapC', ease(seg(t, a, a + d * .5)) * .7, t > no && t < no + .4 ? .15 : 0, t);
    chip('m1', 'ไหมขัดฟันทำฟันห่าง ?', 'dark', 190, t, a + .2, no - .05);
    chip('m2', '✕ ไม่จริง!', 'red', 330, t, no, be(8) - .1, -4);
    chip('m3', 'เส้นไหมบางมาก ✓', 'green', 190, t, th, be(8) - .1);
  } else if (t < be(9)) {                   // congratulations — back to the opening framing
    const a = bs(9), d = B[9].dur;
    L.confetti(t, a); sparkleAt(GX, 3, .5, seg(t, a, a + .9), 3.6);
    const pk = mk(9, 'pink', .5); if (t > pk) papilla.scale.y = 1 + .12 * Math.sin(seg(t, pk, pk + .5) * Math.PI);
    setCam('gapC', 'wide', ease(seg(t, a, a + d * .8)));
  } else {
    setCam('wide', 'wide', 0);
  }
  return { blur, flash };
}
const back = k => { k = Math.min(1, Math.max(0, k)); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

// cover: the C-shaped floss hugging the tooth in the gap, glowing
export function cover(t, L) {
  const { lerp, clamp, upper, cam, halo, sparkleAt } = L;
  upper.position.y = 40;
  flossC.visible = true; flossC.position.y = 2.4 + .5 * Math.sin(t * 3);
  halo.material.opacity = .3; halo.position.set(GX, 3, -1.5);
  sparkleAt(GX, 3, .5, (t * .7) % 1, 3.4);
  const k = clamp(t / 2);
  cam.position.set(GX + lerp(4, 3.4, k), lerp(9.5, 9, k), lerp(19, 17, k)); cam.lookAt(GX, 4.0, 0);
  return [
    { text: 'ไหมขัดฟัน', at: [GX + .4, 5.0, 2.5] },
    { text: 'ซอกฟัน', at: [GX, 3.3, 1.2] },
    { text: 'เหงือก', at: [GX + 1.2, 1.3, 1.5], dx: -250 },
  ];
}
