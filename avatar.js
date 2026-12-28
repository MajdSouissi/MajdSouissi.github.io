// Majd's portrait: his own photo drawn with 68,000 points of light. It breathes, looks around, nods, blinks and moves its lips.
// portrait.bin holds one record of 12 bytes per point: place, depth, how much it moves with the jaw, eye, head, and colour. The voice timing comes from voice.js.
import * as THREE from 'three';
import { VOICE } from './voice.js';
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const PX = .00085, TINT = 0; // size of one photo pixel. TINT: 1 is all green light, 0 is the natural colours of the photo

const VERT = `attribute vec4 a; attribute vec4 rgb; attribute float d; uniform float t, v, px, open, wide, blink, tint, br; uniform vec3 turn; uniform float back, form; varying vec4 c;
float hash(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); }
void main(){
  float show = 1., jaw = a.x, eye = a.y, head = a.z, rnd = a.w; vec3 p = vec3(position.xy, d*PX/.6);
  float side = (p.x-MOUTHX)/(54.*PX), near = exp(-side*side*.9)*smoothstep(.0,.25,abs(jaw));
  p.y -= jaw*open*30.*PX; p.x += (p.x-MOUTHX)*near*wide*.16;
  vec3 n = vec3(CX, NECKY, 0.); vec3 q = p-n; float cy = cos(turn.y), sy = sin(turn.y), cx = cos(turn.x), sx = sin(turn.x), cz = cos(turn.z), sz = sin(turn.z);
  q = vec3(cy*q.x+sy*q.z, q.y, -sy*q.x+cy*q.z); q = vec3(q.x, cx*q.y-sx*q.z, sx*q.y+cx*q.z); q = vec3(cz*q.x-sz*q.y, sz*q.x+cz*q.y, q.z); p = mix(p, q+n, head); p.y += br*.0035;
  vec3 k = rgb.rgb; float L = dot(k, vec3(.3,.59,.11)); k = mix(k, vec3(.36,.24,.19), eye*blink); L = mix(L, .25, eye*blink);
  float body = 1.-head, low = smoothstep(.98,1.30,p.y), loose = step(.9965,rnd);
  float lit = pow(clamp((L-.03)/.92,0.,1.), .80)*mix(1.,.46,body)*(1.+.12*smoothstep(.97,1.,sin(p.y*7.-t*.9)));
  vec3 g = mix(vec3(.02,.26,.22), vec3(.36,.95,.67), smoothstep(.04,.62,lit)); g = mix(g, vec3(.92,1.,.97), smoothstep(.66,1.12,lit));
  c = vec4(mix(pow(k,vec3(.84))*mix(.98,.56,body)+.02, g, tint), clamp(.20+1.1*lit,0.,1.)*low*(.88+.12*sin(t*2.+rnd*40.)));
  if (form < 1.) { // the opening: a drifting cloud of points that flows together, head and shoulders together, and the eyes last
    float h1 = hash(position.xy), h2 = hash(position.yx+3.7), h3 = hash(position.xy*1.7+9.1); vec2 mid = vec2(CX, NECKY+.18);
    float late = .46*(1.-smoothstep(.03,.24,length((p.xy-mid)*vec2(1.,.85))))+.54*h1, e = clamp((form-.10-late*.42)/.48,0.,1.); e = e*e*e*(e*(6.*e-15.)+10.);
    float A = h1*6.2832+t*(.10+.16*h2), Z = 2.*h2-1., R = .30+.62*sqrt(h3); vec3 s = vec3(mid.x+cos(A)*sqrt(1.-Z*Z*.55)*R*1.05, mid.y-.10+Z*R*.82, sin(A)*R*.7);
    s += .035*vec3(sin(t*.9+h3*40.), cos(t*.8+h1*40.), 0.);
    vec3 w = mix(s, p, e)-vec3(mid,0.); float tw = (1.-e)*e*2.4; w.xy = mat2(cos(tw),sin(tw),-sin(tw),cos(tw))*w.xy; p = w+vec3(mid,0.);
    vec3 dust = mix(vec3(.05,.42,.34), vec3(.42,1.,.74), h3*h3); float near2 = smoothstep(.72,1.,e);
    c = vec4(mix(dust, c.rgb, near2), mix(.20+.80*h2*h2, c.a, near2)*smoothstep(0.,.07,form)); body *= e; lit = mix(.45+.5*h3,lit,e); show = near2;
  }
  p.xy += loose*vec2(sin(rnd*9e3+t*.5), cos(rnd*7e3+t*.4))*(.012+.05*v); p.z += loose*.05;
  vec4 m = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*m; gl_PointSize = px*(1.25+.55*fract(rnd*57.)+.75*lit+body*.5); if (back > .5) { gl_PointSize = px*13.; gl_Position.z += .02*gl_Position.w; c = vec4(.031,.047,.055, smoothstep(1.02,1.22,p.y)*show); } }`;
const FRAG = `varying vec4 c; void main(){ float d = length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor = vec4(c.rgb, c.a*smoothstep(.5,.22,d)); }`;

