(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const CV = 'https://drive.google.com/file/d/1gZ4FGckERtmBv0ez085_Krn_V-yYRdHe/view?usp=sharing';

/* boot: menu, log, login */
const boot = $('#boot'), desktop = $('#desktop');
let timers = [], booting = false;
const later = (f, ms) => timers.push(setTimeout(f, ms));
function powerOn() {
  timers.forEach(clearTimeout); timers = []; booting = false;
  boot.hidden = false; desktop.inert = true;
  $('#grub').hidden = false; $('#bootLog').hidden = true; $('#login').hidden = true;
  later(startBoot, 3000);
}
function startBoot() {
  if (booting) return; booting = true; timers.forEach(clearTimeout); timers = [];
  $('#grub').hidden = true; const log = $('#bootLog'); log.hidden = false; log.textContent = '';
  const lines = ['Loading Linux kernel ...', 'Loading initial ramdisk ...', '[  OK  ] Mounted /home/pritam', '[  OK  ] Started Network Manager', '[  OK  ] Started Web Server', '[  OK  ] Loaded 5 projects', '[  OK  ] Reached target Graphical Interface'];
  const step = calm ? 0 : 260;
  lines.forEach((l, i) => later(() => log.textContent += l + '\n', i * step));
  later(() => { log.hidden = true; $('#login').hidden = false; $('#login button').focus(); }, lines.length * step + (calm ? 0 : 400));
}
$$('[data-boot]').forEach((b, i) => b.onclick = () => { if (i === 1) { calm = true; document.documentElement.classList.add('calm'); } startBoot(); });
$('#login').onsubmit = e => { e.preventDefault(); boot.hidden = true; desktop.inert = false; $('#icons .icon').focus({ preventScroll: true }); };
$('#power').onclick = () => { $$('.window').forEach(close); powerOn(); };
powerOn();

/* window manager */
let z = 10, offset = 0;
const tasks = $('#tasks'), taskOf = new Map();
const top_ = () => $$('.window').filter(w => !w.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
function focusWin(w) {
  w.style.zIndex = ++z;
  $$('.window').forEach(o => o.classList.toggle('active', o === w));
  taskOf.forEach((t, o) => t.classList.toggle('on', o === w));
}
function openWin(id) {
  const w = $('#w-' + id); if (!w) return;
  if (!taskOf.has(w)) {
    const t = document.createElement('button'); t.type = 'button';
    t.innerHTML = `<svg class="ic" aria-hidden="true"><use href="#i-${w.dataset.icon}"/></svg><span></span>`;
    t.lastChild.textContent = w.dataset.title; t.setAttribute('aria-label', w.dataset.title);
    t.onclick = () => { if (!w.hidden && w.classList.contains('active')) minimise(w); else openWin(id); };
    tasks.append(t); taskOf.set(w, t);
    const n = offset++ % 6;
    w.style.left = Math.max(8, Math.min(innerWidth - w.offsetWidth - 8, 140 + n * 34)) + 'px';
    w.style.top = (56 + n * 28) + 'px';
  }
  w.hidden = false; focusWin(w);
  w.querySelector('[data-act=close]').focus({ preventScroll: true });
}
function minimise(w) { w.hidden = true; const n = top_(); if (n) focusWin(n); else taskOf.forEach(t => t.classList.remove('on')); }
function close(w) { taskOf.get(w)?.remove(); taskOf.delete(w); w.classList.remove('max'); minimise(w); }
$$('.window').forEach(w => {
  w.addEventListener('pointerdown', () => focusWin(w));
  w.querySelector('[data-act=close]').onclick = () => close(w);
  w.querySelector('[data-act=min]').onclick = () => minimise(w);
  w.querySelector('[data-act=max]').onclick = () => w.classList.toggle('max');
  const bar = w.querySelector('.tb');
  bar.ondblclick = () => w.classList.toggle('max');
  bar.onpointerdown = e => {
    if (e.target.closest('button') || w.classList.contains('max') || innerWidth < 700) return;
    const dx = e.clientX - w.offsetLeft, dy = e.clientY - w.offsetTop;
    bar.setPointerCapture(e.pointerId);
    bar.onpointermove = m => {
      w.style.left = Math.max(60 - w.offsetWidth, Math.min(innerWidth - 60, m.clientX - dx)) + 'px';
      w.style.top = Math.max(44, Math.min(innerHeight - 40, m.clientY - dy)) + 'px';
    };
    bar.onpointerup = bar.onpointercancel = () => bar.onpointermove = null;
  };
});
const menu = $('#menu'), menuBtn = $('#menuBtn');
const showMenu = on => { menu.hidden = !on; menuBtn.setAttribute('aria-expanded', on); };
menuBtn.onclick = () => showMenu(menu.hidden);
document.addEventListener('click', e => {
  const o = e.target.closest('[data-open]');
  if (o) openWin(o.dataset.open);
  if (!e.target.closest('#menuBtn')) showMenu(false);
});
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!menu.hidden) return showMenu(false); const w = top_(); if (w) close(w); });

