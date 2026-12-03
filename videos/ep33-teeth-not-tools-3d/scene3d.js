// ep33 ใช้ฟันฉีกซอง เปิดขวด เสี่ยงฟันบิ่น ฟันร้าว — cut3d episode (L = tools/cut3d/lib.js).
// Tear a snack packet with the teeth -> twisting chips the corner (chipped tooth) -> tooth-coloured composite resin,
// keep the broken piece -> opening bottle caps: deep crack, cold-sensitive, hurts on biting -> dentist checks, a crown
// holds it -> crack reaching the pulp: inflamed -> root canal first, then the crown -> biting pens / nails: edges chip
// -> use scissors and a bottle opener, teeth are for chewing -> myth: enamel is the hardest, so it can pry? hard but
// brittle, it does not grow back -> payoff.
let cMat, rMat, crownMesh, chipMesh, frag, resin, cure, packet, packA, packB, bottleP, bottle, capM, crack, crackN, pulp, pulpMat,
  pen, ice, shards = [], scis, bladeA, bladeB, opener, bottle2, cap2;
const CORNER = [1.15, 3.35, .65];   // world position of the chipped corner

export function setup(L) {
  const { THREE, scene, RoundedBoxGeometry, CROWN, enamel, rootMat, centerTooth, canvasTex, clamp, rnd } = L;
  // the centre tooth gets its own materials so it can turn see-through (pulp view)
  cMat = enamel.clone(); rMat = rootMat.clone(); cMat.transparent = true; rMat.transparent = true;
  crownMesh = centerTooth.children[0]; crownMesh.material = cMat; centerTooth.children[1].material = rMat;
  // chipped crown: the upper +x corner sliced off by a slanted plane (front half only, blended)
  const cg = CROWN.clone(); { const p = cg.attributes.position; const nx = .6, ny = .8, D = 2.15;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const d = x * nx + y * ny;
      if (d > D) { const w = clamp((z + .5) / .8); p.setX(i, x - nx * (d - D) * w); p.setY(i, y - ny * (d - D) * w); } }
    cg.computeVertexNormals(); }
  chipMesh = new THREE.Mesh(cg, cMat); chipMesh.castShadow = true; centerTooth.add(chipMesh);
  frag = new THREE.Mesh(new THREE.IcosahedronGeometry(.5, 0), enamel); frag.scale.set(1, .75, .8); frag.castShadow = true; scene.add(frag);
  resin = new THREE.Mesh(new THREE.SphereGeometry(.75, 32, 20), new THREE.MeshPhysicalMaterial({ color: '#fff3d2', roughness: .25, clearcoat: 1 })); resin.scale.set(1.05, .75, .95); scene.add(resin);
  // curing light: a wand + a blue cone of light
  cure = new THREE.Group(); scene.add(cure);
  { const w = new THREE.Mesh(new THREE.CapsuleGeometry(.35, 4.5, 8, 16), new THREE.MeshPhysicalMaterial({ color: '#e9eef3', roughness: .3, clearcoat: 1 })); w.rotation.z = -.9; w.position.set(1.9, 1.5, 0); cure.add(w);
    const beam = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.4, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#5ab8ff', transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.set(0, -1.2, 0); beam.name = 'beam'; cure.add(beam); }
  // snack packet (stripes) + two halves for the scissors beat
  const ptex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#ff5a5f'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe14d'; for (let i = -4; i < 12; i++) { g.beginPath(); g.moveTo(i * 60, 0); g.lineTo(i * 60 + 30, 0); g.lineTo(i * 60 + 130, h); g.lineTo(i * 60 + 100, h); g.fill(); }
    g.fillStyle = '#fff'; g.font = 'bold 110px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SNACK', w / 2, h / 2); });
  const pmat = new THREE.MeshPhysicalMaterial({ map: ptex, roughness: .3, clearcoat: .8, metalness: .2 });
  packet = new THREE.Mesh(new RoundedBoxGeometry(4.2, .45, 6, 3, .2), pmat); packet.castShadow = true; scene.add(packet);
  packA = new THREE.Mesh(new RoundedBoxGeometry(4.2, .45, 3, 3, .2), pmat); packB = packA.clone(); scene.add(packA, packB);
  // bottle on a pivot at the cap (cap at the pivot origin, body hanging down-forward)
  bottleP = new THREE.Group(); scene.add(bottleP); bottle = new THREE.Group(); bottleP.add(bottle);
  const gl = new THREE.MeshPhysicalMaterial({ color: '#3f9b5a', roughness: .1, clearcoat: 1, transparent: true, opacity: .82 });
  const gold = new THREE.MeshStandardMaterial({ color: '#e0b84a', metalness: 1, roughness: .3 });
  { const body = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 5, 32), gl); body.position.y = -5.4; bottle.add(body);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(.5, 1.15, 1.6, 32), gl); sh.position.y = -2.1; bottle.add(sh);
    const nk = new THREE.Mesh(new THREE.CylinderGeometry(.48, .5, 1.2, 32), gl); nk.position.y = -.75; bottle.add(nk);
    capM = new THREE.Mesh(new THREE.CylinderGeometry(.66, .66, .38, 21), gold); capM.castShadow = true; bottle.add(capM); }
  bottle2 = bottle.clone(); scene.add(bottle2); cap2 = bottle2.children[3];
  // crack along the front of the crown down the root (tooth-local)
  const pts = [[.25, 2.95, 1.22], [.05, 2.45, 1.42], [.22, 1.8, 1.5], [-.05, 1.1, 1.47], [.12, .4, 1.3], [-.1, -.3, 1.12], [-.35, -1.4, 1.0], [-.5, -2.6, .95]].map(a => new THREE.Vector3(...a));
  crack = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .06, 6, false), new THREE.MeshBasicMaterial({ color: '#4a2f26' })); centerTooth.add(crack);
  crackN = crack.geometry.index.count;
  // pulp (seen when the tooth turns see-through)
  pulpMat = new THREE.MeshStandardMaterial({ color: '#e0475f', emissive: '#a0182c', emissiveIntensity: .5, roughness: .5 });
  pulp = new THREE.Group(); centerTooth.add(pulp);
  { const ch = new THREE.Mesh(new THREE.SphereGeometry(.7, 24, 16), pulpMat); ch.scale.set(1, .9, .55); ch.position.y = 1.1; pulp.add(ch);
    [-.72, .72].forEach(x => { const c = new THREE.Mesh(new THREE.CylinderGeometry(.2, .05, 5.6, 12), pulpMat); c.position.set(x * 1.02, -2.2, 0); pulp.add(c); }); }
  ice = new THREE.Mesh(new RoundedBoxGeometry(1.6, 1.6, 1.6, 3, .3), new THREE.MeshPhysicalMaterial({ color: '#cfefff', roughness: .05, clearcoat: 1, transparent: true, opacity: .75 })); scene.add(ice);
  // pen
  pen = new THREE.Group(); scene.add(pen);
  { const pm = new THREE.MeshPhysicalMaterial({ color: '#3a6ff0', roughness: .3, clearcoat: 1 });
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, 8, 20), pm); b.rotation.x = Math.PI / 2; pen.add(b);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(.32, .9, 20), new THREE.MeshStandardMaterial({ color: '#dfe4ea', metalness: .8, roughness: .3 })); tip.rotation.x = Math.PI / 2; tip.position.z = 4.45; pen.add(tip);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(.12, .2, 2.6), pm); clip.position.set(0, .4, -2.4); pen.add(clip); }
  for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.TetrahedronGeometry(.16 + rnd() * .1), enamel); s.userData = { vx: (rnd() - .5) * 5, vy: 3 + rnd() * 3, vz: 1 + rnd() * 3, d: rnd() * .6 }; scene.add(s); shards.push(s); }
  // scissors: two blades + ring handles, pivot at the origin
  scis = new THREE.Group(); scene.add(scis);
  { const steel = new THREE.MeshStandardMaterial({ color: '#d5dbe2', metalness: 1, roughness: .2 }); const hm = new THREE.MeshPhysicalMaterial({ color: '#2EC4B6', roughness: .3, clearcoat: 1 });
    const mk = () => { const g = new THREE.Group(); const bl = new THREE.Mesh(new THREE.BoxGeometry(.5, 4.2, .15), steel); bl.position.y = 2.1; g.add(bl);
      const h = new THREE.Mesh(new THREE.TorusGeometry(.75, .22, 12, 30), hm); h.position.set(.5, -1.6, 0); g.add(h);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(.3, 1.2, .2), hm); arm.position.set(.2, -.6, 0); g.add(arm); return g; };
    bladeA = mk(); bladeB = mk(); bladeB.scale.x = -1; scis.add(bladeA, bladeB); }
  // bottle opener: flat bar with a ring
  opener = new THREE.Group(); scene.add(opener);
  { const om = new THREE.MeshStandardMaterial({ color: '#ff8c42', metalness: .5, roughness: .3 });
    const bar = new THREE.Mesh(new RoundedBoxGeometry(.9, 4.2, .3, 3, .12), om); bar.position.y = -2.4; opener.add(bar);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.8, .28, 12, 30), om); opener.add(ring); }

  L.SHOTS.mouth = [[5, 7.5, 20], [0, 3.4, 1]];
  L.SHOTS.crownF = [[2.8, 5, 13], [.3, 3, .5]];
  L.SHOTS.pulp = [[3.5, 2, 20], [0, -.6, 0]];
  L.SHOTS.tools = [[0, 8, 34], [0, 4.5, 0]];

  L.onReset(() => {
    [cMat, rMat].forEach(m => { m.opacity = 1; m.depthWrite = true; });
    crownMesh.visible = true; chipMesh.visible = false; crack.visible = false; pulp.visible = false;
    pulpMat.color.set('#e0475f'); pulpMat.emissive.set('#a0182c');
    [frag, resin, cure, ice, packet, packA, packB, bottleP, bottle2, pen, scis, opener, ...shards].forEach(o => o.visible = false);
    bottle.position.set(0, 0, 0); bottleP.rotation.set(0, 0, 0); capM.position.set(0, 0, 0); capM.rotation.set(0, 0, 0); cap2.position.set(0, 0, 0); cap2.rotation.set(0, 0, 0);
    packet.rotation.set(0, 0, 0); packet.scale.setScalar(1); L.newCrown.scale.setScalar(1); L.halo.scale.set(14, 14, 1);
  });
}

