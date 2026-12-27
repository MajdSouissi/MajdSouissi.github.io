import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Avatar, Speaker } from './avatar.js';
import { SITE, ABOUT, WORK, PROJECTS, SCHOOL, CLUBS, SKILLS, CERTS, CONTACT } from './content.js';
import { TESTS, FIELDS, INVOICES, VOL } from './results.js';

const $ = id => document.getElementById(id), body = document.body, all = q => [...document.querySelectorAll(q)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const MODEL_BYTES = 1681676; // for the loading bar
const speaker = new Speaker(); let avatar, cloud, view = 'home', tour = false;
const mail = 'majdsouissi625@gmail.com', git = 'https://github.com/MajdSouissi', inn = 'https://www.linkedin.com/in/majd-souissi';

// ---------- the portfolio, written from content.js ----------
const lines = (key, say, cls = '') => `<div class="say ${cls}" data-say="${key}"><p>${say.map(s => `<span>${s}</span>`).join(' ')}</p></div>`, hear = key => `<button class="hear" data-key="${key}">Listen</button>`;
const ITEMS = [...WORK, ...PROJECTS], page = id => (self !== top ? SITE : '') + '#' + id; // each project opens in its own browser tab
const list = (key, L) => `<div data-say="${key}" class="items">${L.map(p => `<article><div><h3>${p.title ? `${p.title}, ${p.place}` : p.name}</h3>${p.when ? `<time>${p.when}</time>` : ''}</div><div class="say"><p><span>${p.line}</span></p></div><a class="more" href="${page(p.id)}" target="_blank" rel="noopener" aria-label="See more about ${p.name}, opens in a new tab">See more</a></article>`).join('')}</div>${hear(key)}`;
const rows = r => `<ul class="rows">${r}</ul>`;
const SECTIONS = [
  ['about', 'About', 'About me', lines('about', ABOUT.say, 'lead big') + hear('about')],
  ['experience', 'Experience', 'Experience', list('experience', WORK)],
  ['projects', 'Projects', 'Projects', list('projects', PROJECTS)],
  ['education', 'Education', 'Education', rows(SCHOOL.rows.map(([y, d, s]) => `<li><span>${y}</span><div><b>${d}</b><p>${s}</p></div></li>`).join('')) + lines('education', SCHOOL.say) + hear('education')],
  ['skills', 'Skills', 'Skills', rows(SKILLS.rows.map(([n, l]) => `<li><span>${n}</span><div>${l}</div></li>`).join('')) + lines('skills', SKILLS.say) + hear('skills')],
  ['certifications', 'Certifications', 'Certifications', rows(CERTS.rows.map(([n, l]) => `<li><span>${n}</span><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></li>`).join('')) + `<div class="paper"><h3>${CERTS.paper[0]}</h3><p>${CERTS.paper[1]}</p></div>` + lines('certifications', CERTS.say) + hear('certifications')],
  ['activities', 'Activities', 'Extracurricular activities', CLUBS.map((c, n) => `<article class="club"><h3>${c.name}</h3><p>${c.text}</p><div class="strip">${c.album.slice(0, 4).map(([f, w, h, t, still], i) => { const more = i === 3 && c.album.length > 4 ? c.album.length - 3 : 0; return `<button data-c="${n}" data-i="${i}" class="${still ? 'film' : ''}" aria-label="${more ? `See ${more} more` : `Open: ${t}`}"><img src="${still || f}" alt="" loading="lazy">${more ? `<b>+${more}</b>` : ''}</button>`; }).join('')}</div></article>`).join('')],
  ['contact', 'Contact', "Let's talk", lines('contact', CONTACT.say, 'lead') + hear('contact') + `<a class="mail" href="mailto:${mail}">${mail}</a><ul><li><button class="ln" id="copy">Copy email</button></li><li><a class="ln" href="${inn}">LinkedIn</a></li><li><a class="ln" href="${git}">GitHub</a></li></ul>`]
];
$('menu').innerHTML = SECTIONS.map(s => `<a href="#${s[0]}">${s[1]}</a>`).join('');
$('work').innerHTML = SECTIONS.map(s => `<section id="${s[0]}"><h2>${s[2]}</h2>${s[3]}</section>`).join('');
const ORDER = all('#work .hear').map(b => b.dataset.key);

// ---------- one page per project ----------
const DEMO = {
  tests: () => `<h2>The real test run</h2><p class="note">Recorded results from the repository. Each square is one of the 34 tests the agent wrote. Pick one.</p><div class="box"><div class="tests">${TESTS.map(([n, o], i) => `<button class="${o}" data-t="${i}" aria-label="${n}, ${o}"></button>`).join('')}</div><div class="key"><span><i style="background:#2b7d5c"></i>28 passed</span><span><i style="background:var(--sig)"></i>2 found a server defect</span><span><i style="border:2px solid #d98a78"></i>4 unresolved</span></div><p id="pick"></p></div>`,
  invoice: () => `<h2>See what each method read</h2><p class="note">Recorded results on two of the 20 synthetic test invoices. Switch the photo quality and the method.</p><div class="box"><div class="seg" id="seg"></div><div class="inv" id="inv"></div></div><div class="box bars"><b>Average accuracy over all 20 invoices</b>${[['Text first, clean', 80, 1], ['Vision model, clean', 74.2], ['Text first, degraded', 57.5, 1], ['Vision model, degraded', 55.8]].map(([n, v, t]) => `<div class="${t ? 'top' : ''}"><span>${n}<b>${v.toFixed(1)}%</b></span><i style="--w:${v}%"></i></div>`).join('')}</div>`,
  vol: () => `<h2>906 days no model had seen</h2><p class="note">Recorded forecasts from the repository. Grey is how much the S&amp;P 500 really moved each day. The two lines are the forecasts. Move across the chart to read a day.</p><div class="box"><p id="read"></p><svg id="vol" role="img" aria-label="Daily market moves from January 2023 to August 2026 with the LSTM and GJR-GARCH forecasts, which follow each other closely and peak in April 2025"></svg><div class="key" style="margin-top:14px"><span><i style="background:#3a4c48"></i>Real daily move</span><span><i style="background:var(--sig)"></i>LSTM forecast</span><span><i style="background:#f3c47a"></i>GJR-GARCH forecast</span></div></div><div class="box bars"><b>QLIKE score, lower is better</b>${[['LSTM', 1.577, 1], ['GJR-GARCH', 1.594], ['Standard GARCH(1,1)', 1.653]].map(([n, v, t]) => `<div class="${t ? 'top' : ''}"><span>${n}<b>${v.toFixed(3)}</b></span><i style="--w:${v / 1.8 * 100}%"></i></div>`).join('')}<p class="note">LSTM against standard GARCH: p = 0.0002, significant. LSTM against GJR-GARCH: p = 0.46, not significant.</p></div>`
};
function openProject(p) {
  const work = WORK.includes(p);
  $('one').innerHTML = `<a class="back" href="#${work ? 'experience' : 'projects'}">Back to my portfolio</a><h1 id="ot" tabindex="-1">${p.name}</h1><p class="when">${[p.title && `${p.title}, ${p.place}`, p.when, p.team].filter(Boolean).join('. ')}</p><p class="line">${p.line}</p><div class="row">${p.paper ? '<a class="go" href="#paper" id="topaper">Read the paper</a>' : ''}${p.read ? `<a class="go" href="${p.read[1]}">${p.read[0]}</a>` : ''}${p.code ? `<a class="${p.paper ? 'alt' : 'go'}" href="${p.code}">See the code on GitHub</a>` : ''}${hear(p.id)}</div>`
    + (p.video ? `<h2>Demo</h2><div class="box"><video src="${p.video}" width="${p.size[0]}" height="${p.size[1]}" poster="${p.video.replace('videos/', 'img/demo-').replace('.mp4', '.webp')}" controls playsinline preload="metadata" aria-label="Demo of ${p.name}, no sound"></video></div>` : '')
    + (p.shots ? `<h2>The app</h2><div class="shots">${p.shots.map(([f, t]) => `<img src="${f}" width="720" height="1436" alt="${t}">`).join('')}</div>` : '')
    + (p.nums ? `<h2>Key metrics</h2><dl class="nums">${p.nums.map(([b, s]) => `<div><dt>${b}</dt><dd>${s}</dd></div>`).join('')}</dl>` : '')
    + `<div data-say="${p.id}">` + p.parts.map(([h, s], n) => `<h2>${h}</h2><div class="say lead"><p>${s.map(x => `<span>${x}</span>`).join(' ')}</p></div>` + (n === 1 && p.steps ? `<ol class="steps">${p.steps.map(x => `<li>${x}</li>`).join('')}</ol>` : '')).join('') + '</div>'
    + `<h2>Key techniques</h2><ul class="tech">${p.tech.map(x => `<li>${x}</li>`).join('')}</ul>`
    + (p.demo ? DEMO[p.demo]() : '')
    + (p.paper ? `<h2 id="pp" tabindex="-1">The paper</h2><p class="note">Forecasting Daily S&amp;P 500 Returns and Volatility: An Empirical Comparison of GJR-GARCH and LSTM Networks. ${p.paper} pages.</p><div class="sheets">${Array.from({ length: p.paper }, (_, i) => `<img src="img/paper-${i + 1}.webp" width="1150" height="1627" loading="lazy" alt="Page ${i + 1} of the paper">`).join('')}</div>` : '');
  if (p.paper) $('topaper').onclick = e => { e.preventDefault(); $('pp').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); $('pp').focus({ preventScroll: true }); };
  ({ tests: demoTests, invoice: demoInvoice, vol: demoVol })[p.demo]?.();
}
function demoTests() {
  const T = { passed: 'Passed.', xfailed: 'The test was right and the server was wrong. The agent kept it and reported the defect.', failed: 'Still failing after three repair rounds.', error: 'Could not run: the browser test stopped with an error.' };
  const pick = i => { all('.tests button').forEach((b, k) => b.classList.toggle('sel', k === i)); const [n, o] = TESTS[i], x = n === 'test_create_item_success' ? ' It sent a price of 10.99 and the server answered 0.0.' : n === 'test_get_item_not_found' ? ' It asked for a missing item and got a crash, 500, instead of 404.' : ''; $('pick').innerHTML = `<b>${n}</b><br>${T[o]}${x}`; };
  document.querySelector('.tests').onclick = e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.t); }; pick(TESTS.findIndex(t => t[1] === 'xfailed'));
}
function demoInvoice() {
  const S = { n: 1, q: 'degraded', m: 'ocr_llm' }, seg = (k, o) => `<div>${o.map(([v, t]) => `<button data-k="${k}" data-v="${v}" aria-pressed="${String(S[k]) === String(v)}">${t}</button>`).join('')}</div>`;
  const fmt = v => typeof v === 'number' ? v.toLocaleString('en', { minimumFractionDigits: 3 }) + ' TND' : v ?? 'nothing';
  const draw = () => { const I = INVOICES[S.n], r = I.runs[S.q + '/' + S.m]; $('seg').innerHTML = seg('n', [[0, 'Invoice A'], [1, 'Invoice B']]) + seg('q', [['clean', 'Clean'], ['degraded', 'Phone photo']]) + seg('m', [['ocr_llm', 'Text first'], ['vlm', 'Vision model']]);
    $('inv').innerHTML = `<img src="img/invoice-${I.id}-${S.q}.webp" width="1000" height="823" alt="Invoice in Arabic and French"><div><p><b style="font-weight:500">${r.ok.filter(Boolean).length} of 6 fields right</b>, in ${r.s} seconds</p><p class="note" style="margin:0 0 12px">${r.status === 'AUTO_APPROVED' ? 'Approved automatically' : 'Sent to a person for review'}</p><dl>${FIELDS.map((f, i) => `<div><dt>${f}</dt><dd class="${r.ok[i] ? '' : 'no'}">${fmt(r.v[i])}${r.ok[i] ? '' : `<small>Wrong, it should be ${fmt(I.truth[i])}</small>`}</dd></div>`).join('')}</dl></div>`; };
  $('seg').onclick = e => { const b = e.target.closest('button'); if (b) { S[b.dataset.k] = b.dataset.k === 'n' ? +b.dataset.v : b.dataset.v; draw(); $('seg').querySelector(`[data-k=${b.dataset.k}][aria-pressed=true]`).focus(); } }; draw();
}
let volWatch;
function demoVol() {
  const s = $('vol'), n = VOL.length; let sel = VOL.findIndex(v => v[0] === '2025-04-09');
  const draw = () => { if (!s.isConnected) return; const w = s.clientWidth, h = s.clientHeight, L = 34, B = 24, X = i => L + i / (n - 1) * (w - L - 4), Y = v => h - B - v / 9.6 * (h - B - 8), path = k => 'M' + VOL.map((v, i) => X(i).toFixed(1) + ' ' + Y(v[k]).toFixed(1)).join('L');
    let g = [0, 3, 6, 9].map(v => `<line x1="${L}" x2="${w}" y1="${Y(v)}" y2="${Y(v)}" stroke="#1c2826"/><text x="0" y="${Y(v) + 4}">${v}%</text>`).join(''); for (const y of ['2024', '2025', '2026']) { const i = VOL.findIndex(v => v[0].startsWith(y)); g += `<text x="${X(i)}" y="${h - 4}">${y}</text>`; }
    const v = VOL[sel]; s.innerHTML = g + `<path d="M${VOL.map((v, i) => X(i).toFixed(1) + ' ' + Y(0).toFixed(1) + 'V' + Y(v[1]).toFixed(1)).join('M')}" stroke="#3a4c48" stroke-width="1"/><path d="${path(2)}" fill="none" stroke="#f3c47a" stroke-width="1.6"/><path d="${path(3)}" fill="none" stroke="#5cf2ac" stroke-width="1.6"/><line x1="${X(sel)}" x2="${X(sel)}" y1="4" y2="${h - B}" stroke="#edf4f1"/>`;
    $('read').innerHTML = `<b>${new Date(v[0] + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</b>: moved ${v[1].toFixed(2)}%. LSTM said ${v[3].toFixed(2)}%, GJR-GARCH said ${v[2].toFixed(2)}%.`; };
  s.onpointermove = s.onpointerdown = e => { const r = s.getBoundingClientRect(); sel = Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left - 34) / (r.width - 38) * (n - 1)))); draw(); };
  volWatch?.disconnect(); volWatch = new ResizeObserver(draw); volWatch.observe(s);
}

