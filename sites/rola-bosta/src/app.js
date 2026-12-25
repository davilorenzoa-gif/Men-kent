import * as THREE from 'three';
import { criaMundo, FIM, BICHOS } from './mundo.js';
import { criaLoja, MAX } from './loja.js';
import { lim, suave } from './pecas.js';
import { som } from './som.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const ZAP = '5511964650141'; // WhatsApp da GuDev: o site é um conceito
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, P = new URLSearchParams(location.search);
const mouse = { x: 0, y: 0, sx: 0, sy: 0, on: false, p: new THREE.Vector3(9, 9, 0) };
const nomes = { vaca: 'vaca', cavalo: 'cavalo', galinha: 'galinha', minhoca: 'minhoca (húmus)' };
let W, H, u = 0, loja, mundo, escolhido = 'vaca';

// ---------- pedido ----------
const graus = [[0, 'Segura o botão. O bicho faz o resto.'], [.5, 'Uma cagadinha.'], [3, 'Já dá pra um presente.'], [8, 'Uma merda respeitável.'], [15, 'Que cagada!'], [23, 'Uma cagada histórica.'], [MAX, 'Balança cheia. Fez merda até demais.']];
const fmt = k => k.toLocaleString('pt-BR', { minimumFractionDigits: k % 1 ? 1 : 0 });
let kgAnt = -1; function pedido() { const k = loja ? loja.peso : 0; const nome = $('#nome').value.trim(); $('#kg').textContent = fmt(k); $('#frase').textContent = graus.filter(g => k >= g[0]).pop()[1]; $('#limpar').hidden = !k;
  const txt = `Oi! Vim pelo site da Rola-Bosta (conceito da GuDev).\nQuero ${k ? fmt(k) + ' kg de ' : ''}bosta de ${nomes[escolhido]}.` + (nome ? `\nÉ pra: ${nome}.` : ''); $('#enviar').href = `https://wa.me/${ZAP}?text=${encodeURIComponent(txt)}`; $('#enviar').textContent = k ? `Pedir ${fmt(k)} kg no WhatsApp` : 'Pedir no WhatsApp'; }
function escolhe(b) { escolhido = b; $$('#bichos button').forEach(x => x.setAttribute('aria-pressed', x.dataset.b === b)); $('#segura b').textContent = { vaca: 'Segura pra vaca fazer', cavalo: 'Segura pro cavalo fazer', galinha: 'Segura pra galinha fazer', minhoca: 'Segura pra minhoca fazer' }[b]; loja && loja.escolhe(b); pedido(); }
$$('#bichos button').forEach(b => b.onclick = () => escolhe(b.dataset.b));
$$('[data-quero]').forEach(b => b.onclick = () => { escolhe(b.dataset.quero); vai('#pedido'); });
const vai = s => { const e = $(s); scrollTo({ top: e.getBoundingClientRect().top + scrollY, behavior: 'instant' }); e.focus({ preventScroll: true }); };
$$('a[href="#pedido"]').forEach(a => a.onclick = e => { e.preventDefault(); vai('#pedido'); });
$('#nome').oninput = pedido; $('#limpar').onclick = () => { loja && loja.limpa(); };
$('#som').onclick = () => { som.on = !som.on; $('#som').setAttribute('aria-pressed', som.on); $('#som').textContent = som.on ? 'Som ligado' : 'Som desligado'; };
const sg = $('#segura'); let tecla = false; const seg = v => { sg.classList.toggle('on', v); loja && loja.segura(v); };
sg.addEventListener('pointerdown', e => { if (e.button) return; sg.setPointerCapture(e.pointerId); seg(true); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => sg.addEventListener(n, () => seg(false)));
sg.addEventListener('contextmenu', e => e.preventDefault()); sg.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !tecla) { e.preventDefault(); tecla = true; seg(true); } }); sg.addEventListener('keyup', () => { tecla = false; seg(false); }); sg.addEventListener('blur', () => { tecla = false; seg(false); });

// ---------- legendas ----------
const caps = $$('.cap').map(e => ({ e, a: +e.dataset.a, b: +e.dataset.b, v: -1 }));
function legendas() { for (const c of caps) { const v = c.a < 0 ? 1 - suave(c.b - .16, c.b, u) : suave(c.a, c.a + .16, u) * (1 - suave(c.b - .16, c.b, u)); if (v === c.v) continue; const sobe = u > (c.a + c.b) / 2; c.v = v; c.e.style.opacity = v; c.e.style.transform = `translate3d(0,${((1 - v) * (sobe ? -46 : 46)).toFixed(1)}px,0)`; c.e.style.visibility = v > .01 ? 'visible' : 'hidden'; } }

