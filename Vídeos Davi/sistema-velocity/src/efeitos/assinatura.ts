// Assinatura: fundo preto com textura e grade, símbolo girando, glitch, nome com brilho, preto. Nome, símbolo e cor vêm do JSON.
import { inCubic, lim, mix, outBack, outExpo, sorte, suave } from './curvas';
type G = CanvasRenderingContext2D;
let fundo: HTMLCanvasElement | null = null;
function fazFundo(W: number, H: number) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')!; g.fillStyle = '#040405'; g.fillRect(0, 0, W, H); const p = W / 27;
  g.lineWidth = 1; for (let i = 0; i * p < Math.max(W, H); i++) { g.strokeStyle = i % 3 ? 'rgba(255,255,255,.022)' : 'rgba(255,255,255,.05)'; g.beginPath(); g.moveTo(i * p, 0); g.lineTo(i * p, H); g.moveTo(0, i * p); g.lineTo(W, i * p); g.stroke(); }
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.015 + 0.05 * sorte(i)})`; const v = sorte(i * 3) > 0.4; g.fillRect(sorte(i * 5) * W, sorte(i * 7) * H, v ? 1 : sorte(i * 11) * 60, v ? sorte(i * 13) * 90 : 1); }
  return c;
}
function simbolo(g: G, s: string, R: number, ang: number, cor: string) {
  // chapa de seis lados vazada pela letra; gira no eixo vertical, com espessura
  const c = Math.cos(ang), e = Math.sin(ang);
  const placa = (lado: boolean) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } g.closePath(); if (lado) { g.lineWidth = R * 0.12; g.stroke(); } else { g.lineWidth = R * 0.12; g.stroke(); g.font = `400 ${R * 1.25}px "Anton"`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, R * 0.09); } };
  for (let i = 10; i >= 0; i--) { g.save(); g.translate((i - 5) * e * R * 0.035, 0); g.scale(Math.max(0.03, Math.abs(c)) * Math.sign(c || 1), 1); const k = i / 10; g.strokeStyle = g.fillStyle = i ? `rgb(${mix(120, 40, k)},${mix(122, 42, k)},${mix(130, 48, k)})` : '#fff'; if (!i) { g.shadowColor = cor; g.shadowBlur = R * 0.35; } placa(i > 0); g.restore(); }
}
export function assinatura(g: G, t: number, dur: number, m: { nome: string; simbolo: string; cor: string }, W: number, H: number, u: number) {
  if (!fundo || fundo.width !== W || fundo.height !== H) fundo = fazFundo(W, H);
  g.globalAlpha = 1; g.drawImage(fundo, 0, 0); const cx = W / 2, cy = H * 0.48, q = Math.floor(t * 30);
  const T1 = dur * 0.40, f = t < T1 ? lim(1 - t / 0.3) + lim((t - T1 + 0.16) / 0.16) : lim(1 - (t - T1) / 0.35);
  if (t < T1) { const a = outExpo(t / 0.9); g.save(); g.translate(cx + (sorte(q) - 0.5) * f * 60 * u, cy); const z = mix(1.9, 1, a) * (1 - 0.75 * inCubic(lim((t - T1 + 0.2) / 0.2))); g.scale(z, z); simbolo(g, m.simbolo, 78 * u, (1 - a) * 4.4 + Math.sin(t * 1.2) * 0.18, m.cor); g.restore(); }
  else {
    const b = t - T1, L = [...m.nome], tam = 118 * u, a = outExpo(b / 0.5), sai = lim((t - dur + 0.5) / 0.42); g.font = `400 ${tam}px "Archivo Black"`; const w = L.map((k) => g.measureText(k).width), esp = mix(tam * 1.7, tam * 0.05, a), tot = w.reduce((x, y) => x + y, 0) + esp * (L.length - 1); let s = cx - tot / 2; const pisca = b < 0.4 && q % 3 === 0 ? 0.25 : b > 0.95 && b < 1.02 ? 0.15 : 1;
    L.forEach((k, i) => { const e = outBack(lim((b - i * 0.035) / 0.28)); g.save(); g.globalAlpha = lim(e) * pisca * (1 - suave(sai)); g.translate(s + w[i] / 2, cy + (1 - e) * (i % 2 ? 1 : -1) * tam * 0.5); s += w[i] + esp; g.transform(1, 0, -0.16, 1, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = m.cor; g.shadowBlur = tam * 0.5; g.fillStyle = '#fff'; g.fillText(k, 0, 0); g.shadowBlur = tam * 0.16; g.shadowColor = '#fff'; g.fillText(k, 0, 0); g.restore(); });
    const li = outExpo((b - 0.2) / 0.6) * (1 - suave(sai)); g.fillStyle = m.cor; g.fillRect(cx - 120 * u * li, cy + tam * 0.72, 240 * u * li, 3 * u);
  }
  // blocos de sinal, risco e x: só quando algo quebra
  const n = Math.round(3 + f * 26); for (let i = 0; i < n; i++) { const r = (k: number) => sorte(q * 1.7 + i * 9.1 + k); g.fillStyle = `rgba(255,255,255,${0.12 + 0.6 * r(1) * lim(f + 0.15)})`; g.fillRect(r(2) * W, r(3) * H, r(4) * (f > 0.3 ? 170 : 26) * u, (1.5 + r(5) * (f > 0.5 ? 9 : 3)) * u); }
  for (let i = 0; i < 46; i++) { const x = (sorte(i * 3.3) + t * 0.012 * (sorte(i) - 0.5)) * W, y = ((sorte(i * 5.1) - t * (0.01 + 0.03 * sorte(i * 2.2))) % 1 + 1) % 1 * H, a = 0.1 + 0.4 * sorte(i * 7) * (0.5 + 0.5 * Math.sin(t * 4 + i)); g.fillStyle = i % 5 ? `rgba(255,255,255,${a})` : m.cor; g.globalAlpha = i % 5 ? 1 : a * 1.4; g.fillRect(x, y, 1.8 * u, 1.8 * u); } g.globalAlpha = 1;
  const xx = Math.floor(t * 2.2); g.save(); g.translate((0.2 + 0.6 * sorte(xx + 3)) * W, (0.14 + 0.14 * sorte(xx + 8)) * H); g.rotate(Math.PI / 4); g.strokeStyle = `rgba(255,255,255,${0.75 * lim(1 - (t * 2.2 - xx) * 2.2)})`; g.lineWidth = 2 * u; g.beginPath(); const z = 13 * u; g.moveTo(-z, 0); g.lineTo(z, 0); g.moveTo(0, -z); g.lineTo(0, z); g.stroke(); g.restore();
  const pr = lim((t - dur + 0.28) / 0.26); if (pr) { g.fillStyle = `rgba(0,0,0,${pr})`; g.fillRect(0, 0, W, H); }
  return f;
}
