/* Hero: a 3D dancer you can turn, spin and give a new dance */
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import model from './dancer/model.js';
import MOVES from './dancer/moves.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = $('home'), canvas = $('stage'), bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
gl.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, .1, 60);
scene.add(new T.HemisphereLight(0xfff2ea, 0xb0401c, 2.5));
const lamp = (c, i, x, y, z) => { const l = new T.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); };
lamp(0xfff0dc, 2.6, 2.5, 4, 4); lamp(0xff9adf, 5, -4, 2.5, -3); lamp(0xff7a30, 4, 4, 2, -3);

/* ---------- Dancer ---------- */
const gltf = await new GLTFLoader().parseAsync(bytes(model).buffer, '');
const body = gltf.scene, turn = new T.Group(); turn.add(body); scene.add(turn);
const bone = {};
body.traverse(o => {
  if (o.isBone) bone[o.name.replace('mixamorig', '')] = o;
  if (o.isMesh) { o.frustumCulled = false; o.material.metalness = 0; o.material.metalnessMap = null; o.material.roughness = .8; }
});
const mixer = new T.AnimationMixer(body), act = {};
/* relaxed fingers from the samba clip, for the dances that only move the body */
const sambaQ = new Int16Array(bytes(MOVES.samba.q).buffer);
for (const [name, m] of Object.entries(MOVES)) {
  const q = new Int16Array(bytes(m.q).buffer), p = new Float32Array(bytes(m.p).buffer), n = m.bones.length;
  const times = Float32Array.from({ length: m.n }, (_, f) => f / m.fps);
  const tracks = m.bones.map((b, i) => {
    const v = new Float32Array(m.n * 4);
    for (let f = 0; f < m.n; f++) for (let k = 0; k < 4; k++) v[f * 4 + k] = q[(f * n + i) * 4 + k] / 32767;
    return new T.QuaternionKeyframeTrack(`mixamorig${b}.quaternion`, times, v);
  });
  if (name !== 'samba') MOVES.samba.bones.forEach((b, i) => {
    if (!m.bones.includes(b)) tracks.push(new T.QuaternionKeyframeTrack(`mixamorig${b}.quaternion`, [0], [0, 1, 2, 3].map(k => sambaQ[i * 4 + k] / 32767)));
  });
  tracks.push(new T.VectorKeyframeTrack('mixamorigHips.position', times, p));
  act[name] = mixer.clipAction(new T.AnimationClip(name, m.dur, tracks));
}
act.spin.setLoop(T.LoopOnce); act.spin.clampWhenFinished = true;
let dance = 'samba', playing = act.samba, still = calm;
playing.play(); mixer.update(1.9);
function to(a, fade) { if (a === playing) return; a.reset().setEffectiveWeight(1).play(); playing.crossFadeTo(a, fade, false); playing = a; }
const buttons = [...$('moves').querySelectorAll('[data-m]')];
function choose(name) {
  dance = name; still = false; to(act[name], .45);
  buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.m === name));
}
buttons.forEach(b => { b.onclick = () => choose(b.dataset.m); });
function spin() { if (playing === act.spin) return; still = false; to(act.spin, .18); ring(0, 0, 1.5); }
$('spin').onclick = spin;
mixer.addEventListener('finished', () => to(act[dance], .4));

