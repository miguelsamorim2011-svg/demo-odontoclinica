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

/* Etapas do implante */
$('#etapas').onclick = e => { const b = e.target.closest('button'); if (!b) return;
  document.querySelectorAll('#etapas button').forEach(x => x.toggleAttribute('aria-current', x === b)); b.setAttribute('aria-current', 'step'); $('#peca').textContent = b.dataset.t; window.etapa3d?.(+b.dataset.n); };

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
  cor: ['Clareamento', 'Clareia os dentes naturais com acompanhamento do dentista. Coroas, lentes e restaurações não mudam de cor.', () => '#fff', []],
  outro: ['Conte para a clínica', 'Dor, dente quebrado, gengiva sangrando, aparelho ou qualquer outra dúvida: escreva o que está sentindo no WhatsApp e marque uma avaliação.', () => naturais, [], 0, 'Olá! Tenho outro problema e gostaria de marcar uma avaliação. O que está acontecendo é: ']
};
function caso(k) { const [t, x, cor, pinos, base, msg] = casos[k]; $('#r-zap').href = 'https://wa.me/5561995046448?text=' + encodeURIComponent(msg || 'Olá! Gostaria de marcar uma avaliação.'); $('#r-titulo').textContent = t; $('#r-texto').textContent = x; $('#base').setAttribute('opacity', base ? 1 : 0);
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