// ---------- reading aloud ----------
const quiet = () => { all('.hear.on').forEach(b => { b.classList.remove('on'); b.textContent = 'Listen'; }); all('.say .on').forEach(s => s.classList.remove('on')); };
function hush() { tour = false; $('tour').textContent = 'Play tour'; $('tour').classList.remove('on'); speaker.stop(); quiet(); }
const here = () => $(view === 'one' ? 'one' : 'work');
async function read(key) {
  quiet(); const b = here().querySelector(`.hear[data-key="${key}"]`), S = [...here().querySelectorAll(`[data-say="${key}"] span`)]; if (!b) return false; b.classList.add('on'); b.textContent = 'Stop'; glance(1.2);
  if (avatar) { avatar.gesture(); avatar.nextMove = avatar.t + 1.4; }
  const done = await speaker.say(key, i => { S.forEach((s, k) => s.classList.toggle('on', k === i)); const r = S[i].getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight) S[i].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); });
  if (done) quiet(); return done;
}
async function playTour() {
  if (view === 'one') { location.hash = 'about'; await new Promise(r => setTimeout(r, 80)); }
  hush(); tour = true; $('tour').textContent = 'Stop tour'; $('tour').classList.add('on');
  for (const k of ORDER) { const b = $('work').querySelector(`.hear[data-key="${k}"]`); b.closest('section').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); if (!await read(k) || !tour) return; } hush();
}
let glanceEnd = 0; const glance = s => glanceEnd = performance.now() + s * 1000;