/* ---------- Floor: soft shadow, and a ring wherever a foot lands ---------- */
const dot = document.createElement('canvas'); dot.width = dot.height = 128;
{ const c = dot.getContext('2d'), g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
const flat = (geo, mat) => { const m = new T.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; scene.add(m); return m; };
const shade = flat(new T.PlaneGeometry(1.7, 1.3), new T.MeshBasicMaterial({ map: new T.CanvasTexture(dot), transparent: true, depthWrite: false }));
const rings = Array.from({ length: 10 }, () => { const m = flat(new T.RingGeometry(.93, 1, 48), new T.MeshBasicMaterial({ color: 0xf79be0, transparent: true, opacity: 0, depthWrite: false })); m.userData = { t: 9, s: 1 }; return m; });
let nextRing = 0;
function ring(x, z, s) { const r = rings[nextRing++ % rings.length]; r.position.set(x, .004, z); r.userData = { t: 0, s }; }
const step = { LeftToeBase: false, RightToeBase: false }, at = new T.Vector3();

/* ---------- Silk ribbon held in her hand ---------- */
const N = 64, GAP = .042, rope = Array.from({ length: N }, (_, i) => ({ p: new T.Vector3(-.5 - i * .02, 1.3 - i * .01, .1), o: new T.Vector3(-.5 - i * .02, 1.3 - i * .01, .1) }));
const geo = new T.BufferGeometry(), pos = new Float32Array(N * 6), idx = [];
geo.setAttribute('position', new T.BufferAttribute(pos, 3));
for (let i = 0; i < N - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
geo.setIndex(idx);
const silk = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0xf79be0, emissive: 0x5a1748, side: T.DoubleSide, roughness: .55 })); silk.frustumCulled = false; scene.add(silk);
const wind = new T.Vector3(), d = new T.Vector3(), side = new T.Vector3();
function ribbon(t) {
  bone.RightHandMiddle1.getWorldPosition(rope[0].p);
  for (let i = 1; i < N; i++) {
    const { p, o } = rope[i], x = p.x, y = p.y, z = p.z, k = i / N;
    p.x += (p.x - o.x) * .965 + wind.x * k + Math.sin(t * 2.1 + i * .16) * .0006 - .0005;
    p.y += (p.y - o.y) * .965 + wind.y * k - .0011 + Math.sin(t * 1.7 - i * .2) * .0009;
    p.z += (p.z - o.z) * .965 + Math.cos(t * 1.9 + i * .13) * .0007;
    o.set(x, y, z);
  }
  for (let n = 0; n < 10; n++) for (let i = 1; i < N; i++) {
    const a = rope[i - 1].p, b = rope[i].p; d.subVectors(b, a); const l = d.length() || 1e-5, f = (l - GAP) / l;
    if (i === 1) b.addScaledVector(d, -f); else { a.addScaledVector(d, f * .5); b.addScaledVector(d, -f * .5); }
    if (b.y < .02) b.y = .02;
    b.z = Math.max(-.9, Math.min(.9, b.z));
  }
  wind.multiplyScalar(.9);
}
function weave(t) {
  for (let i = 0; i < N; i++) {
    const a = rope[Math.max(0, i - 1)].p, b = rope[Math.min(N - 1, i + 1)].p, p = rope[i].p, tw = i * .13 - t * .8;
    d.subVectors(b, a).normalize(); side.set(Math.sin(tw) * .5, Math.cos(tw), Math.sin(tw)).addScaledVector(d, -side.dot(d)).normalize().multiplyScalar(.055 * Math.min(1, i / 6 + .15) * Math.min(1, (N - i) / 10));
    pos.set([p.x + side.x, p.y + side.y, p.z + side.z, p.x - side.x, p.y - side.y, p.z - side.z], i * 6);
  }
  geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
}

/* ---------- Framing: she stands just above the dance buttons ---------- */
let W = 0, H = 0, ppm = 1, fx = 0, fy = 0;
function frame() {
  W = hero.clientWidth; H = hero.clientHeight; gl.setSize(W, H, false);
  const h = hero.getBoundingClientRect(), m = $('moves').getBoundingClientRect(), wide = W > 1000;
  const top = wide ? 100 : hero.querySelector('h1').getBoundingClientRect().bottom - h.top - 20;
  fx = m.left - h.left + m.width / 2; fy = m.top - h.top - 34;
  ppm = Math.min((fy - top) / (wide ? 1.86 : 1.72), W / (wide ? 3.1 : 1.75));
  cam.aspect = W / H; cam.position.set(0, 1.15, (H / ppm) / (2 * Math.tan(T.MathUtils.degToRad(12)))); cam.lookAt(0, .9, 0);
  cam.setViewOffset(W, H, W / 2 - fx, H / 2 + .9 * ppm - fy, W, H);
}
new ResizeObserver(frame).observe(hero); frame();

