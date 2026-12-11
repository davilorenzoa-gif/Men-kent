// WOW 1: a torra em 12 minutos. Uma timeline GSAP (início, desenvolvimento,
// conclusão) presa ao progresso da seção alta com palco sticky (sem pin,
// regra do celular no gudev/03). A timeline é medida em "segundos de torra".
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// curva de exemplo: carga a 200 °C, ponto de virada em ~1:25 e depois a
// taxa de subida caindo sempre (de 19 a 5 °C/min), como numa torra bem feita.
// Primeiro crack perto de 196 °C (~8:40) e descarga a ~214 °C (11:20).
export const FIM = 680;
export const CRACK = 522;
export function temperatura(t) {
  if (t >= 90) { const a = Math.min(t, FIM) - 90; return 96 + (a / 60) * (19 - (a / 590) * 7); }
  return 93 + 107 * Math.exp(-Math.max(0, t) / 23);   // queda logo depois da carga
}

// geometria do gráfico (viewBox 1000 x 300)
const X0 = 40, X1 = 990, Y0 = 280, Y1 = 14;
const px = t => X0 + (t / 720) * (X1 - X0);
const py = T => Y0 - ((T - 80) / 150) * (Y0 - Y1);
const pyRor = r => Y0 - (r / 30) * (Y0 - Y1);

const RINI = 130;
// taxa de subida (°C/min) com janela larga, como o software de torra mostra
const taxa = t => { let s = 0; for (let k = -4; k <= 4; k++) s += (temperatura(t + k * 5 + 10) - temperatura(t + k * 5 - 10)) / 20 * 60; return s / 9; };
const ETAPAS = [[0, 40], [40, 130], [130, 290], [290, 512], [512, 612], [612, FIM + 1]];
const CORES_FUNDO = [[0, '#d3d4b4'], [130, '#d9d6aa'], [290, '#e3d4a3'], [420, '#d6b07c'], [512, '#b27a4c'], [612, '#5c3720'], [680, '#1f140e']];

function svg(tag, attrs, pai) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (pai) pai.appendChild(el);
  return el;
}

