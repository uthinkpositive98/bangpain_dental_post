// ep32 ถอนฟันบน ตาบอดจริงไหม? — cut3d episode (L = tools/cut3d/lib.js).
// The whole set is seen UPSIDE DOWN (cam.up = -y) so the cut jaw reads as the UPPER jaw: bone + roots at the top of the
// frame, crowns hanging down, the lib's "upper" group becomes the lower teeth. The x=0 molar is cut in half (ep25 section).
// Upper molar hurts, but "pulling an upper tooth makes you blind?" -> left alone: decay reaches the pulp, abscess at the
// root tip -> the truth: upper-tooth nerves branch from cranial nerve V, sight uses the optic nerve (II) — separate ->
// if it can be saved: root canal -> if only the root is left: extraction under local anaesthetic -> upper molar roots
// sit near the maxillary sinus: X-ray + plan first -> a gap left open: neighbours tilt, the opposing tooth over-erupts ->
// replace the tooth (implant / denture as the dentist advises) -> myth: pain radiating to the eye = tooth linked to eye?
// no, referred pain along the nerve -> payoff.
let ct, sec = {}, cav, cav3, fil, fil3, canalGerms = [], tipGlow, abscess, P, Q, QS, socket, debris = [], numb, sinus, sinusRim,
  v2, v2b = [], optic, eye, face, pulses = [], v2Curve, opCurve, scanBar, mats = [];
const PULP = { ok: '#f0788a', hot: '#e3203f', filled: '#f2a65a' };

function outline() {
  const R = [[0.18, -1.3], [0.54, -5.9], [0.72, -6.05], [0.9, -5.9], [1.12, -3], [1.38, -0.6], [1.32, 0], [1.6, 0.7], [1.74, 1.6], [1.68, 2.35], [1.5, 2.85], [1.15, 3.18], [0.7, 2.95], [0.25, 2.82]];
  return [[0, -1.1], ...R, [0, 2.8], ...R.slice().reverse().map(([x, y]) => [-x, y])];
}
const shapeOf = (THREE, pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
function blobGeo(THREE, seed) { const g = new THREE.CircleGeometry(1, 48); const p = g.attributes.position;
  for (let i = 1; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); const r = 1 + .13 * Math.sin(5 * a + seed) + .08 * Math.sin(9 * a + seed * 2); p.setXY(i, Math.cos(a) * r, Math.sin(a) * r); }
  return g; }

// camera shots in scene coords (the view is upside down: smaller y = higher on screen)
const SH = {
  main: [[4, 4.2, 35], [0, 5.0, 0]],        // whole cut tooth in the upper half, lower teeth at the bottom
  crownC: [[2.5, 5.2, 19], [0, 4.4, 0]],    // crown + pulp chamber
  wideE: [[5, -2, 46], [-1, -4.5, 0]],      // tooth + eye + both nerves
  sinus: [[3, -2.5, 40], [0, -2.0, 0]],
  gapW: [[5, 6, 40], [0, 6.0, 0]],          // the slot + neighbours + opposing tooth
  cov: [[5, -3, 46], [-1, -5, 0]],
};
function cam(L, a, b, k, shake = 0, t = 0) {
  const A = SH[a], B2 = SH[b]; const e = A[0].map((v, i) => L.lerp(v, B2[0][i], k)), g = A[1].map((v, i) => L.lerp(v, B2[1][i], k));
  if (shake) { e[0] += Math.sin(t * 61) * shake; e[1] += Math.cos(t * 47) * shake; }
  L.cam.up.set(0, -1, 0); L.cam.position.set(...e); L.cam.lookAt(...g);
}

