const $ = s => document.querySelector(s), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Prazo de 12 horas, gravado na publicação */
const fim = Number($('meta[name=prazo]').content) * 1000, conta = $('#conta');
(function tique() {
  if (!fim) return void (conta.textContent = '.');
  const r = fim - Date.now();
  if (r <= 0) { [...document.body.children].forEach(e => e.hidden = e.id !== 'fechado'); return; }
  const s = Math.floor(r / 1000), p = n => String(n).padStart(2, '0');
  conta.innerHTML = `: restam <b>${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}</b>`;
  setTimeout(tique, 1000);
})();

/* Comidas: cada uma tem casca, miolo e o lugar das três mordidas */
let semente = 7; const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
const milho = (() => {
  let g = ''; const cores = ['#ffc53a', '#ffd15a', '#f8b526', '#ffcb49'];
  for (let i = 0; i < 17; i++) for (let j = -4; j <= 4; j++) {
    const x = 62 + i * 29, a = j / 4.600, y = 300 + Math.sin(a * 1.450) * 122, h = 31 * Math.cos(a * 1.250) + 3;
    g += `<rect x="${x + (j & 1 ? 9 : 0)}" y="${y - h / 2}" width="27" height="${h - 1.500}" rx="${Math.min(10, h / 2.600)}" fill="${cores[Math.floor(sorte() * 4)]}"/><rect x="${x + (j & 1 ? 9 : 0) + 6}" y="${y - h / 2 + h * .16}" width="11" height="${h * .18}" rx="3" fill="#fff" opacity=".55"/>`;
  } return g;
})();
const amendoins = (cor, claro, n, s) => { semente = s; let g = '';
  for (let i = 0; i < n; i++) { const c = i % 6, l = Math.floor(i / 6), x = 128 + c * 69 + (l & 1 ? 26 : 0) + sorte() * 18, y = 150 + l * 56 + sorte() * 16, r = sorte() * 180;
    g += `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="31" ry="20" fill="${cor}"/><ellipse cx="-3" cy="-5" rx="20" ry="8" fill="${claro}"/><path d="M-29 1q29 9 58 0" fill="none" stroke="#7a3d16" stroke-width="2.500" opacity=".5"/></g>`; } return g; };
