// ep40 ผ่าฟันคุดแล้วแก้มบวม ปกติไหม? — cut3d episode (L = tools/cut3d/lib.js).
// A plump hamster peeks over the jaw: its cheek is the "swelling meter". The wisdom-tooth socket is at x=0 on the cut face
// (last place in the row: the teeth to the right are hidden). Beats: cheek balloons -> swelling = repair, peaks day 2–3 ->
// cold pack 20 min -> lying flat / pillows -> can't open wide / soft food -> no straw (clot out, dry socket) ->
// warm pack + jaw exercise -> warning signs after day 3 -> myth "swelling = infection" -> cheek back to normal.
let ham, head, cheekL, cheekR, cheekMat, mouth, brows = [], buck, paws = [], lids = [], icePack, warmPack, steam = [], pillows = [],
  bowl, spoon, straw, voidFace, rimFace, clotFace, clotMat, level, hole, dome, swellRing, swellMat, thermo, mercury, ach, stitches = [], clipZ;
const GT = 1.2, HX = -.9, HY = 8.1, HZ = -5;
const SOCK = [[-1.36, GT], [-1.38, .2], [-1.5, -1.0], [-1.34, -2.6], [-1.12, -4.2], [-.92, -5.25], [-.66, -5.45], [-.44, -5.2], [-.36, -3.2], [-.3, -1.7],
  [0, -1.35], [.3, -1.7], [.36, -3.2], [.44, -5.2], [.66, -5.45], [.92, -5.25], [1.12, -4.2], [1.34, -2.6], [1.5, -1.0], [1.38, .2], [1.36, GT]];