export class Avatar {
  constructor(buffer) {
    const V = new DataView(buffer), n = V.byteLength / 12, pos = new Float32Array(n * 3), d = new Float32Array(n), a = new Float32Array(n * 4), rgb = new Uint8Array(n * 4), X = x => (x - 600) * PX, Y = y => 1.93 - (y - 55) * PX;
    for (let i = 0; i < n; i++) { const o = i * 12, B = k => V.getUint8(o + k); pos.set([X(V.getUint16(o, true) / 40), Y(V.getUint16(o + 2, true) / 40), 0], i * 3); d[i] = V.getInt8(o + 4); a.set([V.getInt8(o + 5) / 120, B(6) / 255, B(7) / 255, B(11) / 255], i * 4); rgb.set([B(8), B(9), B(10), 255], i * 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('d', new THREE.BufferAttribute(d, 1)); g.setAttribute('a', new THREE.BufferAttribute(a, 4)); g.setAttribute('rgb', new THREE.BufferAttribute(rgb, 4, true));
    this.holo = {}; for (const [k, v] of Object.entries({ t: 0, v: 0, px: 1, open: 0, wide: 0, blink: 0, tint: TINT, br: 0, form: 1, turn: new THREE.Vector3() })) this.holo[k] = { value: v };
    const f = x => x.toFixed(6), dots = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...this.holo, back: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG, defines: { PX: f(PX), CX: f(X(645)), NECKY: f(Y(620)), MOUTHX: f(X(652.7)) } })); dots.frustumCulled = false; dots.renderOrder = 2;
    const few = g.clone(); few.setDrawRange(0, n / 5 | 0); const shade = new THREE.Points(few, dots.material.clone()); shade.material.uniforms = { ...this.holo, back: { value: 1 } }; shade.frustumCulled = false; shade.renderOrder = 1; // a dark shape behind him, so that the background points don't show through
    this.root = new THREE.Group(); this.root.add(shade, dots); this.g = {}; this.look = { x: 0, y: 0 }; this.at = { x: 0, y: 0 }; this.turn = 0; this.t = 0; this.blink = 2; this.nod = 0; this.hello = 0; this.tilt = 0; this.tiltTo = 0; this.nextMove = 0; this.mood = .6; this.talking = false; this.mouth = '_'; this.loud = 0;
  }
  // Opens as a cloud of points that gathers into his portrait, in this many seconds. Then he nods, if asked to.
  reveal(seconds, nod) { this.opening = { at: 0, seconds, nod }; this.holo.form.value = 0; }
  greet() { this.hello = 1; }  // a friendly nod
  gesture() { this.nod = 1; }
  update(dt) {
    dt = Math.min(dt, .1); const t = this.t += dt, g = this.g, h = this.holo, on = this.talking ? 1 : 0, k = (n, v, s) => g[n] = damp(g[n] || 0, v, s, dt);
    if (this.talking && t > this.nextMove) { this.tiltTo = (Math.random() - .5) * .09; this.nod = .5 + Math.random() * .5; this.nextMove = t + 1.2 + Math.random() * 1.6; } if (!this.talking) this.tiltTo = Math.sin(t * .4) * .012;
    this.nod = damp(this.nod, 0, 3.2, dt); this.hello = Math.max(0, this.hello - dt / 2.4); this.tilt = damp(this.tilt, this.tiltTo, 3, dt); this.look.x = damp(this.look.x, this.at.x, 4, dt); this.look.y = damp(this.look.y, this.at.y, 4, dt); this.heading = damp(this.heading ?? this.turn, this.turn, 4, dt);
    const o = this.opening; if (o) { o.at += dt / o.seconds * (on ? 3 : 1); h.form.value = Math.min(1, o.at); if (o.at >= 1) { this.opening = null; if (o.nod) this.greet(); } }
    const hi = Math.sin(this.hello * Math.PI) * Math.sin(this.hello * Math.PI * 4) * .07;
    h.turn.value.set(Math.max(-.09, Math.min(.11, this.look.y * .2)) + Math.sin(this.nod * 3.1) * .04 + hi + Math.sin(t * 1.9) * .010 * on, Math.max(-.26, Math.min(.26, this.look.x * .34 + this.heading * .3)) + Math.sin(t * .9) * (.018 + .02 * on), this.tilt);
    this.blink -= dt; if (this.blink < -.18) this.blink = 1.8 + Math.random() * 3.4;
    const m = SHAPE[this.mouth] || SHAPE._, L = on ? .35 + .65 * this.loud : 0; h.open.value = k('open', (m.open || 0) * L, 24); h.wide.value = k('wide', ((m.wide || 0) - (m.round || 0) * .9) * on, 18);
    h.blink.value = this.blink < 0 ? Math.sin(-this.blink / .18 * Math.PI) : 0; h.br.value = Math.sin(t * 1.5); h.t.value = t; this.root.rotation.y = this.heading * .35 + this.look.x * .05;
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
