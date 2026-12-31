{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Content: replace with the studio's own ---------- */
const CLASSES = [
  { id: 'wake', name: 'Wake & Shake', img: 'wake', pos: '50% 50%', lvl: 1, min: 60, c: '#e07a1f', text: 'A toning class that strengthens and sculpts. Simple moves, loud music, and muscles you forgot you had.' },
  { id: 'belly', name: 'Belly Dance', img: 'belly', pos: '48% 50%', lvl: 1, min: 60, c: '#8a2f6b', text: 'Hip drops, figure eights and shimmies, broken down slowly until they feel like yours.' },
  { id: 'bachata', name: 'Bachata Lady Styling', img: 'bachata', pos: '50% 40%', lvl: 2, min: 75, c: '#b5543a', text: 'Arms, turns and body waves that make your bachata yours. No partner needed.' },
  { id: 'heels', name: 'Heels & Chair', img: 'heels', pos: '50% 40%', lvl: 2, min: 90, c: '#e02430', text: 'Walks, lines and a chair to play with. Bring heels you can bend your knees in.' },
  { id: 'floor', name: 'Floorwork', img: 'floor', pos: '52% 60%', lvl: 3, min: 60, c: '#5a4fcf', text: 'Rolls, slides and controlled drops. Knee pads on, then learn how to fall and make it look planned.' },
  { id: 'legs', name: 'Leg Fundamentals', img: 'legs', pos: '60% 40%', lvl: 1, min: 60, c: '#d65db1', text: 'Strength, balance and stretch for longer lines. The class that makes every other class easier.' },
  { id: 'popup', name: 'Pop-up class', img: 'popup', pos: '50% 50%', lvl: 1, min: 90, c: '#8a7a5c', text: 'One-time workshops with a new theme each time, from beginner hip-hop and dancehall to a basic femme class.' }
];
const LEVEL = ['', 'Open to all', 'Some experience', 'Challenging'];
/* Two Sundays a month. Key: which Sunday; value: [class id, 24h time] */
const SUNDAYS = {
  2: [['wake', '15:00'], ['floor', '16:00'], ['heels', '17:00']],
  4: [['legs', '15:00'], ['belly', '16:00'], ['bachata', '17:00']]
};
const POPUP = ['popup', '15:00']; /* third Saturday */
const FOUNDERS = [
  { name: 'Prince Rovee Villanueva', role: 'Founder, sample name', b: '#c8141f', f: '#f3f0e8', d: 'M20 180C60 20 120 200 150 90S190 10 190 10' },
  { name: 'Second founder', role: 'Name and photo to follow', b: '#17130f', f: '#f79be0', d: 'M10 40C140 0 200 90 110 110S60 190 190 180' },
  { name: 'Third founder', role: 'Name and photo to follow', b: '#f79be0', f: '#17130f', d: 'M190 20C40 30 30 110 110 100S190 170 60 190' }
];
/* The ampersand gets the poster treatment */
const amp = n => n.replace('&', '<i class="amp">&amp;</i>');
const by = Object.fromEntries(CLASSES.map(c => [c.id, c]));

/* ---------- Dates ---------- */
const now = new Date();
const key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const time = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const long = d => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
const short = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
function sessions(d) {
  const nth = Math.ceil(d.getDate() / 7), list = d.getDay() === 0 ? SUNDAYS[nth] || [] : d.getDay() === 6 && nth === 3 ? [POPUP] : [];
  return list.map(([id, t], i) => {
    const [h, m] = t.split(':').map(Number), at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
    return { id, t, at, key: `${key(d)} ${t}`, left: (d.getDate() * 5 + i * 3) % 11 };
  }).filter(s => s.at > now);
}
const upcoming = [];
for (let i = 0; i < 100; i++) upcoming.push(...sessions(new Date(now.getFullYear(), now.getMonth(), now.getDate() + i)));
const first = upcoming.find(s => s.left);

/* ---------- Header ---------- */
const bar = $('bar'), burger = $('burger');
const menu = open => { bar.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.onclick = () => menu(!bar.classList.contains('open'));
$('nav').onclick = () => menu(false);
addEventListener('keydown', e => e.key === 'Escape' && menu(false));
document.addEventListener('pointerdown', e => bar.contains(e.target) || menu(false));
const spy = new IntersectionObserver(es => es.forEach(e => {
  const a = document.querySelector(`#nav a[href="#${e.target.id}"]`);
  if (a) a.classList.toggle('on', e.isIntersecting);
}), { rootMargin: '-45% 0px -50% 0px' });
document.querySelectorAll('main section').forEach(s => spy.observe(s));

$('next').innerHTML = `Next class<b>${by[first.id].name}</b>${short(first.at)}, ${time(first.t)}`;
$('mq').innerHTML = Array(4).fill(CLASSES.map(c => `<span>${c.name}<i class="star"></i></span>`).join('')).join('');

/* ---------- Letters that dance: they stretch up toward the pointer, or ripple on their own ---------- */
const mouse = { x: -9999, y: -9999, t: -9999 };
addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.t = performance.now(); }, { passive: true });
const words = [...document.querySelectorAll('.dance')].map(el => {
  el.innerHTML = [...el.textContent].map(ch => `<b>${ch === ' ' ? '&nbsp;' : ch}</b>`).join('');
  return { el, b: [...el.children], s: [...el.children].map(() => 0), seen: false };
});
const seeing = new IntersectionObserver(es => es.forEach(e => { const w = words.find(w => w.el === e.target); if (w) w.seen = e.isIntersecting; }));
words.forEach(w => seeing.observe(w.el));
function letters(now) {
  const live = now - mouse.t < 2500;
  for (const o of words) {
    if (!o.seen) continue;
    const r = o.el.getBoundingClientRect(), mid = r.top + r.height / 2;
    o.b.forEach((b, i) => {
      const x = r.left + b.offsetLeft - o.el.offsetLeft + b.offsetWidth / 2;
      const goal = live ? Math.exp(-(((x - mouse.x) / (r.height * .7)) ** 2) - (((mid - mouse.y) / r.height) ** 2)) : .22 * Math.max(0, Math.sin(now / 700 - i * .55 - r.top / 260));
      o.s[i] += (goal - o.s[i]) * .12;
      const k = o.s[i];
      b.style.transform = `translateY(${(-k * 3).toFixed(2)}%) scaleY(${(1 + k * .3).toFixed(3)}) skewX(${(-k * 9).toFixed(2)}deg)`;
    });
  }
}
if (!calm) requestAnimationFrame(function loop(t) { letters(t); requestAnimationFrame(loop); });
/* 3D dancer. Without WebGL the still picture stays and her buttons go away */
import('./hero.js').catch(() => { $('moves').style.visibility = 'hidden'; });