const clock = () => $('#clock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
clock(); setInterval(clock, 10000);

/* wallpaper: a slow network that reaches for the pointer */
const wc = $('#wall'), g = wc.getContext('2d');
let nodes = [], mouse = { x: -999, y: -999 };
function sizeWall() {
  wc.width = innerWidth; wc.height = innerHeight;
  nodes = Array.from({ length: Math.min(90, innerWidth * innerHeight / 14000 | 0) }, () => ({ x: Math.random() * wc.width, y: Math.random() * wc.height, vx: Math.random() * .4 - .2, vy: Math.random() * .4 - .2 }));
  drawWall();
}
function drawWall() {
  g.clearRect(0, 0, wc.width, wc.height);
  nodes.forEach((a, i) => {
    a.x = (a.x + a.vx + wc.width) % wc.width; a.y = (a.y + a.vy + wc.height) % wc.height;
    for (const b of [...nodes.slice(i + 1), mouse]) {
      const d = Math.hypot(a.x - b.x, a.y - b.y), max = b === mouse ? 190 : 130;
      if (d < max) { g.strokeStyle = `rgba(80,170,255,${(1 - d / max) * .55})`; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
    }
    g.fillStyle = '#6fc0ff'; g.fillRect(a.x - 1.5, a.y - 1.5, 3, 3);
  });
}
addEventListener('resize', sizeWall); sizeWall();
addEventListener('pointermove', e => mouse = { x: e.clientX, y: e.clientY }, { passive: true });
(function animate() { if (!calm && boot.hidden) drawWall(); requestAnimationFrame(animate); })();

/* terminal */
const out = $('#out'), cmd = $('#cmd');
function print(text, cls) { const d = document.createElement('div'); d.textContent = text; if (cls) d.className = cls; out.append(d); d.scrollIntoView({ block: 'nearest' }); }
const show = id => () => { openWin(id); return ''; };
const commands = {
  help: () => 'about  projects  skills  journey  contact\nls  whoami  cv  github  neofetch  clear',
  about: show('about'), projects: show('projects'), skills: show('skills'), journey: show('journey'), contact: show('contact'),
  ls: () => 'about/  projects/  skills  journey  contact  resume.pdf',
  whoami: () => 'Pritam Kumar Modak, software developer from Kalna.',
  neofetch: () => 'pritam@kalna\n------------\nOS: PritamOS\nRole: Software developer\nStack: HTML, CSS, JavaScript, React\nGoal: Software developer at Google',
  cv: () => { open(CV, '_blank', 'noopener'); return 'opening CV...'; },
  github: () => { open('https://github.com/2006pritam', '_blank', 'noopener'); return 'opening GitHub...'; },
  clear: () => { out.textContent = ''; return ''; }
};
$('#cli').onsubmit = e => {
  e.preventDefault();
  const c = cmd.value.trim().toLowerCase(); cmd.value = ''; if (!c) return;
  print('pritam@kalna:~$ ' + c, 'c');
  const res = Object.hasOwn(commands, c) ? commands[c]() : c + ': command not found. Type help.';
  if (res) print(res);
};
print('Type help to see what you can do.');

/* to-do */
function addTask(text, done) {
  const li = document.createElement('li');
  li.innerHTML = '<label><input type="checkbox"><span></span></label><button type="button" aria-label="Delete task">×</button>';
  li.querySelector('span').textContent = text; li.querySelector('input').checked = done;
  li.querySelector('button').onclick = () => li.remove();
  $('#todoList').prepend(li);
}
addTask('Send Pritam a message', false); addTask('Open the Terminal app', false); addTask('Open this portfolio', true);
$('#todoForm').onsubmit = e => { e.preventDefault(); const v = $('#todoIn').value.trim(); if (v) addTask(v, false); $('#todoIn').value = ''; };

/* tic-tac-toe */
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let cells, over, wait;
const board = $('#board'), msg = $('#tttMsg');
const btns = Array.from({ length: 9 }, (_, i) => { const b = document.createElement('button'); b.type = 'button'; b.onclick = () => turn(i); board.append(b); return b; });
const put = (i, v) => { cells[i] = v; btns[i].textContent = btns[i].dataset.v = v; btns[i].setAttribute('aria-label', `Square ${i + 1} ${v || 'empty'}`); };
function check() {
  const l = lines.find(l => cells[l[0]] && l.every(i => cells[i] === cells[l[0]]));
  if (l) { l.forEach(i => btns[i].classList.add('win-cell')); msg.textContent = cells[l[0]] === 'X' ? 'You win.' : 'The computer wins.'; return over = true; }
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
function reset() { clearTimeout(wait); wait = 0; over = false; cells = Array(9).fill(''); btns.forEach((b, i) => { b.classList.remove('win-cell'); put(i, ''); }); msg.textContent = 'You are X. Your move.'; }
$('#tttReset').onclick = reset; reset();


/* weather in characters */
let weather = 'sun', frame = 0;
const flakes = Array.from({ length: 34 }, () => ({ x: Math.random() * 26 | 0, y: Math.random() * 8 | 0 }));
function sky() {
  const g = Array.from({ length: 8 }, () => Array(26).fill(' '));
  const stamp = (rows, x, y) => rows.forEach((r, j) => [...r].forEach((c, i) => { if (c !== ' ' && g[y + j]) g[y + j][x + i] = c; }));
  if (weather === 'sun') stamp(frame % 8 < 4 ? ['  \\ | /', '   .-.', '- (   ) -', '   `-\'', '  / | \\'] : ['    |', ' \\ .-. /', '  (   )', ' / `-\' \\', '    |'], 8, 1);
  else {
    flakes.forEach(f => g[3 + (f.y + (weather === 'snow' ? frame >> 1 : frame)) % 5][f.x] = weather === 'rain' ? '/' : '*');
    stamp(['   .--.', ' .(    ).', '(___.__)__)'], 7, 0);
  }
  $('#sky').textContent = g.map(r => r.join('')).join('\n'); frame++;
}
sky(); if (!calm) setInterval(sky, 160);
$$('#skySeg button').forEach(b => b.onclick = () => { weather = b.dataset.w; $$('#skySeg button').forEach(o => o.setAttribute('aria-pressed', o === b)); sky(); });

/* cat whose eyes follow you */
const cat = $('#cat');
let eyes = 'o o', happy = 0;
const drawCat = () => cat.textContent = ` /\\_/\\\n( ${happy ? '^ ^' : eyes} )\n > ${happy ? 'w' : '^'} <`;
addEventListener('pointermove', e => {
  const r = cat.getBoundingClientRect(), dx = e.clientX - r.x - r.width / 2;
  eyes = Math.abs(dx) < 60 ? 'O O' : dx < 0 ? '<o ' : ' o>';
  eyes = eyes === '<o ' ? '• o' : eyes === ' o>' ? 'o •' : eyes; drawCat();
}, { passive: true });
cat.onclick = () => { happy = 1; drawCat(); $('#purr').textContent = 'purrrr...'; setTimeout(() => { happy = 0; drawCat(); }, 1200); };
drawCat();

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
