(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const rand = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
$('#year').textContent = new Date().getFullYear();

/* day / night */
const themeBtn = $('#theme');
function setTheme(day) {
  document.documentElement.dataset.theme = day ? 'day' : 'night';
  themeBtn.textContent = day ? 'Night' : 'Day';
  themeBtn.setAttribute('aria-label', 'Switch to ' + (day ? 'night' : 'day') + ' colours');
  themeBtn.removeAttribute('aria-pressed');
  try { localStorage.setItem('theme', day ? 'light' : 'dark'); } catch {}
}
let saved; try { saved = localStorage.getItem('theme'); } catch {}
setTheme(saved === 'light');
themeBtn.onclick = () => setTheme(document.documentElement.dataset.theme !== 'day');

/* only animate what is on screen */
function loop(el, frame) {
  let on = false, id;
  const tick = t => { frame(t); if (on) id = requestAnimationFrame(tick); };
  new IntersectionObserver(([e]) => { cancelAnimationFrame(id); on = e.isIntersecting; if (on) id = requestAnimationFrame(tick); }).observe(el);
}
function fit(c) {
  const d = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight;
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
  const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h);
  return [x, w, h];
}

/* name: letters get heavier near the pointer */
const h1 = $('#name');
h1.innerHTML = h1.innerHTML.split(/<br>/).map(w => [...w.trim()].map(c => `<span aria-hidden="true">${c}</span>`).join('')).join('<br>');
const letters = $$('#name span');
if (!calm) addEventListener('pointermove', e => letters.forEach(l => {
  const r = l.getBoundingClientRect(), k = Math.max(0, 1 - Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) / 220);
  l.style.fontVariationSettings = `"wght" ${500 + 300 * k}, "wdth" ${78 + 14 * k}`;
  l.style.color = k > .55 ? 'var(--marigold)' : '';
}), { passive: true });

/* 108 temples: 74 outer, 34 inner */
const tc = $('#temples');
let spin = 0, vel = 0, drag = null, mouse = { x: -999, y: -999 }, ripple = -1;
const local = (e, el) => { const r = el.getBoundingClientRect(); return { x: e.clientX - r.x, y: e.clientY - r.y }; };
const angle = p => Math.atan2(p.y - tc.clientHeight / 2, p.x - tc.clientWidth / 2);
tc.onpointerdown = e => { drag = angle(local(e, tc)); ripple = 0; tc.setPointerCapture(e.pointerId); };
tc.onpointermove = e => {
  mouse = local(e, tc);
  if (drag === null) return;
  const a = angle(mouse); vel = Math.atan2(Math.sin(a - drag), Math.cos(a - drag)); spin += vel; drag = a;
};
tc.onpointerup = tc.onpointercancel = () => drag = null;
tc.onpointerleave = () => mouse = { x: -999, y: -999 };
loop(tc, () => {
  const [x, w, h] = fit(tc), cx = w / 2, cy = h / 2;
  if (drag === null) { spin += vel; vel *= .95; if (!calm) spin += .0009; }
  if (ripple >= 0 && (ripple += 7) > w) ripple = -1;
  const cols = [css('--ink'), css('--marigold'), css('--brick')];
  [[74, .465, 1, cols[0]], [34, .325, -1.6, cols[2]]].forEach(([n, rr, dir, col]) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + spin * dir, r = w * rr, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r;
      let k = Math.max(0, 1 - Math.hypot(px - mouse.x, py - mouse.y) / 70);
      if (ripple >= 0) k = Math.max(k, 1 - Math.abs(r - ripple) / 28);
      const s = w * (n > 50 ? .0145 : .022) * (1 + k * .9);
      x.save(); x.translate(px, py); x.rotate(a + Math.PI / 2);
      x.fillStyle = k > .15 ? cols[1] : col;
      /* curved chala roof over a square cell with a door */
      x.beginPath(); x.moveTo(-s, s); x.lineTo(-s, 0); x.quadraticCurveTo(-s * .8, -s * .9, 0, -s * 1.7);
      x.quadraticCurveTo(s * .8, -s * .9, s, 0); x.lineTo(s, s); x.lineTo(s * .3, s); x.lineTo(s * .3, s * .4);
      x.quadraticCurveTo(0, 0, -s * .3, s * .4); x.lineTo(-s * .3, s); x.fill();
      x.restore();
    }
  });
});

