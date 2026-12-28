// Biblioteca de transições. Cada uma tem dois lados: como o plano velho SAI e como o novo ENTRA.
// O gesto atravessa o corte (o velho acelera, o novo já chega em movimento e freia), que é o que faz parecer uma coisa só.
// pre/pos em quadros de 30 fps. p vai de 0 a 1 em cada lado.
import { Fx } from '../efeitos/fx';
import { inCubic, inExpo, inOutQuart, outBack, outCubic, outExpo, sorte, suave } from '../efeitos/curvas';
export type Transicao = { pre: number; pos: number; sai?: (p: number, q: number) => Partial<Fx>; entra?: (p: number, q: number) => Partial<Fx>; som?: string; mostraDois?: boolean; centro?: number }; // centro: quadros que a mistura começa antes, pra o meio dela cair na batida
const R = outExpo; // o que ainda falta assentar
const r = (p: number) => 1 - R(p);
const treme = (q: number, f: number) => ({ px: (sorte(q * 3 + 1) - 0.5) * 0.03 * f, py: (sorte(q * 3 + 2) - 0.5) * 0.035 * f, rot: (sorte(q * 3 + 3) - 0.5) * 3 * f });
const T: Record<string, Transicao> = {
  corte: { pre: 0, pos: 0 },
  zoomIn: { pre: 4, pos: 9, sai: (p) => ({ zoom: 1 + 0.35 * inExpo(p) }), entra: (p) => ({ zoom: 1 / (1 + 0.28 * r(p)), br: 0.05 * r(p) }), som: 'whoosh' },
  zoomOut: { pre: 3, pos: 10, sai: (p) => ({ zoom: 1 - 0.1 * inCubic(p) }), entra: (p) => ({ zoom: 1 + 0.55 * r(p), br: 0.06 * r(p) }), som: 'whoosh' },
  // 100% -> 126% -> 103%: bate no golpe e volta
  impactZoom: { pre: 2, pos: 9, sai: (p) => ({ zoom: 1 - 0.05 * p }), entra: (p, q) => ({ zoom: 1.03 + 0.24 * r(p), br: 0.09 * r(p), rgb: q < 4 ? 5 * (1 - q / 4) : 0, ...treme(q, q < 5 ? 0.8 * (1 - q / 5) ** 2 : 0) }), som: 'impacto' },
  zoomBlur: { pre: 5, pos: 8, sai: (p) => ({ zoom: 1 + 0.5 * inExpo(p), br: 0.25 * inExpo(p) }), entra: (p) => ({ zoom: 1 + 0.4 * r(p), br: 0.22 * r(p) }), som: 'whoosh' },
  whipDireita: { pre: 5, pos: 10, sai: (p) => ({ px: 1.05 * inExpo(p), sy: 1 + 0.1 * inExpo(p) }), entra: (p) => ({ px: -1.15 * r(p), exp: 1 + 0.35 * r(p) }), som: 'whooshRapido' },
  whipEsquerda: { pre: 5, pos: 10, sai: (p) => ({ px: -1.05 * inExpo(p), rot: -4 * inExpo(p) }), entra: (p) => ({ px: 1.15 * r(p), rot: 5 * r(p), exp: 1 + 0.3 * r(p) }), som: 'whooshRapido' },
  swipeVertical: { pre: 5, pos: 10, sai: (p) => ({ py: -0.95 * inExpo(p) }), entra: (p) => ({ py: 1.05 * r(p), sy: 1 + 0.12 * r(p) }), som: 'whooshRapido' },
  giro: { pre: 5, pos: 11, sai: (p) => ({ rot: 38 * inExpo(p), zoom: 1 + 0.18 * inExpo(p) }), entra: (p) => ({ rot: -46 * r(p), zoom: 1 + 0.3 * r(p) }), som: 'whooshRapido' },
  zoomGiro: { pre: 4, pos: 11, sai: (p) => ({ rot: -14 * inExpo(p), zoom: 1 + 0.6 * inExpo(p) }), entra: (p) => ({ rot: 20 * r(p), zoom: 1 + 0.75 * r(p), br: 0.06 * r(p) }), som: 'whoosh' },
  borraoDirecional: { pre: 5, pos: 7, sai: (p) => ({ bx: 0.35 * inExpo(p), by: 0.12 * inExpo(p) }), entra: (p) => ({ bx: 0.3 * r(p), by: 0.1 * r(p) }), som: 'whoosh' },
  borraoRadial: { pre: 5, pos: 7, sai: (p) => ({ br: 0.5 * inExpo(p) }), entra: (p) => ({ br: 0.45 * r(p) }), som: 'whoosh' },
  // atravessa pelo olho: o velho cresce sem parar, o novo vem de trás
  crossZoom: { pre: 6, pos: 9, sai: (p) => ({ zoom: 1 + 2.4 * inExpo(p), br: 0.12 * inExpo(p), exp: 1 + 0.5 * inExpo(p) }), entra: (p) => ({ zoom: 1 / (1 + 0.45 * r(p)), br: 0.12 * r(p), exp: 1 + 0.6 * r(p) }), som: 'whoosh' },
  estica: { pre: 4, pos: 9, sai: (p) => ({ sx: 1 + 2.6 * inExpo(p), bx: 0.12 * inExpo(p) }), entra: (p) => ({ sx: 1 + 2.2 * r(p), sy: 1 - 0.06 * r(p) }), som: 'whooshRapido' },
  pixelStretch: { pre: 6, pos: 6, sai: (p) => ({ risco: inCubic(p) }), entra: (p) => ({ risco: 0.9 * r(p) }), som: 'glitch' },
  liquido: { pre: 5, pos: 15, sai: (p) => ({ liq: 0.8 * inExpo(p) }), entra: (p) => ({ liq: 1.1 * (1 - outCubic(p)), zoom: 1 + 0.14 * r(p), exp: 1 + 0.5 * r(p) }), som: 'reverso' },
  turbulento: { pre: 5, pos: 11, sai: (p) => ({ turb: inExpo(p) }), entra: (p) => ({ turb: 1.1 * (1 - outCubic(p)) }), som: 'glitch' },
  displacementMap: { pre: 6, pos: 12, centro: 4, mostraDois: true, entra: (p) => ({ mistura: 1 - suave(p), tipoMistura: 2, turb: 0.5 * Math.sin(Math.PI * p) }), som: 'reverso' },
  fatias: { pre: 4, pos: 8, sai: (p) => ({ fatia: 0.5 * inCubic(p), rgb: 4 * p, bx: 0.1 * inExpo(p) }), entra: (p) => ({ fatia: 0.75 * (1 - outCubic(p)), rgb: 6 * r(p), bx: 0.2 * r(p), scan: 0.6 * r(p) }), som: 'glitch' },
  fatiasForte: { pre: 6, pos: 4, sai: (p) => ({ fatia: 1.1 * inCubic(p), rgb: 6 * p, bx: 0.25 * inExpo(p), exp: 1 - 0.75 * inCubic(p) }), entra: (p) => ({ fatia: 0.6 * r(p) }), som: 'glitch' },
  rgbSplit: { pre: 2, pos: 5, sai: (p) => ({ rgb: 6 * p }), entra: (p) => ({ rgb: 9 * r(p), px: 0.02 * r(p) }), som: 'glitch' },
  aberracao: { pre: 3, pos: 9, sai: (p) => ({ lente: 0.2 * p, rgb: 3 * p }), entra: (p) => ({ lente: 0.35 * r(p), rgb: 5 * r(p) }), som: 'impacto' },
  flashBranco: { pre: 1, pos: 8, sai: () => ({ flash: 0.3 }), entra: (p) => ({ flash: 1.0 * r(p), zoom: 1 + 0.12 * r(p) }), som: 'impacto' },
  flashExposicao: { pre: 5, pos: 10, sai: (p) => ({ exp: 1 + 2.2 * inExpo(p) }), entra: (p) => ({ exp: 1 + 3 * r(p) }), som: 'reverso' },
  lightLeak: { pre: 9, pos: 12, sai: (p) => ({ leak: 0.95 * suave(p), exp: 1 + 0.35 * p }), entra: (p) => ({ leak: 0.95 * (1 - suave(p)), zoom: 1 + 0.08 * r(p) }), som: 'reverso' },
  lightBurst: { pre: 7, pos: 11, sai: (p) => ({ raio: 1.3 * inCubic(p), exp: 1 + 1.4 * inExpo(p), zoom: 1 + 0.06 * p }), entra: (p) => ({ raio: 1.5 * (1 - outCubic(p)), exp: 1 + 1.9 * r(p), zoom: 1 + 0.42 * r(p) }), som: 'reverso' },
  lente: { pre: 5, pos: 10, sai: (p) => ({ lente: 0.9 * inExpo(p), zoom: 1 + 0.2 * inExpo(p) }), entra: (p) => ({ lente: -0.55 * r(p), zoom: 1 + 0.35 * r(p) }), som: 'whoosh' },
  fantasma: { pre: 3, pos: 13, mostraDois: true, sai: (p) => ({ fantasma: 26 * inCubic(p) }), entra: (p) => ({ fantasma: 60 * (1 - outCubic(p)), rgb: 5 * r(p), mistura: 0.55 * (1 - outCubic(p)), tipoMistura: 4, zoom: 1 + 0.16 * r(p) }), som: 'impacto' },
  mascara: { pre: 0, pos: 11, centro: 2, mostraDois: true, entra: (p) => ({ mistura: 1 - outCubic(p), tipoMistura: 2 }), som: 'whoosh' },
  matchCut: { pre: 0, pos: 0 }, // casa os olhos dos dois planos: a conta está em efeitos/linha.ts (vista)
  // página de gibi: o quadro velho vira impresso e as tiras do novo entram na diagonal
  quadrinho: { pre: 5, pos: 12, mostraDois: true, sai: (p) => ({ hq: suave(p), zoom: 1 + 0.05 * p }), entra: (p) => ({ hq: p < 0.62 ? 1 : 1 - suave((p - 0.62) / 0.38), mistura: 1 - outCubic(p * 1.7), tipoMistura: 3, zoom: 1.12 - 0.12 * outBack(p) }), som: 'camera' },
  // ---- 28/12/2026
  // pixel stretch de verdade: uma linha varre a tela e o que ela passa vira risco; o plano novo se solta do risco no mesmo sentido
  linhaLado: { pre: 6, pos: 9, sai: (p) => ({ linha: inCubic(p) }), entra: (p) => ({ linha: -(1 - outCubic(p)), zoom: 1 + 0.05 * r(p) }), som: 'whooshRapido' },
  linhaBaixo: { pre: 6, pos: 9, sai: (p) => ({ linha: inCubic(p), linhaEixo: 1 }), entra: (p) => ({ linha: -(1 - outCubic(p)), linhaEixo: 1, zoom: 1 + 0.05 * r(p) }), som: 'whooshRapido' },
  // a cena nova abre de dentro do objeto rastreado no plano anterior (roda, farol, lente) enquanto a câmera mergulha nele
  iris: { pre: 0, pos: 14, centro: 4, mostraDois: true, entra: (p) => ({ mistura: 1 - suave(p), tipoMistura: 5, zoom: 1 + 0.4 * (1 - outCubic(p)) }), som: 'whoosh' },
  // o plano novo empurra o velho pra fora: nada fica transparente
  empurra: { pre: 0, pos: 13, centro: 3, mostraDois: true, entra: (p) => ({ mistura: 1 - inOutQuart(p), tipoMistura: 6, px: 0.45 * (1 - inOutQuart(p)) }), som: 'whooshRapido' },
  // o plano velho se desfaz em ~50 mil partículas com a cor dele (Palco.tsx desenha os pontos)
  particulas: { pre: 0, pos: 26, centro: 4, mostraDois: true, entra: (p) => ({ mistura: 1 - p, tipoMistura: 7, zoom: 1 + 0.06 * (1 - outCubic(p)) }), som: 'reverso' },
  lumaFade: { pre: 0, pos: 13, centro: 4, mostraDois: true, entra: (p) => ({ mistura: 1 - suave(p), tipoMistura: 1 }) },
  congela: { pre: 5, pos: 5, entra: (p) => ({ flash: 0.5 * r(p) }), som: 'camera' }, // o Palco segura o relógio do plano no pre
  flicker: { pre: 5, pos: 6, sai: (_, q) => ({ exp: q % 2 ? 0.25 : 1.25 }), entra: (p, q) => ({ exp: q < 5 ? (q % 2 ? 0.45 : 1.5) : 1, zoom: 1 + 0.12 * r(p) }), som: 'camera' },
  speedRamp: { pre: 5, pos: 8, sai: (p) => ({ zoom: 1 + 0.16 * inExpo(p) }), entra: (p) => ({ zoom: 1 + 0.2 * r(p) }), som: 'whoosh' },
  // dois painéis brancos varrem a tela
  painel: { pre: 2, pos: 7, sai: (p) => ({ painel: 0.5 * p }), entra: (p) => ({ painel: p < 0.24 ? 0.5 + 2 * p : 0, zoom: 1 + 0.36 * r(p), br: 0.1 * r(p) }), som: 'camera' },
  // a virada: estica em riscos, estoura no branco, volta da distorção em preto e branco
  drop: { pre: 7, pos: 14, sai: (p) => ({ risco: 1.15 * inCubic(p), exp: 1 + 1.6 * inExpo(p), zoom: 1 + 0.12 * p, rgb: 3 * p }),
    entra: (p, q) => ({ flash: q < 1 ? 1 : 0.9 * Math.exp(-q / 1.7), turb: 1.7 * (1 - outCubic(Math.min(1, p * 1.25))), liq: 0.7 * (1 - outCubic(p)), zoom: 1 + 0.85 * (1 - outCubic(p)), exp: 1 + 0.8 * r(p), fantasma: 24 * r(p), ...treme(q, q < 6 ? 1.3 * (1 - q / 6) ** 2 : 0) }), som: 'drop' },
};
export default T;
