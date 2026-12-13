// ep39 เคี้ยวน้ำแข็ง ฟันร้าวไม่รู้ตัว? — cut3d episode (L = tools/cut3d/lib.js).
// Hot day, crunch ice -> enamel is a crystal, ice is a crystal: one breaks, sometimes the tooth (chipped) ->
// chew on the filled side -> fillings / crowns chip or come loose -> every day: craze lines, cold-sensitive ->
// jaw muscles overworked, jaw ache -> let it melt / drink chilled without ice / straw -> can't stop craving ice:
// may be linked to iron deficiency (pagophagia) -> see a doctor for a blood test, dentist checks the cracks ->
// myth "ice is just water, no sugar" -> no cavities, but it breaks teeth -> payoff.
let cMat, crownMesh, chipMesh, frag, craze = [], crazeN = [], ice, iceMat, shards = [], pile = [], filling, fillFrag,
  glass, water, straw, colds = [], ache, aceMat, hint;
const CORNER = [1.15, 3.35, .65];
const NB = 3.75;                      // the filled neighbour tooth at x = +3.75

export function setup(L) {
  const { THREE, scene, RoundedBoxGeometry, CROWN, enamel, centerTooth, canvasTex, clamp, rnd } = L;
  cMat = enamel.clone();
  crownMesh = centerTooth.children[0]; crownMesh.material = cMat;
  // chipped crown: the upper +x corner sliced off (same trick as ep33)
  const cg = CROWN.clone(); { const p = cg.attributes.position; const nx = .6, ny = .8, D = 2.15;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const d = x * nx + y * ny;
      if (d > D) { const w = clamp((z + .5) / .8); p.setX(i, x - nx * (d - D) * w); p.setY(i, y - ny * (d - D) * w); } }
    cg.computeVertexNormals(); }
  chipMesh = new THREE.Mesh(cg, cMat); chipMesh.castShadow = true; centerTooth.add(chipMesh);
  frag = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), enamel); frag.scale.set(1, .75, .8); frag.castShadow = true; scene.add(frag);
  // craze lines: faint vertical hairline cracks on the front of the crown (tooth-local), grown with drawRange
  const prof = [[-.6, 1.3], [0, 1.32], [.7, 1.6], [1.6, 1.74], [2.35, 1.68], [2.8, 1.45]];
  const R = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][0]) { const [y0, r0] = prof[i - 1], [y1, r1] = prof[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 1.45; };
  const crazeMat = new THREE.MeshBasicMaterial({ color: '#a8907c' });
  [[-.75, 2.6, .9], [.05, 2.85, .5], [.75, 2.55, 1.0]].forEach(([x0, y0, y1]) => {
    const pts = []; for (let k = 0; k <= 8; k++) { const y = y0 - (y0 - y1) * k / 8; const x = x0 + Math.sin(k * 1.3 + x0 * 3) * .04; const r = R(y);
      pts.push(new THREE.Vector3(x, y, Math.sqrt(Math.max(.05, r * r - x * x)) * .86 + .04)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .022, 5, false), crazeMat); centerTooth.add(m); craze.push(m); crazeN.push(m.geometry.index.count); });
  // ice cube + shards + a pile of cubes
  iceMat = new THREE.MeshPhysicalMaterial({ color: '#d6f3ff', roughness: .05, clearcoat: 1, transparent: true, opacity: .78, emissive: '#5fb8e8', emissiveIntensity: .12 });
  const iceGeo = new RoundedBoxGeometry(1.7, 1.7, 1.7, 3, .3);
  ice = new THREE.Mesh(iceGeo, iceMat); ice.castShadow = true; scene.add(ice);
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(.22 + rnd() * .2), iceMat); s.userData = { vx: (rnd() - .5) * 7, vy: 3 + rnd() * 4, vz: 1 + rnd() * 3, ph: rnd() * 6 }; scene.add(s); shards.push(s); }
  for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(iceGeo, iceMat); const s = .6 + rnd() * .35; m.scale.setScalar(s);
    m.userData = { x: (rnd() - .5) * 20, y: 4.6 + rnd() * 2.2, z: (rnd() - .3) * 3, d: rnd() * .9, r: rnd() * 6 }; scene.add(m); pile.push(m); }
  // silver filling on the neighbour tooth + its broken piece
  const am = new THREE.MeshStandardMaterial({ color: '#b9c1cb', metalness: .9, roughness: .3 });
  filling = new THREE.Mesh(new THREE.SphereGeometry(.85, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), am); filling.scale.set(1.1, .35, .9); filling.position.set(NB, .7 + 2.92, 0); scene.add(filling);
  fillFrag = new THREE.Mesh(new THREE.DodecahedronGeometry(.42, 0), am); fillFrag.castShadow = true; scene.add(fillFrag);
  // glass of chilled water with a straw (no ice)
  glass = new THREE.Group(); scene.add(glass);
  { const gm = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .05, clearcoat: 1, transparent: true, opacity: .32, side: THREE.DoubleSide, depthWrite: false });
    const g = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.4, 5, 40, 1, true), gm); glass.add(g);
    const bot = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), gm); bot.rotation.x = -Math.PI / 2; bot.position.y = -2.5; glass.add(bot);
    water = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.38, 3.8, 40), new THREE.MeshPhysicalMaterial({ color: '#7fd3ff', roughness: .1, clearcoat: 1, transparent: true, opacity: .6 })); water.position.y = -.6; glass.add(water);
    const st = canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#FF5A5F'; for (let i = 0; i < 8; i++) c.fillRect(0, i * 32, w, 16); });
    straw = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, 7, 16), new THREE.MeshStandardMaterial({ map: st, roughness: .4 })); straw.position.set(.5, 1.6, 0); straw.rotation.z = -.28; glass.add(straw); }
  // cold particles (blue) that rush at the cracked tooth
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.16, 0), new THREE.MeshBasicMaterial({ color: '#8fdcff' })); m.userData = { a: rnd() * Math.PI * 2, r: 4 + rnd() * 3, d: rnd() * .5, y: 1 + rnd() * 3 }; scene.add(m); colds.push(m); }
  // red glow for the aching jaw muscle (side of the jaw)
  const rg = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,70,90,1)'); gr.addColorStop(.45, 'rgba(255,70,90,.5)'); gr.addColorStop(1, 'rgba(255,70,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  aceMat = new THREE.SpriteMaterial({ map: rg, transparent: true, depthWrite: false, opacity: 0 });
  ache = new THREE.Sprite(aceMat); ache.scale.set(5, 6, 1); ache.position.set(-6, 4.2, 6); scene.add(ache);
  hint = new THREE.Sprite(aceMat.clone()); hint.scale.set(5, 6, 1); hint.position.set(6, 4.2, 6); scene.add(hint);

  L.SHOTS.mouth = [[5, 7.5, 21], [0, 3.6, 1]];
  L.SHOTS.crownF = [[2.6, 4.8, 12.5], [.2, 2.9, .5]];
  L.SHOTS.fill = [[9, 8, 17], [NB, 3.4, 0]];
  L.SHOTS.jaw = [[0, 7, 44], [0, 4.5, 0]];
  L.SHOTS.drink = [[3, 8.5, 26], [-1.5, 5, 0]];

  L.onReset(() => {
    crownMesh.visible = true; chipMesh.visible = false; craze.forEach(c => c.visible = false); cMat.emissive.set('#000000');
    [frag, ice, fillFrag, glass, ache, hint, ...shards, ...pile, ...colds].forEach(o => o.visible = false);
    filling.visible = true; filling.position.set(NB, .7 + 2.92, 0); filling.rotation.set(0, 0, 0); filling.scale.set(1.1, .35, .9);
    ice.scale.setScalar(1); ice.rotation.set(0, 0, 0); aceMat.opacity = 0; hint.material.opacity = 0; glass.scale.setScalar(1); glass.rotation.set(0, 0, 0);
  });
}