const chipped = on => { crownMesh.visible = !on; chipMesh.visible = on; };
function seeThrough(k) { const o = 1 - .72 * k; [cMat, rMat].forEach(m => { m.opacity = o; m.depthWrite = k <= 0; }); pulp.visible = k > 0; }
function crackTo(k) { crack.visible = k > 0; crack.geometry.setDrawRange(0, Math.floor(crackN * Math.min(1, k) / 6) * 6); }
// bottle with its cap hooked on the crown at (x, y, z), lever angle a
function bottleAt(x, y, z, a, s = 1) { bottleP.visible = true; bottleP.position.set(x, y, z); bottleP.rotation.set(-.95, .5, a); bottleP.scale.setScalar(s); }
function fragFly(L, t, t0) { const u = t - t0; if (u < 0 || u > 1.6) return; frag.visible = true;
  frag.position.set(CORNER[0] + u * 4.2, CORNER[1] + u * 5 - u * u * 7.5, CORNER[2] + u * 3); frag.rotation.set(u * 9, u * 7, u * 5); }

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, clamp, setCam, chip, sparkleAt, upper, food, warn, halo, newCrown, centerTooth } = L;
  let blur = 0, flash = 0;
  const whip = a => (t < a + .35 ? (1 - seg(t, a, a + .35)) * 13 : 0);
  const ring = (y, k) => { warn.position.set(0, y, 2); warn.scale.setScalar(1.6 + .08 * Math.sin(t * 12)); warn.material.opacity = k * .75 * (.5 + .5 * Math.sin(t * 12)); };

  if (t < be(0)) {                         // hook — tear a snack packet with the teeth
    const a = bs(0), d = B[0].dur; const bt = mk(0, 'bite', .3);
    const inK = eout(seg(t, a, bt));
    packet.visible = true; packet.position.set(lerp(9, 0, inK), lerp(9, 3.98, inK), 2.4); packet.rotation.set(0, lerp(.8, 0, inK), 0);
    const close = ease(seg(t, bt, bt + .5));
    upper.position.y = lerp(11, 4.05, close);
    const tug = seg(t, bt + .6, be(0));
    packet.position.x += Math.sin(tug * Math.PI * 5) * .35 * tug; packet.rotation.y = Math.sin(tug * Math.PI * 5) * .12 * tug;
    centerTooth.rotation.z = Math.sin(tug * Math.PI * 5) * .015 * tug;
    setCam('gap', 'mouth', ease(seg(t, a, a + d)));
    chip('pk', '🍿 ซองขนมฉีกยาก…', 'dark', 190, t, a + .2, mk(0, 'ask', .7) - .05);
    chip('ez', 'ใช้ฟันฉีก ง่ายดี?', 'yel', 190, t, mk(0, 'ask', .7), be(0) - .05, -2);
  } else if (t < be(1)) {                  // twist -> corner snaps off: chipped tooth
    const a = bs(1), d = B[1].dur; const pr = mk(1, 'pry', .3), sn = mk(1, 'snap', .6);
    packet.visible = t < sn + .3; packet.position.set(0, 3.98, 2.4);
    const tw = seg(t, pr, sn);
    packet.rotation.set(0, Math.sin(t * 14) * .25 * tw, Math.sin(t * 11) * .12 * tw); packet.position.x = Math.sin(t * 9) * .5 * tw;
    if (t > sn) packet.position.set(lerp(0, 9, eout(seg(t, sn, sn + .3))), 3.98 + 3 * seg(t, sn, sn + .3), 2.4);
    upper.position.y = t < sn ? 4.05 : lerp(4.05, 11, eout(seg(t, sn, sn + .6)));
    centerTooth.rotation.z = t < sn ? Math.sin(t * 14) * .03 * tw : 0;
    chipped(t > sn); fragFly(L, t, sn);
    if (t > sn) sparkleAt(...CORNER, seg(t, sn, sn + .6), 1.6);
    flash = t > sn ? .35 * Math.exp(-(t - sn) * 9) : 0;
    ring(3, t > mk(1, 'term', .8) ? 1 : 0);
    blur = whip(a);
    setCam('mouth', 'crownF', ease(seg(t, sn - .2, sn + .8)), t > sn && t < sn + .3 ? .15 : 0, t);
    chip('pry', '🦷 ฟันมีไว้เคี้ยว ไม่ใช่งัด', 'dark', 190, t, pr, sn - .05);
    chip('snap', '💥 มุมฟันแตก!', 'red', 190, t, sn, be(1) - .05, -3);
    chip('term', 'ฟันบิ่น (Chipped tooth)', 'yel', 330, t, mk(1, 'term', .8), be(1) - .05);
  } else if (t < be(2)) {                  // composite resin fills the corner, keep the broken piece
    const a = bs(2), d = B[2].dur; const fi = mk(2, 'fill', .1), te = mk(2, 'term', .4), pc = mk(2, 'piece', .7);
    chipped(true);
    const g = back(seg(t, fi + .2, fi + .8));
    const done = t > te + .9;
    resin.visible = g > 0 && !done; resin.position.set(CORNER[0] - .1, CORNER[1] - .1, CORNER[2] - .2); resin.scale.set(1.05 * g, .75 * g, .95 * g);
    const cu = seg(t, te, te + .9);
    cure.visible = cu > 0 && cu < 1; cure.position.set(CORNER[0], CORNER[1] + 2.7, CORNER[2]);
    cure.getObjectByName('beam').material.opacity = .45 + .2 * Math.sin(t * 30);
    if (done) { chipped(false); sparkleAt(.3, 3.4, .5, seg(t, te + .9, te + 1.6), 2.4); }
    flash = done ? .25 * Math.exp(-(t - te - .9) * 10) : 0;
    // the broken piece shown on a little tray
    if (t > pc) { frag.visible = true; frag.position.set(-3.2, lerp(9, 5.6, eout(seg(t, pc, pc + .5))), 3); frag.rotation.set(t, t * .7, 0); halo.material.opacity = .25; halo.position.set(-3.2, 5.6, 2.5); halo.scale.set(4, 4, 1); }
    blur = whip(a);
    setCam('crownF', 'mouth', ease(seg(t, pc - .4, pc + .4)));
    chip('fill', '🦷 อุดด้วยวัสดุสีเหมือนฟัน', 'green', 190, t, fi, pc - .05);
    chip('cr', 'คอมโพสิตเรซิน (Composite resin)', 'yel', 330, t, te, be(2) - .05);
    chip('pc', '📦 เจอชิ้นที่หลุด เก็บมาด้วย', 'dark', 190, t, pc, be(2) - .05);
  } else if (t < be(3)) {                  // bottle caps -> deep crack -> cold / biting pain
    const a = bs(3), d = B[3].dur; const lv = mk(3, 'lever', .25), cr = mk(3, 'crack', .45), co = mk(3, 'cold', .65), bi = mk(3, 'bite', .82);
    const inK = eout(seg(t, a, a + .6));
    const pry = seg(t, lv, cr);
    bottleAt(lerp(7, .65, inK), lerp(9, 3.75, inK), 1.25, -Math.sin(pry * Math.PI * 3) * .18 * (t < cr ? 1 : 0));
    bottleP.visible = t < cr + .5; if (t > cr) bottleP.position.y += 8 * ein(seg(t, cr, cr + .5));
    crackTo(seg(t, cr, cr + .7) * .62 + seg(t, co, bi) * .38);
    flash = t > cr ? .25 * Math.exp(-(t - cr) * 9) : 0;
    // cold drops on the cracked tooth
    if (t > co && t < bi + .3) { ice.visible = true; ice.position.set(.2, lerp(10, 4.6, eout(seg(t, co, co + .4))), 1.4); ice.rotation.set(.4, t, .3); }
    if (t > bi) upper.position.y = lerp(11, 4.0, ease(seg(t, bi, bi + .35))) + (t > bi + .35 ? .15 * Math.sin((t - bi) * 25) * Math.exp(-(t - bi) * 3) : 0);
    ring(3, t > co ? 1 : 0);
    blur = whip(a);
    setCam('mouth', 'crownF', ease(seg(t, cr - .3, cr + .6)), t > bi + .3 && t < bi + .6 ? .12 : 0, t);
    chip('cap', '🍾 ใช้ฟันเปิดฝาขวด', 'dark', 190, t, a + .3, cr - .05);
    chip('crk', '⚡ ฟันร้าว (Cracked tooth)', 'red', 190, t, cr, be(3) - .05, -2);
    chip('cold', '🧊 เจอเย็นเสียวแปล๊บ', 'yel', 330, t, co, be(3) - .05);
    chip('bite', '😣 กัดแล้วเจ็บ', 'red', 460, t, bi, be(3) - .05, 2);
  } else if (t < be(4)) {                  // dentist checks; a crown holds it together
    const a = bs(4), d = B[4].dur; const ck = mk(4, 'check', 0), cw = mk(4, 'crown', .35), hd = mk(4, 'hold', .7);
    crackTo(1);
    const down = seg(t, cw + .2, cw + 1.0);
    newCrown.visible = down > 0; newCrown.scale.set(1.09, 1.05, 1.09); newCrown.position.set(0, lerp(9, .62, ein(down)), 0);
    if (down >= 1) { crownMesh.visible = false; crack.visible = false; sparkleAt(0, 3.3, .5, seg(t, cw + 1.0, cw + 1.7), 3); }
    flash = down >= 1 ? .3 * Math.exp(-(t - cw - 1.0) * 10) : 0;
    halo.material.opacity = t > hd ? .3 * (.6 + .4 * Math.sin(t * 5)) : 0; halo.position.set(0, 2.5, 1); halo.scale.set(9, 9, 1);
    blur = whip(a);
    setCam('crownF', 'gap', ease(seg(t, cw, hd + .5)));
    chip('ck', '👩‍⚕️ คุณหมอตรวจก่อน', 'dark', 190, t, ck + .2, cw - .05);
    chip('cw', 'ครอบฟัน (Crown)', 'yel', 190, t, cw, be(4) - .05);
    chip('hd', '🛡 ประคองไม่ให้ร้าวลาม', 'green', 330, t, hd, be(4) - .05);
  } else if (t < be(5)) {                  // crack to the pulp -> inflamed -> root canal, then the crown
    const a = bs(5), d = B[5].dur; const pu = mk(5, 'pulp', .2), pa = mk(5, 'pain', .4), rc = mk(5, 'rct', .6), cw = mk(5, 'crown', .85);
    newCrown.visible = t < a + .6; newCrown.scale.set(1.09, 1.05, 1.09); newCrown.position.set(0, lerp(.62, 9, ein(seg(t, a, a + .6))), 0);
    crackTo(1);
    seeThrough(ease(seg(t, a + .4, pu + .3)));
    const pain = t > pa && t < rc;
    if (pain) { pulpMat.emissiveIntensity = .5 + .5 * Math.sin(t * 14); ring(.5, 1); }
    const fix = seg(t, rc + .2, rc + 1.2);
    if (fix > 0) { pulpMat.color.lerpColors(new L.THREE.Color('#e0475f'), new L.THREE.Color('#f2a65a'), fix); pulpMat.emissive.lerpColors(new L.THREE.Color('#a0182c'), new L.THREE.Color('#7a4210'), fix); pulpMat.emissiveIntensity = .4; sparkleAt(0, -1.5, .5, fix, 3.5); }
    const down = seg(t, cw, cw + .7);
    if (down > 0) { newCrown.visible = true; newCrown.position.set(0, lerp(9, .62, ein(down)), 0); }
    if (down >= 1) { seeThrough(0); crownMesh.visible = false; crack.visible = false; sparkleAt(0, 3.3, .5, seg(t, cw + .7, cw + 1.3), 3); }
    blur = whip(a);
    setCam('gap', 'pulp', ease(seg(t, a, pu + .4)) * (1 - ease(seg(t, cw - .3, cw + .4))));
    chip('pu', 'ร้าวถึงโพรงประสาทฟัน', 'dark', 190, t, pu, pa - .05);
    chip('pa', '🔥 อักเสบ ปวดตุ๊บๆ', 'red', 190, t, pa, rc - .05, -3);
    chip('rc', 'รักษารากฟัน (Root canal)', 'yel', 190, t, rc, be(5) - .05);
    chip('cw2', '➜ แล้วค่อยครอบฟัน', 'green', 330, t, cw, be(5) - .05);
  } else if (t < be(6)) {                  // biting pens and nails -> edges chip bit by bit
    const a = bs(6), d = B[6].dur; const pn = mk(6, 'pen', .1), nl = mk(6, 'nail', .4), wr = mk(6, 'wear', .7);
    pen.visible = true; pen.position.set(0, 4.0, lerp(14, 3.3, eout(seg(t, a, pn + .4)))); pen.rotation.set(.12, .25, 0);
    const chomp = t > pn + .3 ? Math.abs(Math.sin((t - pn - .3) * 5)) : 1;
    upper.position.y = lerp(4.35, 7, chomp);
    pen.position.y -= (1 - chomp) * .05;
    shards.forEach(s => { const t0 = wr + s.userData.d * 1.2; const u = t - t0; s.visible = u > 0 && u < 1.2;
      if (s.visible) s.position.set(.6 + s.userData.vx * u * .4, 3.7 + s.userData.vy * u - 6 * u * u, 1.3 + s.userData.vz * u); s.rotation.set(u * 9, u * 6, 0); });
    if (t > wr + .3) chipped(true);
    blur = whip(a);
    setCam('mouth', 'crownF', ease(seg(t, nl, wr + .6)));
    chip('pn', '🖊 กัดปากกา', 'dark', 190, t, pn, be(6) - .05, -2);
    chip('nl', '💅 กัดเล็บทุกวัน', 'dark', 330, t, nl, be(6) - .05, 2);
    chip('wr', '⚠ ขอบฟันค่อยๆ บิ่น', 'red', 460, t, wr, be(6) - .05);
  } else if (t < be(7)) {                  // right tool for the job: scissors, a bottle opener, teeth chew food
    const a = bs(7), d = B[7].dur; const sc = mk(7, 'sc', .05), op = mk(7, 'op', .4), cw = mk(7, 'chew', .7);
    // scissors snip the packet (left)
    const snip = seg(t, sc + .5, sc + .8);
    if (t < op + .3) {
      if (snip < 1) { packet.visible = true; packet.position.set(-5, 7, 2); packet.rotation.set(Math.PI / 2, 0, Math.PI / 2); }
      else { const u = eout(seg(t, sc + .8, sc + 1.3)); [packA, packB].forEach((p, i) => { p.visible = true; p.rotation.set(Math.PI / 2, 0, Math.PI / 2 + (i ? .4 : -.4) * u); p.position.set(-5 + (i ? 1 : -1) * (1.6 + 1.2 * u), 7 - u * .8, 2); }); }
      scis.visible = true; scis.position.set(-5, lerp(14, 4.4, eout(seg(t, sc, sc + .45))), 2.3); scis.rotation.set(0, 0, 0);
      const open = .45 * (1 - ein(snip)); bladeA.rotation.z = open; bladeB.rotation.z = -open;
    }
    // opener pops the cap (right)
    const pop = seg(t, op + .5, op + .9);
    if (t > op - .2 && t < cw + .2) {
      bottle2.visible = true; bottle2.position.set(4.5, lerp(-6, 9.5, eout(seg(t, op - .2, op + .3))), 2); bottle2.rotation.set(0, 0, 0);
      opener.visible = true; opener.position.set(5.2, bottle2.position.y + .5, 2.6); opener.rotation.set(0, 0, -.5 - .6 * ein(pop));
      if (pop >= 1) { const u = t - op - .9; cap2.position.set(u * 2, u * 7 - u * u * 6, 0); cap2.rotation.set(u * 10, 0, u * 6); sparkleAt(4.5, 9.8, 2, seg(t, op + .9, op + 1.5), 2.2); }
    }
    // chew food
    if (t > cw) { food.visible = true; food.position.set(0, lerp(9, 5.6, eout(seg(t, cw, cw + .4))), .2); const ch = Math.abs(Math.sin((t - cw - .4) * 6)); upper.position.y = t > cw + .4 ? lerp(6.4, 11, ch) : 11; food.scale.set(1.25, t > cw + .4 ? lerp(.55, .8, ch) : .8, 1); }
    blur = whip(a);
    setCam('tools', 'gap', ease(seg(t, cw - .2, cw + .6)));
    chip('sc', '✂ กรรไกรตัดซอง', 'green', 190, t, sc + .3, be(7) - .05, -2);
    chip('op', '🍾 ที่เปิดขวด', 'green', 330, t, op, be(7) - .05, 2);
    chip('chew', '🦷 ฟันเก็บไว้เคี้ยวอาหาร', 'yel', 460, t, cw, be(7) - .05);
  } else if (t < be(8)) {                  // myth: hardest in the body, so it can pry? hard but brittle, no regrowth
    const a = bs(8), d = B[8].dur; const hd = mk(8, 'hard', .1), pr = mk(8, 'pry', .3), tr = mk(8, 'true', .5), br = mk(8, 'brittle', .65), ng = mk(8, 'nogrow', .8);
    halo.material.opacity = t > hd && t < br ? .35 : 0; halo.position.set(0, 3, 1); halo.scale.set(8, 8, 1);
    if (t > tr && t < br) sparkleAt(0, 3, .5, seg(t, tr, tr + .7), 2.6);
    if (t > pr && t < br + .4) { const inK = eout(seg(t, pr, pr + .4)); bottleAt(lerp(7, .65, inK), lerp(9, 3.75, inK), 1.25, -Math.sin(seg(t, pr + .4, br) * Math.PI * 4) * .16);
      if (t > br) bottleP.position.y += 8 * ein(seg(t, br, br + .4)); }
    chipped(t > br); fragFly(L, t, br);
    flash = t > br ? .35 * Math.exp(-(t - br) * 9) : 0;
    ring(3, t > ng ? 1 : 0);
    blur = whip(a);
    setCam('mouth', 'crownF', ease(seg(t, a, a + .8)), t > br && t < br + .3 ? .15 : 0, t);
    chip('m1', 'เคลือบฟันแข็งที่สุดในร่างกาย', 'dark', 190, t, hd, tr - .05);
    chip('m2', '💎 แข็งจริง!', 'yel', 190, t, tr, br - .05);
    chip('m3', '✕ แต่เปราะ!', 'red', 190, t, br, be(8) - .05, -4);
    chip('m4', 'แตกแล้ว ไม่งอกใหม่', 'red', 330, t, ng, be(8) - .05, 2);
  } else if (t < be(9)) {                  // congratulations
    const a = bs(9), d = B[9].dur;
    L.confetti(t, a);
    sparkleAt(0, 3, 0, seg(t, a, a + .9), 6);
    halo.material.opacity = .25 * Math.sin(seg(t, a, be(9)) * Math.PI); halo.position.set(0, 3, -1);
    setCam('gap', 'wide', ease(seg(t, a, a + d * .8)));
  } else {
    setCam('wide', 'wide', 0);
  }
  return { blur, flash };
}