// ---------- moving between pages ----------
function chapter() { if (view !== 'work') return; let cur = 'about'; for (const s of SECTIONS) if ($(s[0]).getBoundingClientRect().top < innerHeight * .55) cur = s[0]; mark(cur); }
function mark(cur) { all('#menu a').forEach(a => { const on = a.hash === '#' + cur; if (on === a.hasAttribute('aria-current')) return; on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); if (on) $('menu').scrollTo({ left: a.offsetLeft - $('menu').offsetLeft - 40, behavior: 'smooth' }); }); }
function setView(v, snap) {
  view = v; body.dataset.view = v; $('home').hidden = v !== 'home'; $('work').hidden = v !== 'work'; $('one').hidden = v !== 'one'; $('bar').hidden = v === 'home'; kGoal = v === 'home' ? 0 : 1; if (snap || calm) k = kGoal;
  if (avatar) avatar.turn = v === 'home' ? -.12 : .16; resize();
}
let first = true;
function route() {
  const h = location.hash.slice(1), p = ITEMS.find(p => p.id === h), el = h && $('work').querySelector('#' + CSS.escape(h)); hush();
  if (p) { setView('one', first); openProject(p); mark(WORK.includes(p) ? 'experience' : 'projects'); scrollTo(0, 0); if (!first) $('ot').focus({ preventScroll: true }); document.title = p.name + ', Majd Souissi'; }
  else if (h === 'portfolio' || el) { setView('work', first); if (el) el.scrollIntoView(); else scrollTo(0, 0); chapter(); document.title = 'Majd Souissi, AI engineer'; }
  else { setView('home', first); scrollTo(0, 0); document.title = 'Majd Souissi, AI engineer'; if (h === 'cv') $('cv').showModal(); } first = false;
}
$('enter').onclick = () => { location.hash = 'portfolio'; }; // he stays silent until someone presses Listen or Play tour
$('tour').onclick = () => tour ? hush() : playTour();
for (const id of ['work', 'one']) $(id).addEventListener('click', e => { const b = e.target.closest('.hear'); if (b) { const was = b.classList.contains('on'); hush(); if (!was) read(b.dataset.key); } });
$('sound').onclick = () => { speaker.mute(!speaker.muted); $('sound').textContent = speaker.muted ? 'Sound off' : 'Sound on'; $('sound').setAttribute('aria-pressed', !speaker.muted); };
$('menu').onclick = e => { const a = e.target.closest('a'); if (a && a.hash === location.hash) { e.preventDefault(); route(); } };
$('copy').onclick = () => navigator.clipboard.writeText(mail).then(() => { $('copy').textContent = 'Copied'; }, () => { $('copy').textContent = 'Select the address above to copy it'; });
$('cvopen').onclick = () => $('cv').showModal(); $('cvclose').onclick = () => $('cv').close(); $('cv').onclick = e => { if (e.target === $('cv')) $('cv').close(); };

