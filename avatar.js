// Majd's avatar: breathing, looking around, nodding, blinking, smiling and lip movement.
// The model has separate Head and Polo parts and face shapes: open, wide, round, smile, teeth, press, brow, Blink. The voice timing comes from voice.js.
import * as THREE from 'three';
import { VOICE } from './voice.js';
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const SIZE = 1.6, PIVOT = new THREE.Vector3(0, -1.0, -.12); // the head turns around the neck

export class Avatar {
  constructor(gltf) {
    this.root = new THREE.Group(); this.root.add(gltf.scene); gltf.scene.scale.setScalar(SIZE); gltf.scene.position.y = 1.90 - .124 * SIZE; this.b = {}; this.faces = [];
    gltf.scene.traverse(o => {
      this.b[o.name] = o; if (!o.isMesh) return; const inside = /Mouth|Teeth|Tongue/.test(o.name); o.frustumCulled = false;
      o.castShadow = !inside && !/Eyelids/.test(o.name); o.receiveShadow = !inside && !/Skin|Eyelids|Auricles/.test(o.name);
      if (/Skin|Eyelids|Auricles/.test(o.name)) { o.material.envMapIntensity = .45; o.material.roughness = 1; } if (/Eyelids/.test(o.name)) o.material.color.setScalar(1.3); if (/Teeth/.test(o.name)) o.material.color.setScalar(.82);
      if (o.morphTargetDictionary) this.faces.push(o);
    });
    this.head = this.b.Head; this.polo = this.b.Polo; this.h0 = this.head.position.clone(); this.p0 = this.polo.rotation.y; this.w = {}; this.g = {};
    this.look = { x: 0, y: 0 }; this.at = { x: 0, y: 0 }; this.turn = 0; this.t = 0; this.blink = 2; this.nod = 0; this.hello = 0; this.tilt = 0; this.tiltTo = 0; this.nextMove = 0; this.mood = .6; this.talking = false; this.mouth = '_'; this.loud = 0;
  }
  greet() { this.hello = 1; }  // a friendly nod with a big smile
  gesture() { this.nod = 1; }
  update(dt) {
    dt = Math.min(dt, .1); const t = this.t += dt, g = this.g, w = this.w, k = (n, v, s = 20) => g[n] = damp(g[n] || 0, v, s, dt);
    if (this.talking && t > this.nextMove) { this.tiltTo = (Math.random() - .5) * .16; this.nod = .5 + Math.random() * .5; this.nextMove = t + 1.2 + Math.random() * 1.6; } if (!this.talking) this.tiltTo = Math.sin(t * .4) * .025;
    this.nod = damp(this.nod, 0, 3.2, dt); this.hello = Math.max(0, this.hello - dt / 2.4); this.tilt = damp(this.tilt, this.tiltTo, 3, dt); this.look.x = damp(this.look.x, this.at.x, 4, dt); this.look.y = damp(this.look.y, this.at.y, 4, dt);
    const { x, y } = this.look, on = this.talking ? 1 : 0, hi = Math.sin(this.hello * Math.PI) * Math.sin(this.hello * Math.PI * 4) * .13;
    const rx = Math.max(-.16, Math.min(.2, y * .3)) + Math.sin(t * 1.9) * .016 * on + Math.sin(this.nod * 3.1) * .055 + hi + Math.sin(t * 1.5) * .006, ry = Math.max(-.42, Math.min(.42, x * .5)) + Math.sin(t * .9) * (.018 + .03 * on);
    this.head.rotation.set(rx, ry, this.tilt); this.head.position.copy(PIVOT).applyEuler(this.head.rotation).negate().add(PIVOT).add(this.h0);
    const br = Math.sin(t * 1.5); this.head.position.y += br * .012; this.polo.scale.set(1 + br * .004, 1 + br * .003, 1 + br * .012); this.polo.rotation.set(0, this.p0 + x * .05 + Math.sin(t * .7) * .012, this.tilt * .10);
    this.heading = damp(this.heading ?? this.turn, this.turn, 4, dt); this.root.rotation.y = this.heading; this.root.rotation.z = Math.sin(t * .55) * .004;
    this.blink -= dt; if (this.blink < -.18) this.blink = 1.8 + Math.random() * 3.4;
    const m = SHAPE[this.mouth] || SHAPE._, L = on ? .35 + .65 * this.loud : 0, smile = Math.min(1, (on ? this.mood * .45 : this.mood) + this.hello * .5);
    k('open', (m.open || 0) * L, 24); k('wide', (m.wide || 0) * on); k('round', (m.round || 0) * on); k('teeth', (m.teeth || 0) * on); k('press', (m.press || 0) * on); k('smile', smile, 5); k('brow', (on ? .12 + .3 * Math.max(0, Math.sin(t * 1.7)) : .04) + this.nod * .3 + this.hello * .5, 7);
    w.open = g.open * .82; w.wide = g.wide * .7; w.round = g.round * .75; w.teeth = g.teeth * .6; w.press = g.press * .8; w.smile = g.smile; w.brow = g.brow; w.Blink = this.blink < 0 ? Math.sin(-this.blink / .18 * Math.PI) : 0;
    for (const o of this.faces) for (const n in w) { const i = o.morphTargetDictionary[n]; if (i !== undefined) o.morphTargetInfluences[i] = w[n]; }
  }
}