/* river of education */
const river = $('.river'), stops = $$('.river li');
function flow() {
  const r = river.getBoundingClientRect(), mark = innerHeight * .7;
  river.style.setProperty('--p', Math.min(1, Math.max(0, (mark - r.top) / r.height)));
  stops.forEach(s => s.classList.toggle('lit', s.getBoundingClientRect().top < mark));
}
addEventListener('scroll', flow, { passive: true }); flow();

/* project count */
const num = $('[data-count]');
new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting || calm) return; o.disconnect();
  let t0; const end = +num.dataset.count;
  requestAnimationFrame(function step(t) { t0 ??= t; const k = Math.min(1, (t - t0) / 1200); num.textContent = Math.round(end * k); if (k < 1) requestAnimationFrame(step); });
}).observe(num);

/* to-do */
function addTask(text, done) {
  const li = document.createElement('li');
  li.innerHTML = '<label><input type="checkbox"><span></span></label><button type="button" aria-label="Delete task">×</button>';
  li.querySelector('span').textContent = text; li.querySelector('input').checked = done;
  li.querySelector('button').onclick = () => li.remove();
  $('#todoList').prepend(li);
}
addTask('Send Pritam a message', false); addTask('Spin the temple rings', false); addTask('Open this portfolio', true);
$('#todoForm').onsubmit = e => { e.preventDefault(); const v = $('#todoIn').value.trim(); if (v) addTask(v, false); $('#todoIn').value = ''; };

/* tic-tac-toe */
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let cells, over, wait;
const board = $('#board'), msg = $('#tttMsg');
const btns = Array.from({ length: 9 }, (_, i) => { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => turn(i); board.append(b); return b; });
const put = (i, v) => { cells[i] = v; btns[i].textContent = btns[i].dataset.v = v; btns[i].setAttribute('aria-label', `Square ${i + 1} ${v || 'empty'}`); };
function check() {
  const l = lines.find(l => cells[l[0]] && l.every(i => cells[i] === cells[l[0]]));
  if (l) { l.forEach(i => btns[i].classList.add('win')); msg.textContent = cells[l[0]] === 'X' ? 'You win.' : 'The computer wins.'; return over = true; }
  if (cells.every(Boolean)) { msg.textContent = 'A draw.'; return over = true; }
  return false;
}
function turn(i) {
  if (over || wait || cells[i]) return;
  put(i, 'X'); if (check()) return;
  wait = setTimeout(() => {
    const free = cells.map((v, i) => v ? -1 : i).filter(i => i >= 0);
    const finds = v => free.find(i => lines.some(l => l.includes(i) && l.filter(j => cells[j] === v).length === 2));
    put(finds('O') ?? finds('X') ?? (cells[4] ? free[rand(free.length)] : 4), 'O');
    wait = 0; check();
  }, 350);
}
function reset() { clearTimeout(wait); wait = 0; over = false; cells = Array(9).fill(''); btns.forEach((b, i) => { b.classList.remove('win'); put(i, ''); }); msg.textContent = 'You are X. Your move.'; }
$('#tttReset').onclick = reset; reset();

/* weather sky */
for (let i = 0; i < 24; i++) { const d = document.createElement('i'); d.style.cssText = `left:${i * 4.3}%;animation-delay:-${(i * 37 % 80) / 100}s`; $('#rain').append(d); }
$$('.seg button').forEach(b => b.onclick = () => { $('#sky').dataset.w = b.dataset.w; $$('.seg button').forEach(o => o.setAttribute('aria-pressed', o === b)); });

/* password */
let pwd = '', scramble;
function generate() {
  const set = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%&*?', n = +$('#len').value;
  pwd = Array.from({ length: n }, () => set[rand(set.length)]).join('');
  clearInterval(scramble); let k = calm ? n : 0;
  const show = () => { $('#pw').textContent = pwd.slice(0, k) + Array.from({ length: n - k }, () => set[rand(set.length)]).join(''); if (k++ >= n) clearInterval(scramble); };
  show(); if (!calm) scramble = setInterval(show, 30);
  $('#copy').textContent = 'Copy';
}
$('#gen').onclick = generate;
$('#len').oninput = e => { $('#lenV').textContent = e.target.value; generate(); };
$('#copy').onclick = async () => { if (!pwd) return; try { await navigator.clipboard.writeText(pwd); $('#copy').textContent = 'Copied'; } catch { $('#copy').textContent = 'Select and copy'; } };