/* ---------- Classes ---------- */
const level = n => `<span class="lvl">${[1, 2, 3].map(i => `<i class="${i <= n ? 'f' : ''}"></i>`).join('')}${LEVEL[n]}</span>`;
const fan = $('fan');
fan.innerHTML = CLASSES.map(c => `<article class="card"><img src="img/${c.img}.webp" alt="" loading="lazy" style="object-position:${c.pos}"><button aria-label="Open ${c.name}"><span>${c.name}</span></button><div class="info"><h3>${amp(c.name)}</h3><p>${c.text}</p><p class="lv">${level(c.lvl)}<span>${c.min} minutes</span><a class="btn" href="#book" data-class="${c.id}">Book</a></p></div></article>`).join('');
const cards = [...fan.children]; let open = 0;
function show(i) {
  open = (i + cards.length) % cards.length;
  cards.forEach((c, j) => { c.classList.toggle('on', j === open); c.querySelector('button').setAttribute('aria-expanded', j === open); });
  if (fan.scrollWidth > fan.clientWidth + 4) fan.scrollTo({ left: cards[open].offsetLeft - cards[0].offsetLeft, behavior: calm ? 'auto' : 'smooth' });
}
const at = () => fan.scrollWidth > fan.clientWidth + 4 ? Math.round(fan.scrollLeft / (cards[1].offsetLeft - cards[0].offsetLeft)) : open;
cards.forEach((c, i) => { c.querySelector('button').onclick = () => show(i); });
$('fp').onclick = () => show(at() - 1); $('fn').onclick = () => show(at() + 1);
fan.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); show(at() + d); } };
show(0);

