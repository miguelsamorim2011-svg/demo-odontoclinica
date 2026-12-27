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

/* Implante: animação da montagem com imagens renderizadas; pronta a coroa, dá para girar */
const V = '?v=__V__', palco = $('#palco3d'), tela = palco.querySelector('canvas'), ctx = tela.getContext('2d'), fixa = palco.querySelector('img');
const nn = i => String(i).padStart(2, '0'), foto = n => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = `assets/dente/${n}.webp${V}`; });
const QUADROS = { 1: 20, 2: 12, 3: 12 }, CORTE = [180, 0, 360, 625];
let filme, giro, etapa = 3, vez = 0, angulo = 3;
const pausa = ms => new Promise(r => setTimeout(r, ms));
function marcar(n) { etapa = n; document.querySelectorAll('#etapas button').forEach(b => { const s = +b.dataset.n === n; s ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); if (s) $('#peca').textContent = b.dataset.t; }); }
function pintar(n, i) { ctx.clearRect(0, 0, 720, 720); ctx.drawImage(filme.base, 0, 0); if (n) { ctx.clearRect(...CORTE); ctx.drawImage(filme[n][i], CORTE[0], CORTE[1]); } }
const carregarFilme = async () => { if (filme) return; const f = {}; [f.base, f[1], f[2], f[3]] = await Promise.all([foto('n0'), ...[1, 2, 3].map(n => Promise.all([...Array(QUADROS[n])].map((_, i) => foto(`n${n}_${nn(i)}`))))]); filme = f; };
function rodar(n, eu) { return new Promise(fim => { const dur = n === 1 ? 1500 : 850, t0 = performance.now(); (function q(t) { if (eu !== vez) return fim(false); const k = Math.min(1, Math.max(0, (t - t0) / dur)); pintar(n, Math.round(k * (QUADROS[n] - 1))); k < 1 ? requestAnimationFrame(q) : fim(true); })(t0); }); }
async function montar(de, ate) { // coloca as peças, uma por uma
  const eu = ++vez; palco.classList.remove('gira'); angulo = 3;
  try { await carregarFilme(); } catch { marcar(ate); return; }
  if (eu !== vez) return;
  tela.hidden = false; fixa.hidden = true;
  if (de === 1 && ate === 3) { pintar(0); await pausa(450); }
  for (let n = de; n <= ate; n++) { if (eu !== vez) return; marcar(n); if (quieto) { pintar(n, QUADROS[n] - 1); continue; } if (!await rodar(n, eu)) return; if (n < ate) await pausa(700); }
  if (eu === vez && ate === 3) palco.classList.add('gira');
}
$('#etapas').onclick = e => { const b = e.target.closest('button'); if (!b) return; b.dataset.n ? montar(+b.dataset.n, +b.dataset.n) : montar(1, 3); };
let px = null, acum = 3;
palco.addEventListener('pointerdown', async e => { if (!palco.classList.contains('gira')) return; px = e.clientX; acum = angulo; palco.setPointerCapture(e.pointerId); giro ||= Promise.all([...Array(13)].map((_, i) => foto(`h3_${nn(i)}`))); });
palco.addEventListener('pointermove', async e => { if (px === null) return; acum = Math.max(0, Math.min(12, acum + (e.clientX - px) / 26)); px = e.clientX; const q = Math.round(acum); if (q === angulo) return; angulo = q; const eu = vez, g = await giro; if (eu === vez && angulo === q) { ctx.clearRect(0, 0, 720, 720); ctx.drawImage(g[q], 0, 0); } });
for (const n of ['pointerup', 'pointercancel']) palco.addEventListener(n, () => px = null);
if (quieto) palco.classList.add('gira'), carregarFilme().then(() => { tela.hidden = false; fixa.hidden = true; pintar(3, 11); }).catch(() => {});
else new IntersectionObserver(([x], o) => { if (x.isIntersecting) { o.disconnect(); montar(1, 3); } }, { threshold: .4 }).observe(palco);

/* Qual é o seu caso */
const casos = {
  um: ['Implante com coroa', 'Um implante no lugar da raiz e um dente novo por cima. Os dentes vizinhos não precisam ser desgastados para segurar o novo.'],
  todos: ['Prótese protocolo', 'Uma arcada inteira e fixa, presa sobre alguns implantes. Não se tira para dormir. Precisa de boa escovação em casa e de manutenção na clínica.'],
  solta: ['Overdenture', 'Uma dentadura que se encaixa em implantes. Fica mais firme para comer e falar, e você continua tirando para limpar.'],
  forma: ['Lentes dentais', 'Lâminas finas coladas na frente dos dentes que aparecem no sorriso, para ajustar forma, cor e pequenos espaços.'],
  cor: ['Clareamento', 'Clareia os dentes naturais com acompanhamento do dentista. Coroas, lentes e restaurações não mudam de cor. Na imagem: antes à esquerda, depois à direita (ilustração).'],
  outro: ['Conte para a clínica', 'Dor, dente quebrado, gengiva sangrando, aparelho ou qualquer outra dúvida: escreva o que está sentindo no WhatsApp e marque uma avaliação.', 'Olá! Tenho outro problema e gostaria de marcar uma avaliação. O que está acontecendo é: ']
};
function caso(k) { const [t, x, msg] = casos[k]; $('#r-zap').href = 'https://wa.me/5561995046448?text=' + encodeURIComponent(msg || 'Olá! Gostaria de marcar uma avaliação.'); $('#r-titulo').textContent = t; $('#r-texto').textContent = x;
  let im = $(`#arcada [data-k=${k}]`); if (!im) { im = new Image(); im.alt = ''; im.dataset.k = k; im.src = `assets/dente/a_${k}.webp${V}`; $('#arcada').append(im); }
  im.decode().catch(() => {}).then(() => { if ($('#opcoes [aria-pressed=true]').dataset.k === k) document.querySelectorAll('#arcada img').forEach(y => y.classList.toggle('on', y === im)); });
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