const chipped = on => { crownMesh.visible = !on; chipMesh.visible = on; };
const crazeTo = k => craze.forEach((c, i) => { const kk = Math.min(1, Math.max(0, k * 1.6 - i * .15)); c.visible = kk > 0; c.geometry.setDrawRange(0, Math.floor(crazeN[i] * kk / 6) * 6); });
function shatter(t, t0, x, y, z) { const u = t - t0; if (u < 0 || u > 1.4) return;
  shards.forEach(s => { const d = s.userData; s.visible = true; s.position.set(x + d.vx * u, y + d.vy * u - 7 * u * u, z + d.vz * u); s.rotation.set(u * 8 + d.ph, u * 6, 0); s.scale.setScalar(1 - u / 1.6); }); }
// upper jaw comes down on an ice cube sitting on top of tooth x: returns the crush time
function chomp(L, t, t0, x, dur = .55) {
  const { upper, lerp, ein, seg } = L;
  const k = ein(seg(t, t0, t0 + dur)); const hit = t0 + dur;
  upper.position.y = t < hit ? lerp(11, 4.9, k) : lerp(3.6, 11, L.eout(seg(t, hit + .25, hit + .9)));
  ice.visible = t < hit; ice.position.set(x, 4.5, .2); ice.rotation.set(.2, .5, .1);
  shatter(t, hit, x, 4.4, .5);
  return hit;
}

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, clamp, setCam, chip, sparkleAt, upper, warn, halo, centerTooth } = L;
  let blur = 0, flash = 0;
  const whip = a => (t < a + .35 ? (1 - seg(t, a, a + .35)) * 13 : 0);
  const ring = (x, y, k) => { warn.position.set(x, y, 2); warn.scale.setScalar(1.6 + .08 * Math.sin(t * 12)); warn.material.opacity = k * .75 * (.5 + .5 * Math.sin(t * 12)); };
  const chipT = mk(1, 'tooth', .6), crackT = mk(3, 'crack', .1), fixT = mk(7, 'dent', .7);
  if (t > chipT && t < fixT) chipped(true);
  const lostFill = mk(2, 'but', .55);
  if (t > lostFill && t < fixT) filling.visible = false;
  if (t > crackT && t < fixT + .6) crazeTo(t < be(3) ? seg(t, crackT, crackT + 1.4) : 1 - seg(t, fixT, fixT + .6));

  if (t < be(0)) {                         // hook — a hot day, crunch an ice cube
    const a = bs(0), d = B[0].dur; const ic = mk(0, 'ice', .25);
    const drop = eout(seg(t, a + .1, ic));
    if (t < ic + .2) { ice.visible = true; ice.position.set(0, lerp(13, 4.5, drop), .2); ice.rotation.set(drop * 3, drop * 2, .1); }
    const hit = chomp(L, t, ic + .2, 0, .45);
    if (t < ic + .2) upper.position.y = 11;
    flash = t > hit ? .3 * Math.exp(-(t - hit) * 10) : 0;
    halo.material.opacity = .25; halo.position.set(0, 9, -6); halo.scale.set(18, 18, 1);
    setCam('wide', 'mouth', ease(seg(t, a, a + d * .8)), t > hit && t < hit + .3 ? .2 : 0, t);
    chip('hot', '☀️ วันร้อนๆ', 'yel', 190, t, a + .15, mk(0, 'ask', .7) - .05);
    chip('crunch', '🧊 กรุบ! กรอบ!', 'dark', 190, t, mk(0, 'ask', .7), be(0) - .05, -3);
  } else if (t < be(1)) {                  // crystal vs crystal -> sometimes the tooth breaks: chipped tooth
    const a = bs(1), d = B[1].dur; const hitT = mk(1, 'hit', .45);
    const c1 = mk(1, 'c1', .02), c2 = mk(1, 'c2', .2);
    if (t < hitT) { ice.visible = true; ice.position.set(0, 4.5 + .1 * Math.sin(t * 5), .2); ice.rotation.set(.2, t, .1); upper.position.y = lerp(11, 6, seg(t, a, hitT - .2)); }
    else chomp(L, t, hitT - .45, 0, .45);
    fragFly(t, chipT);
    if (t > chipT) { sparkleAt(...CORNER, seg(t, chipT, chipT + .6), 1.6); flash = .35 * Math.exp(-(t - chipT) * 9); }
    ring(0, 3, t > mk(1, 'term', .85) ? 1 : 0);
    blur = whip(a);
    setCam('mouth', 'crownF', ease(seg(t, chipT - .3, chipT + .8)), t > chipT && t < chipT + .3 ? .15 : 0, t);
    chip('c1', 'เคลือบฟัน = ผลึก', '', 190, t, c1, hitT - .05);
    chip('c2', 'น้ำแข็ง = ผลึก', 'dark', 320, t, c2, hitT - .05);
    chip('bang', '💥 ฝ่ายหนึ่งต้องแตก!', 'red', 190, t, hitT, chipT - .05, -3);
    chip('term', 'ฟันบิ่น (Chipped tooth)', 'yel', 190, t, mk(1, 'term', .85), be(1) - .05);
  } else if (t < be(2)) {                  // chew on the filled side -> the filling chips off
    const a = bs(2), d = B[2].dur; const so = mk(2, 'so', .02);
    const hit = chomp(L, t, lostFill - .55, NB, .55);
    if (t < lostFill - .55) { ice.visible = true; const k = eout(seg(t, so, so + .7)); ice.position.set(lerp(0, NB, k), 4.5 + Math.sin(k * Math.PI) * 1.5, .2); upper.position.y = lerp(6, 11, seg(t, a, a + .4)); }
    if (t > hit) { const u = t - hit; fillFrag.visible = u < 1.6; fillFrag.position.set(NB + u * 3.5, 3.6 + u * 5 - u * u * 7, .5 + u * 3); fillFrag.rotation.set(u * 8, u * 6, 0);
      flash = .3 * Math.exp(-u * 9); ring(NB, 3.2, clamp(u * 3)); }
    blur = whip(a);
    setCam('crownF', 'fill', ease(seg(t, a, a + .9)), t > hit && t < hit + .3 ? .15 : 0, t);
    chip('side', 'เคี้ยวข้างที่อุดฟันแทน?', 'dark', 190, t, so, lostFill - .05);
    chip('loose', '⚠ ที่อุด / ครอบฟัน บิ่น-หลุด!', 'red', 190, t, lostFill + .1, be(2) - .05, -2);
  } else if (t < be(3)) {                  // every day -> craze lines -> cold -> zing
    const a = bs(3), d = B[3].dur; const co = mk(3, 'cold', .7);
    filling.visible = false;
    // quick chomps = "every day"
    const n = Math.floor(seg(t, a + .1, crackT) * 3.99);
    L.calendar('วันที่', Math.max(1, Math.round(1 + seg(t, a + .1, crackT + 1.2) * 29)), t > co ? 1 - seg(t, co, co + .3) : back(seg(t, a, a + .35)));
    if (t < crackT) upper.position.y = 11 - 6 * Math.pow(Math.max(0, Math.sin((t - a) * 9)), 2);
    if (t > co) {
      colds.forEach(c => { const u = c.userData; const k = eout(seg(t, co + u.d, co + u.d + .6)); c.visible = k < 1; c.position.set(Math.cos(u.a) * u.r * (1 - k), u.y + (2.4 - u.y) * k, 1.6 + Math.sin(u.a) * u.r * .4 * (1 - k)); });
      const z = seg(t, co + .5, co + .9); flash = z > 0 ? .4 * Math.exp(-(t - co - .5) * 8) : 0;
      cMat.emissive.set(z > 0 ? '#6fd0ff' : '#000000'); cMat.emissiveIntensity = .5 * (z > 0 ? (.5 + .5 * Math.sin(t * 30)) : 0);
      ring(0, 2.6, z);
    }
    blur = whip(a);
    setCam('fill', 'crownF', ease(seg(t, a, crackT + .4)), t > co + .5 && t < co + .9 ? .12 : 0, t);
    chip('craze', 'Craze lines = รอยร้าวเล็กๆ', 'yel', 470, t, mk(3, 'term', .5), be(3) - .05);
    chip('zing', '⚡ เจอเย็น เสียวแปล๊บ!', 'red', 590, t, co + .45, be(3) - .05, -3);
  } else if (t < be(4)) {                  // jaw muscles overworked -> jaw ache
    const a = bs(4), d = B[4].dur; const pa = mk(4, 'pain', .65);
    upper.position.y = 11 - 6.5 * Math.pow(Math.max(0, Math.sin((t - a) * 7)), 2) * (t < pa + .6 ? 1 : 1 - seg(t, pa + .6, pa + 1));
    const ak = seg(t, mk(4, 'jaw', .3), pa) * .6 + (t > pa ? .4 : 0);
    aceMat.opacity = ak * (.55 + .45 * Math.sin(t * 10)); ache.visible = ak > 0; hint.visible = ak > 0; hint.material.opacity = aceMat.opacity;
    blur = whip(a);
    setCam('jaw', 'jaw', 0, t > pa && t < pa + .5 ? .15 : 0, t);
    chip('mus', '💪 กล้ามเนื้อขากรรไกรทำงานหนัก', 'dark', 190, t, mk(4, 'jaw', .3), be(4) - .05);
    chip('ache', '😣 ปวดกราม', 'red', 330, t, pa, be(4) - .05, 3);
  } else if (t < be(5)) {                  // let it melt / chilled drink without ice / straw
    const a = bs(5), d = B[5].dur; const me = mk(5, 'melt', .05), dr = mk(5, 'drink', .45), st = mk(5, 'straw', .75);
    const mk1 = seg(t, me + .2, dr);
    ice.visible = mk1 < 1; ice.position.set(0, 3.7 + .85 * (1 - mk1) * 1, .2); ice.scale.set(1 - mk1 * .9, Math.max(.05, 1 - mk1), 1 - mk1 * .9);
    const gk = back(seg(t, dr, dr + .5));
    glass.visible = gk > 0; glass.position.set(-6.5, lerp(-6, 6.5, gk), 1.5); glass.scale.setScalar(Math.max(.01, gk));
    straw.rotation.z = -.28 + (t > st ? Math.sin(seg(t, st, st + .5) * Math.PI) * .25 : 0);
    if (t > st) sparkleAt(-6.5, 9, 1.5, seg(t, st, st + .7), 2.6);
    blur = whip(a);
    setCam('mouth', 'drink', ease(seg(t, dr - .2, dr + .8)));
    chip('m1', '🧊 อมให้ละลายช้าๆ', 'green', 190, t, me, be(5) - .05);
    chip('m2', '🥤 ดื่มเย็น ไม่ใส่น้ำแข็ง', '', 310, t, dr, be(5) - .05);
    chip('m3', 'ใช้หลอดก็ช่วยได้', 'yel', 430, t, st, be(5) - .05, -2);
  } else if (t < be(6)) {                  // can't stop craving ice -> may be linked to iron deficiency (pagophagia)
    const a = bs(6), d = B[6].dur; const cr = mk(6, 'crave', .02);
    glass.visible = t < a + .4; glass.position.set(-6.5, lerp(6.5, -8, ein(seg(t, a, a + .4))), 1.5);
    pile.forEach(p => { const u = p.userData; const k = eout(seg(t, cr + .2 + u.d, cr + .7 + u.d)); p.visible = k > 0; p.position.set(u.x, lerp(16, u.y, k), u.z); p.rotation.set(u.r + k * 2, u.r * .5 + k, 0); });
    upper.position.y = 11 + 3 * seg(t, a, a + .5);
    blur = whip(a);
    setCam('ortho', 'high', ease(seg(t, a, a + d)));
    chip('cv', 'อยากเคี้ยวน้ำแข็งจนหยุดไม่ได้?', 'dark', 190, t, cr + .3, be(6) - .05);
    chip('fe', 'อาจเกี่ยวกับภาวะขาดธาตุเหล็ก', 'red', 320, t, mk(6, 'iron', .55), be(6) - .05, -2);
    chip('pg', 'Pagophagia (พาโกเฟเจีย)', 'yel', 450, t, mk(6, 'term', .85), be(6) - .05);
  } else if (t < be(7)) {                  // see a doctor (blood test); the dentist checks the cracks -> fixed
    const a = bs(7), d = B[7].dur;
    pile.forEach((p, j) => { const u = p.userData; const kill = a + .2 + j / pile.length * 1.2; const k = 1 - eout(seg(t, kill, kill + .25)); p.visible = k > 0; p.position.set(u.x, u.y, u.z); p.scale.setScalar(k * .8); });
    if (t > fixT) { sparkleAt(0, 3, .5, seg(t, fixT, fixT + .8), 3); sparkleAt(NB, 3.5, .5, seg(t, fixT + .1, fixT + .9), 2); }
    filling.visible = t > fixT; if (t > fixT) filling.scale.set(1.1 * back(seg(t, fixT, fixT + .4)), .35, .9);
    blur = whip(a);
    setCam('high', 'gap', ease(seg(t, a + .8, fixT + .3)));
    chip('doc', '🩺 ปรึกษาแพทย์ ตรวจเลือด', 'green', 190, t, mk(7, 'doc', .05), be(7) - .05);
    chip('den', '🦷 รอยร้าว ให้ทันตแพทย์ตรวจ', '', 320, t, mk(7, 'dent', .6), be(7) - .05);
  } else if (t < be(8)) {                  // myth: "ice is just water, no sugar" -> no cavities, but it can break teeth
    const a = bs(8), d = B[8].dur; const no = mk(8, 'no', .5), tr = mk(8, 'true', .7), brk = mk(8, 'crack', .85);
    if (t < brk) { ice.visible = true; ice.position.set(0, 4.5 + .3 * Math.abs(Math.sin(t * 4)), .2); ice.rotation.set(.2, t * 1.5, .1); upper.position.y = 11; }
    const hit = chomp(L, t, brk - .4, 0, .4);
    if (t < brk - .4) upper.position.y = 11;
    flash = t > hit ? .3 * Math.exp(-(t - hit) * 10) : 0;
    if (t > hit) { ring(0, 3, 1 - seg(t, hit + .5, hit + 1)); }
    blur = whip(a);
    setCam('ortho', 'mouth', ease(seg(t, a, a + d * .7)), t > hit && t < hit + .3 ? .15 : 0, t);
    chip('my', '💧 แค่น้ำ ไม่มีน้ำตาล?', 'dark', 190, t, a + .2, no - .05);
    chip('x', '✕ ไม่ใช่นะ!', 'red', 320, t, no, tr - .05, -4);
    chip('t1', '✔ ไม่ทำให้ผุ', 'green', 190, t, tr, be(8) - .05);
    chip('t2', '✕ แต่ทำฟันแตกได้!', 'red', 320, t, brk, be(8) - .05, 3);
  } else if (t < be(9)) {                  // congratulations — healthy teeth, a chilled drink, confetti
    const a = bs(9), d = B[9].dur;
    L.confetti(t, a);
    sparkleAt(0, 3, .5, seg(t, a, a + .9), 3.8);
    glass.visible = true; glass.position.set(-6.5, lerp(-6, 6.5, back(seg(t, a + .2, a + .8))), 1.5); glass.rotation.z = .08 * Math.sin(t * 3);
    halo.material.opacity = .3; halo.position.set(0, 4, -2);
    setCam('gap', 'wide', ease(seg(t, a, a + d * .8)));
  } else {                                 // under the end card
    glass.visible = true; glass.position.set(-6.5, 6.5, 1.5); setCam('wide', 'wide', 0);
  }
  return { blur, flash };

  function fragFly(t, t0) { const u = t - t0; if (u < 0 || u > 1.6) return; frag.visible = true;
    frag.position.set(CORNER[0] + u * 4.2, CORNER[1] + u * 5 - u * u * 7.5, CORNER[2] + u * 3); frag.rotation.set(u * 9, u * 7, u * 5); }
}

