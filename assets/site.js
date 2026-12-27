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

/* Implante: imagens renderizadas; na etapa 3 dá para girar */
const V = '?v=__V__', palco = $('#palco3d'), giro = [...Array(13)].map((_, i) => `assets/dente/h3_${String(i).padStart(2, '0')}.webp${V}`);
let etapa = 3, quadro = 3, cache = [];
const base = palco.querySelector('img');
function mostrar(src, suave) {
  const n = suave ? base.cloneNode() : palco.lastElementChild; if (!suave) { n.src = src; return; }
  n.style.opacity = 0; n.onload = () => { requestAnimationFrame(() => requestAnimationFrame(() => { n.style.opacity = 1; [...palco.children].forEach(x => { if (x !== n) x.style.opacity = 0; }); })); setTimeout(() => { while (palco.firstElementChild !== n && palco.contains(n)) palco.firstElementChild.remove(); }, 450); };
  n.src = src; palco.append(n);
}
function carregar() { if (!cache.length) cache = [...giro, `assets/dente/h1.webp${V}`, `assets/dente/h2.webp${V}`].map(s => { const i = new Image(); i.src = s; return i; }); }
addEventListener('load', () => setTimeout(carregar, 600)); palco.classList.add('gira');
let px = null, acum = 0;
palco.addEventListener('pointerdown', e => { if (etapa !== 3) return; carregar(); px = e.clientX; acum = quadro; palco.setPointerCapture(e.pointerId); });
palco.addEventListener('pointermove', e => { if (px === null) return; acum = Math.max(0, Math.min(12, acum + (e.clientX - px) / 26)); px = e.clientX; const q = Math.round(acum); if (q !== quadro) { quadro = q; mostrar(giro[q]); } });
for (const n of ['pointerup', 'pointercancel']) palco.addEventListener(n, () => px = null);
$('#etapas').onclick = e => { const b = e.target.closest('button'); if (!b || +b.dataset.n === etapa) return; etapa = +b.dataset.n; quadro = 3;
  document.querySelectorAll('#etapas button').forEach(x => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'step'); $('#peca').textContent = b.dataset.t; palco.classList.toggle('gira', etapa === 3);
  mostrar(etapa === 3 ? giro[3] : `assets/dente/h${etapa}.webp${V}`, true); };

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