export function montaTorra({ secao, graos, reduzido, embed, som }) {
  const g = secao.querySelector('[data-grafico]');
  // grade e eixos
  for (let T = 100; T <= 220; T += 20) {
    svg('line', { class: 'grade', x1: X0, x2: X1, y1: py(T), y2: py(T) }, g);
    const tx = svg('text', { x: X0 - 6, y: py(T) + 5, 'text-anchor': 'end' }, g); tx.textContent = T;
  }
  for (let m = 0; m <= 12; m += 2) {
    const tx = svg('text', { x: px(m * 60), y: Y0 + 20, 'text-anchor': 'middle' }, g); tx.textContent = m + ' min';
  }
  svg('path', { class: 'eixo', d: `M${X0} ${Y1} V${Y0} H${X1}` }, g);
  // curva do grão
  const bt = svg('path', { id: 'bt', d: '' }, g);
  // pontos pré-calculados: a linha é desenhada pelo TEMPO (não pelo comprimento),
  // assim a ponta da linha e o ponto "agora" andam juntos
  const PB = [], PR = [];
  for (let t = 0; t <= FIM; t += 2) PB.push(px(t).toFixed(1) + ' ' + py(temperatura(t)).toFixed(1));
  for (let t = RINI; t <= FIM - 24; t += 4) PR.push(px(t).toFixed(1) + ' ' + pyRor(taxa(t)).toFixed(1));
  const desenhaAte = t => {
    const nb = Math.min(PB.length, Math.floor(t / 2) + 1);
    bt.setAttribute('d', nb > 1 ? 'M' + PB.slice(0, nb).join('L') + 'L' + px(t).toFixed(1) + ' ' + py(temperatura(t)).toFixed(1) : '');
    const nr = t > RINI ? Math.min(PR.length, Math.floor((t - RINI) / 4) + 1) : 0;
    ror.setAttribute('d', nr > 1 ? 'M' + PR.slice(0, nr).join('L') : '');
  };
  // taxa de subida (°C/min), depois do ponto de virada
  const ror = svg('path', { id: 'ror', d: '' }, g);
  const legRor = svg('text', { x: px(400), y: pyRor(taxa(400)) - 12 }, g);
  legRor.textContent = 'velocidade de subida';
  // marcos
  const MARCOS = [[88, 'Virada'], [290, 'Fim da secagem'], [CRACK, '1º crack'], [FIM, 'Descarga']];
  const marcos = MARCOS.map(([t, nome]) => {
    const gr = svg('g', { class: 'marco', transform: `translate(${px(t)} ${py(temperatura(t))})` }, g);
    svg('circle', { r: 7 }, gr);
    const tx = svg('text', { x: t === FIM ? -12 : 12, y: t === 88 ? 24 : -14, 'text-anchor': t === FIM ? 'end' : 'start' }, gr);
    tx.textContent = nome;
    return gr;
  });
  const agora = svg('circle', { class: 'agora', r: 6, cx: px(0), cy: py(200) }, g);

  const elTempo = secao.querySelector('[data-tempo]');
  const elTemp = secao.querySelector('[data-temp]');
  const etapas = [...secao.querySelectorAll('.etapa')];
  const corFundo = gsap.utils.interpolate(CORES_FUNDO.map(c => c[1]));
  const posCores = CORES_FUNDO.map(c => c[0]);
  function fundoEm(t) {
    let i = 0; while (i < posCores.length - 2 && t > posCores[i + 1]) i++;
    const a = posCores[i], b = posCores[i + 1];
    const k = (i + Math.min(1, Math.max(0, (t - a) / (b - a)))) / (posCores.length - 1);
    return corFundo(k);
  }

  // ---- a timeline ----
  const relogio = { t: 0 };
  let ultimoT = 0;
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
  tl.fromTo(relogio, { t: 0 }, { t: FIM, duration: FIM }, 0);
  tl.fromTo(legRor, { opacity: 0 }, { opacity: 1, duration: 20 }, 400);
  MARCOS.forEach(([t], i) => tl.fromTo(marcos[i], { opacity: 0, scale: 0, transformOrigin: '0 0' }, { opacity: 1, scale: 1, duration: 14, ease: 'back.out(3)' }, Math.min(t, FIM - 14)));
  // etapas: entra, fica, sai (a última fica)
  etapas.forEach((el, i) => {
    const [a, b] = ETAPAS[i];
    tl.fromTo(el, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: 16, ease: 'power2.out' }, Math.max(0, a - (i ? 4 : 0)));
    if (i < etapas.length - 1) tl.to(el, { autoAlpha: 0, y: -22, duration: 12, ease: 'power2.in' }, b - 12);
  });
  tl.eventCallback('onUpdate', () => {
    const t = relogio.t;
    const T = temperatura(t);
    const mm = Math.floor(t / 60), ss = Math.floor(t % 60);
    elTempo.textContent = String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
    elTemp.textContent = Math.round(T) + '°';
    desenhaAte(t);
    agora.setAttribute('cx', px(t)); agora.setAttribute('cy', py(T));
    const fundo = fundoEm(t);
    document.body.style.setProperty('--fundo', fundo);
    document.body.classList.toggle('no-escuro', t > 590);
    if (graos) {
      graos.st.torra = T;
      // primeiro crack: estalos só rolando pra frente, mais forte no começo da janela
      if (!reduzido && t > CRACK && t < 612 && t > ultimoT) {
        const meio = 1 - Math.abs((t - 550) / 60);
        const chance = (t - ultimoT) * 0.25 * Math.max(0.25, meio);
        if (Math.random() < chance) graos.crack(0.6 + Math.random() * 0.6);
      }
    }
    if (som && t > CRACK && t < 612 && t > ultimoT && Math.random() < (t - ultimoT) * 0.4) som.estalo();
    ultimoT = t;
  });

  if (embed) { tl.progress(1); return { tl }; }

  // progresso da seção inteira -> timeline (scrub suave)
  ScrollTrigger.create({
    trigger: secao, start: 'top top', end: 'bottom bottom', scrub: reduzido ? true : 0.7, animation: tl,
  });
  // entrada no tambor: os grãos do topo se juntam no tambor
  if (graos) {
    ScrollTrigger.create({
      trigger: secao, start: 'top 85%', end: 'top 5%', scrub: true,
      onUpdate: s => { graos.st.tambor = s.progress; },
      onToggle: s => document.body.classList.toggle('em-torra', s.isActive || s.progress === 1),
    });
    // descarga: os grãos caem do tambor e a cena dorme
    ScrollTrigger.create({
      trigger: secao, start: 'bottom 100%', end: 'bottom 15%', scrub: true,
      onUpdate: s => {
        graos.st.descarga = s.progress;
        const cv = graos.canvas;
        if (cv) cv.style.opacity = String(1 - Math.max(0, (s.progress - 0.6) / 0.4));
        graos.setVisivel(s.progress < 0.999);
      },
    });
  }
  return { tl };
}