// ---------- the albums ----------
let album = [], shot = 0;
function show(i) {
  shot = (i + album.length) % album.length; const [f, w, h, t, still] = album[shot];
  $('shot').innerHTML = still ? `<video src="${f}" width="${w}" height="${h}" controls playsinline autoplay muted aria-label="${t}"></video>` : `<img src="${f}" width="${w}" height="${h}" alt="${t}">`;
  $('count').textContent = `${shot + 1} of ${album.length}`; $('prev').hidden = $('next').hidden = album.length < 2;
}
$('work').addEventListener('click', e => { const b = e.target.closest('.strip button'); if (!b) return; hush(); album = CLUBS[b.dataset.c].album; $('albumname').textContent = CLUBS[b.dataset.c].name; show(+b.dataset.i); $('album').showModal(); });
$('prev').onclick = () => show(shot - 1); $('next').onclick = () => show(shot + 1); $('albumclose').onclick = () => $('album').close(); $('album').onclose = () => $('shot').innerHTML = '';
$('album').onclick = e => { if (e.target === $('album') || e.target === $('shot')) $('album').close(); };
$('album').onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && album.length > 1 && e.target.tagName !== 'VIDEO') { e.preventDefault(); show(shot + d); } };
addEventListener('hashchange', route); addEventListener('scroll', chapter, { passive: true });