export function setup(L) {
  const { THREE, scene, rnd, canvasTex, RoundedBoxGeometry } = L;
  L.renderer.localClippingEnabled = true;
  const M = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .6, sheen: .6, sheenColor: new THREE.Color('#fff2dd'), ...o });
  const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, parent) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m; };
  // ---- hamster
  const fur = M('#dd8a3a'), cream = M('#fff3e0'), pink = M('#f7a3a8'), dark = new THREE.MeshPhysicalMaterial({ color: '#2a1a16', roughness: .12, clearcoat: 1 });
  ham = new THREE.Group(); scene.add(ham);
  ball(3.6, fur, 0, -5.4, -1.6, 1.1, 1.2, .9, ham); ball(2.6, cream, 0, -5.2, 0, 1.05, 1.2, .85, ham);
  head = new THREE.Group(); ham.add(head);
  ball(3.4, fur, 0, 0, 0, 1.08, .98, .92, head);
  ball(2.3, cream, 0, -1.15, 1.35, 1.2, .82, .78, head);
  [-1, 1].forEach(s => { ball(.95, fur, s * 2.35, 2.75, -.2, 1, 1, .45, head); ball(.6, pink, s * 2.38, 2.75, .2, 1, 1, .3, head);
    ball(.46, dark, s * 1.35, .62, 2.83, 1, 1.12, .7, head); ball(.14, new THREE.MeshBasicMaterial({ color: '#ffffff' }), s * 1.35 + .14, .84, 3.14, 1, 1, .5, head);
    const l = new THREE.Mesh(new THREE.TorusGeometry(.42, .09, 10, 24, Math.PI), dark); l.position.set(s * 1.35, .5, 3.1); head.add(l); lids.push(l);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .65, 6, 10), M('#9a5d2c')); b.position.set(s * 1.4, 1.55, 2.85); b.userData.s = s; head.add(b); brows.push(b);
    ball(.62, cream, s * .48, -.72, 3.0, 1, .8, .7, head);
    const p = ball(.62, cream, s * 2.3, -4.0, 2.6, 1, .8, .9, ham); paws.push(p); });
  ball(.3, pink, 0, -.22, 3.45, 1.25, .85, .8, head);
  mouth = ball(.55, new THREE.MeshStandardMaterial({ color: '#7a2d35', roughness: .6 }), 0, -1.5, 2.95, 1, .5, .5, head);
  buck = new THREE.Group(); head.add(buck); [-1, 1].forEach(s => { const b = new THREE.Mesh(new RoundedBoxGeometry(.28, .46, .14, 3, .06), L.enamel); b.position.set(s * .15, 0, 0); buck.add(b); }); buck.position.set(0, -1.32, 3.36);
  cheekMat = M('#eda75c');
  cheekL = ball(1.45, M('#eda75c'), -2.15, -1.0, 1.35, 1, .95, .9, head); cheekR = ball(1.45, cheekMat, 2.15, -1.0, 1.35, 1, .95, .9, head);
  // aching glow + packs + thermometer (head-local)
  const soft = (c) => canvasTex(128, 128, g => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${c},.95)`); gr.addColorStop(.5, `rgba(${c},.4)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  ach = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft('255,70,90'), transparent: true, depthWrite: false, depthTest: false, opacity: 0 })); ach.position.set(2.9, -1, 4); ach.scale.set(4.6, 4.6, 1); head.add(ach);
  icePack = new THREE.Group(); head.add(icePack);
  { const b = new THREE.Mesh(new RoundedBoxGeometry(2.1, 3.2, 2.6, 6, .6), new THREE.MeshPhysicalMaterial({ color: '#3f9fe8', roughness: .2, clearcoat: 1 })); b.castShadow = true; icePack.add(b);
    const tx = canvasTex(256, 256, g => { g.strokeStyle = '#fff'; g.lineWidth = 18; g.lineCap = 'round'; g.translate(128, 128); for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -95); g.moveTo(0, -60); g.lineTo(-26, -84); g.moveTo(0, -60); g.lineTo(26, -84); g.stroke(); } });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); f.position.set(0, .1, 1.33); icePack.add(f); }
  warmPack = new THREE.Group(); head.add(warmPack);
  { const st = canvasTex(128, 128, g => { g.fillStyle = '#ff9a5c'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#ffd3a8'; for (let i = 0; i < 4; i++) g.fillRect(0, i * 32, 128, 12); });
    const b = new THREE.Mesh(new RoundedBoxGeometry(2.1, 3.2, 2.6, 6, .5), new THREE.MeshStandardMaterial({ map: st, roughness: .95 })); b.castShadow = true; warmPack.add(b); }
  const stT = soft('255,255,255');
  for (let i = 0; i < 12; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: stT, transparent: true, depthWrite: false })); s.userData = { d: rnd(), x: rnd() - .5 }; scene.add(s); steam.push(s); }
  thermo = new THREE.Group(); scene.add(thermo);
  { const g = new THREE.Mesh(new THREE.CapsuleGeometry(.42, 4.4, 8, 24), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .2, clearcoat: 1 })); thermo.add(g);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.68, 28, 20), new THREE.MeshPhysicalMaterial({ color: '#ff3b47', roughness: .2, clearcoat: 1 })); bulb.position.y = -2.6; thermo.add(bulb);
    mercury = new THREE.Mesh(new THREE.BoxGeometry(.3, 1, .1), new THREE.MeshBasicMaterial({ color: '#ff3b47' })); mercury.position.set(0, -2.2, .42); mercury.geometry.translate(0, .5, 0); thermo.add(mercury); }
  // ---- pillows, porridge bowl, straw
  ['#ffffff', '#bfe3ff', '#ffd9e2'].forEach(c => { const p = new THREE.Mesh(new RoundedBoxGeometry(8.4, 1.7, 5, 8, .8), M(c, { roughness: .85 })); p.castShadow = true; p.receiveShadow = true; scene.add(p); pillows.push(p); });
  bowl = new THREE.Group(); scene.add(bowl);
  { const pts = [[0, -1.2], [.9, -1.2], [1.6, -.7], [2.1, .2], [2.25, .9]].map(p => new THREE.Vector2(...p));
    const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), new THREE.MeshPhysicalMaterial({ color: '#2EC4B6', roughness: .25, clearcoat: 1, side: THREE.DoubleSide })); b.castShadow = true; bowl.add(b);
    ball(2.1, new THREE.MeshStandardMaterial({ color: '#fff6df', roughness: .7 }), 0, .62, 0, 1, .2, 1, bowl); ball(.55, new THREE.MeshPhysicalMaterial({ color: '#ffc233', roughness: .3, clearcoat: 1 }), .35, 1.0, .5, 1, .5, 1, bowl);
    for (let i = 0; i < 9; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.14, .05, 8, 16), new THREE.MeshStandardMaterial({ color: '#57b847' })); r.position.set((rnd() - .5) * 2.4, 1.05, (rnd() - .3) * 1.8); r.rotation.x = 1.2; bowl.add(r); } }
  spoon = new THREE.Group(); bowl.add(spoon); { const h = new THREE.Mesh(new THREE.CapsuleGeometry(.12, 3, 6, 12), L.titanium); h.position.y = 1.7; spoon.add(h); ball(.5, L.titanium, 0, 0, 0, 1, 1.2, .4, spoon); } spoon.position.set(1.2, 1.0, 0); spoon.rotation.z = -.6;
  const stripes = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ef4a5c'; for (let y = -64; y < h + 64; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 40); g.lineTo(w, y + 64); g.lineTo(0, y + 24); g.fill(); } });
  straw = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 12, 32, 1, true), new THREE.MeshPhysicalMaterial({ map: stripes, roughness: .3, clearcoat: .6, side: THREE.DoubleSide })); straw.castShadow = true; scene.add(straw);
  // ---- socket on the cut face (soft colours, nothing gory)
  clipZ = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0); level = new THREE.Plane(new THREE.Vector3(0, -1, 0), GT + .1);
  const face = (k, mat, z) => { const s = new THREE.Shape(); SOCK.forEach(([x, y], i) => { const Y = y > GT - .01 ? GT + (k < 1 ? .02 : 0) : y + (1 - k) * .8; i ? s.lineTo(x * k, Y) : s.moveTo(x * k, Y); }); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), mat); m.position.z = z; scene.add(m); return m; };
  voidFace = face(1, new THREE.MeshStandardMaterial({ color: '#7d3f45', roughness: .8 }), .012);
  clotMat = new THREE.MeshPhysicalMaterial({ color: '#c9596a', roughness: .25, clearcoat: 1, clippingPlanes: [level] }); clotFace = face(.9, clotMat, .02);
  rimFace = face(.9, new THREE.MeshStandardMaterial({ color: '#efe1c2', roughness: .85, transparent: true, opacity: 0 }), .024);
  hole = new THREE.Mesh(new THREE.CircleGeometry(1.36, 48), new THREE.MeshStandardMaterial({ color: '#7d3f45', roughness: .8, clippingPlanes: [clipZ] })); hole.rotation.x = -Math.PI / 2; hole.position.set(0, GT + .012, -1.25); scene.add(hole);
  dome = new THREE.Mesh(new THREE.SphereGeometry(1.26, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#b84a5c', roughness: .2, clearcoat: 1 })); dome.position.set(0, GT, -1.2); scene.add(dome);
  swellMat = L.gumMatTop.clone(); swellRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, .62, 20, 64, Math.PI), swellMat); swellRing.rotation.x = -Math.PI / 2; swellRing.position.set(0, GT - .1, -.68); swellRing.castShadow = true; scene.add(swellRing);
  [-1, 1].forEach(q => { const c = new THREE.Mesh(new THREE.SphereGeometry(.62, 32, 24), swellMat); c.position.x = q * 1.75; swellRing.add(c); });   // rounded ends of the swollen gum
  const sm = new THREE.MeshStandardMaterial({ color: '#3d6fb5', roughness: .5 });
  [-.75, 0, .75].forEach(x => { const g = new THREE.Group(); [-.6, .6].forEach(r => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(.05, .9, 6, 8), sm); c.rotation.z = Math.PI / 2; c.rotation.y = r; g.add(c); }); g.position.set(x, GT + .42, -1.1); scene.add(g); stitches.push(g); });

  Object.assign(L.SHOTS, {
    ham: [[0, 8.5, 32], [0, 4.4, 0]], hamC: [[1.2, 8.6, 25], [0, 5.6, -2]], hamW: [[0, 10, 37], [0, 4.6, 0]],
    sock: [[3.2, 2.2, 18.5], [0, -1.4, 0]], sockC: [[2.6, 5.4, 13], [0, .9, 0]],
  });
  L.onReset(() => {
    L.upper.position.y = 60; L.centerTooth.visible = false; [3, 4, 5].forEach(i => L.neighbors[i].visible = false);
    voidFace.visible = hole.visible = clotFace.visible = dome.visible = swellRing.visible = true; rimFace.material.opacity = 0; level.constant = GT + .1;
    dome.position.set(0, GT, -1.2); dome.scale.set(1, .25, .9); dome.rotation.set(0, 0, 0); stitches.forEach(s => s.visible = false);
    [icePack, warmPack, thermo, bowl, straw, ach, ...steam, ...pillows].forEach(o => o.visible = false);
    ham.visible = true; ham.position.set(HX, HY, HZ); ham.rotation.set(0, 0, 0); ham.scale.setScalar(1); head.rotation.set(0, 0, 0);
    buck.visible = true; thermo.rotation.set(0, 0, 0);
  });
}

