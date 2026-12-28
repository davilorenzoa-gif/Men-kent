// Tipografia. Tudo desenhado num canvas que vira textura e entra na cena, então treme, borra e brilha junto com a imagem.
import { bezier, inCubic, lim, mix, outBack, outCubic, outExpo, ruido, sorte, suave } from './curvas';
export type Ponto = { x: number; y: number };
type G = CanvasRenderingContext2D;
const F = { grossa: '"Montserrat"', placa: '"Anton"', bloco: '"Archivo Black"', alta: '"Bebas Neue"' };
/** Texto em arco, letra por letra, com foco que chega. `destaque` pinta uma palavra. */
export function curvaTexto(g: G, o: any, t: number, c: Ponto, u: number) {
  const linhas: string[] = o.linhas; let atraso = 0, pal = 0; // com `palavras` (Whisper) cada palavra entra quando é dita
  linhas.forEach((txt, li) => {
    const tam = o.tam * u * (li ? 0.8 : 1), R = (o.raio ?? 900) * u + li * tam * 1.5, esp = tam * (o.espaco ?? 0.13);
    g.font = `800 ${tam}px ${F.grossa}`; const L = [...txt].map((k) => g.measureText(k).width + esp), tot = L.reduce((a, b) => a + b, 0);
    const a0 = (o.gira ?? -0.035) - tot / 2 / R; let s = 0; const i0 = o.destaque ? txt.indexOf(o.destaque) : -1;
    let ini = 0;
    [...txt].forEach((k, i) => {
      if (k === ' ') { pal++; ini = i + 1; }
      const at = o.palavras?.[pal] ? Math.max(0, o.palavras[pal][1] - o.t) + (i - ini) * 0.022 : atraso + i * 0.038, e = lim((t - o.t - at) / 0.32), x = lim((t - (o.ate - 0.45) - at * 0.35) / 0.22), v = outCubic(e) * (1 - x);
      const a = a0 + (s + L[i] / 2) / R; s += L[i];
      if (v <= 0.01 || k === ' ') return;
      const chave = i0 >= 0 && i >= i0 && i < i0 + o.destaque.length, r = R + (1 - outExpo(e)) * tam * 0.5 + ruido(t * 1.3 + i, 3) * tam * 0.03;
      g.save(); g.translate(c.x + Math.sin(a) * r, c.y + R - Math.cos(a) * r + li * tam * 2.84); g.rotate(a); g.globalAlpha = v * (0.93 + 0.07 * ruido(t * 9, i));
      if (e < 1 || x > 0) g.filter = `blur(${((1 - outCubic(e)) * 0.35 + x * 0.3) * tam}px)`;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.95)'; g.fillStyle = chave ? o.cor : '#fff'; for (const s of [0.9, 0.5, 0.22]) { g.shadowBlur = tam * s; g.fillText(k, 0, 0); }
      g.shadowColor = chave ? o.cor : 'rgba(255,255,255,.75)'; g.shadowBlur = tam * (chave ? 0.8 : 0.42); g.fillText(k, 0, 0); g.restore();
    });
    pal++; atraso += [...txt].length * 0.038 + 0.1;
  });
}
const pancada = bezier(0.12, 0.9, 0.18, 1);
/** Uma palavra por batida. modo `troca` (uma por vez, no mesmo lugar) ou `empilha` (vão formando a frase). Legível em ~100 ms: 94% -> 100% já aberta, só o espaço entre as letras ainda fecha. */
export function batidaTexto(g: G, o: any, t: number, c: Ponto, u: number) {
  const P: [string, number][] = o.palavras, tam = o.tam * u, fam = F[(o.fonte ?? 'placa') as keyof typeof F], alt = tam * (o.entre ?? 0.98), pilha = o.modo === 'empilha', x = lim((t - (o.ate - 0.13)) / 0.13);
  P.forEach(([w, ti], i) => {
    if (t < ti) return; const prox = P[i + 1]?.[1] ?? 1e9; if (!pilha && t >= prox) return;
    const e = pancada((t - ti) / 0.2), z = 0.94 + 0.06 * e, chave = o.destaque === w, y = pilha ? (i - (P.length - 1) / 2) * alt : 0, vivo = lim((t - ti) / 0.8);
    g.save(); g.translate(c.x, c.y + y + (1 - e) * tam * 0.22 - inCubic(x) * tam * 0.35); g.scale(z * (1 + 0.025 * vivo), z * (1 + 0.025 * vivo)); g.transform(1, 0, -0.1 * (1 - e), 1, 0, 0); g.globalAlpha = lim((t - ti) / 0.05 + 0.35) * (1 - x);
    g.font = `${fam.includes('Mont') ? 800 : 400} ${tam}px ${fam}`; g.textBaseline = 'middle'; g.textAlign = 'center'; const L = [...w], esp = tam * mix(0.16, o.espaco ?? 0.012, e), l = L.map((k) => g.measureText(k).width), tot = l.reduce((a, b) => a + b, 0) + esp * (L.length - 1); let s = -tot / 2;
    L.forEach((k, j) => { const X = s + l[j] / 2; s += l[j] + esp; g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = tam * 0.16; g.fillStyle = chave ? o.cor ?? '#ff6a1a' : '#fff'; g.fillText(k, X, 0); if (e < 0.97) { g.shadowBlur = 0; g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,255,255,${0.7 * (1 - e)})`; g.fillText(k, X, 0); g.globalCompositeOperation = 'source-over'; } });
    g.restore();
  });
}
/** Letra de metal com luz correndo, presa ao corpo. */
export function marcaTexto(g: G, o: any, t: number, c: Ponto, u: number) {
  const tam = o.tam * u, e = lim((t - o.t) / 0.5), x = lim((t - (o.ate - 0.2)) / 0.2), L = [...o.texto]; g.font = `800 ${tam}px ${F.grossa}`;
  const esp = tam * mix(1.4, o.espaco ?? 0.3, outExpo(e)), W = L.map((k) => g.measureText(k).width), tot = W.reduce((a, b) => a + b, 0) + esp * (L.length - 1);
  g.save(); g.translate(c.x, c.y); g.rotate((o.gira ?? -4) * Math.PI / 180); g.transform(1, 0, -0.08, 1, 0, 0); let s = -tot / 2;
  L.forEach((k, i) => {
    const q = outCubic(lim((t - o.t - i * 0.05) / 0.3)) * (1 - x); g.save(); g.globalAlpha = q; g.translate(s + W[i] / 2, 0); s += W[i] + esp; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let d = 6; d > 0; d--) { g.fillStyle = `rgb(${24 + d * 3},${26 + d * 3},${32 + d * 3})`; g.fillText(k, d * tam * 0.014, d * tam * 0.018); }
    const b = ((t - o.t) * 1.1 - i * 0.12) % 1.6, y = g.createLinearGradient(-tam * 0.6, -tam * 0.4, tam * 0.6, tam * 0.4); y.addColorStop(0, '#aeb6c2'); y.addColorStop(lim(b, 0.02, 0.98), '#ffffff'); y.addColorStop(1, '#8b93a1');
    g.shadowColor = 'rgba(200,220,255,.75)'; g.shadowBlur = tam * 0.4; g.fillStyle = y; g.fillText(k, 0, 0); g.restore();
  }); g.restore();
}
// ---------- letra em brasa
type Letra = { w: number; h: number; larg: number; niveis: HTMLCanvasElement[]; sombra: HTMLCanvasElement; alvo: number[][] };
const guarda = new Map<string, Letra[]>();
const NIV = 14;
function vn(x: number, y: number) { const i = Math.floor(x), j = Math.floor(y), a = suave(x - i), b = suave(y - j), f = (m: number, n: number) => sorte(m * 13.7 + n * 91.3); return mix(mix(f(i, j), f(i + 1, j), a), mix(f(i, j + 1), f(i + 1, j + 1), a), b); }
function fazLetras(txt: string, tam: number): Letra[] {
  const ch = `${txt}|${tam}`; if (guarda.has(ch)) return guarda.get(ch)!;
  const L = [...txt].map((k, n) => {
    const h = Math.ceil(tam * 1.5), m = document.createElement('canvas'); const g = m.getContext('2d', { willReadFrequently: true })!; g.font = `400 ${tam}px ${F.placa}`; const larg = g.measureText(k).width, w = Math.ceil(larg + tam * 0.3);
    m.width = w; m.height = h; g.font = `400 ${tam}px ${F.placa}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; g.fillText(k, w / 2, h * 0.82); const src = g.getImageData(0, 0, w, h).data;
    g.filter = `blur(${tam * 0.035}px)`; g.clearRect(0, 0, w, h); g.fillText(k, w / 2, h * 0.82); const bl = g.getImageData(0, 0, w, h).data; g.filter = 'none';
    const niveis: HTMLCanvasElement[] = [], alvo: number[][] = [], A = (x: number, y: number, d = src) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : d[(y * w + x) * 4 + 3] / 255), e = tam / 190;
    const R = new Float32Array(w * h), T = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x / e + n * 97, Y = y / e; R[y * w + x] = 0.55 * vn(X / 13, Y / 13) + 0.3 * vn(X / 5, Y / 5) + 0.15 * vn(X / 2, Y / 2); T[y * w + x] = 0.5 * vn(X / 3.2, Y / 3.2) + 0.5 * vn(X / 1.3 + 40, Y / 1.3); }
    for (let i = 0; i <= NIV; i++) {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d')!, im = q.createImageData(w, h), lim_ = i / NIV * 1.06;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const z = y * w + x, a = A(x, y); if (a < 0.02) continue; const r = R[z]; if (r > lim_) continue; const bor = lim(1 - (lim_ - r) / 0.09);
        const dx = A(x + 2, y, bl) - A(x - 2, y, bl), dy = A(x, y + 2, bl) - A(x, y - 2, bl), luz = lim(0.5 + (dx * 0.8 + dy * 1.5) * 2.6, 0, 1.7), gr = T[z], veia = lim(1 - Math.abs(r - 0.5) / 0.035);
        const br = 0.32 + 0.75 * luz * (0.45 + gr * 0.9), faisca = gr > 0.75 ? (gr - 0.75) * 9 : 0;
        im.data[z * 4] = Math.min(255, 175 * br + 255 * (veia * 0.55 + bor * 1.0 + faisca)); im.data[z * 4 + 1] = Math.min(255, 20 * br * br + 120 * veia * 0.55 + 150 * bor + 150 * faisca); im.data[z * 4 + 2] = Math.min(255, 12 * br + 30 * bor + 70 * faisca); im.data[z * 4 + 3] = a * 255;
      }
      q.putImageData(im, 0, 0); niveis.push(c);
    }
    let s = 0; while (alvo.length < 420 && s < 60000) { const x = sorte(s * 1.7 + n * 7) * w, y = sorte(s * 2.3 + n * 11 + 5) * h; s++; if (A(Math.floor(x), Math.floor(y)) > 0.5) alvo.push([x - w / 2, y - h / 2]); }
    const sombra = document.createElement('canvas'); sombra.width = w; sombra.height = h; const q = sombra.getContext('2d')!; q.font = `400 ${tam}px ${F.placa}`; q.textAlign = 'center'; q.fillStyle = '#fff'; q.fillText(k, w / 2, h * 0.82); q.globalCompositeOperation = 'source-in'; const gd = q.createLinearGradient(0, 0, 0, h); gd.addColorStop(0, '#5c0f07'); gd.addColorStop(1, '#1c0302'); q.fillStyle = gd; q.fillRect(0, 0, w, h);
    return { w, h, larg, niveis, sombra, alvo };
  });
  guarda.set(ch, L); return L;
}
/** Palavra que se forma de partículas em brasa, com volume. */
export function brasaTexto(g: G, o: any, t: number, c: Ponto, u: number, W: number, H: number) {
  const tam = Math.round(o.tam * u), Ls = fazLetras(o.texto, tam), d = o.ate - o.t, p = lim((t - o.t) / (d * 0.62)), junta = outExpo(p * 0.9), bate = o.golpes?.reduce((a: number, b: number) => Math.max(a, t >= b ? Math.exp(-(t - b) / 0.11) : 0), 0) ?? 0;
  const esp = tam * mix(0.95, 0.07, junta), tot = Ls.reduce((a, l) => a + (l.larg || tam * 0.3), 0) + esp * (Ls.length - 1); let s = -tot / 2;
  Ls.forEach((l, i) => {
    const lw = l.larg || tam * 0.3, x = c.x + s + lw / 2, y = c.y + Math.sin(i * 2.1) * tam * 0.16 * (1 - junta) + ruido(t * 1.1, i) * tam * 0.012; s += lw + esp; if (!l.alvo.length) return;
    const n = lim((p - 0.10 - 0.05 * sorte(i + 3)) / 0.62), nv = Math.round(suave(n) * NIV), z = 1 + 0.05 * bate, f = (x - W / 2) / W, f2 = (c.y - H * 0.5) / H;
    g.save(); g.translate(x, y); g.scale(z, z); g.rotate((sorte(i + 9) - 0.5) * 0.35 * (1 - junta));
    if (nv > 1) {
      const pr = 16; g.save(); g.globalAlpha = lim((n - 0.35) / 0.4);
      for (let k = pr; k > 0; k--) { const a = 1 - k * 0.0042; g.drawImage(l.sombra, -l.w / 2 * a - f * k * 3.2 * u, -l.h / 2 * a + (0.7 - f2) * k * 1.0 * u, l.w * a, l.h * a); } g.restore();
      g.shadowColor = 'rgba(255,60,10,.55)'; g.shadowBlur = tam * 0.22; g.drawImage(l.niveis[nv], -l.w / 2, -l.h / 2); g.shadowBlur = 0;
      if (bate > 0.02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = bate * 0.5; g.drawImage(l.niveis[nv], -l.w / 2, -l.h / 2); g.globalAlpha = 1; }
    }
    g.globalCompositeOperation = 'lighter';
    l.alvo.forEach((a, k) => {
      const r = sorte(k * 3.1 + i * 17), at = r * 0.45, q = lim((p - at) / 0.42); if (q <= 0) return; const e = outCubic(q), an = sorte(k * 5.3 + i) * 6.283, di = (0.25 + sorte(k * 7.7) * 1.1) * tam * 2.1;
      const X = a[0] + Math.cos(an + (1 - e) * 1.8) * di * (1 - e) + ruido(t * 2 + k, 1) * tam * 0.05 * (1 - e), Y = a[1] + Math.sin(an + (1 - e) * 1.8) * di * 0.7 * (1 - e) + (1 - e) * tam * 0.4, ci = 0.5 + 0.5 * Math.sin(t * (9 + r * 14) + k), al = lim(q * 5) * (q < 1 ? 1 : 0.5 * ci * (r > 0.55 ? 1 : 0)), m = (1.3 + 2.6 * sorte(k + 0.5)) * u * (q < 1 ? 1.25 : 0.9);
      if (al < 0.03) return; g.globalAlpha = al; g.fillStyle = r > 0.7 ? '#ffd9a0' : r > 0.35 ? '#ff7a26' : '#e02a0c'; g.fillRect(X - m / 2, Y - m / 2, m, m);
    }); g.restore();
  });
}
/** Fagulhas soltas pela tela inteira: sobem, tremem, as da frente são maiores e desfocadas. */
export function fagulhas(g: G, t: number, forca: number, W: number, H: number, u: number, n = 90) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let k = 0; k < n; k++) {
    const r = sorte(k * 2.9), z = sorte(k * 4.7) ** 3, v = 0.05 + 0.13 * r + z * 0.2, y = 1.1 - (((t * v + sorte(k * 8.1)) % 1) * 1.25), x = (sorte(k * 6.3) + 0.05 * ruido(t * 0.9 + k, 4) + t * 0.02) % 1, m = (1.1 + 2.0 * r + z * 9) * u, a = forca * (k / n < forca ? 1 : 0) * (0.5 + 0.5 * Math.sin(t * (5 + 9 * r) + k)) * (1 - z * 0.72); if (a < 0.02) continue;
    const G_ = g.createRadialGradient(x * W, y * H, 0, x * W, y * H, m * 1.6); G_.addColorStop(0, `rgba(255,190,110,${a})`); G_.addColorStop(0.45, `rgba(255,96,20,${a * 0.8})`); G_.addColorStop(1, 'rgba(200,20,0,0)'); g.fillStyle = G_; g.fillRect(x * W - m * 2, y * H - m * 2, m * 4, m * 4);
  } g.restore();
}
/** Pálpebra: a tela abre (ou fecha) como um olho. a = 0 fechado, 1 aberto. A borda acende enquanto se mexe. */
export function palpebra(g: G, a: number, W: number, H: number, u: number) {
  if (a >= 0.999) return; const cy = H * 0.5, m = W * 0.06, alt = a * H * 1.05, reta = a * H * 0.62;
  for (const s of [-1, 1]) {
    const borda = () => { g.moveTo(-m, cy + s * reta * a); g.bezierCurveTo(W * 0.25, cy + s * alt, W * 0.75, cy + s * alt, W + m, cy + s * reta * a); };
    g.save(); g.beginPath(); borda(); g.lineTo(W + m, cy + s * H * 1.2); g.lineTo(-m, cy + s * H * 1.2); g.closePath(); g.fillStyle = '#000'; g.shadowColor = '#000'; g.shadowBlur = 26 * u; g.fill(); g.shadowBlur = 0;
    const luz = Math.sin(Math.PI * lim(a * 1.15)) * 0.9 + (a > 0 && a < 0.12 ? 0.35 : 0); if (luz > 0.01) { g.globalCompositeOperation = 'lighter'; g.beginPath(); borda(); g.strokeStyle = `rgba(255,214,150,${0.75 * luz})`; g.shadowColor = '#ffb347'; g.shadowBlur = 30 * u; g.lineWidth = 2.6 * u; g.stroke(); }
    g.restore();
  }
}
