import * as T from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
const palco = document.getElementById('palco3d');
const suave = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function iniciar() {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2));
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.12;
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
  palco.replaceChildren(r.domElement);
  const cena = new T.Scene();
  const pm = new T.PMREMGenerator(r); cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; cena.environmentIntensity = 0.55;
  const cam = new T.PerspectiveCamera(28, 1, .1, 60);
  const luz = new T.DirectionalLight('#fff4e2', 2.6); luz.position.set(-4, 7, 7); luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 2048); Object.assign(luz.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 }); luz.shadow.radius = 5; luz.shadow.normalBias = .03; cena.add(luz);
  const mundo = new T.Group(); cena.add(mundo);
  const M = (cor, o = {}) => new T.MeshPhysicalMaterial({ color: cor, roughness: .4, side: T.DoubleSide, shadowSide: T.BackSide, ...o });
  const esmalte = M('#f4ead6', { side: T.FrontSide, roughness: .22, clearcoat: .7, clearcoatRoughness: .15 }), novo = M('#ffffff', { side: T.FrontSide, roughness: .16, clearcoat: 1, clearcoatRoughness: .1 });
  const titanio = M('#aeb6c4', { metalness: 1, roughness: .3, envMapIntensity: 1.7 }), ouro = M('#f0b63a', { metalness: 1, roughness: .27, envMapIntensity: 1.6 });
  const raiz = M('#e8d3a6', { roughness: .6 }), gengiva = M('#de6f78', { roughness: .32, clearcoat: .6, clearcoatRoughness: .3 }), osso = M('#f3dfb8', { roughness: .85 });
  const peca = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  // coroa de molar: esfera deformada, com cúspides e sulcos
  function coroa(m, l = 1) {
    const g = new T.SphereGeometry(1, 120, 90), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const q = Math.pow(Math.pow(Math.abs(x), 3) + Math.pow(Math.abs(z), 3), 1 / 3), c = Math.hypot(x, z), k = q > 1e-4 ? c / q : 1;
      const cheio = Math.pow(Math.max(0, 1 - y * y), .28) / Math.max(1e-3, Math.sqrt(Math.max(1e-6, 1 - y * y)));
      x *= k * cheio; z *= k * cheio;
      const pescoco = .66 + .34 * suave(-1, .15, y), topo = suave(.35, .85, y);
      const s = (Math.sin(Math.PI * x * .95) ** 2 + Math.sin(Math.PI * z * .95) ** 2) / 2;
      const Y = (y > 0 ? Math.pow(y, .8) * .8 : y * .95) + topo * (.36 * s - .2);
      p.setXYZ(i, x * pescoco * .98 * l, Y, z * pescoco * .92);
    }
    g.computeVertexNormals(); return peca(g, m);
  }
  // implante: superfície com rosca helicoidal de verdade
  function rosca() {
    const A = 96, H = 420, v = [], f = [], L = 3.1;
    for (let j = 0; j <= H; j++) for (let i = 0; i <= A; i++) {
      const t = j / H, a = i / A * Math.PI * 2, y = -L * t;
      let b = .56 - .17 * suave(.25, 1, t); const fase = ((t * 11 - i / A) % 1 + 1) % 1, d = Math.abs(fase - .5) * 2;
      let raio = b - .02 + .13 * Math.pow(1 - d, .8) * suave(.1, .17, t) * suave(1, .94, t);
      if (t > .95) raio *= Math.sqrt(Math.max(0, 1 - ((t - .95) / .05) ** 2));
      v.push(Math.cos(a) * raio, y, Math.sin(a) * raio);
    }
    for (let j = 0; j < H; j++) for (let i = 0; i < A; i++) { const a = j * (A + 1) + i, b = a + A + 1; f.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(f); g.computeVertexNormals();
    const o = new T.Group(); o.add(peca(g, titanio));
    const tampa = peca(new T.RingGeometry(.2, .54, 64), titanio); tampa.rotation.x = -Math.PI / 2; o.add(tampa);
    const furo = peca(new T.CylinderGeometry(.2, .2, .6, 6, 1, true), M('#4d5564', { metalness: 1, roughness: .5 })); furo.position.y = -.3; o.add(furo); return o;
  }
  const torno = (pts, m) => peca(new T.LatheGeometry(pts.map(a => new T.Vector2(...a)), 72), m);
  const implante = rosca();
  const pilar = torno([[0, -.45], [.17, -.45], [.17, 0], [.44, 0], [.6, .3], [.6, .38], [.46, .44], [.36, 1.2], [.3, 1.27], [0, 1.27]], ouro);
  const dente = coroa(novo);
  mundo.add(implante, pilar, dente);
  // vizinhos naturais, com raízes
  for (const s of [-1, 1]) {
    const g = new T.Group(), c = coroa(esmalte, .96); c.position.y = 1.25; g.add(c);
    for (const e of [-1, 1]) { const q = torno([[0, -2.5], [.09, -2.44], [.27, -1.4], [.38, -.3], [.42, .6], [0, .7]], raiz); q.position.set(e * .32, .1, 0); q.rotation.z = e * .09; g.add(q); }
    g.position.x = s * 2.02; mundo.add(g);
  }
  // osso e gengiva em corte: só a metade de trás
  function fatia(y0, y1, m, onda) {
    const s = new T.Shape(), W = 3.35; s.moveTo(-W, y0); s.lineTo(W, y0);
    for (let i = 0; i <= 90; i++) { const x = W - 2 * W * i / 90; s.lineTo(x, y1 + onda * Math.cos(x / 2.02 * Math.PI * 2) * -1); }
    const g = new T.ExtrudeGeometry(s, { depth: 1.15, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 5, curveSegments: 4 });
    const o = peca(g, m); o.position.z = -1.24; return o;
  }
  mundo.add(fatia(-3.75, -.42, osso, .07), fatia(-.36, .22, gengiva, .1));
  let alvo = 3, t = 3, giro = -.32, alvoG = -.32, sujo = true, visivel = false;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function posicionar() {
    const e = i => 1 - suave(i, i + 1, t);
    implante.position.y = .02 + e(0) * 5; pilar.position.y = .04 + e(1) * 4.6; dente.position.y = 1.32 + e(2) * 3.6;
    implante.rotation.y = e(0) * 14; pilar.rotation.y = e(1) * 6;
    implante.visible = e(0) < .97; pilar.visible = e(1) < .97; dente.visible = e(2) < .97;
    mundo.rotation.set(.06, giro, 0);
  }
  function medir() {
    const w = palco.clientWidth || 1, h = palco.clientHeight; r.setSize(w, h); cam.aspect = w / h;
    const d = Math.max(7.6 / (2 * Math.tan(cam.fov * Math.PI / 360)), 7.6 / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect));
    cam.position.set(0, 1.5, d + 1); cam.lookAt(0, -.55, 0); cam.updateProjectionMatrix(); sujo = true;
  }
  let antes = 0;
  function quadro(agora) {
    if (!visivel) return; const dt = Math.min(.1, (agora - antes) / 1000); antes = agora;
    if (t !== alvo) { t += Math.sign(alvo - t) * Math.min(Math.abs(alvo - t), dt * (alvo > t ? .85 : 3)); sujo = true; }
    if (Math.abs(alvoG - giro) > .0005) { giro += (alvoG - giro) * Math.min(1, dt * 9); sujo = true; }
    if (sujo) { posicionar(); r.render(cena, cam); sujo = false; }
    requestAnimationFrame(quadro);
  }
  new ResizeObserver(medir).observe(palco); medir();
  let jaMontou = false;
  new IntersectionObserver(([x]) => {
    const v = x.isIntersecting; if (v && !visivel) { visivel = true; antes = performance.now(); sujo = true; requestAnimationFrame(quadro); } visivel = v;
    if (x.intersectionRatio > .45 && !jaMontou) { jaMontou = true; if (!quieto) { t = 0; alvo = 3; } }
  }, { threshold: [0, .5] }).observe(palco);
  let px = null; palco.addEventListener('pointerdown', e => { px = e.clientX; palco.setPointerCapture(e.pointerId); });
  palco.addEventListener('pointermove', e => { if (px === null) return; alvoG = Math.max(-1.05, Math.min(1.05, alvoG + (e.clientX - px) * .008)); px = e.clientX; });
  for (const n of ['pointerup', 'pointercancel']) palco.addEventListener(n, () => px = null);
  window.etapa3d = (n, ja) => { alvo = n; if (t >= n) t = ja || quieto ? n : Math.max(0, n - 1); if (ja || quieto) t = n; jaMontou = true; sujo = true; };
}
try { iniciar(); } catch (e) { palco.classList.add('sem3d'); }