// hamster face: swell 0..1.2 (right cheek), mood -1 sad .. 1 happy, open 0..1 mouth, red 0..1 cheek colour, shut = closed eyes
function pose(L, t, { swell = 0, mood = 0, open = 0, red = null, shut = false } = {}) {
  const j = 1 + .015 * Math.sin(t * 5);
  cheekR.scale.set((1 + .75 * swell) * j, (.95 + .62 * swell) * j, .9 + .45 * swell); cheekR.position.set(2.15 + .75 * swell, -1.0 - .1 * swell, 1.35 + .1 * swell);
  cheekMat.color.set('#eda75c').lerp(new L.THREE.Color('#f58a86'), red == null ? Math.min(1, swell) * .7 : red);
  mouth.scale.set(.8 + .35 * open, .12 + .95 * open, .5); mouth.position.y = -1.5 - .25 * open;
  brows.forEach(b => { b.rotation.z = Math.PI / 2 + b.userData.s * (mood < 0 ? -.4 * -mood : .2 * mood); b.position.y = 1.55 + .15 * Math.max(0, mood); });
  const blink = shut || (t % 2.7) < .11; lids.forEach(l => { l.visible = blink || mood > .8; l.rotation.z = mood > .8 && !shut ? 0 : Math.PI; l.position.y = mood > .8 && !shut ? .45 : .75; });
  head.children.forEach(c => { if (c.userData.eye) c.visible = !(blink || mood > .8); });
  head.rotation.z += .025 * Math.sin(t * 2.2); ham.position.y += .08 * Math.sin(t * 3);
}
const gumSwell = (L, k) => { swellRing.scale.set(1 + .08 * k, .9, .25 + 1.1 * k); swellMat.color.set('#ee8399').lerp(new L.THREE.Color('#e4566c'), k * .8); };
function puff(t, x, y, z, k, n = 12) { steam.slice(0, n).forEach(s => { const p = (t * .55 + s.userData.d) % 1; s.visible = k > 0; s.position.set(x + s.userData.x * 2.2, y + p * 3, z); s.scale.setScalar(.8 + p * 1.6); s.material.opacity = Math.sin(p * Math.PI) * .7 * k; }); }