export function setup(L) {
  const { THREE, scene, tooth, canvasTex, rnd } = L;
  // light from the top of the (flipped) screen
  L.sun.position.set(-14, -26, 22);
  scene.children.forEach(o => { if (o.isHemisphereLight) o.position.set(0, -1, 0); });
  L.renderer.localClippingEnabled = true;
  P = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);          // keep z <= 0 (the back half)
  Q = new THREE.Plane(new THREE.Vector3(0, -1, 0), 100);        // keep y <= constant (crown broken away)
  const en = L.enamel.clone(); en.clippingPlanes = [P, Q]; en.clipShadows = true; en.side = THREE.DoubleSide;
  const rm = L.rootMat.clone(); rm.clippingPlanes = [P, Q]; rm.clipShadows = true; rm.side = THREE.DoubleSide;
  ct = tooth(0, true, en); ct.children[1].material = rm;
  const O = outline();
  const flat = (pts, color, z) => { const mt = new THREE.MeshStandardMaterial({ color, roughness: .55, side: THREE.DoubleSide, emissive: '#000000' }); mt.clippingPlanes = [Q];
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, pts)), mt); m.position.z = z; ct.add(m); return m; };
  sec.base = flat(O, '#efdcae', .006);
  const crownPts = O.filter(([x, y]) => y > .25); crownPts.unshift([1.45, .3]); crownPts.push([-1.45, .3]);
  sec.enamel = flat(crownPts.sort((a, b) => Math.atan2(a[1] - 1.2, a[0]) - Math.atan2(b[1] - 1.2, b[0])), '#fbf8f1', .010);
  const dent = O.map(([x, y]) => y > -0.6 ? [x * .82, y > 2 ? 2 + (y - 2) * .72 : y] : [Math.sign(x) * (.72 + (Math.abs(x) - .72) * .62), y * .975]);
  sec.dentin = flat(dent, '#f2d9a4', .014);
  const pulpPts = [[-0.55, 0.1], [-0.62, 1.2], [-0.5, 1.8], [-0.25, 1.45], [0, 1.5], [0.25, 1.45], [0.5, 1.8], [0.62, 1.2], [0.55, 0.1]];
  const pm = new THREE.MeshStandardMaterial({ color: PULP.ok, roughness: .45, emissive: '#000000', side: THREE.DoubleSide }); pm.clippingPlanes = [Q];
  sec.pulpMat = pm;
  [pulpPts, [[-0.62, 0.2], [-0.32, 0.2], [-0.69, -5.6], [-0.77, -5.6]], [[0.62, 0.2], [0.32, 0.2], [0.69, -5.6], [0.77, -5.6]]]
    .forEach(pts => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, pts)), pm); m.position.z = .018; ct.add(m); });
  const cm = new THREE.MeshStandardMaterial({ color: '#4a2c16', roughness: .8, side: THREE.DoubleSide }); cm.clippingPlanes = [Q];
  cav = new THREE.Mesh(blobGeo(THREE, 1.3), cm); cav.position.z = .024; ct.add(cav);
  cav3 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), cm); ct.add(cav3);
  const fm = new THREE.MeshPhysicalMaterial({ color: '#9fd0ff', roughness: .25, clearcoat: 1, side: THREE.DoubleSide }); fm.clippingPlanes = [Q];
  fil = new THREE.Mesh(blobGeo(THREE, 2.1), fm); fil.position.z = .028; ct.add(fil);
  fil3 = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), fm); ct.add(fil3);
  // germs travelling down the canals + abscess at the root tip (soft yellow blob, red glow)
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(L.germGeo, L.germMat); m.userData = { side: i % 2 ? 1 : -1, k: (i >> 1) / 4 + .1, ph: rnd() * 6 }; scene.add(m); canalGerms.push(m); }
  const redTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,50,70,.95)'); gr.addColorStop(1, 'rgba(255,50,70,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  tipGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: redTex, transparent: true, depthWrite: false })); scene.add(tipGlow);
  abscess = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshPhysicalMaterial({ color: '#f2d04a', roughness: .35, clearcoat: .6, emissive: '#7a5a00', emissiveIntensity: .25 }));
  abscess.position.set(0, -5.55, .2); scene.add(abscess);
  // crown fragments for the "only the root is left" beat
  for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.DodecahedronGeometry(.25 + rnd() * .25), i % 3 ? L.enamel : cm); d.userData = { x: (rnd() - .5) * 2.6, vy: 4 + rnd() * 4, vx: (rnd() - .5) * 5, s: rnd() * 6 }; scene.add(d); debris.push(d); }
  // empty socket left in the bone after the extraction
  const sm = new THREE.MeshStandardMaterial({ color: '#c99a73', roughness: .9, side: THREE.DoubleSide }); QS = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1.25); sm.clippingPlanes = [QS];
  socket = new THREE.Mesh(new THREE.ShapeGeometry(shapeOf(THREE, O)), sm); socket.position.set(0, .7, .004); scene.add(socket);
  // local anaesthetic: soft blue glow on the gum
  const blueTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(120,200,255,.9)'); gr.addColorStop(1, 'rgba(120,200,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  numb = new THREE.Sprite(new THREE.SpriteMaterial({ map: blueTex, transparent: true, depthWrite: false })); numb.position.set(0, .6, 1.2); scene.add(numb);
  // maxillary sinus: an air cavity in the bone above the roots
  sinus = new THREE.Mesh(blobGeo(THREE, .4), new THREE.MeshStandardMaterial({ color: '#2f5f8f', roughness: .9, transparent: true, opacity: 1 }));
  sinus.position.set(.4, -8.9, .03); sinus.scale.set(6.2, 2.3, 1); scene.add(sinus);
  sinusRim = new THREE.Mesh(new THREE.RingGeometry(.96, 1.06, 64), new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 1 }));
  sinusRim.position.set(.4, -8.9, .035); sinusRim.scale.set(6.2, 2.3, 1); scene.add(sinusRim);
  // nerves: upper-teeth nerve (yellow, from cranial nerve V) and the optic nerve (blue) — never touching
  const nmY = new THREE.MeshStandardMaterial({ color: '#ffd23f', roughness: .4, emissive: '#b08a00', emissiveIntensity: .8 });
  const nmB = new THREE.MeshStandardMaterial({ color: '#5aa9ff', roughness: .4, emissive: '#2a6fd0', emissiveIntensity: .8 });
  v2Curve = new THREE.CatmullRomCurve3([[-15, -6.9], [-7.5, -6.7], [-3.75, -6.5], [0, -6.45], [3.75, -6.5], [8, -6.9], [13, -8.5], [17, -12.5], [20, -18]].map(([x, y]) => new THREE.Vector3(x, y, .4)));
  v2 = new THREE.Mesh(new THREE.TubeGeometry(v2Curve, 160, .32, 10, false), nmY); scene.add(v2);
  [-11.25, -7.5, -3.75, 0, 3.75, 7.5].forEach(x => { const b = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 1.3, 8), nmY); b.position.set(x, -5.9, .4); scene.add(b); v2b.push(b); });
  opCurve = new THREE.CatmullRomCurve3([[-5.6, -13.4, 1.0], [-8, -14.8, .5], [-11.5, -15.8, .4], [-16, -16.4, .4], [-26, -16.8, .4]].map(a => new THREE.Vector3(...a)));
  optic = new THREE.Mesh(new THREE.TubeGeometry(opCurve, 100, .38, 10, false), nmB); scene.add(optic);
  eye = new THREE.Group(); scene.add(eye); eye.position.set(-4.2, -12.2, 1.6);
  { const w = new THREE.Mesh(new THREE.SphereGeometry(1.5, 36, 24), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .15, clearcoat: 1 })); eye.add(w);
    const ir = new THREE.Mesh(new THREE.CircleGeometry(.72, 40), new THREE.MeshStandardMaterial({ color: '#6b4a2b', roughness: .4 })); ir.position.z = 1.46; ir.rotation.z = Math.PI; eye.add(ir);
    const pu = new THREE.Mesh(new THREE.CircleGeometry(.34, 32), new THREE.MeshBasicMaterial({ color: '#111111' })); pu.position.z = 1.47; eye.add(pu);
    const hl = new THREE.Mesh(new THREE.CircleGeometry(.13, 16), new THREE.MeshBasicMaterial({ color: '#ffffff' })); hl.position.set(.22, -.2, 1.48); eye.add(hl); }
  face = new THREE.Mesh(new THREE.CircleGeometry(2.7, 48), new THREE.MeshStandardMaterial({ color: '#f3c9a8', roughness: .7 })); face.position.set(-4.2, -12.2, .05); face.scale.set(1.25, 1, 1); scene.add(face);
  // signal pulses along the nerves
  const pTex = canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  for (let i = 0; i < 10; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#ffffff' })); s.scale.set(1.3, 1.3, 1); scene.add(s); pulses.push(s); }
  // cleaning sweep (root canal) — a cyan light moving down the canals
  scanBar = new THREE.Mesh(new THREE.BoxGeometry(2.4, .14, .2), new THREE.MeshBasicMaterial({ color: '#5ff0ff', transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(scanBar);

  L.onReset(() => {
    L.centerTooth.visible = false;
    ct.visible = true; ct.position.set(0, .7, 0); ct.rotation.set(0, 0, 0); Q.constant = 100;
    [cav, cav3, fil, fil3, tipGlow, abscess, socket, numb, sinus, sinusRim, v2, optic, eye, face, scanBar, ...v2b, ...canalGerms, ...debris, ...pulses].forEach(o => o.visible = false);
    v2.geometry.setDrawRange(0, Infinity); optic.geometry.setDrawRange(0, Infinity);
    sec.pulpMat.color.set(PULP.ok); sec.pulpMat.emissive.set('#000000');
    abscess.scale.setScalar(1); eye.rotation.set(0, 0, 0); eye.scale.setScalar(1.35); eye.position.set(-4.2, -12.2, 1.6);
    L.neighbors.forEach(n => n.rotation.set(0, 0, 0)); L.upper.children[4].position.y = 3.3; L.upper.children[4].rotation.z = 0;
    L.inflam.material.color.set('#e0475f'); sinus.material.opacity = 1; sinusRim.material.opacity = 1;
    pulses.forEach(p => p.material.color.set('#ffffff'));
  });
}

// cavity stage k: 0 = pit in the enamel, 1 = touching the pulp horn
function setCavity(L, k) {
  cav.visible = cav3.visible = k > 0;
  const r = L.lerp(.2, .7, k); cav.position.set(L.lerp(-0.98, -0.56, k), L.lerp(2.72, 2.12, k), .024); cav.scale.set(r, r, 1);
  cav3.position.set(-.85, 2.93, -.5); cav3.scale.set(L.lerp(.25, .6, k), .1, L.lerp(.2, .45, k));
}
function setFilling(L, s) { fil.visible = fil3.visible = s > 0; const b = L.back(s), r = .76;
  fil.position.set(-0.56, 2.12, .028); fil.scale.set(r * b, r * b, 1); fil3.position.set(-.85, 2.95, -.5); fil3.scale.set(.62 * b, .11, .47 * b); }
function setAbscess(L, k, t) { abscess.visible = k > .01; abscess.scale.set(.95 * k, .75 * k, .55 * k).multiplyScalar(1 + .04 * Math.sin(t * 7));
  tipGlow.visible = k > .01; tipGlow.position.set(0, -5.55, .9); const s = 3.6 * k * (1 + .12 * Math.sin(t * 8)); tipGlow.scale.set(s, s, 1); }
function hotPulp(k) { sec.pulpMat.color.set(k > .5 ? PULP.hot : PULP.ok); sec.pulpMat.emissive.setRGB(.35 * k, 0, 0); }
function germsInCanals(L, t, k) { canalGerms.forEach(g => { const u = g.userData; const kk = L.clamp(k * 1.4 - u.k * .6); g.visible = kk > 0;
  const y = L.lerp(2.0, -4.8, kk * u.k / .85) + .7; g.position.set(u.side * .52 + .05 * Math.sin(t * 5 + u.ph), Math.min(2.6, y), .35); g.scale.setScalar(.75); g.rotation.set(t * 2 + u.ph, t, 0); }); }
// nerves: draw-in progress (0..1)
function nerveV(L, k) { v2.visible = k > 0; v2.geometry.setDrawRange(0, Math.floor(v2.geometry.index.count * L.clamp(k))); v2b.forEach((b, i) => { b.visible = k > .15 + i * .05; }); }
function nerveO(L, k) { optic.visible = k > 0; optic.geometry.setDrawRange(0, Math.floor(optic.geometry.index.count * L.clamp(k))); }
function showEye(L, k, t) { eye.visible = face.visible = k > 0; const s = L.back(k); eye.scale.setScalar(1.35 * s); face.scale.set(1.6 * s, 1.3 * s, 1); }
// pulses: n sprites travelling along a curve, phase speed sp
function pulse(curve, t, t0, n, color, from = 0, sp = .55, off = 0) {
  for (let i = 0; i < n; i++) { const p = pulses[i + off]; const u = ((t - t0) * sp + i / n) % 1; if (t < t0) { p.visible = false; continue; }
    p.visible = true; p.material.color.set(color); const v = from + u * (1 - from); p.position.copy(curve.getPointAt(Math.min(.999, v))); p.position.z += .4; const s = 1.8 + .6 * Math.sin(u * Math.PI); p.scale.set(s, s, 1); }
}
function implantIn(L, t, a) {   // implant + abutment + crown drop in from the mouth side
  const { seg, eout, ein, lerp, implant, abut, newCrown } = L;
  const k1 = eout(seg(t, a, a + .6)), k2 = ein(seg(t, a + .6, a + .95)), k3 = ein(seg(t, a + .95, a + 1.3));
  implant.visible = true; implant.position.y = lerp(9, 0, k1); implant.rotation.y = (1 - k1) * 12;
  abut.visible = t > a + .5; abut.position.y = lerp(8, .05, k2);
  newCrown.visible = t > a + .85; newCrown.position.y = lerp(9, .7, k3);
  return a + 1.3;
}
function confettiDown(L, t, t0) { L.confetti(t, t0); L.conf.forEach(c => { c.position.y = -c.position.y + 4; }); }

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, clamp, chip, sparkleAt, warn, halo } = L;
  let blur = 0, flash = 0, filter = '';
  const whip = i => (t < bs(i) + .35 ? (1 - seg(t, bs(i), bs(i) + .35)) * 13 : 0);
  const hit = (h, a = .3) => t > h ? a * Math.exp(-(t - h) * 10) : 0;
  const LB = 1150, LB2 = 1290, LB3 = 1430;
  const throb = (x, y, s = 1) => { warn.position.set(x, y, 1.2); warn.scale.setScalar(s * (1 + .08 * Math.sin(t * 12))); warn.material.opacity = .55 + .35 * Math.sin(t * 12); };

  if (t < be(0)) {                                   // hook: upper molar hurts... afraid of going blind?
    const a = bs(0), af = mk(0, 'afraid', .45), q = mk(0, 'q', .8);
    setCavity(L, .55); hotPulp(.6 + .4 * Math.sin(t * 9)); throb(0, 2.4, .9);
    const k = ease(seg(t, af - .2, af + .9));
    showEye(L, seg(t, af, af + .5), t); if (t > af + .5) eye.rotation.z = Math.sin(t * 20) * .08 * Math.exp(-(t - af - .5) * 2);
    cam(L, 'crownC', 'wideE', k, t < af ? .05 : 0, t);
    chip('hurt', '😣 ปวดฟันกรามบน', 'red', LB, t, a + .3, be(0) - .1);
    chip('blind', 'ถอนแล้ว ตาบอด?!', 'dark', LB2, t, af + .3, be(0) - .1, -2);
    if (t > q) sparkleAt(-4.2, -12.2, 2, seg(t, q, q + .8), 3);
  } else if (t < be(1)) {                            // left alone: decay to the pulp, germs down the canals, abscess
    const a = bs(1), dp = mk(1, 'deep', .15), gm = mk(1, 'germ', .4), tm = mk(1, 'term', .7);
    setCavity(L, ease(seg(t, dp, dp + 1.2))); hotPulp(seg(t, dp + .8, dp + 1.4));
    germsInCanals(L, t, seg(t, gm, tm));
    setAbscess(L, back(seg(t, tm, tm + .6)), t);
    if (t > tm) throb(0, -5.4, 1.1);
    flash = hit(tm, .25); blur = whip(1);
    cam(L, 'crownC', 'main', ease(seg(t, gm - .5, gm + .6)), t > tm && t < tm + .4 ? .12 : 0, t);
    chip('deep', '🦷 ผุลึกถึงโพรงประสาท', 'dark', LB, t, dp, gm - .05);
    chip('germ', '🦠 เชื้อลามถึงปลายราก', 'red', LB, t, gm, be(1) - .1);
    chip('abs', 'ฝีปลายรากฟัน', 'yel', LB2, t, tm, be(1) - .1);
  } else if (t < be(2)) {                            // the truth: two different nerves
    const a = bs(2), v = mk(2, 'v', .12), fv = mk(2, 'five', .3), ey = mk(2, 'eye', .5), tw = mk(2, 'two', .7), df = mk(2, 'diff', .85);
    setCavity(L, 1); hotPulp(.8); germsInCanals(L, t, 1); setAbscess(L, 1, t);
    nerveV(L, eout(seg(t, v - .1, v + 1.2)));
    showEye(L, 1, t); nerveO(L, eout(seg(t, ey - .1, ey + 1.1)));
    if (t > fv) pulse(v2Curve, t, fv, 4, '#fff2a8', 0, .45);
    if (t > tw) pulse(opCurve, t, tw, 3, '#bfe0ff', 0, .6, 4);
    if (t > df) { sparkleAt(-4.2, -12.2, 2, seg(t, df, df + .8), 3); }
    flash = hit(df, .2); blur = whip(2);
    cam(L, 'main', 'wideE', ease(seg(t, a, a + 1.0)));
    chip('v', '⚡ ประสาทฟันบน', 'yel', LB, t, v, ey - .05);
    chip('v5', 'แขนงของประสาทสมองคู่ที่ 5', 'dark', LB2, t, fv, ey - .05);
    chip('o', '👁 ประสาทตา', 'green', LB, t, ey, df - .05);
    chip('o2', 'ประสาทสมองคู่ที่ 2', 'dark', LB2, t, tw, df - .05);
    chip('diff', '✅ คนละเส้นกัน!', 'green', LB, t, df, be(2) - .1, -2);
  } else if (t < be(3)) {                            // root canal: clean the canals, the abscess settles
    const a = bs(3), rc = mk(3, 'rct', .2), cl = mk(3, 'clean', .55);
    setCavity(L, 1); setAbscess(L, lerp(1, .35, ease(seg(t, cl + .3, be(3)))), t);
    const sw = seg(t, cl - .2, cl + 1.2);
    scanBar.visible = sw > 0 && sw < 1; scanBar.position.set(0, lerp(2.6, -5.0, ease(sw)), .4);
    germsInCanals(L, t, 1 - sw);
    hotPulp(1 - seg(t, cl, cl + .8)); if (t > cl + .9) sec.pulpMat.color.set(PULP.filled);
    setFilling(L, seg(t, cl + 1.1, cl + 1.6));
    if (t > cl + 1.6) sparkleAt(0, 1, 1, seg(t, cl + 1.6, cl + 2.3), 4);
    blur = whip(3);
    cam(L, 'wideE', 'main', ease(seg(t, a, a + .8)));
    chip('rct', '🩺 รักษารากฟัน (Root Canal)', 'green', LB, t, rc, be(3) - .1);
    chip('cl', '✨ ล้างเชื้อในคลองราก', 'yel', LB2, t, cl, be(3) - .1);
  } else if (t < be(4)) {                            // only the root is left -> extraction under local anaesthetic
    const a = bs(4), so = mk(4, 'so', .5), nb = mk(4, 'numb', .65);
    setCavity(L, 1); hotPulp(.8);
    const br = ease(seg(t, a + .4, a + 1.2)); Q.constant = lerp(4.6, 1.55, br);
    debris.forEach(d => { const u = d.userData, tt = t - a - .6; d.visible = tt > 0 && tt < 1.2; if (!d.visible) return;
      d.position.set(u.x + u.vx * tt * .4, 3.2 + u.vy * tt + 3 * tt * tt, .6); d.rotation.set(tt * u.s, tt * 3, 0); });
    flash = hit(a + .6, .2);
    numb.visible = t > nb; const nk = seg(t, nb, nb + .6); numb.scale.set(7 * nk, 4 * nk, 1); numb.material.opacity = .85 * nk * (.85 + .15 * Math.sin(t * 5));
    if (t > nb + .6) ct.rotation.z = Math.sin(t * 14) * .025;
    blur = whip(4);
    cam(L, 'main', 'crownC', ease(seg(t, a, so)) * .5);
    chip('root', '💔 เหลือแต่ราก เก็บไม่ได้', 'red', LB, t, a + .9, so - .05);
    chip('ext', '🦷 ถอนฟัน', 'dark', LB, t, so, be(4) - .1);
    chip('numb', '😌 ยาชาเฉพาะที่', 'green', LB2, t, nb, be(4) - .1, -2);
  } else if (t < be(5)) {                            // roots near the maxillary sinus -> X-ray, plan, then extract
    const a = bs(5), sn = mk(5, 'sinus', .3), so = mk(5, 'so', .5), pl = mk(5, 'plan', .8);
    setCavity(L, 1); Q.constant = 1.55;
    const sk = seg(t, sn - .3, sn + .5); sinus.visible = sinusRim.visible = sk > 0; sinus.material.opacity = sinusRim.material.opacity = sk;
    if (t > sn + .3 && t < pl) { warn.position.set(0, -6.2, 1.2); warn.scale.setScalar(.75 + .05 * Math.sin(t * 12)); warn.material.opacity = .6 + .3 * Math.sin(t * 12); }
    if (t > so + .2 && t < pl + .6) filter = 'grayscale(1) invert(1) contrast(1.15)';
    const ex = ease(seg(t, pl + .5, be(5) - .1));
    ct.position.y = .7 + 9 * ex; ct.rotation.z = ex > 0 && ex < 1 ? Math.sin(t * 14) * .03 : 0; Q.constant = 1.55 + 9 * ex; ct.visible = ex < .99;
    socket.visible = ex > .3;
    flash = hit(so + .2, .5) + hit(pl + .6, .4); blur = whip(5);
    cam(L, 'crownC', 'sinus', ease(seg(t, a, sn + .3)));
    chip('sin', '🫧 โพรงไซนัส', 'dark', LB, t, sn, so - .05);
    chip('near', 'อยู่ใกล้รากฟันกรามบน', 'red', LB2, t, sn + .4, so - .05);
    chip('xr', '📷 เอกซเรย์ก่อน', 'yel', LB, t, so + .2, be(5) - .1);
    chip('pl', '📝 วางแผนก่อนถอน', 'green', LB2, t, pl, be(5) - .1, -2);
  } else if (t < be(6)) {                            // a gap left open: neighbours tilt, the opposing tooth over-erupts
    const a = bs(6), gp = mk(6, 'gap', .15), tl = mk(6, 'tilt', .45), ov = mk(6, 'over', .7);
    ct.visible = false; socket.visible = true;
    const k1 = ease(seg(t, tl - .2, tl + 1.0)), k2 = ease(seg(t, ov - .2, ov + 1.0));
    L.neighbors[2].rotation.z = -.22 * k1; L.neighbors[3].rotation.z = .22 * k1;
    L.upper.position.y = 11; L.upper.children[4].position.y = 3.3 - 2.0 * k2;
    if (t > ov + .6) throb(0, 5.6, 1.1);
    blur = whip(6);
    cam(L, 'sinus', 'gapW', ease(seg(t, a, gp + .4)));
    chip('gap', '⬜ ช่องว่างหลังถอน', 'dark', LB, t, gp, tl - .05);
    chip('tilt', '↘ ฟันข้างๆ ล้มเอียง', 'red', LB, t, tl, be(6) - .1);
    chip('ov', '⬆ ฟันล่างยื่นยาว', 'red', LB2, t, ov, be(6) - .1, -2);
  } else if (t < be(7)) {                            // replace the tooth (implant / denture as advised)
    const a = bs(7), im = mk(7, 'imp', .35);
    ct.visible = false;
    const k = 1 - ease(seg(t, a + .2, a + 1.2));
    L.neighbors[2].rotation.z = -.22 * k; L.neighbors[3].rotation.z = .22 * k; L.upper.children[4].position.y = 3.3 - 2.0 * k;
    socket.visible = t < im;
    const done = implantIn(L, t, im - .2);
    if (t > done) sparkleAt(0, 2.4, 1, seg(t, done, done + .7), 3.6);
    flash = hit(done, .25); blur = whip(7);
    cam(L, 'gapW', 'main', ease(seg(t, a, be(7))));
    chip('rep', '🦷 ใส่ฟันทดแทน', 'green', LB, t, a + .3, be(7) - .1);
    chip('opt', 'รากฟันเทียม / ฟันปลอม', 'yel', LB2, t, im, be(7) - .1);
    chip('doc', '👩‍⚕️ ตามที่คุณหมอแนะนำ', 'dark', LB3, t, im + 1.2, be(7) - .1);
  } else if (t < be(8)) {                            // myth: radiating pain to the eye != tooth wired to the eye
    const a = bs(8), pn = mk(8, 'pain', .15), no = mk(8, 'no', .65), rf = mk(8, 'ref', .75);
    ct.visible = false; implantIn(L, 1e3, 0);
    nerveV(L, 1); nerveO(L, 1); showEye(L, 1, t);
    if (t > pn && t < no) { pulse(v2Curve, t, pn, 5, '#ff6b6b', .45, .7); halo.material.opacity = 0; }
    if (t > no) { pulse(v2Curve, t, no, 5, '#ff8a8a', .45, .55); pulse(opCurve, t, no, 3, '#bfe0ff', 0, .5, 5); }
    if (t > no && t < no + .6) eye.rotation.z = Math.sin(t * 30) * .1;
    flash = hit(no, .3); blur = whip(8);
    cam(L, 'main', 'wideE', ease(seg(t, a, a + .9)), t > no && t < no + .35 ? .15 : 0, t);
    chip('pain', '😖 ปวดร้าวถึงตา', 'red', LB, t, pn, no - .05);
    chip('link', '= ฟันต่อกับตา?', 'dark', LB2, t, pn + .9, no - .05);
    chip('no', '❌ ไม่ใช่!', 'red', LB, t, no, be(8) - .1, -3);
    chip('ref', 'แค่ปวดร้าวตามเส้นประสาท', 'yel', LB2, t, rf, be(8) - .1);
  } else {                                           // payoff — and kept under the end card
    const a = bs(9), y = mk(9, 'yay', 0);
    ct.visible = false; implantIn(L, 1e3, 0);
    showEye(L, 1, t); nerveV(L, 1); nerveO(L, 1);
    halo.material.opacity = .3 * seg(t, y, y + .5); halo.position.set(0, 1, 2); halo.scale.set(7, 7, 1);
    confettiDown(L, t, y);
    if (t < y + 1) sparkleAt(-4.2, -12.2, 2, seg(t, y + .1, y + .9), 3);
    blur = t < a + .35 ? whip(9) : 0; flash = hit(y, .25);
    cam(L, 'wideE', 'cov', ease(seg(t, a, a + 1.4)));
    chip('yay', '🎉 หายกลัวแล้ว!', 'green', LB, t, y + .2, be(9) - .1);
    chip('ok', '👁 ฟันบนถอนได้ ตาไม่เกี่ยว', 'yel', LB2, t, y + 1.2, be(9) - .1);
  }
  return { blur, flash, filter };
}

export function cover(t, L) {
  const { lerp, clamp, sparkleAt } = L;
  setCavity(L, .7); hotPulp(.6); setAbscess(L, .0, t);
  nerveV(L, 1); nerveO(L, 1); showEye(L, 1, t);
  pulse(v2Curve, t + 2, 0, 4, '#fff2a8', 0, .45); pulse(opCurve, t + 2, 0, 3, '#bfe0ff', 0, .6, 4);
  sparkleAt(-4.2, -12.2, 2, (t * .8) % 1, 2.6);
  const k = clamp(t / 2);
  L.cam.up.set(0, -1, 0); L.cam.position.set(lerp(5, 4, k), lerp(-9.5, -9, k), lerp(47, 45, k)); L.cam.lookAt(-1, -11.5, 0);
  return [
    { text: 'ตา', at: [-4.2, -12.2, 2], dx: 90, dy: 0 },
    { text: 'ประสาทตา', at: [-9, -15.2, .5], dx: 60, dy: 70 },
    { text: 'ประสาทฟัน', at: [5.5, -6.6, .5], dx: 50, dy: -60 },
    { text: 'ฟันกรามบน', at: [0, 3.0, 0], dx: 90, dy: 10 },
  ];
}