// cover: healthy tooth with a snack packet on one side and a bottle on the other, a warning ring
export function cover(t, L) {
  const { lerp, clamp, cam, halo, warn, sparkleAt } = L;
  const f = Math.sin(t * 2.4);
  packet.visible = true; packet.position.set(-3.4, 6.4 + .25 * f, 2); packet.rotation.set(Math.PI / 2 - .3, .3, Math.PI / 2 + .3);
  bottle2.visible = true; bottle2.position.set(3.9, 9 - .25 * f, 2); bottle2.rotation.set(0, 0, .35);
  scis.visible = true; scis.position.set(-5.2, 10.2, 1); scis.rotation.set(0, 0, -.6); bladeA.rotation.z = .3; bladeB.rotation.z = -.3;
  crackTo(.6);
  warn.position.set(0, 3, 2); warn.scale.setScalar(1.6); warn.material.opacity = .7;
  halo.material.opacity = .25; halo.position.set(0, 4, -1.5); halo.scale.set(16, 12, 1);
  sparkleAt(0, 3.3, .5, (t * .7) % 1, 3);
  const k = clamp(t / 2);
  cam.position.set(lerp(6, 5.5, k), lerp(9, 8.6, k), lerp(27, 25, k)); cam.lookAt(0, 6.6, 0);
  return [
    { text: 'ซองขนม', at: [-3.4, 6.4, 2], dx: -60, dy: 70 },
    { text: 'ฝาขวด', at: [3.9, 9, 2], dx: -40, dy: 120 },
    { text: 'ฟันร้าว!', at: [.3, 2.6, 1.5], dx: 70, dy: 20 },
  ];
}