export function frame(t, L) {
  const { bs, be, mk, B, seg, ease, eout, ein, back, lerp, clamp, setCam, chip, sparkleAt, warn, halo, cells, inflam } = L;
  if (!head.userData.tagged) { head.userData.tagged = true; head.children.forEach(c => { if (c.isMesh && Math.abs(Math.abs(c.position.x) - 1.35) < .2 && c.position.z > 2.7 && c.geometry.type === 'SphereGeometry') c.userData.eye = true; }); }
  let blur = 0, flash = 0, filter = '';
  const whip = a => (t < a + .35 ? (1 - seg(t, a, a + .35)) * 13 : 0);
  const pulse = f => .5 + .5 * Math.sin(t * f);
  const cellsIn = (t0, t1) => cells.forEach(c => { const u = c.userData, k = ease(seg(t, t0 + u.d, t0 + u.d + 1)); const out = 1 - seg(t, t1, t1 + .3); c.visible = k > 0 && out > 0; c.position.lerpVectors(u.from, u.to, k); c.scale.setScalar(out * (1 + .12 * Math.sin(t * 8 + u.d * 20))); });

  if (t < be(0)) {                          // hook: the cheek balloons like a hamster
    const a = bs(0), sw = mk(0, 'swell', .4), ask = mk(0, 'ask', .75);
    const up = back(seg(t, a, a + .6)); ham.position.y = lerp(-4, HY, up);
    const s = back(seg(t, sw, sw + .9)); gumSwell(L, .2 + .6 * s);
    if (t > sw) { ach.visible = true; ach.material.opacity = .45 * pulse(9) * seg(t, sw, sw + .5); }
    if (t > sw + .5 && t < sw + .8) ham.position.x += Math.sin(t * 60) * .12;
    if (t > ask) head.rotation.z = .14 * Math.sin((t - ask) * 5);
    pose(L, t, { swell: .95 * Math.max(0, s), mood: t > sw ? -1 : 0, open: t > sw && t < ask ? .6 : .1 });
    setCam('hamW', 'hamC', ease(seg(t, a + .2, sw + .6)));
    chip('a1', '🦷 ผ่าฟันคุดเสร็จ', 'dark', 200, t, a + .15, sw - .05);
    chip('a2', '🐹 แก้มบวมเป็นแฮมสเตอร์!', 'yel', 170, t, sw + .1, be(0) - .05, -3);
    chip('a3', 'ผิดปกติไหม?', 'red', 1070, t, ask, be(0) - .05, 2);
  } else if (t < be(1)) {                   // swelling = the repair team; peaks day 2–3, then goes down
    const a = bs(1), rp = mk(1, 'repair', .2), pk = mk(1, 'peak', .55), dy = mk(1, 'day', .65), dn = mk(1, 'down', .85);
    const g = seg(t, rp, rp + 1.5); gumSwell(L, t < pk ? .5 + .5 * g : 1 - .5 * seg(t, dn, be(1)));
    cellsIn(rp - .1, pk + .2); inflam.material.opacity = .25 * g;
    if (t > rp && t < pk) { halo.material.opacity = .3 * pulse(6); halo.position.set(0, -2, 1); halo.scale.set(8, 10, 1); }
    const s = t < dn ? lerp(.7, 1.1, ease(seg(t, pk + .3, dy + .9))) : lerp(1.1, .6, ease(seg(t, dn, be(1) - .1)));
    pose(L, t, { swell: s, mood: t > dn ? .3 : -.3 });
    ham.visible = t < rp || t > pk;
    blur = Math.max(whip(a), t > rp ? whip(rp) : 0, t > pk ? whip(pk) : 0);
    if (t < pk) setCam('hamC', 'sock', t < rp ? 0 : .75 + .25 * ease(seg(t, rp, rp + .8))); else setCam('hamW', 'ham', ease(seg(t, pk, be(1))));
    chip('b1', '🛠 บวม = ร่างกายซ่อมแผล', 'green', 200, t, rp, pk - .05);
    if (t > pk) { const n = t < dy ? 1 : Math.min(3, 1 + Math.floor((t - dy + .35) / .45)); L.calendar('หลังผ่า วันที่', t > dy + .7 ? '2–3' : n, back(seg(t, pk, pk + .35))); }
    chip('b2', '⬆ บวมสุดช่วงนี้', 'red', 1070, t, dy + .3, dn - .05, -3);
    chip('b3', '⬇ แล้วค่อยๆ ยุบ', 'green', 1070, t, dn, be(1) - .05);
  } else if (t < be(2)) {                   // cold pack
    const a = bs(2), ic = mk(2, 'ice', .1), mi = mk(2, 'min', .4), da = mk(2, 'days', .7);
    const k = eout(seg(t, ic, ic + .5)), s = lerp(.85, .6, seg(t, ic + .6, be(2))); gumSwell(L, s);
    icePack.visible = true; icePack.position.set(lerp(13, 2.15 + .75 * s + 1.45 * (1 + .75 * s) * .86 - .25, k), lerp(2, -1.0, k), 2.3); icePack.rotation.set(0, -.25, -.08);
    paws[1].position.set(lerp(2.3, 3.6, k), lerp(-4, -3.1, k), 3.2);
    if (t > ic + .45) sparkleAt(HX + 5, HY - 1, -2, seg(t, ic + .45, ic + 1.2), 2.6);
    pose(L, t, { swell: s, mood: t > ic + .5 ? .95 : -.3, red: lerp(.6, .1, seg(t, ic + .5, be(2))) });
    blur = whip(a); setCam('ham', 'hamC', ease(seg(t, a, ic + .8)) * .55);
    chip('c1', '🧊 ประคบเย็นที่แก้ม', '', 150, t, ic, be(2) - .05);
    chip('c2', '⏱ ครั้งละ 20 นาที แล้วพัก', 'dark', 265, t, mi, be(2) - .05);
    chip('c3', 'ช่วง 1–2 วันแรก', 'yel', 1070, t, da, be(2) - .05, -2);
  } else if (t < be(3)) {                   // lying flat -> more swollen; pillows -> head raised
    const a = bs(3), li = mk(3, 'lie', .1), u = mk(3, 'up', .3), pi = mk(3, 'pillow', .55), le = mk(3, 'less', .85);
    paws.forEach((p, i) => p.position.set(i ? 2.3 : -2.3, -4, 2.6));
    const lie = ease(seg(t, li, li + .5)), n = clamp((t - pi) / .25, 0, 3);
    const raise = eout(seg(t, pi, pi + .9));
    ham.rotation.z = -lerp(0, lerp(1.45, .75, raise), lie); ham.position.x = lerp(HX, lerp(-.9, -1.2, raise), lie); ham.position.y = lerp(HY, lerp(5.6, 8.4, raise), lie);
    pillows.forEach((p, i) => { const k = i === 0 ? lie : eout(seg(t, pi + (i - 1) * .3, pi + .4 + (i - 1) * .3)); p.visible = k > 0; p.position.set(lerp(14, 3.0 - i * .2, k), 1.9 + i * 1.5, -4.6); p.rotation.z = .04 * (i % 2 ? 1 : -1); });
    const s = t < pi ? lerp(.6, 1.1, ease(seg(t, u, u + .7))) : lerp(1.1, .55, ease(seg(t, pi + .6, be(3)))); gumSwell(L, s);
    pose(L, t, { swell: s, mood: t > u && t < pi ? -1 : .2, shut: t < u || t > pi + .9 });
    filter = `brightness(${lerp(1, .78, lie)}) saturate(.95)`;
    blur = whip(a); setCam('ham', 'hamW', .4);
    chip('d1', '🌙 นอนราบ', 'dark', 170, t, li, pi - .05);
    chip('d2', '⬆ อาจบวมขึ้น', 'red', 290, t, u, pi - .05, -3);
    chip('d3', '🛏 หนุนหมอนให้สูง', 'green', 170, t, pi, be(3) - .05);
    chip('d4', '⬇ ช่วยลดบวม', 'yel', 290, t, le, be(3) - .05);
  } else if (t < be(4)) {                   // can't open wide -> soft food, chew on the other side
    const a = bs(4), op = mk(4, 'open', .25), ea = mk(4, 'eat', .5), so = mk(4, 'soft', .7), sd = mk(4, 'side', .85);
    const s = .55; gumSwell(L, s);
    const k = back(seg(t, ea, ea + .5)); bowl.visible = t > ea; bowl.position.set(lerp(-9, -3.1, clamp(k, 0, 1.1)), 5.0, 2.2); bowl.scale.setScalar(.95); puff(t, -3.1, 6.6, 2.6, seg(t, ea + .4, ea + .8));
    spoon.rotation.z = -.6 + .15 * Math.sin(t * 5);
    const chew = t > ea + .6 ? .15 + .15 * Math.abs(Math.sin(t * 8)) : t > op ? .28 * Math.abs(Math.sin((t - op) * 6)) : .05;
    if (t > op && t < ea) { ach.visible = true; ach.material.opacity = .55 * pulse(12); }
    if (t > sd) { cheekL.scale.setScalar(1 + .12 * Math.abs(Math.sin(t * 8))); } else cheekL.scale.set(1, .95, .9);
    pose(L, t, { swell: s, mood: t > ea + .4 ? .95 : -1, open: chew });
    blur = whip(a); setCam('ham', 'hamC', ease(seg(t, a, op + .4)) * (1 - .6 * ease(seg(t, ea - .2, ea + .5))));
    chip('e1', '😖 อ้าปากไม่ค่อยขึ้น', 'red', 170, t, op, ea - .05, -2);
    chip('e2', '🥣 กินของนิ่มๆ', 'green', 150, t, ea, be(4) - .05);
    chip('e3', 'โจ๊ก • ไข่ตุ๋น', '', 265, t, so, be(4) - .05);
    chip('e4', 'เคี้ยวอีกข้าง', 'yel', 1070, t, sd, be(4) - .05, -2);
  } else if (t < be(5)) {                   // no straws: suction may dislodge the clot -> dry socket
    const a = bs(5), st = mk(5, 'straw', .1), su = mk(5, 'suck', .3), pa = mk(5, 'pain', .6), te = mk(5, 'term', .8);
    cheekL.scale.set(1, .95, .9); gumSwell(L, .4); ham.visible = t < a + .2; pose(L, t, { swell: .5 });
    const k = eout(seg(t, a + .05, st + .35)), pull = seg(t, su + .1, pa - .1), gone = ein(pull);
    straw.visible = true; straw.position.set(0, lerp(18, GT + 6.9, k) + 13 * ein(seg(t, pa, pa + .6)), -1.2); straw.rotation.y = t * .3;
    dome.position.y = GT + 4.2 * gone; dome.scale.set(1 - .55 * pull, .25 + 1.0 * Math.sin(pull * Math.PI) * .9, .9 - .45 * pull); dome.visible = pull < .98;
    level.constant = lerp(GT + .1, -5.6, ease(seg(t, su + .5, pa + .1))); rimFace.material.opacity = .95 * seg(t, pa - .2, pa + .3);
    if (t > pa) { warn.position.set(0, -.6, 2); warn.scale.set(1.1, 1.5, 1); warn.material.opacity = .75 * pulse(12); flash = .25 * Math.exp(-(t - pa) * 8); }
    blur = whip(a); setCam('sockC', 'sock', ease(seg(t, su + .3, pa + .4)), t > pa && t < pa + .35 ? .12 : 0, t);
    chip('f1', '✕ อย่าดูดหลอด!', 'red', 190, t, st, be(5) - .05, -3);
    chip('f2', '⬆ แรงดูด ดึงลิ่มเลือดหลุด', 'dark', 320, t, su, te - .05);
    chip('f3', 'เบ้าฟันแห้ง (Dry socket)', 'yel', 320, t, te, be(5) - .05);
  } else if (t < be(6)) {                   // after two days: warm pack + gentle jaw exercise
    const a = bs(6), wa = mk(6, 'warm', .25), jw = mk(6, 'jaw', .5), ez = mk(6, 'ease', .8);
    const s = lerp(.55, .2, ease(seg(t, wa + .4, be(6)))), k = eout(seg(t, wa, wa + .5)); gumSwell(L, s);
    const off = ease(seg(t, jw + .3, jw + .8)); warmPack.visible = t > wa - .05 && off < 1;
    warmPack.position.set(lerp(13, 2.15 + .75 * s + 1.45 * (1 + .75 * s) * .86 - .25, k) + off * 9, lerp(2, -1, k), 2.3); warmPack.rotation.set(0, -.25, -.08);
    puff(t, HX + 5, HY - .2, -2, k * (1 - off));
    const o = t > jw ? .5 - .5 * Math.cos((t - jw) * 3.6) : .1;
    pose(L, t, { swell: s, mood: t > ez ? .95 : .3, open: o, red: .35 * s });
    blur = whip(a); setCam('ham', 'hamC', ease(seg(t, jw - .2, jw + .7)) * .6);
    L.calendar('หลังผ่า วันที่', 3, t > wa ? Math.max(.0001, 1 - seg(t, wa - .05, wa + .2)) : back(seg(t, a + .1, a + .45)));
    chip('g1', '♨ เปลี่ยนเป็นประคบอุ่น', 'yel', 150, t, wa + .15, be(6) - .05);
    chip('g2', '😮 ค่อยๆ ฝึกอ้าปาก', 'dark', 265, t, jw, be(6) - .05);
    chip('g3', '✔ ขากรรไกรหายตึง', 'green', 1070, t, ez, be(6) - .05, -2);
  } else if (t < be(7)) {                   // warning signs after day 3
    const a = bs(7), d3 = mk(7, 'day3', .1), wo = mk(7, 'worse', .25), fe = mk(7, 'fever', .4), pu = mk(7, 'pus', .5), ac = mk(7, 'ache', .6), go = mk(7, 'go', .8);
    const s = lerp(.35, 1.25, ease(seg(t, wo, wo + .7))); gumSwell(L, Math.min(1, s)); inflam.material.opacity = .4 * seg(t, wo, fe);
    ach.visible = t > wo; ach.material.opacity = .6 * pulse(10);
    const k = back(seg(t, fe, fe + .4)); thermo.visible = t > fe; thermo.position.set(-5.3, 7, -1); thermo.rotation.z = .12 * Math.sin(t * 4); thermo.scale.setScalar(Math.max(.01, k)); mercury.scale.y = lerp(.6, 4.1, eout(seg(t, fe + .1, fe + 1)));
    if (t > go) head.rotation.y = .2 * Math.sin((t - go) * 6);
    pose(L, t, { swell: s, mood: t > wo ? -1 : .2, open: t > wo ? .25 : 0, red: seg(t, wo, wo + .7) });
    filter = `saturate(${lerp(1, .9, seg(t, wo, wo + .5))})`;
    blur = whip(a); setCam('ham', 'ham', 0, t > wo && t < wo + .4 ? .1 : 0, t);
    chip('h1', '📅 เลยวันที่ 3 แล้วยัง...', 'dark', 150, t, d3, go - .05);
    chip('h2', '⚠ ยิ่งบวม', 'red', 265, t, wo, go - .05, -2);
    chip('h3', '🌡 มีไข้ / มีหนอง', 'red', 1070, t, fe, go - .05, 2);
    chip('h4', '⚡ ปวดไม่ดีขึ้น', 'red', 1190, t, ac, go - .05, -2);
    chip('h5', '🏥 รีบกลับไปหาคุณหมอ!', 'green', 190, t, go, be(7) - .05, -2);
  } else if (t < be(8)) {                   // myth: swelling = infection?
    const a = bs(8), my = mk(8, 'myth', .25), no = mk(8, 'no', .5), tr = mk(8, 'true', .75);
    const s = .6 - .25 * seg(t, tr, be(8)); gumSwell(L, s);
    if (t < no) { L.germsArrive(t, a - .2); L.germs.forEach(g => { g.position.x = g.position.x * 1.1 + 1.9; g.position.y += 4.8; }); }
    else L.germs.forEach((g, j) => { const k = 1 - eout(seg(t, no + (j % 8) * .03, no + .3 + (j % 8) * .03)); g.visible = k > 0; g.position.set(g.userData.to.x * 1.1 + 1.9, g.userData.to.y + 4.8, g.userData.to.z); g.scale.setScalar(k); });
    if (t > no && t < tr) head.rotation.y = .35 * Math.sin((t - no) * 10);
    if (t > tr) sparkleAt(HX + 3, HY - 1, -1, seg(t, tr, tr + .8), 3);
    pose(L, t, { swell: s, mood: t > no ? .6 : -.8, red: t > no ? .25 : .6 });
    blur = whip(a); setCam('hamW', 'ham', ease(seg(t, a, be(8))));
    chip('i1', 'บวม = ติดเชื้อ?', 'dark', 200, t, my, no - .05);
    chip('i2', '✕ ไม่เสมอไปนะ!', 'red', 200, t, no, tr - .05, -4);
    chip('i3', '✔ บวมช่วงแรก = ปกติ', 'green', 200, t, tr, be(8) - .05);
  } else {                                  // payoff (and under the end card)
    const a = bs(9), dn = mk(9, 'down', .4); const s = lerp(.35, 0, ease(seg(t, a, dn + .3))); gumSwell(L, 0);
    L.confetti(t, a); if (t < be(9)) { sparkleAt(HX, HY, -1, seg(t, a, a + .9), 5); chip('j1', '🎉 แก้มยุบ ยิ้มได้!', 'green', 200, t, dn, be(9) - .05, -2); }
    dome.visible = false; level.constant = lerp(GT + .1, -5.6, 0); clotMat.color.set('#ecd2a4'); hole.visible = voidFace.visible = clotFace.visible = false; blur = whip(a);
    ham.position.y += .9 * Math.abs(Math.sin((t - a) * 5)) * (1 - seg(t, be(9) - .3, be(9)));
    pose(L, t, { swell: s, mood: 1, open: .5, red: 0 });
    halo.material.opacity = .3; halo.position.set(0, 8, -9); halo.scale.set(22, 18, 1);
    setCam('hamC', 'hamW', ease(seg(t, a, be(9))));
  }
  if (t < bs(9)) clotMat.color.set('#c9596a');
  return { blur, flash, filter };
}

// cover: the hamster with one huge cheek and the socket in front
export function cover(t, L) {
  const { cam, halo, lerp, clamp } = L;
  gumSwell(L, .9); ach.visible = true; ach.material.opacity = .3 + .2 * Math.sin(t * 8);
  frameTag(); ham.position.y = 7.2; pose(L, t, { swell: 1.15, mood: -1, open: .35 });
  halo.material.opacity = .35; halo.position.set(0, 9, -9); halo.scale.set(22, 18, 1);
  const k = clamp(t / 2); cam.position.set(0, 9.4, lerp(30, 28.5, k)); cam.lookAt(0, 8.6, 0);
  return [{ text: 'แก้มบวม!', at: [HX + 3.6, 4.6, -2], dx: -40, dy: 70 }];
}
function frameTag() { if (!head.userData.tagged) { head.userData.tagged = true; head.children.forEach(c => { if (c.isMesh && Math.abs(Math.abs(c.position.x) - 1.35) < .2 && c.position.z > 2.7 && c.geometry.type === 'SphereGeometry') c.userData.eye = true; }); } }