/* ---------- Drag to turn, tap to spin ---------- */
let yaw = 0, speed = 0, held = null, moved = 0, look = 0, tilt = 0, px = 0, py = 0;
const near = e => { const r = canvas.getBoundingClientRect(); return Math.abs(e.clientX - r.left - fx) < ppm * .65 && e.clientY - r.top > fy - ppm * 1.8 && e.clientY - r.top < fy + 30; };
canvas.addEventListener('pointerdown', e => { held = e.pointerId; moved = 0; px = e.clientX; canvas.setPointerCapture(held); canvas.classList.add('held'); });
canvas.addEventListener('pointermove', e => {
  if (held === e.pointerId) { const dx = e.clientX - px; moved += Math.abs(dx); speed = dx * .011; yaw += speed; }
  else canvas.style.cursor = near(e) ? 'grab' : '';
  px = e.clientX;
});
const drop = e => { if (held === null) return; held = null; canvas.classList.remove('held'); if (e.type === 'pointerup' && moved < 6 && near(e)) spin(); };
canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
let lx = 0, ly = 0;
addEventListener('pointermove', e => {
  const r = canvas.getBoundingClientRect();
  if (lx) { wind.x += Math.max(-60, Math.min(60, e.clientX - lx)) * .00007; wind.y -= Math.max(-60, Math.min(60, e.clientY - ly)) * .00007; }
  lx = e.clientX; ly = e.clientY;
  look = Math.max(-1, Math.min(1, (e.clientX - r.left - fx) / (W * .4))); tilt = Math.max(-1, Math.min(1, (e.clientY - r.top - fy + ppm * 1.5) / (H * .5)));
}, { passive: true });

/* ---------- Loop ---------- */
let on = true, last = 0, acc = 0, hy = 0, hx = 0;
new IntersectionObserver(es => { on = es[0].isIntersecting; }).observe(hero);
const e1 = new T.Euler(), q1 = new T.Quaternion(), q2 = new T.Quaternion();
function tick(ms) {
  requestAnimationFrame(tick);
  if (!on) { last = 0; return; }
  const t = ms / 1000, dt = last ? Math.min(.05, t - last) : 0; last = t;
  if (held === null) { yaw += speed; speed *= Math.exp(-dt * 2.6); if (Math.abs(speed) < .004) yaw += (Math.round(yaw / (2 * Math.PI)) * 2 * Math.PI - yaw) * Math.min(1, dt * 1.1); }
  turn.rotation.y = yaw;
  if (!still) mixer.update(dt);
  scene.updateMatrixWorld(true);
  /* her head follows the pointer while she dances on the spot */
  const aim = !still && playing !== act.spin && dance !== 'samba' ? 1 : 0;
  hy += (look * .55 * aim - hy) * .08; hx += (tilt * .3 * aim - hx) * .08;
  bone.Head.parent.getWorldQuaternion(q1); q2.setFromEuler(e1.set(hx, hy, 0)); bone.Head.quaternion.premultiply(q1.clone().invert().multiply(q2).multiply(q1)); bone.Head.updateMatrixWorld(true);
  bone.Hips.getWorldPosition(at); shade.position.set(at.x, .003, at.z);
  if (!still) for (const f in step) { bone[f].getWorldPosition(at); if (at.y > .05) step[f] = true; else if (step[f] && at.y < .03) { step[f] = false; ring(at.x, at.z, .34); } }
  for (const r of rings) { const u = r.userData; u.t += dt; const k = Math.min(1, u.t / .7), s = u.s * (.25 + .75 * (1 - (1 - k) ** 3)); r.scale.setScalar(s); r.material.opacity = .75 * (1 - k); r.visible = k < 1; }
  acc = Math.min(acc + dt, .05); while (acc >= 1 / 60) { ribbon(t); acc -= 1 / 60; }
  weave(t); gl.render(scene, cam);
}
for (let i = 0; i < 90; i++) { if (!calm) mixer.update(1 / 60); scene.updateMatrixWorld(true); ribbon(i / 60); }
requestAnimationFrame(t => { tick(t); hero.classList.add('live'); });