/* cat */
const cat = $('#cat');
addEventListener('pointermove', e => {
  const r = cat.getBoundingClientRect(), dx = e.clientX - r.x - r.width / 2, dy = e.clientY - r.y - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 120);
  $('#pupils').setAttribute('transform', `translate(${dx / d * 8 * k} ${dy / d * 7 * k})`);
}, { passive: true });
cat.onclick = () => { cat.classList.remove('pet'); void cat.offsetWidth; cat.classList.add('pet'); $('#purr').textContent = 'Purr…'; };

/* skill marbles */
const mc = $('#marbles');
const balls = [['HTML5',95],['React',90],['CSS3',90],['OOP',90],['JavaScript',85],['WordPress',70]].map(([n, v], i) => ({ n, v, x: 0, y: 0, vx: (i % 2 ? -1 : 1) * 2, vy: 0, r: 0 }));
let held = null, hp = null, placed = false;
mc.onpointerdown = e => { const p = local(e, mc); held = balls.find(b => Math.hypot(b.x - p.x, b.y - p.y) < b.r) || null; hp = p; if (held) mc.setPointerCapture(e.pointerId); };
mc.onpointermove = e => { if (held) hp = local(e, mc); };
mc.onpointerup = mc.onpointercancel = () => held = null;
loop(mc, () => {
  const [x, w, h] = fit(mc), base = Math.max(46, Math.min(w / 8.4, 74));
  balls.forEach((b, i) => {
    b.r = base * Math.pow(b.v / 95, 2);
    if (!placed) { b.x = w * (i % 3 + .5) / 3; b.y = h * (i < 3 ? .2 : .5); }
    if (b === held) { b.vx = (hp.x - b.x) * .35; b.vy = (hp.y - b.y) * .35; }
    else { b.vy += .35; b.vx *= .995; b.vy *= .995; }
    b.x += b.vx; b.y += b.vy;
  });
  placed = true;
  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, o = a.r + b.r - d;
      if (o <= 0) continue;
      const nx = dx / d, ny = dy / d;
      a.x -= nx * o / 2; a.y -= ny * o / 2; b.x += nx * o / 2; b.y += ny * o / 2;
      const s = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (s < 0) { a.vx += nx * s * .85; a.vy += ny * s * .85; b.vx -= nx * s * .85; b.vy -= ny * s * .85; }
    }
    balls.forEach(b => {
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .7; }
      if (b.x > w - b.r) { b.x = w - b.r; b.vx = -Math.abs(b.vx) * .7; }
      if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy) * .7; }
      if (b.y > h - b.r) { b.y = h - b.r; b.vy = -Math.abs(b.vy) * .5; }
    });
  }
  const cols = [css('--marigold'), css('--river'), css('--brick')];
  x.textAlign = 'center';
  balls.forEach((b, i) => {
    x.fillStyle = cols[i % 3]; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill();
    x.fillStyle = i % 3 === 2 && document.documentElement.dataset.theme === 'day' ? '#fff' : '#11133a';
    x.font = `700 ${Math.max(10, b.r * .3)}px "Anek Latin",sans-serif`; x.fillText(b.n, b.x, b.y);
    x.font = `500 ${Math.max(10, b.r * .27)}px "Anek Latin",sans-serif`; x.fillText(b.v + '%', b.x, b.y + b.r * .38);
  });
});

/* contact: same two destinations as before */
const form = $('#feedbackForm'), status = $('#status');
form.onsubmit = async e => {
  e.preventDefault();
  const data = new FormData(form), send = form.querySelector('button');
  send.disabled = true; status.textContent = 'Sending…';
  const results = await Promise.allSettled([
    fetch(form.action, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) }),
    fetch('https://formbold.com/s/917JA', { method: 'POST', body: data }).then(r => { if (!r.ok) throw new Error(r.status); })
  ]);
  send.disabled = false;
  /* the Google response is unreadable in no-cors mode, so FormBold confirms delivery */
  if (results[1].status === 'fulfilled') { status.textContent = 'Message sent. Thank you.'; form.reset(); }
  else status.textContent = 'The message could not be confirmed. Please email modakpritam06@gmail.com instead.';
};
})();
