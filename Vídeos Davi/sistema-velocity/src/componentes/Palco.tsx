import React, { useLayoutEffect, useRef } from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BORRAO, CENA, FINAL, PONTO_F, PONTO_V, VERT } from '../shaders/cena';
import { efeito, monta, Montada, qual, Rastro, vista } from '../efeitos/linha';
import { Fx } from '../efeitos/fx';
import { assinatura } from '../efeitos/assinatura';
import { batidaTexto, brasaTexto, curvaTexto, fagulhas, marcaTexto, palpebra } from '../efeitos/texto';
import { lim, sorte, suave } from '../efeitos/curvas';
type GL = WebGLRenderingContext;
type Alvo = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number };
class Motor {
  g: GL; p: Record<string, { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }> = {}; tex: Record<string, WebGLTexture> = {}; al: Record<string, Alvo> = {}; tx: HTMLCanvasElement; as: HTMLCanvasElement; tri: WebGLBuffer; pts: WebGLBuffer; nPts = 0;
  constructor(public c: HTMLCanvasElement, public W: number, public H: number) {
    c.width = W; c.height = H; const g = (this.g = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false }) as GL); if (!g) throw new Error('sem WebGL: rode com --gl=angle ou --gl=swangle');
    const hf = g.getExtension('OES_texture_half_float'); g.getExtension('OES_texture_half_float_linear'); g.getExtension('EXT_color_buffer_half_float'); g.getExtension('WEBGL_color_buffer_float');
    const b = (this.tri = g.createBuffer()!); this.pts = g.createBuffer()!; g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    for (const [n, fs, vs] of [['cena', CENA, VERT], ['borrao', BORRAO, VERT], ['final', FINAL, VERT], ['ponto', PONTO_F, PONTO_V]]) {
      const P = g.createProgram()!; for (const [ty, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]] as [number, string][]) { const S = g.createShader(ty)!; g.shaderSource(S, s); g.compileShader(S); if (!g.getShaderParameter(S, g.COMPILE_STATUS)) throw new Error(n + ': ' + g.getShaderInfoLog(S)); g.attachShader(P, S); }
      g.bindAttribLocation(P, 0, 'p'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw new Error(n + ': ' + g.getProgramInfoLog(P)); this.p[n] = { p: P, u: {} };
    }
    const alvo = (w: number, h: number): Alvo => { const t = this.nova(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, hf ? hf.HALF_FLOAT_OES : g.UNSIGNED_BYTE, null); const f = g.createFramebuffer()!; g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) throw new Error('framebuffer'); return { t, f, w, h }; };
    this.al = { soma: alvo(W, H), a1: alvo(W >> 2, H >> 2), a2: alvo(W >> 2, H >> 2), b1: alvo(W >> 4, H >> 4), b2: alvo(W >> 4, H >> 4) }; for (const k of ['A', 'B', 'X']) this.tex[k] = this.nova();
    this.tx = document.createElement('canvas'); this.as = document.createElement('canvas'); for (const k of [this.tx, this.as]) { k.width = W; k.height = H; }
  }
  nova() { const g = this.g, t = g.createTexture()!; g.bindTexture(g.TEXTURE_2D, t); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); return t; }
  sobe(k: string, im: TexImageSource, alfa = false) { const g = this.g; g.bindTexture(g.TEXTURE_2D, this.tex[k]); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, alfa ? 1 : 0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); }
  usa(n: string, v: Record<string, any>) { const g = this.g, P = this.p[n]; g.useProgram(P.p); let un = 0; for (const k in v) { if (!(k in P.u)) P.u[k] = g.getUniformLocation(P.p, k); const l = P.u[k], x = v[k]; if (!l) continue; if (x instanceof WebGLTexture) { g.activeTexture(g.TEXTURE0 + un); g.bindTexture(g.TEXTURE_2D, x); g.uniform1i(l, un++); } else if (typeof x === 'number') g.uniform1f(l, x); else (g as any)[`uniform${x.length}fv`](l, x); } }
  pinta(a: Alvo | null) { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, a ? a.f : null); g.viewport(0, 0, a ? a.w : this.W, a ? a.h : this.H); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE0); }
}
/** O plano velho em pedaços: uma grade de pontos por cima da cena já somada. */
function pontos(m: Motor, v: Record<string, any>) {
  const g = m.g, nx = 200, ny = Math.round((nx * m.H) / m.W); g.bindBuffer(g.ARRAY_BUFFER, m.pts);
  if (!m.nPts) { const a = new Float32Array(nx * ny * 2); for (let y = 0, i = 0; y < ny; y++) for (let x = 0; x < nx; x++) { a[i++] = (x + 0.5) / nx; a[i++] = (y + 0.5) / ny; } g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); m.nPts = nx * ny; }
  g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); m.usa('ponto', { ...v, uCel: m.W / nx }); g.bindFramebuffer(g.FRAMEBUFFER, m.al.soma.f); g.viewport(0, 0, m.W, m.H); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.drawArrays(g.POINTS, 0, m.nPts); g.disable(g.BLEND);
  g.bindBuffer(g.ARRAY_BUFFER, m.tri); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.activeTexture(g.TEXTURE0);
}
const andou = (a: Fx, b: Fx, W: number) => (Math.abs(a.px - b.px) + Math.abs(a.py - b.py)) * W + Math.abs(Math.log(a.zoom / b.zoom)) * W * 0.7 + Math.abs(a.rot - b.rot) * 0.0175 * W * 0.7 + Math.abs(Math.log(a.sx / b.sx)) * W * 0.5 + Math.abs(Math.log(a.sy / b.sy)) * W * 0.5 + (b.bx + b.by + b.br * 0.7) * W + (Math.abs(a.turb - b.turb) + Math.abs(a.liq - b.liq)) * W * 0.15 + Math.abs(a.risco - b.risco) * W * 0.4 + Math.abs(a.linha - b.linha) * W * 0.25;
const img = new Map<string, Promise<HTMLImageElement>>();
const carrega = (u: string) => { if (!img.has(u)) { if (img.size > 24) img.delete(img.keys().next().value!); img.set(u, new Promise((ok, no) => { const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = () => no(new Error('faltou ' + u)); i.src = u; })); } return img.get(u)!; };
const HEX = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
export async function desenha(m: Motor, M: Montada, R: Rastro, t: number) {
  const { W, H, g } = m, k = qual(M, t), p = M.planos[k], ant = M.planos[k - 1], G = M.grade, u = W / 1080, lado = W, v = vista(M, k, t, R, W, H), ob = ((M.obturador ?? 220) / 360) * (1 / 30);
  const fx = efeito(M, k, t), url = (id: string, q: number) => staticFile(`${M.nome}/${id}/${String(q).padStart(5, '0')}.jpg`), dois = p.tr.mostraDois && ant?.fonte && t - p.t < p.tr.pos / 30;
  const [A, B] = await Promise.all([p.fonte ? carrega(url(p.id, v.quadro)) : null, dois ? carrega(url(ant.id, Math.min(R[ant.id].n - 1, Math.round((t - ant.t) * 60)))) : null]);
  if (A) m.sobe('A', A); else { assinatura(m.as.getContext('2d')!, t - p.t, p.fim - p.t, M.marca, W, H, u); m.sobe('A', m.as); }
  const vb = dois ? vista(M, k - 1, t, R, W, H) : v; if (B) m.sobe('B', B);
  // textos
  const ts = M.textos.filter((x: any) => t >= x.t && t < x.ate && !!p.fonte), fag = p.fagulhas ? p.fagulhas[0] + (p.fagulhas[1] - p.fagulhas[0]) * lim((t - p.t) / (p.fim - p.t)) : 0, pb = p.palpebra, abre = pb ? (pb.abre ? suave(lim((t - pb.abre[0]) / (pb.abre[1] - pb.abre[0]))) : 1) * (pb.fecha ? 1 - suave(lim((t - pb.fecha[0]) / (pb.fecha[1] - pb.fecha[0]))) : 1) : 1, tem = ts.length > 0 || fag > 0 || abre < 1;
  if (tem) { const c = m.tx.getContext('2d')!; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); if (fag) fagulhas(c, t, fag, W, H, u); if (pb) palpebra(c, abre, W, H, u);
    for (const x of ts) { const s = x.segue === 'olho' || x.tipo === 'marca', al = H > W ? 1.45 : 1, po = { x: W / 2 + (s ? v.olho.x * (x.tipo === 'marca' ? 1 : 0.55) : 0) + (x.dx ?? 0) * W, y: H / 2 + (s ? v.olho.y + (x.dy ?? 0.3) * lado * al : (x.dy ?? 0) * lado * al) }; po.y = lim(po.y, H * 0.1, H * 0.84); const u2 = H > W ? u * 1.22 : u; if (x.preso) { // letra colada no objeto rastreado: anda, cresce e gira com ele
        const r0 = R[p.id].rosto, i = Math.min(r0.length - 1, Math.max(0, Math.round((x.t - p.t) * 60))), a0 = r0[i], k2 = v.face / (a0[2] * v.V[2]) * lim(v.V[2] / vista(M, k, Math.max(p.t, x.t), R, W, H).V[2], 0.3, 4);
        c.save(); c.translate(v.olho.x + W / 2 + (x.dx ?? 0) * v.face, v.olho.y + H / 2 + (x.dy ?? 0) * v.face); c.rotate(v.giro - (a0[7] ?? 0)); c.scale(k2, k2); batidaTexto(c, x, t, { x: 0, y: 0 }, u2); c.restore(); }
      else if (x.tipo === 'batida') batidaTexto(c, x, t, po, u2); else if (x.tipo === 'curva') curvaTexto(c, x, t, po, u2); else if (x.tipo === 'brasa') brasaTexto(c, x, t, po, u2, W, H); else marcaTexto(c, x, t, po, u2); }
    m.sobe('X', m.tx, true); }
  // obturador: varios instantes somados
  const a = Math.max(p.t, t - ob / 2), b = Math.min(p.fim - 1e-4, t + ob / 2), fa = efeito(M, k, a), fb = efeito(M, k, b), N = Math.max(1, Math.min(M.amostras ?? 40, Math.ceil(andou(fa, fb, W) / (5 * u)))), sem = Math.floor(t * 30 + 1e-3);
  g.disable(g.BLEND); g.bindFramebuffer(g.FRAMEBUFFER, m.al.soma.f); g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendColor(0, 0, 0, 1 / N); g.blendFunc(g.CONSTANT_ALPHA, g.ONE);
  for (let i = 0; i < N; i++) {
    const s = N > 1 ? (i + 0.5) / N - 0.5 : 0, ti = N > 1 ? a + ((b - a) * (i + 0.5)) / N : t, f = N > 1 ? efeito(M, k, ti) : fx;
    m.usa('cena', { uA: m.tex.A, uB: m.tex.B, uX: m.tex.X, uRes: [W, H], uT: t, uVA: [...v.V, 0], uVB: [...vb.V, 0], uTA: v.T, uTB: vb.T, uOlho: [v.olho.x, v.olho.y], uOlhoB: [vb.olho.x, vb.olho.y], uPan: [(f.px + f.bx * s) * W, (f.py + f.by * s) * W], uEst: [f.sx, f.sy], uZoom: f.zoom * (1 + f.br * s), uRot: (f.rot * Math.PI) / 180, uTurb: f.turb, uLiq: f.liq, uRisco: f.risco, uLinha: f.linha, uLinhaEixo: fx.linhaEixo, uFatia: fx.fatia, uLente: f.lente, uRGB: fx.rgb * u, uFan: fx.fantasma * u, uMis: fx.mistura, uTipo: fx.tipoMistura, uHq: fx.hq, uSem: sem % 97, uTemB: dois ? 1 : 0, uTexto: tem ? 1 : 0 });
    m.pinta(m.al.soma);
  } g.disable(g.BLEND);
  if (dois && fx.tipoMistura === 7 && fx.mistura > 0) pontos(m, { uB: m.tex.B, uRes: [W, H], uVB: [...vb.V, 0], uTB: vb.T, uMis: fx.mistura });
  // brilho em duas larguras
  const bo = (de: WebGLTexture, para: Alvo, d: number[], c = 0) => { m.usa('borrao', { uA: de, uD: d, uCorte: c }); m.pinta(para); }, { soma, a1, a2, b1, b2 } = m.al;
  bo(soma.t, a1, [1.2 / a1.w, 0], G.corte ?? 0.6); bo(a1.t, a2, [0, 1.2 / a1.h]); bo(a2.t, b1, [1.1 / b1.w, 0]); bo(b1.t, b2, [0, 1.1 / b1.h]);
  const e = p.estrela, es = e ? lim((t - p.t - e[0]) / 0.12) * Math.exp(-Math.max(0, t - p.t - e[0] - 0.12) / 0.16) * e[1] : 0, r = R[p.id]?.rosto[v.quadro], ox = r && e ? [(r[e[2] ? 5 : 3] - v.V[0]) * v.V[2], (r[e[2] ? 6 : 4] - v.V[1]) * v.V[2]] : [v.olho.x, v.olho.y], zo = (q: number, o: number) => o + (q - o) * fx.zoom;
  const as = !p.fonte, res = p.respira ? 1 + p.respira * (0.5 + 0.5 * Math.sin((t - p.t) * 17)) * (sorte(sem) > 0.35 ? 1 : 0.2) * suave((t - p.t) / (p.fim - p.t)) : 1;
  m.usa('final', { uA: soma.t, uG1: a2.t, uG2: b2.t, uRes: [W, H], uT: t, uOlho: [zo(ox[0], v.olho.x) + fx.px * W, zo(ox[1], v.olho.y) + fx.py * W], uCor: HEX(p.corEstrela ?? '#ff3b2a'), uExp: fx.exp * res * (p.exposicao ?? 1), uFlash: fx.flash, uRaio: fx.raio, uLeak: fx.leak, uPb: fx.pb, uSel: p.seletivo ?? 0, uScan: fx.scan + (as ? 1.6 : 0), uSir: fx.sirene, uPain: fx.painel, uCon: as ? 0.1 : p.contraste ?? G.contraste, uSat: p.saturacao ?? G.saturacao, uVin: G.vinheta, uGrao: G.grao, uAb: G.aberracao * u, uBri: G.brilho * (as ? 0.85 : 1), uNit: G.nitidez, uEstrela: es, uHq: fx.hq, uSem: sem % 211 });
  m.pinta(null); const er = g.getError(); if (er) throw new Error('GL ' + er);
}
export const Palco: React.FC<{ edicao: any; marcas: any; rastros: Rastro }> = ({ edicao, marcas, rastros }) => {
  const q = useCurrentFrame(), { fps, width, height } = useVideoConfig(), ref = useRef<HTMLCanvasElement>(null), mo = useRef<Motor | null>(null), M = useRef<Montada | null>(null);
  useLayoutEffect(() => {
    const h = delayRender(`quadro ${q}`, { timeoutInMilliseconds: 120000 }); let vivo = true;
    (async () => {
      await Promise.all(['400 40px "Anton"', '800 40px "Montserrat"', '400 40px "Archivo Black"', '400 40px "Bebas Neue"'].map((f) => document.fonts.load(f, 'AÇÃO DAVI')));
      M.current ??= monta({ ...edicao, marcas }, marcas); mo.current ??= new Motor(ref.current!, width, height); if (vivo) await desenha(mo.current, M.current!, rastros, q / fps + 1e-4); continueRender(h);
    })().catch((e) => { throw e; });
    return () => { vivo = false; continueRender(h); };
  }, [q]);
  return <canvas ref={ref} style={{ width, height, display: 'block' }} />;
};