// ---------- the 3D stage: Majd, and a cloud of points that moves with his voice ----------
let renderer, scene, W = 1, H = 1, k = 0, kGoal = 0; const cam = new THREE.PerspectiveCamera(20, 1, .1, 30), mouse = { x: 0, y: 0 }, tall = () => innerWidth <= innerHeight;
function resize() { if (!renderer) return; const c = $('stage'); W = c.clientWidth; H = c.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false); frameCam(); }
// [centre of his space, half its width, in shares of the screen width; top and least height of the view; half the width he needs, in metres]
const ROOM = { wide: [[.75, .23, 1.98, 1.36, .50], [.165, .165, 1.98, 1.10, .40]], tall: [[.5, .5, 1.96, .80, .50], [.5, .5, 1.94, .64, .40]] };
function frameCam() {
  const S = ROOM[tall() ? 'tall' : 'wide'], e = k * k * (3 - 2 * k), [x, half, top, min, need] = S[0].map((v, i) => v + (S[1][i] - v) * e), pad = !tall() ? e * 68 : 0;
  const span = Math.max(min, need * H / (half * W)) , hi = top + (pad + (tall() ? 0 : 20)) / H * span, z = 5.2; cam.fov = 2 * Math.atan(span / 2 / z) * 180 / Math.PI; cam.aspect = W / H; cam.position.set(0, hi - span / 2, z); cam.setViewOffset(W, H, (.5 - x) * W, 0, W, H); cam.updateProjectionMatrix();
}
function makeCloud() {
  const n = 2600, P = new Float32Array(n * 3), A = new Float32Array(n); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; P.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); A[i] = Math.random(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('a', new THREE.BufferAttribute(A, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, v: { value: 0 }, px: { value: 1 } },
    vertexShader: `attribute float a; uniform float t, v, px; varying float s;
      void main(){ vec3 p = position; float w = sin(p.x*3.1+t*.7)*sin(p.y*2.7-t*.5)*sin(p.z*3.3+t*.6); float r = 1. + w*(.10+.30*v) + (a>.93 ? .10*a : 0.);
        vec4 q = modelViewMatrix*vec4(p*r,1.); gl_Position = projectionMatrix*q; float front = smoothstep(-1.,1.,(modelViewMatrix*vec4(p,0.)).z); s = (.24+.76*(1.-front))*(.45+.55*sin(t*.9+a*40.)*.5+.3) + .25*v; gl_PointSize = px*(1.4+2.2*a); }`,
    fragmentShader: `varying float s; void main(){ float d = length(gl_PointCoord-.5); if(d>.5) discard; gl_FragColor = vec4(.36,.95,.67, s*smoothstep(.5,.2,d)); }` });
  const c = new THREE.Points(g, m); c.position.set(0, 1.48, -.75); return c;
}
let volume = 0;
function frame(dt) {
  if (Math.abs(k - kGoal) > .001) { k += Math.sign(kGoal - k) * Math.min(Math.abs(kGoal - k), dt / .9); frameCam(); }
  if (avatar) { const g = performance.now() < glanceEnd; avatar.at = view === 'home' ? { x: Math.max(-.5, mouse.x * .5), y: mouse.y * .25 } : g && !tall() ? { x: .7, y: .05 } : { x: .04 + mouse.x * .1, y: mouse.y * .1 }; avatar.update(dt); volume += ((avatar.talking ? avatar.loud : 0) - volume) * Math.min(1, dt * 10); }
  if (cloud) { const u = cloud.material.uniforms; if (!calm) { u.t.value += dt; cloud.rotation.y += dt * .07; } u.v.value = volume; u.px.value = renderer.getPixelRatio() * Math.max(1, H / 620); const s = .60 - .19 * k; cloud.scale.setScalar(s); }
  renderer.render(scene, cam);
}
addEventListener('pointermove', e => { const x = tall() ? .5 : view === 'home' ? .75 : .165; mouse.x = Math.max(-1, Math.min(1, (e.clientX / innerWidth - x) * 1.8)); mouse.y = Math.max(-1, Math.min(1, (e.clientY / innerHeight - .3) * 1.4)); });
async function start() {
  route();
  renderer = new THREE.WebGLRenderer({ canvas: $('stage'), antialias: true, alpha: true, powerPreference: 'high-performance' }); renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene(); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5;
  const key = new THREE.DirectionalLight('#fff0e0', 2.0), rim = new THREE.DirectionalLight('#bff7dc', 2.0), rim2 = new THREE.DirectionalLight('#dff5ee', 1.1), fill = new THREE.DirectionalLight('#fff6ee', 1.15); fill.position.set(.9, 1.35, 4); scene.add(fill); key.position.set(-1.6, 3, 3); rim.position.set(2.2, 2.2, -2.2); rim2.position.set(-2.4, 2, -2);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0003; key.shadow.normalBias = .004; key.shadow.radius = 4; Object.assign(key.shadow.camera, { left: -.9, right: .9, top: .9, bottom: -1.1, near: .5, far: 9 }); key.target.position.set(0, 1.35, 0); scene.add(key, key.target, rim, rim2);
  cloud = makeCloud(); scene.add(cloud); resize(); addEventListener('resize', () => { resize(); chapter(); });
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('majd.glb', e => $('load').style.width = Math.min(100, e.loaded / (MODEL_BYTES || e.total || 3e6) * 100) + '%');
  avatar = speaker.av = new Avatar(g); scene.add(avatar.root); $('load').remove(); setView(view, true);
  if (view === 'home') { avatar.greet(); avatar.mood = .9; setTimeout(() => avatar.mood = .6, 3000); }
  const clock = new THREE.Clock(); window.site = { frame, avatar, speaker, cam, THREE }; const loop = () => { frame(clock.getDelta()); requestAnimationFrame(loop); }; window.__still ? frame(0) : loop(); document.documentElement.dataset.ready = 1;
}
start().catch(e => { console.error(e); $('load')?.remove(); });
