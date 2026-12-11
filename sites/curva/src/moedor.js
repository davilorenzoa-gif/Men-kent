// WOW 2: o anel do moedor. Arrastar gira o anel (com inércia e detentes),
// o pó cai da bica no tamanho do método e forma um monte de verdade
// (mapa de altura com desmoronamento). Teclado: setas, Home, End.
import { gsap } from 'gsap';

export const METODOS = [
  { nome: 'Grão inteiro', um: 0, parece: 'o grão, do jeito que sai do tambor', receita: 'Moa na hora de passar. É o jeito que o café dura mais.', curto: 'em grão' },
  { nome: 'Turco', um: 100, parece: 'farinha de trigo', receita: '7 g pra 70 ml de água, sem coar.', curto: 'turco (extrafina)' },
  { nome: 'Espresso', um: 250, parece: 'sal refinado', receita: '18 g de pó pra 36 g de bebida, em 25 a 30 segundos.', curto: 'espresso (fina)' },
  { nome: 'Moka', um: 380, parece: 'sal refinado um pouco mais grosso', receita: 'Funil cheio sem socar, água quente na base, fogo baixo.', curto: 'moka (média-fina)' },
  { nome: 'Aeropress', um: 520, parece: 'açúcar cristal', receita: '15 g pra 220 ml, 2 minutos e prensa devagar.', curto: 'aeropress (média)' },
  { nome: 'Coado', um: 700, parece: 'areia de praia', receita: '20 g pra 300 ml de água a 93 °C, em 3 minutos.', curto: 'coado (média-grossa)' },
  { nome: 'Prensa francesa', um: 1000, parece: 'sal grosso', receita: '30 g pra 500 ml, 4 minutos, quebra a crosta e prensa.', curto: 'prensa francesa (grossa)' },
  { nome: 'Cold brew', um: 1250, parece: 'pimenta-do-reino quebrada', receita: '100 g pra 1 litro de água fria, 16 horas na geladeira.', curto: 'cold brew (extragrossa)' },
];
const ARCO = 280;                     // graus úteis do anel
const PASSO = ARCO / (METODOS.length - 1);
const ANG0 = -ARCO / 2;               // ângulo do detente 0