/* ---------- Eight count ---------- */
/* each step: [foot, x, y, words, tap?] ; start = left foot at -22, right foot at 22 */
const ROUTINES = {
  'Bachata basic': { start: [[42, 0], [86, 0]], s: [['L', -14, 0, 'Left foot steps out'], ['R', 30, 0, 'Right foot closes in'], ['L', -86, 0, 'Left foot steps out'], ['R', -42, -6, 'Tap right, pop the hip', 1], ['R', 14, 0, 'Right foot steps out'], ['L', -30, 0, 'Left foot closes in'], ['R', 86, 0, 'Right foot steps out'], ['L', 42, -6, 'Tap left, pop the hip', 1]] },
  'Grapevine': { start: [[-108, 0], [-64, 0]], s: [['R', 0, 0, 'Right foot steps out'], ['L', 42, 34, 'Left foot crosses behind'], ['R', 108, 0, 'Right foot steps out'], ['L', 64, 0, 'Tap left and clap', 1], ['L', 0, 0, 'Left foot steps out'], ['R', -42, 34, 'Right foot crosses behind'], ['L', -108, 0, 'Left foot steps out'], ['R', -64, 0, 'Tap right and clap', 1]] },
  'Heels walk': { start: [[-14, 74], [14, 74]], s: [['L', 0, 34, 'Left foot, toe first'], ['R', 0, -8, 'Right foot on the same line'], ['L', 0, -50, 'Left foot, long leg'], ['R', 24, -56, 'Tap right and pose', 1], ['R', 0, 0, 'Right foot back'], ['L', 0, 42, 'Left foot back'], ['R', 14, 74, 'Right foot back'], ['L', -14, 74, 'Feet together', 1]] }
};
/* the print a pointed heel leaves: toe and heel tip */
const sole = '<path d="M1-34C8-27 12-17 11-7 10 1 6 7 1 10-6 8-12 1-12-9-12-19-6-28 1-34Z"/><path d="M-4 25C-4 21 5 21 5 25V31C5 35-4 35-4 31Z"/>';
const feet = $('feet');
feet.innerHTML = `<g stroke="#fff" stroke-opacity=".07">${[-130, -65, 0, 65, 130].map(x => `<path d="M${x}-130V130"/>`).join('')}</g><g class="trail" id="trail"></g><g class="foot" id="fL">${sole}<text y="50">Left</text></g><g class="foot" id="fR"><g transform="scale(-1 1)">${sole}</g><text y="50">Right</text></g>`;
let routine = 'Bachata basic', count = -1, timer = 0, sound = false, ac;
const put = (f, x, y) => { $('f' + f).style.transform = `translate(${x}px,${y}px)`; };
function pose(n) {
  const r = ROUTINES[routine], p = { L: r.start[0], R: r.start[1] }, trail = [];
  for (let i = 0; i <= n; i++) { const s = r.s[i]; trail.push([s[0], ...p[s[0]]]); p[s[0]] = [s[1], s[2]]; }
  put('L', ...p.L); put('R', ...p.R);
  $('trail').innerHTML = trail.slice(-3).map(([f, x, y]) => `<g transform="translate(${x} ${y})${f === 'R' ? ' scale(-1 1)' : ''}">${sole}</g>`).join('');
  const s = r.s[n];
  for (const f of 'LR') $('f' + f).setAttribute('class', `foot${s && s[0] === f ? (s[4] ? ' tap' : ' mv') : ''}`);
  $('say').textContent = s ? s[3] : 'Feet ready, soft knees';
  [...$('counts').children].forEach((b, i) => b.classList.toggle('on', i === n));
}
function click(strong) {
  if (!sound || !ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.type = 'triangle'; o.frequency.setValueAtTime(strong ? 880 : 420, t); o.frequency.exponentialRampToValueAtTime(strong ? 440 : 160, t + .08);
  g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .14); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .15);
}
function beat() { count = (count + 1) % 8; pose(count); click(ROUTINES[routine].s[count][4]); timer = setTimeout(beat, 60000 / $('bpm').value); }
function stop() { clearTimeout(timer); timer = 0; $('go').textContent = 'Play'; }
$('go').onclick = () => { if (timer) return stop(); $('go').textContent = 'Pause'; beat(); };
$('bpm').oninput = e => { $('bpmo').textContent = e.target.value; };
$('snd').onclick = () => { sound = !sound; if (sound) { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } $('snd').textContent = sound ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', sound); };
$('counts').innerHTML = [1, 2, 3, 4, 5, 6, 7, 8].map(n => `<button aria-label="Count ${n}">${n}</button>`).join('');
[...$('counts').children].forEach((b, i) => { b.onclick = () => { stop(); count = i; pose(i); click(ROUTINES[routine].s[i][4]); }; });
$('routines').innerHTML = Object.keys(ROUTINES).map(r => `<button aria-pressed="${r === routine}">${r}</button>`).join('');
$('routines').onclick = e => { const b = e.target.closest('button'); if (!b) return; routine = b.textContent; [...$('routines').children].forEach(x => x.setAttribute('aria-pressed', x === b)); count = -1; pose(timer ? -1 : 0); if (!timer) count = 0; };
count = 0; pose(0);
const stepsSee = new IntersectionObserver(es => { if (!es[0].isIntersecting && timer) stop(); }); stepsSee.observe($('steps'));

/* ---------- Schedule ---------- */
/* In the last days of a month, open on the next one */
const thisMonth = upcoming.filter(s => s.at.getMonth() === now.getMonth() && s.at - now < 31 * 864e5).length;
const opening = thisMonth > 3 ? first : upcoming.find(s => s.at.getMonth() !== now.getMonth());
let filter = 'all', view = new Date(opening.at.getFullYear(), opening.at.getMonth(), 1), chosen = new Date(opening.at);
const pass = s => filter === 'all' || s.id === filter;
function drawMonth() {
  const y = view.getFullYear(), m = view.getMonth(), n = new Date(y, m + 1, 0).getDate();
  $('mn').textContent = view.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const diff = (y - now.getFullYear()) * 12 + m - now.getMonth();
  $('mp').disabled = diff <= 0; $('mx').disabled = diff >= 2;
  let h = '<i></i>'.repeat(view.getDay());
  for (let d = 1; d <= n; d++) {
    const day = new Date(y, m, d), s = sessions(day).filter(pass), k = key(day);
    h += `<button data-d="${d}" class="${k === key(chosen) ? 'sel' : ''} ${k === key(now) ? 'today' : ''}" ${s.length ? '' : 'disabled'} aria-label="${long(day)}, ${s.length} ${s.length === 1 ? 'class' : 'classes'}"><b>${d}</b>${s.map(x => `<span style="--c:${by[x.id].c}">${by[x.id].name.replace(' Lady Styling', '')}</span>`).join('')}</button>`;
  }
  $('days').innerHTML = h;
}
function drawDay() {
  const s = sessions(chosen).filter(pass);
  $('dn').textContent = long(chosen);
  $('slots').innerHTML = s.map((x, i) => `<li class="slot" style="--i:${i}"><b>${amp(by[x.id].name)}</b><small>${time(x.t)}, ${by[x.id].min} min<br>${x.left ? `${x.left} ${x.left === 1 ? 'spot' : 'spots'} left` : 'No spots left'}</small><button class="btn dark" data-s="${x.key}" data-c="${x.id}" ${x.left ? '' : 'disabled'}>${x.left ? 'Book' : 'Full'}</button></li>`).join('');
}
function firstIn() {
  for (let d = 1, n = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate(); d <= n; d++) { const day = new Date(view.getFullYear(), view.getMonth(), d); if (sessions(day).some(pass)) { chosen = day; return; } }
}
const month = d => { view = new Date(view.getFullYear(), view.getMonth() + d, 1); firstIn(); drawMonth(); drawDay(); };
$('mp').onclick = () => month(-1); $('mx').onclick = () => month(1);
$('days').onclick = e => { const b = e.target.closest('button'); if (!b) return; chosen = new Date(view.getFullYear(), view.getMonth(), +b.dataset.d); drawMonth(); drawDay(); $('days').querySelector(`[data-d="${b.dataset.d}"]`).focus({ preventScroll: true }); };
$('filters').innerHTML = [{ id: 'all', name: 'All' }, ...CLASSES].map(c => `<button data-f="${c.id}" aria-pressed="${c.id === 'all'}">${c.name.replace(' Lady Styling', '')}</button>`).join('');
$('filters').onclick = e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; [...$('filters').children].forEach(x => x.setAttribute('aria-pressed', x === b)); if (!sessions(chosen).some(pass)) firstIn(); drawMonth(); drawDay(); };
drawMonth(); drawDay();