// ---------- speech ----------
const SHAPE = { a: { open: .8, wide: .15 }, e: { open: .45, wide: .4 }, i: { open: .24, wide: .8, teeth: .3 }, o: { open: .55, round: .7 }, u: { open: .24, round: 1 }, m: { press: 1 }, f: { open: .05, teeth: .9 }, s: { open: .14, wide: .35, teeth: .7 }, r: { open: .22, round: .45 }, k: { open: .3 }, _: {} };
const KIND = {}; for (const [k, s] of Object.entries({ a: 'ɑaæʌɐ', e: 'ɛeəɚɜ', i: 'iɪᵻ', o: 'ɔo', u: 'uʊw', m: 'mbp', f: 'fv', s: 'szʃʒtdnlðθɾ', r: 'ɹ', k: 'kɡhŋj' })) for (const c of s) KIND[c] = k;
function track(line) { let t = 0; const T = []; for (const c of line.p) { const k = KIND[c]; if (k) { T.push([t, k]); t += 'aeiou'.includes(k) ? 1.35 : .8; } else if (c === 'ː') t += .8; else if (c === ' ') t += .15; else if (/[,.!?;:]/.test(c)) { T.push([t, '_']); t += 2.6; } } return { T, len: t }; }
export class Speaker {
  constructor() { this.audio = new Audio(); this.audio.preload = 'auto'; this.run = 0; this.muted = false; }
  mute(m) { this.muted = this.audio.muted = m; }
  stop() { this.run++; this.now = null; this.audio.pause(); if (this.av) { this.av.talking = false; this.av.mouth = '_'; this.av.gesture('rest'); } }
  // Plays voice/<key>.mp3 and calls onLine(i) as each sentence starts. Resolves true if it reached the end.
  say(key, onLine) {
    this.stop(); const run = this.run, lines = VOICE[key], tr = lines.map(track), end = lines.at(-1).t + lines.at(-1).d, a = this.audio; let cur = -1, silent = 0;
    return new Promise(done => {
      const fall = () => { if (run === this.run && !silent) silent = performance.now(); };
      a.muted = this.muted; a.onerror = fall; a.src = `voice/${key}.mp3`; a.play().catch(fall); if (this.av) this.av.nextMove = this.av.t + .6;
      const step = () => {
        if (run !== this.run) return done(false);
        const t = silent ? (performance.now() - silent) / 1000 : a.currentTime; if (t >= end || (!silent && a.ended)) { this.stop(); return done(true); }
        let i = lines.length - 1; while (i > 0 && t < lines[i].t) i--; if (i !== cur && (t > 0 || silent)) { cur = i; onLine?.(i); if (this.av) this.av.nod = 1; }
        const L = lines[i], u = t - L.t, av = this.av;
        if (av) { av.talking = t > 0 || !!silent; const q = u / L.d * tr[i].len, T = tr[i].T; let j = 0; while (j < T.length - 1 && T[j + 1][0] <= q) j++; av.mouth = u > L.d ? '_' : T[j][1]; av.loud = u > L.d ? 0 : Math.min(1, +(L.e[u * 25 | 0] || 0) / 7); if (av.loud < .12) av.mouth = '_'; }
        requestAnimationFrame(step);
      }; step();
    });
  }
}