const maca = 'M300 158C262 112 158 104 104 184C44 276 92 470 196 538C238 565 268 540 300 540C332 540 362 565 404 538C508 470 556 276 496 184C442 104 338 112 300 158Z';
const sabugo = 'M70 300C70 205 150 172 300 170C450 168 552 214 566 300C552 386 450 432 300 430C150 428 70 395 70 300Z';
const naco = 'M96 300C92 190 180 118 306 116C440 114 520 190 512 296C504 408 420 470 300 474C176 478 100 408 96 300Z';
const doce = 'M128 112Q300 92 474 116Q498 120 500 146Q512 300 496 456Q492 482 466 484Q300 502 134 484Q106 480 104 454Q90 300 102 140Q104 116 128 112Z';
const comidas = {
  maca: { nome: 'a maçã', forma: maca, gira: 6, dentro: '#fdf0cf', migalha: '#fdf0cf',
    casca: `<path d="${maca}" fill="#d92f3f"/><path d="M300 158C338 112 442 104 496 184C556 276 508 470 404 538C362 565 332 540 300 540C420 500 470 330 400 200C370 150 330 140 300 158Z" fill="#a81b32"/><path d="M134 232C150 186 192 166 226 172C190 190 166 222 158 290C152 330 122 290 134 232Z" fill="#ff8a86"/><g fill="#ffb3a0" opacity=".7"><circle cx="230" cy="300" r="4"/><circle cx="270" cy="360" r="4"/><circle cx="210" cy="400" r="4"/><circle cx="320" cy="290" r="4"/><circle cx="180" cy="350" r="3"/><circle cx="250" cy="460" r="4"/><circle cx="340" cy="420" r="4"/><circle cx="300" cy="230" r="3"/></g>`,
    miolo: '<path d="M300 205C250 250 250 440 300 500C350 440 350 250 300 205Z" fill="#f4dfa4"/><ellipse cx="282" cy="350" rx="9" ry="20" fill="#5b2a17" transform="rotate(14 282 350)"/><ellipse cx="320" cy="350" rx="9" ry="20" fill="#5b2a17" transform="rotate(-14 320 350)"/>',
    cima: '<path d="M298 172C292 124 304 82 334 44L352 54C326 92 316 130 318 172Z" fill="#5b2f1d"/><path d="M322 104C360 40 446 28 506 62C470 122 392 142 322 104Z" fill="#3f9a56"/><path d="M322 104C384 96 446 84 506 62C470 122 392 142 322 104Z" fill="#2b7a42"/>', mordidas: [[508, 300, 98], [92, 392, 92], [176, 168, 84]] },
  milho: { nome: 'o milho', forma: sabugo, gira: -32, dentro: '#f6e2ae', migalha: '#ffc53a', baixo: '<path d="M250 170C150 120 40 170 -30 262C10 268 20 290 6 330C60 440 160 480 260 430Z" fill="#7dbb57"/><path d="M190 206C110 210 30 250 -30 262C10 268 20 290 6 330C70 330 130 370 190 400Z" fill="#a9d574"/>',
    casca: `<path d="${sabugo}" fill="#e49a17"/>${milho}<path d="M70 300C70 395 150 428 300 430C450 432 552 386 566 300C520 370 420 392 300 390C180 390 110 370 70 300Z" fill="#b86a07" opacity=".32"/>`,
    miolo: [...Array(70)].map((_, i) => `<ellipse cx="${80 + (i % 14) * 36 + (i / 14 & 1) * 18}" cy="${205 + Math.floor(i / 14) * 48}" rx="9" ry="13" fill="#dcb975"/>`).join(''),
    cima: '<path d="M176 196C112 214 60 250 4 262C48 268 72 292 64 336C110 350 150 380 196 412C160 350 150 260 176 196Z" fill="#5fa244"/>', mordidas: [[440, 178, 84], [330, 428, 84], [190, 420, 74]] },
  carne: { nome: 'o churrasco', forma: naco, gira: -14, dentro: '#d8575a', migalha: '#6e2b1c', baixo: '<path d="M-60 312L700 286L742 291L700 300L-60 326Z" fill="#7c879d"/><path d="M-60 312L700 286L742 291L-60 318Z" fill="#c9d1e0"/>',
    casca: `<path d="${naco}" fill="#7a2f1d"/><path d="M96 300C92 190 180 118 306 116C440 114 520 190 512 296C494 214 420 166 306 168C190 170 120 214 96 300Z" fill="#ffe9bd"/><path d="M104 256C128 176 200 134 306 132C410 130 482 172 506 244C470 184 400 152 306 153C206 154 140 190 104 256Z" fill="#f0c070"/><g stroke="#3f140c" stroke-width="19" stroke-linecap="round" opacity=".85"><path d="M176 268L262 420M256 226L360 416M346 216L438 380M430 232L478 316"/></g><path d="M130 380C180 440 250 456 310 452C400 448 460 410 490 350C460 440 400 472 300 474C210 476 150 440 130 380Z" fill="#4d1a10" opacity=".7"/><path d="M150 262q30-44 84-58" fill="none" stroke="#c46f48" stroke-width="9" stroke-linecap="round"/>`,
    miolo: '<path d="M150 300C150 220 220 180 306 180C400 180 460 226 456 300C450 380 390 416 300 418C210 418 152 376 150 300Z" fill="#ee7a78"/><g stroke="#f7aaa0" stroke-width="5" stroke-linecap="round"><path d="M200 250l40 20M300 230l36 24M380 280l30 30M240 340l44 14M330 350l40 6"/></g>', cima: '', mordidas: [[474, 178, 94], [128, 396, 90], [150, 170, 80]] },
  pe: { nome: 'o pé de moleque', forma: doce, gira: 9, dentro: '#c9742c', migalha: '#d98a3d',
    casca: `<path d="${doce}" fill="#9a4d18"/><path d="M134 484Q300 502 466 484Q492 482 496 456L498 420Q480 452 452 454Q300 470 146 454Q112 450 104 420L104 454Q106 480 134 484Z" fill="#6d300d"/>${amendoins('#dc9448', '#f4bd78', 36, 11).replace(/$/, '')}<path d="M128 140Q220 122 330 122" fill="none" stroke="#ffd9a0" stroke-width="10" stroke-linecap="round" opacity=".75"/>`,
    miolo: amendoins('#f6d9a4', '#fff0cf', 36, 23), cima: '', mordidas: [[494, 140, 98], [112, 470, 92], [300, 496, 84]] }
};
const dentes = ([x, y, r], k) => { // mordida com a marca dos dentes na borda
  const n = 13, q = r * k; let s = `<circle cx="${x}" cy="${y}" r="${q}"/>`;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .2; s += `<circle cx="${x + Math.cos(a) * q}" cy="${y + Math.sin(a) * q}" r="${q * .235}"/>`; } return s;
};
const caixa = $('#comida'), hero = $('#inicio'); let atual = 'maca', quantas = 1;
function servir(animar) {
  const c = comidas[atual], m = c.mordidas.slice(0, quantas);
  caixa.innerHTML = `<svg viewBox="0 0 600 600" aria-hidden="true"><defs><clipPath id="cf"><path d="${c.forma}"/></clipPath>
<mask id="mc" maskUnits="userSpaceOnUse" x="-100" y="-100" width="900" height="800"><rect x="-100" y="-100" width="900" height="800" fill="#fff"/><g fill="#000">${m.map(b => dentes(b, 1.200)).join('')}</g></mask>
<mask id="mm" maskUnits="userSpaceOnUse" x="-100" y="-100" width="900" height="800"><rect x="-100" y="-100" width="900" height="800" fill="#fff"/><g fill="#000">${m.map(b => dentes(b, .860)).join('')}</g></mask></defs>
<g transform="rotate(${c.gira} 300 300)">${c.baixo || ''}<g mask="url(#mm)"><g clip-path="url(#cf)"><path d="${c.forma}" fill="${c.dentro}"/>${c.miolo}</g></g><g mask="url(#mc)"><g clip-path="url(#cf)">${c.casca}</g></g>${c.cima}</g></svg>`;
  caixa.setAttribute('aria-label', quantas < 3 ? `Morder ${c.nome}` : `Trocar por outro: ${c.nome}`);
  if (!animar || quieto) return;
  const svg = caixa.firstChild;
  svg.animate(quantas ? [{ transform: 'scale(1)' }, { transform: 'scale(.955) rotate(-2.500deg)' }, { transform: 'scale(1)' }] : [{ transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  if (!quantas) return;
  const [x, y] = c.mordidas[quantas - 1], g = svg.querySelector('g[transform]');
  for (let i = 0; i < 9; i++) { const f = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); f.setAttribute('cx', x); f.setAttribute('cy', y); f.setAttribute('r', 4 + Math.random() * 7); f.setAttribute('fill', c.migalha); g.append(f);
    const dx = (Math.random() - .5) * 190; f.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${dx * .6}px,${-40 - Math.random() * 40}px)`, opacity: 1, offset: .35 }, { transform: `translate(${dx}px,230px)`, opacity: 0 }], { duration: 750, easing: 'ease-in', fill: 'forwards' }).onfinish = () => f.remove(); }
}
caixa.onclick = () => { quantas = (quantas + 1) % 4; servir(true); };
document.querySelectorAll('.cardapio input').forEach(i => { i.onchange = () => { atual = i.value; hero.dataset.comida = atual; quantas = 1; servir(true); }; if (i.checked) { atual = i.value; hero.dataset.comida = atual; } });
servir(false);

/* Etapas do implante */
$('#etapas').onclick = e => { const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#etapas button').forEach(x => x.toggleAttribute('aria-current', x === b)); b.setAttribute('aria-current', 'step'); window.etapa3d?.(+b.dataset.n); };

/* Arcada: 14 dentes vistos de cima */
const larg = [42, 42, 33, 33, 34, 31, 36, 36, 31, 34, 33, 33, 42, 42], alt = [48, 48, 42, 41, 39, 32, 32, 32, 32, 39, 41, 42, 48, 48];
const curva = u => [220 + 158 * Math.sin(u), 318 - 262 * Math.pow(Math.max(0, Math.cos(u * .960)), .9)];
const pontos = []; { const T = 1500, c = []; let s = 0, a = curva(-1.500); for (let i = 1; i <= T; i++) { const b = curva(-1.500 + 3 * i / T); s += Math.hypot(b[0] - a[0], b[1] - a[1]); c.push([s, ...b]); a = b; }
  const soma = larg.reduce((x, y) => x + y), k = s / soma; let ac = 0; larg.forEach((l, i) => { const alvo = (ac + l / 2) * k, j = Math.max(1, c.findIndex(q => q[0] >= alvo)), p = c[j], q = c[Math.min(T - 1, j + 5)], o = c[Math.max(0, j - 5)]; pontos.push([p[1], p[2], Math.atan2(q[2] - o[2], q[1] - o[1]) * 180 / Math.PI, l * k - 2.500, alt[i]]); ac += l; }); }
const fio = [...Array(121)].map((_, i) => curva(-1.38 + 2.76 * i / 120).map(v => v.toFixed(1)).join(' ')).join(' L');
$('#arcada').innerHTML = `<path d="M${fio}" fill="none" stroke="#e58f95" stroke-width="82" stroke-linecap="round" stroke-linejoin="round"/><path id="base" d="M${fio}" fill="none" stroke="#f7c4c4" stroke-width="66" stroke-linecap="round" stroke-linejoin="round" opacity="0"/>` +
  pontos.map(([x, y, a, w, h], i) => `<g transform="translate(${x} ${y}) rotate(${a})"><rect class="d" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${i > 3 && i < 10 ? 11 : 14}" stroke="#c9b98f" stroke-width="1.500"/>${i < 4 || i > 9 ? `<path class="s" d="M${-w * .27} 0H${w * .27}M0 ${-h * .25}V${h * .25}" stroke="#c9b98f" stroke-width="2.500" stroke-linecap="round"/>` : ''}<g class="p" opacity="0"><circle r="12" fill="#12265e"/><path d="M-5-4l10 3M-5 1l10 3" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/></g></g>`).join('');
const naturais = '#fbf3dc', casos = {
  um: ['Implante com coroa', 'Um implante no lugar da raiz e um dente novo por cima. Os dentes vizinhos não precisam ser desgastados para segurar o novo.', i => i === 10 ? '#94b2ff' : naturais, [10]],
  todos: ['Prótese protocolo', 'Uma arcada inteira e fixa, presa sobre alguns implantes. Não se tira para dormir. Precisa de boa escovação em casa e de manutenção na clínica.', () => '#94b2ff', [2, 5, 8, 11]],
  solta: ['Overdenture', 'Uma dentadura que se encaixa em implantes. Fica mais firme para comer e falar, e você continua tirando para limpar.', () => '#fff', [4, 9], 1],
  forma: ['Lentes dentais', 'Lâminas finas coladas na frente dos dentes que aparecem no sorriso, para ajustar forma, cor e pequenos espaços.', i => i > 3 && i < 10 ? '#94b2ff' : naturais, []],
  cor: ['Clareamento', 'Clareia os dentes naturais com acompanhamento do dentista. Coroas, lentes e restaurações não mudam de cor.', () => '#fff', []]
};
function caso(k) { const [t, x, cor, pinos, base] = casos[k]; $('#r-titulo').textContent = t; $('#r-texto').textContent = x; $('#base').setAttribute('opacity', base ? 1 : 0);
  document.querySelectorAll('#arcada .d').forEach((d, i) => d.setAttribute('fill', cor(i))); document.querySelectorAll('#arcada .p').forEach((p, i) => p.setAttribute('opacity', pinos.includes(i) ? 1 : 0)); document.querySelectorAll('#arcada > g').forEach((g, i) => g.querySelector('.s')?.setAttribute('opacity', pinos.includes(i) ? 0 : 1));
  document.querySelectorAll('#opcoes button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); }
$('#opcoes').onclick = e => { const b = e.target.closest('button'); if (b) caso(b.dataset.k); }; caso('um');

/* Aberto agora, no horário de Brasília */
{ const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const h = +p.hour + p.minute / 60, d = p.weekday, fecha = d === 'Sun' ? 0 : d === 'Sat' ? 12 : 18;
  $('#aberto').textContent = h >= 8.500 && h < fecha ? `Aberto agora, até as ${fecha}h` : fecha && h < 8.500 ? 'Fechado agora. Abre hoje às 8h30' : d === 'Sat' || d === 'Sun' ? 'Fechado agora. Abre segunda às 8h30' : `Fechado agora. Abre amanhã às 8h30`; }

/* Logo e fotos autorizadas entram sozinhas quando o nome delas estiver em fotos/lista.json */
fetch('fotos/lista.json').then(r => r.json()).then(l => {
  if (l.logo) $('#logo').innerHTML = `<img src="fotos/${l.logo}" alt="">`;
  if (l.fotos?.length) { $('#fotos').hidden = false; $('#fotos .grade').innerHTML = l.fotos.map(f => `<img src="fotos/${f.arquivo}" alt="${f.descricao}" loading="lazy">`).join(''); }
}).catch(() => {});
