(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const pick = s => s[Math.random() * s.length | 0];
const noise = '01<>[]{}/\\#$%&*+=';

/* boot sequence */
const boot = $('#boot');
const endBoot = () => { boot.classList.add('done'); removeEventListener('keydown', endBoot); };
if (calm) endBoot(); else {
  addEventListener('keydown', endBoot); boot.onclick = endBoot;
  ['booting pritam.os ...', '[ ok ] mounting /home/kalna', '[ ok ] loading projects', '[ ok ] starting web server', '[ ok ] compiling skills', 'access granted.']
    .forEach((l, i) => setTimeout(() => $('#bootLog').textContent += l + '\n', i * 260));
  setTimeout(endBoot, 2000);
}

/* matrix rain */
const rc = $('#rain'), rx = rc.getContext('2d');
let drops = [];
function sizeRain() { rc.width = innerWidth; rc.height = innerHeight; drops = Array.from({ length: Math.ceil(innerWidth / 16) }, () => Math.random() * -60); }
addEventListener('resize', sizeRain); sizeRain();
function rainStep() {
  rx.fillStyle = 'rgba(5,8,10,.12)'; rx.fillRect(0, 0, rc.width, rc.height);
  rx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--hi'); rx.font = '15px monospace';
  drops.forEach((y, i) => { rx.fillText(pick(noise), i * 16, y * 16); drops[i] = y * 16 > rc.height && Math.random() > .97 ? 0 : y + 1; });
}
if (!calm) setInterval(rainStep, 60);

/* portrait in characters: decodes in, then flickers */
const art = ["                                        ..::....                              ", "                                     .:::--::::::..                           ", "                                   .:::::::..........                         ", "                                 .:::-==++++++++=-....                        ", "                                ...=**#####******+-....                       ", "                                ..=*######*****++++-:...                      ", "                                .:+**######*****+++=-...                      ", "                                .:+****+++***++=-----:..                      ", "                                .:+*==-:::-=+-...:::-:..                      ", "                                 :+*+=+-=++*#+-=----=-:.                      ", "                                +*+####***##%*==+++*+--:                      ", "                                +**#%%####*+*=-=+**++-::                      ", "                                +#**##%%##+==--=***+=--                       ", "                                 ##*####*+++++=-==+==-:                       ", "                                  -+**#*--++++=-:-=-:                         ", "                                   :****+**++=---=--                          ", "                                    ++*******+==---:                          ", "                                    +*+++++++=-----                           ", "                                    +**+===---:::::                           ", "                                   =****++==---::::                           ", "                                  *=****++===------:                          ", "                             =+#%@@*+***++++==------++=-                      ", "                        =+#%@@@@%%%%#+++++++==-=====#*####**+-                ", "                    +*#%@@@@%%%@%%%%%%***+++=======#%*#%%%%%%%%#+             ", "                +#%@@@@@%%%%@@%%%%%%%%%#**++++++++#%*+##%%%%%%%%@%*-          ", "              *%@@@%%@%%%%%%%@%%%%%%%%%#*%+=*****#%*+###%%%%#%%%%%%%*         ", "            =%@@@%%%%%%%%%%%%%%%%%%%%%%%%%%+****%#+*#%##%%%#*##%%#%%##        ", "            @@@%@%%%%%%%%%%%%%%%%%%%%%%%%%#****%%+*%%##%%%%%**##%#%%##+       ", "           #@@@%%%#%%%%%@%%%%%%%%%%%%%%%%%%%%+#%*#%%%%%%%%%%#*##%##%##*       ", "          =@%%@%%%#%%%%%%@%%%%%%%%%%%%%%%%%%%##*#%%%%%%#%%%%%#*##%#%#%#=      ", "          #@%%%%%%#%%%%%@@%%%%%%%%%%%%%%%%%%%+:-+#%%%%%%%%%%%%*####%###*-     ", "          @@%%##%%%%%@@%%%%%%%%%%%%%%%%%%%%%%=---=#%%%%%%%%%%%##**%%#*%*+     ", "         #@%%%##%%%%@%%##%%@%%%%%%%%%%%%%%%%#+---=*%%%%%#*%%%####+#%+*%*+     ", "         %@%%%%#%%%@%#%%%@@%%%%%%@%%%%%%%%%%#*--=+#%%%%%%#%%%####***+%**+     ", "        +@%%%%%#%@@#*%@@@@%%%%%%%%%%%%%%%%%%%###%%%%%%%%%%%%###**+*+#%+*+     ", "        #%%%%%%%%%#+#%%%%%%%%%%%%%%%%%%%%@%%%%+++*%%%%%%%%%%%##*+=+#%**#=     ", "       =@%%%%%%%%#*=*%%%%%%%%%@%%%%%%%%%%%%%%#=--=+#%%%%%%%%%###==+%#*##*     ", "       %@@%%%%%%%##=#%%%%%%%%%@%%%%%@%%%%%@%%%=--==*#%%%%%%%%%#+--+####**=    ", "      +@%%%%%%%%%*#+*%%%%%%%%%@@%%%%%%%%%%@%%%---==#%%%%%%%%###--=+###****    ", "      %%%%%%%%%%%#+*%%%%%%%%%%%%%%%%%@%%%%@%%%*=++*#%%%%%%%%#**--=+#%#*#%#+   ", "     *@%%%%%%%%%%%*+@%%%%%%%%%%%%%%%%@%%%%%%%%%#%%%%%%%%%%%%#**+=-=###%%%#%   ", "    #@%%%%%%%%%%%%#*@%%%%%%%%%%%%%%@%@@%%%%%%%%%%%%%%%%%%%%#*++**==*##%%###   ", "    @%%%%%%%%@@%%%*+@@%%%%%%%%%%%%%@@@%%%%%%%%%%%%%%%%%%%%#*++**#==#%%%%##*   ", "   =%%%%%%%%%%%%%*  @@%%%%%%%%%%%%%@@%@%%%%%%%%%%%%%%%%%#*++*#**%==*%%%%%##   ", "   %%%%%%%%%%##+=   @@@%%%%%%%%%%%%%%@@%%%%%%%%%%%%%%%%****%%#*#@+=+#%%%%#*   ", "   @@@@%%%%%%##     @@@@%%%%%%%%%%%%@@%%%%%%%%%%%%%%%%%#*#%%*+*%@*--=+***+-   ", "  =@@@@@@%%%%#*    =@@@@@%%%%%%%@%%@@%%%%%%%%%%%%%%%%%%%###%**#%@*:::-++++=   ", "  *@@@@@@%%%%%*    *@@%@@@%%%%@@%%@@@%%%%%%%%%%%%%%%%%%%%##%#*#%@+:::=***+=   ", "  +@@@@%%%%%##*    #@@%%@@@%%%%%%@@@@@%%%%%%%%%%%%%%%%%%%#%#%*#%% :::=***+=   ", "   *####*+++-      %@@%@@@%%%%%%%@%%%%%%%%%%%%%%%%%%%%%%%%%%%##%+ .::=***+=.  ", "   +**#***++-      %@@@%%@@@@@@@@@@@@%%%%%%%%%%%%%%%%%%########*   ::=***+=   "];
const ascii = $('#ascii'), portrait = $('.portrait');
let shown = calm ? art.length : 0;
function drawArt() {
  ascii.textContent = art.map((row, y) => [...row].map(ch => ch === ' ' ? ' ' : y > shown || Math.random() < .008 ? pick(noise) : ch).join('')).join('\n');
}
drawArt();
if (!calm) setTimeout(() => setInterval(() => { if (shown < art.length) shown += 1.5; drawArt(); }, 70), 1800);
portrait.onclick = () => portrait.classList.toggle('open');

/* typing roles */
if (!calm) {
  const roles = ['software developer', 'web designer', 'React developer', 'AI/ML builder'];
  let r = 0, n = roles[0].length, dir = -1, hold = 30;
  setInterval(() => {
    if (hold) return void hold--;
    n += dir; $('#typed').textContent = roles[r].slice(0, n);
    if (n === 0) { dir = 1; r = (r + 1) % roles.length; } else if (n === roles[r].length) { dir = -1; hold = 25; }
  }, 70);
}

/* command line */
const out = $('#out'), cmd = $('#cmd');
function print(text, cls) { const d = document.createElement('div'); d.textContent = text; if (cls) d.className = cls; out.append(d); out.scrollTop = out.scrollHeight; }
const go = id => () => { document.getElementById(id).scrollIntoView(); return 'opening ' + id + '...'; };
const commands = {
  help: () => 'commands:\n  about  projects  skills  journey  contact\n  cv     github    whoami  theme    matrix\n  hack   clear',
  about: go('about'), projects: go('projects'), skills: go('skills'), journey: go('journey'), contact: go('contact'),
  cv: () => { open('https://drive.google.com/file/d/1gZ4FGckERtmBv0ez085_Krn_V-yYRdHe/view?usp=sharing', '_blank', 'noopener'); return 'opening CV in a new tab...'; },
  github: () => { open('https://github.com/2006pritam', '_blank', 'noopener'); return 'opening GitHub...'; },
  whoami: () => 'Pritam Kumar Modak, software developer from Kalna.',
  theme: () => { const s = ['green', 'amber', 'cyan'], d = document.documentElement; d.dataset.skin = s[(s.indexOf(d.dataset.skin || 'green') + 1) % 3]; return 'theme: ' + d.dataset.skin; },
  matrix: () => 'matrix mode ' + (document.body.classList.toggle('matrix') ? 'on' : 'off'),
  hack: () => { ['scanning...', 'bypassing firewall  [####------]', 'bypassing firewall  [##########]', 'decrypting secrets...', 'secret found: hire Pritam :)'].forEach((l, i) => setTimeout(() => print(l), i * 450)); return 'starting (just for fun)'; },
  clear: () => { out.textContent = ''; return ''; }
};
function run(line) {
  const c = line.trim().toLowerCase(); if (!c) return;
  print('$ ' + c, 'c');
  const res = Object.hasOwn(commands, c) ? commands[c]() : c + ': command not found. Type help.';
  if (res) print(res);
}
$('#cli').onsubmit = e => { e.preventDefault(); run(cmd.value); cmd.value = ''; };
$$('#chips button').forEach(b => b.onclick = () => run(b.textContent));
print('Welcome. Type help or tap a button below.');

/* sections print in; skill meters fill */
document.documentElement.classList.add('js');
const see = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; see.unobserve(e.target); e.target.classList.add('in');
  if (e.target.id === 'skills') $$('.htop li').forEach(fill);
}), { rootMargin: '0px 0px -10% 0px' });
$$('.reveal').forEach(s => see.observe(s));
$$('.htop li').forEach(li => li.insertAdjacentHTML('beforeend', '<span class="meter" aria-hidden="true"></span><span class="pct">' + li.dataset.v + '%</span>'));
function fill(li) {
  const v = +li.dataset.v, m = li.querySelector('.meter'); let k = calm ? v : 0;
  const t = setInterval(() => { const on = Math.round(k * .3); m.textContent = '█'.repeat(on) + '░'.repeat(30 - on); if (k >= v) clearInterval(t); k = Math.min(v, k + 3); }, 30);
}

/* to-do */
function addTask(text, done) {
  const li = document.createElement('li');
  li.innerHTML = '<label><input type="checkbox"><span></span></label><button type="button" aria-label="Delete task">×</button>';
  li.querySelector('span').textContent = text; li.querySelector('input').checked = done;
  li.querySelector('button').onclick = () => li.remove();
  $('#todoList').prepend(li);
}
addTask('Send Pritam a message', false); addTask('Type help in the terminal', false); addTask('Open this portfolio', true);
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