/* ---------- Booking ---------- */
const go = id => $(id).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
$('bclass').innerHTML = CLASSES.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
function dates(k) {
  const l = upcoming.filter(s => s.id === $('bclass').value && s.left);
  $('bdate').innerHTML = l.map(s => `<option value="${s.key}">${short(s.at)}, ${time(s.t)}</option>`).join('');
  if (l.some(s => s.key === k)) $('bdate').value = k;
}
function ticket() {
  const c = by[$('bclass').value], s = upcoming.find(s => s.key === $('bdate').value && s.id === c.id);
  $('tc').textContent = c.name; $('tn').textContent = $('bname').value.trim() || 'Your name';
  $('td').textContent = s ? short(s.at) : 'To be set'; $('tt').textContent = s ? time(s.t) : 'To be set'; $('tl').textContent = LEVEL[c.lvl];
  if (!$('tpic').src.endsWith(c.img + '.webp')) $('tpic').src = `img/${c.img}.webp`;
}
function pick(id, k) { $('bclass').value = id; dates(k); fresh(); go('book'); }
function fresh() { $('tk').classList.remove('done'); $('bok').textContent = ''; ticket(); }
$('slots').onclick = e => { const b = e.target.closest('[data-s]'); if (b) pick(b.dataset.c, b.dataset.s); };
fan.addEventListener('click', e => { const a = e.target.closest('[data-class]'); if (a) { e.preventDefault(); pick(a.dataset.class); } });
$('bclass').onchange = () => { dates(); fresh(); }; $('bdate').onchange = fresh; $('bname').oninput = fresh;
/* Accept a phone number with any spacing, or an email */
const okContact = v => /^\S+@\S+\.\S+$/.test(v.trim()) || v.replace(/\D/g, '').length >= 7;
function valid(f, c, out) {
  const bad = okContact($(c).value) ? null : $(c);
  if (!bad) return true;
  out.textContent = 'Please check the mobile number or email.'; bad.focus();
  f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); return false;
}
/* To go live: send these values to the studio's email or Google Sheet inside each submit handler */
$('bform').onsubmit = e => {
  e.preventDefault(); if (!valid(e.target, 'bcontact', $('bok'))) return;
  ticket(); $('tk').classList.add('done');
  $('bok').textContent = 'Your ticket is ready. This is a demo, so nothing was sent.';
  $('bname').value = $('bcontact').value = '';
  if (innerWidth <= 760) $('tk').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
};
$('pform').onsubmit = e => { e.preventDefault(); if (!valid(e.target, 'pcontact', $('pok'))) return; e.target.reset(); $('pok').textContent = 'Thank you. This is a demo, so nothing was sent.'; };

$('who').innerHTML = FOUNDERS.map(f => `<li style="--b:${f.b};--f:${f.f}"><svg viewBox="0 0 200 200" aria-hidden="true"><path d="${f.d}"/></svg><h3>${f.name}</h3><p>${f.role}</p></li>`).join('');

/* Keep what someone typed if the page updates while open */
const FIELDS = ['bname', 'bcontact', 'bclass', 'bdate', 'pname', 'pcontact', 'ptype', 'psize', 'pmsg'];
function start(d) {
  $('bclass').value = first.id; dates(first.key);
  if (d && d.f) { for (const id of FIELDS) { if (d.f[id] != null && id !== 'bdate') $(id).value = d.f[id]; } if (!$('bclass').value) $('bclass').value = first.id; dates(d.f.bdate); }
  ticket();
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ f: Object.fromEntries(FIELDS.map(id => [id, $(id).value])) }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
}