pedido(); legendas();
const hot = window.claude && window.claude.hot; if (hot) { hot.snapshot && hot.snapshot(() => ({ nome: $('#nome').value })); const volta = d => { if (d && d.nome) { $('#nome').value = d.nome; pedido(); } }; hot.ready ? hot.ready(volta) : volta(hot.data); }
async function comeca() {
  const cv = $('#tela'); let r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); } catch (e) { document.body.classList.add('sem3d', 'pronto'); return; }
  r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.setScissorTest(true);
  const prog = v => $('#abre').style.setProperty('--p', v); prog(.1);
  // estúdio desenhado em código: 3 painéis de luz pros reflexos do casco
  const es = new THREE.Scene(); es.background = new THREE.Color('#c98fa6'); const pn = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); }; pn('#fff', 9, -3, 6, 3, 5, 3); pn('#ffe0ee', 5, 7, 2, 2, 2, 6); pn('#bfe0ff', 4, -7, 1, -2, 2, 6); pn('#7a3a16', 1, 0, -6, 0, 14, 14);
  const env = new THREE.PMREMGenerator(r).fromScene(es, .02).texture;
  await document.fonts.load('40px Bagel').catch(() => 0);
  mundo = await criaMundo(env, quieto, prog); loja = criaLoja(env, mundo.malhas, quieto); escolhe(escolhido); prog(1);

  let dpr; const mede = () => { W = cv.clientWidth; H = cv.clientHeight; dpr = P.has('dpr') ? +P.get('dpr') : Math.min(devicePixelRatio, W < 800 ? 1.6 : 1.75); r.setPixelRatio(dpr); r.setSize(W, H, false); mundo.tamanho(W, H); };
  mede(); let lw = innerWidth, lh = innerHeight; addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 120) return; lw = innerWidth; lh = innerHeight; mede(); });
  addEventListener('pointermove', e => { mouse.x = e.clientX / W * 2 - 1; mouse.y = e.clientY / H * 2 - 1; mouse.on = true; }, { passive: true }); addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') mouse.on = false; });
  const hist = $('#historia'), ped = $('#pedido'), palco = $('#palco'), ray = new THREE.Raycaster(), pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.5), v2 = new THREE.Vector2(); let ant = performance.now(), t = 0, alvo = 0, claro = null, onde = '', lento = 0, quadros = 0;
  const mira = () => lim(-hist.getBoundingClientRect().top / H, 0, FIM + 1);
  u = alvo = mira();
  function quadro(ag) {
    const dt = Math.min(.05, Math.max(.001, (ag - ant) / 1000)); if (quadros++ > 40 && !P.has('dpr')) { lento = lento * .95 + (ag - ant) * .05; if (lento > 30 && dpr > 1) { dpr = Math.max(1, dpr - .25); r.setPixelRatio(dpr); r.setSize(W, H, false); lento = 16; quadros = 0; } } ant = ag; t += dt;
    alvo = mira(); u += (alvo - u) * (quieto || Math.abs(alvo - u) > 2.5 ? 1 : 1 - Math.exp(-dt * 9)); if (Math.abs(alvo - u) < .0004) u = alvo;
    mouse.sx += (mouse.x - mouse.sx) * (1 - Math.exp(-dt * 3)); mouse.sy += (mouse.y - mouse.sy) * (1 - Math.exp(-dt * 3));
    legendas(); const pr = ped.getBoundingClientRect(), topoP = pr.top, fundoP = pr.bottom, on = topoP > 60 ? '' : fundoP > 60 ? 'na' : 'fim'; if (on !== onde) { onde = on; document.body.dataset.loja = on; }
    if (topoP > 0) { const e = mundo.atualiza(u, t, dt, mouse), [vx, vy] = mundo.atualiza.vista, c = mundo.cam; c.setViewOffset(W, H, -vx * W, -vy * H, W, H); c.updateMatrixWorld();
      if (mouse.on) { ray.setFromCamera(v2.set(mouse.x, -mouse.y), c); ray.ray.intersectPlane(pl, mouse.p); }
      const cl = e.noite > .45 || (u > 8.1 && u < 9.97); if (cl !== claro) { claro = cl; document.body.classList.toggle('noite', cl); }
      r.setViewport(0, 0, W, H); r.setScissor(0, Math.max(0, H - topoP), W, H); r.render(mundo.cena, c); } else if (claro !== true) { claro = true; document.body.classList.add('noite'); }
    if (topoP < H && fundoP > 0) { const b = palco.getBoundingClientRect(); loja.atualiza(t, dt, { x: b.left, y: b.top, w: b.width, h: b.height }, W, H, mouse); r.setViewport(0, 0, W, H); const y1 = Math.max(0, H - fundoP), y2 = Math.min(H, H - topoP); r.setScissor(0, y1, W, y2 - y1); r.render(loja.cena, loja.cam); if (loja.peso !== kgAnt) { kgAnt = loja.peso; pedido(); } }
  }
  quadro(performance.now()); // o disco da abertura fecha em cima da bola
  const p = new THREE.Vector3(), ab = $('#abre'); const alvoBola = () => { mundo.bola.getWorldPosition(p); const y = p.clone(); p.project(mundo.cam); y.y += .6; y.project(mundo.cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, Math.abs(y.y - p.y) / 2 * H]; };
  let ini = performance.now(); const abre = P.has('q') || quieto || u > .1 ? 1 : 1250;
  document.body.classList.add('pronto');
  const laco = ag => { requestAnimationFrame(laco); if (!document.hidden) quadro(ag); if (ini) { const k = lim((ag - ini) / abre), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, [x, y, br] = alvoBola(); ab.style.clipPath = `circle(${(Math.hypot(W, H) * (1 - e) + br * .95 * e).toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`; if (k >= 1) { ini = 0; ab.remove(); document.body.classList.add('aberto'); } } };
  if (P.has('q')) { ab.remove(); document.body.classList.add('aberto'); window.__q = (uu, tt = 1) => { scrollTo({ top: uu * H, behavior: 'instant' }); u = alvo = mira(); t = tt; ant = 0; quadro(16); quadro(32); return u; }; window.__loja = (n) => { for (let i = 0; i < n; i++) { loja.solta(); for (let j = 0; j < 8; j++) loja.atualiza(1, .034, { x: 0, y: 0, w: 1, h: 1 }, W, H, mouse); } kgAnt = -1; quadro(performance.now()); }; document.title = 'ok'; } else requestAnimationFrame(laco);
}
// um quadro de folga: a abertura aparece antes do 3D pesar
new Promise(ok => requestAnimationFrame(() => setTimeout(ok, 30))).then(comeca).catch(e => { console.error(e); document.body.classList.add('sem3d', 'pronto'); });