export function montaMoedor({ secao, reduzido, som, aoMudar, inicial = 5 }) {
  const maquina = secao.querySelector('.maquina');
  const cv = secao.querySelector('#po');
  const ctx = cv.getContext('2d');
  const anel = secao.querySelector('.anel');
  const giro = secao.querySelector('[data-giro]');
  const NS = 'http://www.w3.org/2000/svg';

  // ---- desenha o anel (SVG) ----
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p.appendChild(e); return e; };
  el('circle', { r: 100, fill: '#2a1c14', stroke: 'rgba(242,236,224,.15)', 'stroke-width': 1 }, giro);
  // serrilhado do anel (pegada)
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2;
    el('line', { x1: Math.cos(a) * 92, y1: Math.sin(a) * 92, x2: Math.cos(a) * 100, y2: Math.sin(a) * 100, stroke: 'rgba(242,236,224,.18)', 'stroke-width': 1.4 }, giro);
  }
  el('circle', { r: 62, fill: 'none', stroke: 'rgba(242,236,224,.12)' }, giro);
  const rotulos = METODOS.map((m, i) => {
    const a = ((ANG0 + i * PASSO) - 90) * Math.PI / 180;
    const gr = el('g', {}, giro);
    el('line', { class: 'detente', x1: Math.cos(a) * 64, y1: Math.sin(a) * 64, x2: Math.cos(a) * 74, y2: Math.sin(a) * 74 }, gr);
    const tx = el('text', { x: Math.cos(a) * 84, y: Math.sin(a) * 84 + 4, 'text-anchor': 'middle' }, gr);
    tx.textContent = String(i === 0 ? '·' : i);
    return gr;
  });
  // miolo fixo: o ponteiro (não gira)
  const svgRaiz = anel.querySelector('svg');
  el('circle', { r: 46, fill: '#1b120d', stroke: 'rgba(242,236,224,.2)' }, svgRaiz);
  el('path', { d: 'M0 -58 L6 -46 L-6 -46 Z', fill: '#e0582c' }, svgRaiz);
  const miolo = el('text', { y: 6, 'text-anchor': 'middle', style: 'font:800 22px "Big Shoulders Display",sans-serif;fill:#f2ece0' }, svgRaiz);

  // ---- estado do anel ----
  // ângulo do anel: girar no sentido horário engrossa (o detente i fica embaixo do ponteiro)
  let ang = -(ANG0 + inicial * PASSO), vel = 0, arrastando = false, idx = inicial;
  const angDe = i => -(ANG0 + i * PASSO);
  const idxDe = a => Math.round(((-a) - ANG0) / PASSO);
  const limita = a => Math.max(angDe(METODOS.length - 1) - 14, Math.min(angDe(0) + 14, a));

  function aplica() {
    giro.setAttribute('transform', `rotate(${ang})`);
    const novo = Math.max(0, Math.min(METODOS.length - 1, idxDe(ang)));
    if (novo !== idx) {
      idx = novo; som && som.tique(); if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) {}
      muda();
    }
  }
  const dd = {
    metodo: secao.querySelector('[data-metodo]'), tamanho: secao.querySelector('[data-tamanho]'),
    parece: secao.querySelector('[data-parece]'), receita: secao.querySelector('[data-receita]'), escala: secao.querySelector('[data-escala]'),
  };
  function textoTam(um) { return um ? (um >= 1000 ? (um / 1000).toFixed(um % 1000 ? 2 : 0).replace('.', ',') + ' mm' : '0,' + String(Math.round(um / 10)).padStart(2, '0').replace(/0$/, '') + ' mm') : 'grão inteiro'; }
  function muda(silencioso) {
    const m = METODOS[idx];
    rotulos.forEach((r, i) => r.classList.toggle('ativo', i === idx));
    miolo.textContent = idx === 0 ? 'grão' : idx;
    anel.setAttribute('aria-valuenow', idx); anel.setAttribute('aria-valuetext', m.nome);
    dd.metodo.textContent = m.nome;
    dd.tamanho.textContent = m.um ? 'cerca de ' + textoTam(m.um) : 'inteiro, uns 10 mm';
    dd.parece.textContent = m.parece; dd.receita.textContent = m.receita;
    dd.escala.textContent = m.um ? textoTam(m.um) : 'inteiro';
    if (!silencioso) { varre(); aoMudar && aoMudar(idx, m); }
  }

  // ---- arrasto ----
  let aPrev = 0, tPrev = 0;
  const anguloPonteiro = e => {
    const r = anel.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  };
  anel.addEventListener('pointerdown', e => {
    arrastando = true; vel = 0; anel.setPointerCapture(e.pointerId);
    aPrev = anguloPonteiro(e); tPrev = performance.now(); gsap.killTweensOf(estadoAnel);
  });
  anel.addEventListener('pointermove', e => {
    if (!arrastando) return;
    const a = anguloPonteiro(e); let d = a - aPrev; if (d > 180) d -= 360; if (d < -180) d += 360;
    const agora = performance.now(), dt = Math.max(8, agora - tPrev);
    ang = limita(ang + d); vel = d / dt * 16; aPrev = a; tPrev = agora; aplica();
  });
  const solta = () => {
    if (!arrastando) return; arrastando = false;
    // inércia e depois encaixa no detente mais próximo (mola)
    let alvo = ang + (reduzido ? 0 : vel * 9);
    alvo = angDe(Math.max(0, Math.min(METODOS.length - 1, idxDe(limita(alvo)))));
    estadoAnel.a = ang;
    gsap.to(estadoAnel, { a: alvo, duration: reduzido ? 0.15 : 0.7, ease: 'back.out(2.2)', onUpdate: () => { ang = estadoAnel.a; aplica(); } });
  };
  const estadoAnel = { a: ang };
  anel.addEventListener('pointerup', solta); anel.addEventListener('pointercancel', solta);
  anel.addEventListener('keydown', e => {
    let i = idx;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') i++;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') i--;
    else if (e.key === 'Home') i = 0; else if (e.key === 'End') i = METODOS.length - 1; else return;
    e.preventDefault(); vaiPara(Math.max(0, Math.min(METODOS.length - 1, i)));
  });
  function vaiPara(i) {
    estadoAnel.a = ang;
    gsap.to(estadoAnel, { a: angDe(i), duration: reduzido ? 0.15 : 0.5, ease: 'back.out(1.8)', onUpdate: () => { ang = estadoAnel.a; aplica(); } });
  }

  // ---- o pó ----
  let W = 0, H = 0, dpr = 1, chao = 0, bicaX = 0, bicaY = 0, colunas = null, COL = 3;
  const monte = document.createElement('canvas'); const mctx = monte.getContext('2d');
  const parts = [];
  let massa = 0, ativo = false, rodando = false, varrendo = 0;
  const TONS = ['#3b2416', '#4a2d1b', '#5a3720', '#6b4329', '#7d5133', '#8e6040'];
  function medir() {
    const r = maquina.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio, 2); W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    monte.width = W * dpr; monte.height = H * dpr; mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    chao = H - 54; bicaX = W / 2;
    const ar = anel.getBoundingClientRect();
    bicaY = ar.bottom - r.top + 34;
    colunas = new Float32Array(Math.ceil(W / COL) + 2);
    massa = 0; parts.length = 0;
  }
  // forma irregular por partícula (fragmento de grão moído)
  function novaParticula() {
    const m = METODOS[idx];
    const tam = m.um ? 1.1 + (m.um / 1250) * 8.5 : 0;
    const p = {
      x: bicaX + (Math.random() - 0.5) * 10, y: bicaY, vx: (Math.random() - 0.5) * 30, vy: 40 + Math.random() * 40,
      r: tam ? tam * (0.6 + Math.random() * 0.7) : 9, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 8,
      cor: TONS[(Math.random() * TONS.length) | 0], miolo: Math.random() < 0.5, grao: !m.um,
      lados: 4 + ((Math.random() * 3) | 0), forma: [],
    };
    for (let k = 0; k < p.lados; k++) p.forma.push(0.65 + Math.random() * 0.45);
    return p;
  }
  function desenhaParticula(c, p) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
    if (p.grao) {
      c.fillStyle = '#4d2e1b'; c.beginPath(); c.ellipse(0, 0, p.r, p.r * 0.68, 0, 0, 6.28); c.fill();
      c.strokeStyle = '#2a170d'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-p.r * 0.8, 0); c.bezierCurveTo(-p.r * 0.3, -3, p.r * 0.3, 3, p.r * 0.8, 0); c.stroke();
    } else if (p.r < 1.8) {
      c.fillStyle = p.cor; c.fillRect(-p.r / 2, -p.r / 2, p.r, p.r);
    } else {
      c.fillStyle = p.cor; c.beginPath();
      for (let k = 0; k < p.lados; k++) {
        const a = (k / p.lados) * 6.28, rr = p.r * p.forma[k];
        k ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      c.closePath(); c.fill();
      if (p.miolo && p.r > 3) { c.fillStyle = 'rgba(196,150,100,.55)'; c.beginPath(); c.arc(p.r * 0.15, -p.r * 0.1, p.r * 0.32, 0, 6.28); c.fill(); }
    }
    c.restore();
  }
  // deposita no monte: sobe a coluna e desmorona se ficar íngreme
  function deposita(p) {
    let i = Math.round(p.x / COL);
    i = Math.max(1, Math.min(colunas.length - 2, i));
    const soma = p.grao ? 7 : Math.max(0.25, p.r * p.r * 0.09);
    for (let k = 0; k < 40; k++) {
      const esq = colunas[i - 1], dir = colunas[i + 1], aqui = colunas[i];
      const lim = 1.1 + (p.grao ? 3 : p.r * 0.18);
      if (aqui - esq > lim && esq <= dir && i > 1) i--;
      else if (aqui - dir > lim && i < colunas.length - 2) i++;
      else break;
    }
    colunas[i] += soma;
    p.x = i * COL + (Math.random() - 0.5) * COL; p.y = chao - colunas[i] + p.r * 0.4;
    desenhaParticula(mctx, p);
  }
  function quadro(agora) {
    if (!ativo && !parts.length) { rodando = false; return; }
    requestAnimationFrame(quadro);
    const dt = 1 / 60;
    // vazão em massa: fino solta muitas partículas pequenas, grosso poucas grandes
    if (ativo && massa < 1500 && varrendo <= 0) {
      const m = METODOS[idx];
      const porQuadro = m.um ? Math.max(1, Math.round(14 / (1 + m.um / 160))) : (Math.random() < 0.18 ? 1 : 0);
      for (let k = 0; k < porQuadro; k++) { parts.push(novaParticula()); massa += m.um ? 1 + m.um / 300 : 6; }
    }
    ctx.clearRect(0, 0, W, H);
    // chão e sombra do monte
    ctx.save(); ctx.translate(0, varrendo > 0 ? -0 : 0);
    ctx.globalAlpha = varrendo > 0 ? Math.max(0, 1 - (1 - varrendo) * 1.2) : 1;
    ctx.drawImage(monte, varrendo > 0 ? (1 - varrendo) * W * 0.9 : 0, 0, W, H);
    ctx.restore();
    // bica do moedor
    ctx.fillStyle = '#5c4a3d'; ctx.beginPath(); ctx.moveTo(bicaX - 26, bicaY - 30); ctx.lineTo(bicaX + 26, bicaY - 30); ctx.lineTo(bicaX + 12, bicaY); ctx.lineTo(bicaX - 12, bicaY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(242,236,224,.08)'; ctx.fillRect(bicaX - 26, bicaY - 30, 52, 3);
    // linha do chão
    ctx.fillStyle = 'rgba(242,236,224,.12)'; ctx.fillRect(16, chao + 1, W - 32, 1);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      const col = Math.max(1, Math.min(colunas.length - 2, Math.round(p.x / COL)));
      if (p.y >= chao - colunas[col]) { deposita(p); parts.splice(i, 1); continue; }
      desenhaParticula(ctx, p);
    }
    if (massa >= 1500 && !parts.length) ativo = false;
  }
  function acorda() { if (rodando) return; rodando = true; requestAnimationFrame(quadro); }
  function encheParado() {
    // reduzir movimento: o monte aparece pronto, sem queda
    for (let k = 0; k < 500; k++) { const p = novaParticula(); p.x = bicaX + (Math.random() - 0.5) * 40; deposita(p); massa += 2; }
    ctx.clearRect(0, 0, W, H); ctx.drawImage(monte, 0, 0, W, H);
  }
  // troca de método: o monte é varrido pro lado e começa outro
  function varre() {
    if (!W) return;
    if (reduzido) { mctx.clearRect(0, 0, W, H); colunas.fill(0); massa = 0; parts.length = 0; encheParado(); quadroEstatico(); return; }
    gsap.killTweensOf(estadoVarre);
    estadoVarre.v = 1; varrendo = 1;
    gsap.to(estadoVarre, { v: 0, duration: 0.45, ease: 'power2.in', onUpdate: () => { varrendo = estadoVarre.v; }, onComplete: () => {
      mctx.clearRect(0, 0, W, H); colunas.fill(0); massa = 0; parts.length = 0; varrendo = 0; ativo = true; acorda();
    } });
    ativo = true; acorda();
  }
  function quadroEstatico() {
    ctx.clearRect(0, 0, W, H); ctx.drawImage(monte, 0, 0, W, H);
  }
  const estadoVarre = { v: 0 };

  medir(); muda(true); aplica();
  let larg = innerWidth;
  addEventListener('resize', () => { if (Math.abs(innerWidth - larg) < 2) return; larg = innerWidth; medir(); mctx.clearRect(0, 0, W, H); if (reduzido) encheParado(); else { ativo = true; acorda(); } });
  // só cai pó com a seção na tela
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (reduzido) { if (!massa) encheParado(); } else { ativo = massa < 1500; acorda(); } }
    else ativo = false;
  }, { threshold: 0.15 }).observe(maquina);

  return { vaiPara, get idx() { return idx; } };
}