// cover: a big ice cube hovering over a tooth with faint craze lines, a warning ring
export function cover(t, L) {
  const { lerp, clamp, cam, halo, warn, sparkleAt, upper } = L;
  const f = Math.sin(t * 2.4);
  upper.position.y = 40;
  ice.visible = true; ice.scale.setScalar(1.7); ice.position.set(0, 6.2 + .3 * f, .4); ice.rotation.set(.35, t * .8 + .4, .2);
  craze.forEach((c, i) => { c.visible = true; c.geometry.setDrawRange(0, Math.floor(crazeN[i] * .9 / 6) * 6); });
  warn.position.set(0, 2.4, 2); warn.scale.setScalar(1.6); warn.material.opacity = .6;
  halo.material.opacity = .3; halo.position.set(0, 6, -1.5); halo.scale.set(16, 14, 1);
  sparkleAt(0, 6.2, .4, (t * .7) % 1, 2.8);
  const k = clamp(t / 2);
  cam.position.set(lerp(6, 5.5, k), lerp(9, 8.6, k), lerp(27, 25, k)); cam.lookAt(0, 8.2, 0);
  return [
    { text: 'น้ำแข็ง', at: [1.6, 6.2, .4], dx: 70, dy: 0 },
    { text: 'รอยร้าว!', at: [.3, 2.4, 1.5], dx: 80, dy: 20 },
  ];
}
