// "ACENDE" — 22,6 s, 9:16. Mesmo motor do site Gás Nobre, com relógio controlado: quadro(t) desenha qualquer instante.
import * as THREE from 'three/webgpu';
import { pass, uniform, vec3, vec4, float, screenUV, smoothstep, length, Fn, fract, sin, dot, uv, abs, mix, vec2 } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { compor, reamostra } from '../../../../sites/gas-nobre/src/letras.js';
import { linhas3D, geometriaTubo } from '../../../../sites/gas-nobre/src/tubo.js';
import { Painel, GASES, parede, precarrega, corDupla } from '../../../../sites/gas-nobre/src/painel.js';
import { chao, garoa } from '../../../../sites/gas-nobre/src/corredor.js';
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mx = (a, b, t) => a + (b - a) * t, sai = t => 1 - (1 - cl(t)) ** 3;
const hh = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
export const DUR = 22.6, FPS = 30;
export async function monta(L, A) {
  const r = new THREE.WebGPURenderer({ antialias: true, forceWebGL: true }); await r.init(); r.setPixelRatio(1); r.setSize(L, A); r.toneMapping = THREE.NeutralToneMapping; r.setClearColor(0x030303, 1); document.body.append(r.domElement);
  await Promise.all(['tijolo', 'boteco', 'azulejo'].map(precarrega));
  const cena = new THREE.Scene(), FOV = 34, TAN = Math.tan(FOV / 2 * Math.PI / 180), cam = new THREE.PerspectiveCamera(FOV, L / A, .06, 140);
  const faz = (texto, fonte, gas, par, { larg = 5.2, alt = 6, raio = .062, max = 7, solto, z = 0, y = 0, px = 640, retrato = true, regiao = [16, 18] } = {}) => {
    const p = new Painel({ parede: par, alt: 26, regiao, px, solto, afasta: .36 }); const c = compor(texto, fonte, { retrato, max }), e = Math.min(larg / c.w, alt / c.h);
    p.poeGeometria(geometriaTubo(linhas3D(c, e, raio, .36), raio, { lados: 12 })); p.mudaGas(gas); p.n = c.tracos.length; p.g.position.set(0, y, z); p.g.visible = false; cena.add(p.g); p.tam = [c.w * e, c.h * e]; return p;
  };
  const S1 = faz('Seu negócio', 'cursiva', 'ne', 'tijolo'), S2 = faz('tá apagado', 'cursiva', 'ne', 'azulejo'), S3 = faz('na internet', 'cursiva', 'ne', 'boteco', { max: 8 }), S4 = faz('Acende', 'cursiva', 'ne', 'tijolo', { larg: 5.3, raio: .075 });
  // corredor: um ofício por segundo
  const NOMES = [['padaria', 'cursiva', 'ne'], ['OFICINA', 'fachada', 'ar'], ['salão', 'cursiva', 'he'], ['pizzaria', 'maquina', 'kr'], ['açaí', 'cursiva', 'xe']], PASSO = 17;
  const C = NOMES.map(([t, f, g], i) => faz(t, f, g, null, { solto: true, larg: 3.75, alt: 2, raio: .058, z: -i * PASSO, y: .35, px: 480, regiao: [12, 9], retrato: false }));
  C.forEach(p => { p.u.lua.value = 1.5; p.chaoZ = 1; });
  const F = faz('GuDev_', 'fachada', 'kr', 'tijolo', { larg: 5, retrato: false, raio: .085, z: 0 }); { const c = compor('GuDev_', 'fachada'); corDupla(F, c.tracos.findIndex(t => t.letra >= 2), 'ne'); F.letras = c.tracos.map(t => t.letra); }
  const F2 = faz('sites que vendem', 'cursiva', 'kr', null, { solto: true, larg: 4.9, retrato: false, raio: .03, z: 0, y: -1.75, regiao: [10, 6], px: 400 }); F2.halo.visible = false;
  const pisoC = chao(C, parede('boteco'), 40, 130); pisoC.position.set(0, -1.6, -48); cena.add(pisoC); C.forEach(p => p.chaoP.value.copy(p.g.position));
  const pisoF = chao([F, F2, S4], parede('boteco'), 34, 60); pisoF.position.set(0, -3.5, 29.9); cena.add(pisoF); [F, F2, S4].forEach(p => p.chaoP.value.copy(p.g.position));
  const chuva = garoa(900); cena.add(chuva);
  // bancada
  const LUZ = compor('site', 'cursiva'), eL = 4.6 / LUZ.w, partes = LUZ.tracos.map(t => reamostra(t.p.map(([x, y]) => [-x * eL, y * eL]), .05)).sort((a, b) => (b.length > 20) - (a.length > 20)), soma = partes.reduce((a, p) => a + p.length, 0);
  const papel = (() => { const c = document.createElement('canvas'), k = 2048 / 9; c.width = 2048; c.height = 3640; const g = c.getContext('2d'); g.fillStyle = '#d3d8d4'; g.fillRect(0, 0, 2048, 3640); let s = 5; const q = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 16000; i++) { g.fillStyle = `rgba(${q() > .5 ? '255,255,255' : '70,80,78'},${q() * .05})`; g.fillRect(q() * 2048, q() * 3640, 1 + q() * 26, 1); }
    g.setTransform(k, 0, 0, -k, 1024, 1820); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgba(52,72,120,.28)'; g.lineWidth = .01; for (const y of [-4.6, -3.3, -1.7, -.55, .55, 1.7, 3.3, 4.6]) { g.beginPath(); g.moveTo(-4.5, y); g.lineTo(4.5, y); g.stroke(); }
    const d = (w, cor) => { g.lineWidth = w; g.strokeStyle = cor; g.beginPath(); partes.forEach(p => p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }; d(.16, 'rgba(38,42,46,.62)'); d(.134, '#d3d8d4'); g.setLineDash([.11, .09]); d(.013, 'rgba(38,42,46,.7)'); g.setLineDash([]);
    for (let i = 0; i < 26; i++) { const x = (q() - .5) * 9, y = (q() - .5) * 15, R = .08 + q() * .3, w = g.createRadialGradient(x, y, 0, x, y, R); w.addColorStop(0, `rgba(96,64,34,${.05 + q() * .13})`); w.addColorStop(1, 'rgba(96,64,34,0)'); g.fillStyle = w; g.fillRect(x - R, y - R, 2 * R, 2 * R); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const B = new Painel({ papel, papelTam: [9, 16], alt: 26, regiao: [16, 18], px: 640, afasta: .13 }); B.u.lua.value = 0; B.g.visible = false; cena.add(B.g); B.mudaGas('ne');
  const chF = uniform(0), chT = uniform(0), cm = new THREE.MeshBasicNodeMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  cm.colorNode = Fn(() => { const q = uv(), y = q.y, x = q.x.sub(.5).add(sin(y.mul(17).sub(chT.mul(21))).mul(.022).mul(y)), l = mix(.05, .17, smoothstep(0, .5, y)).mul(smoothstep(1, .55, y).mul(.8).add(.2)), c = smoothstep(l, 0, abs(x)), n = smoothstep(l.mul(.45), 0, abs(x)).mul(smoothstep(.62, .1, y)); return mix(vec3(.12, .32, 1), vec3(1, .42, .08), smoothstep(.45, 1, y)).mul(c).mul(smoothstep(1, .55, y)).mul(1.15).add(vec3(.5, .85, 1).mul(n)).mul(chF); })(); cm.opacityNode = float(1);
  const chamas = [-2.45, -.7].map(a => { const g = new THREE.PlaneGeometry(1.2, 1.6); g.translate(0, -.8, 0); const m = new THREE.Mesh(g, cm); m.rotation.z = a + Math.PI / 2; m.renderOrder = 4; B.g.add(m); return m; });
  let iA = -1; const dobra = k => { let i = Math.max(1, Math.round(k * (soma - 1))); if (i === iA) return; iA = i; const linhas = [], antes = []; let ponta = null;
    for (let w = 0; w < partes.length && i > 0; w++) { const al = partes[w], n = al.length, m = Math.min(n - 1, i); i -= n; if (m < 1) break; const p = al.slice(0, m + 1).map(([x, y]) => [x, y, .13]), a = al[Math.max(0, m - 9)], b = al[m], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, rs = Math.min(9, (n - 1 - m) * .05);
      for (let q = 1; q * .16 < rs; q++) p.push([b[0] + tx * q * .16, b[1] + ty * q * .16, .13]);
      const perto = (P, x, y) => { const dx = P[0] - x, dy = P[1] - y; return dx * dx + dy * dy < .03; };
      for (let j = 0; j < p.length; j++) { let z = 0; for (let q = 0; q < antes.length; q += 2) if (perto(antes[q], p[j][0], p[j][1])) { z = .14; break; } for (let q = 0; !z && q < Math.min(j - 16, m); q += 2) if (perto(p[q], p[j][0], p[j][1])) z = .14; p[j][2] += z; }
      for (let v = 0; v < 3; v++) for (let j = 4; j < p.length - 4; j++) p[j][2] = (p[j - 4][2] + p[j - 2][2] + p[j][2] + p[j + 2][2] + p[j + 4][2]) / 5;
      antes.push(...p.slice(0, m + 1)); linhas.push({ pts: p, letra: 0 }); ponta = b; }
    B.poeGeometria(geometriaTubo(linhas, .066, { ganchos: false, lados: 10 })); B.u.pQuente.value.set(...ponta); chamas.forEach(c => c.position.set(ponta[0], ponta[1], .3)); };
  // assinatura
  const as = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const g = c.getContext('2d'); g.font = '500 92px Familjen'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('@gudev.ofc', 512, 108); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .53), new THREE.MeshBasicNodeMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(0, -2.85, .1); m.renderOrder = 6; cena.add(m); return m; })();
  const pp = new THREE.RenderPipeline(r), sp = pass(cena, cam), cor = sp.getTextureNode('output'), claro = uniform(0), gr = uniform(0), exp = uniform(1);
  pp.outputNode = Fn(() => { const c = cor.add(bloom(cor, .19, .6, 1)).rgb, v = smoothstep(1.1, .35, length(screenUV.sub(.5))), g = fract(sin(dot(screenUV.mul(913.7).add(gr), vec2(12.98, 78.23))).mul(43758.5)).sub(.5); return vec4(c.mul(mix(mix(.6, .93, claro), 1, v)).mul(exp).add(g.mul(.02)), 1); })();
  const todos = [S1, S2, S3, S4, ...C, F, F2, B];
  // tentativa que falha: pisca e morre
  const falha = (p, t, golpes) => { for (let i = 0; i < p.n; i++) { let v = 0; for (const [a, d, f] of golpes) { const u = t - a - hh(i + a * 9) * .1; if (u > 0 && u < d) v = Math.max(v, f * (hh(i * 3 + a) > .35 ? 1 : .15) * (1 - u / d * .6)); } p.liga(i, v); } };
  const firma = (p, t) => { for (let i = 0; i < p.n; i++) { const u = t - hh(i) * .1; p.liga(i, u < 0 ? 0 : u < .07 ? 1 : u < .13 ? .1 : 1); } };
  const olha = (p, d, gx, gy, dy = 0) => { cam.position.set(p.g.position.x + gx * d, p.g.position.y + dy + gy * d, p.g.position.z + d); cam.lookAt(p.g.position.x, p.g.position.y + dy, p.g.position.z); };
  function quadro(t) {
    todos.forEach(p => p.g.visible = false); pisoC.visible = pisoF.visible = chuva.visible = as.visible = false; claro.value = 0; gr.value = (t * 30 | 0) * 1.37; exp.value = 1; cam.up.set(0, 1, 0); const tr = Math.sin(t * 1.7) * .006, tr2 = Math.cos(t * 1.3) * .006;
    const D0 = 5.2 * 1.12 / (2 * TAN * (L / A));
    if (t < 2) { S1.g.visible = true; S1.u.lua.value = 5.5; olha(S1, D0 * (1.02 - t * .03), -.2 + t * .05 + tr, -.1 + tr2); falha(S1, t, [[.12, .22, .9], [.5, .16, .7], [1.25, .3, 1]]); }
    else if (t < 4) { const u = t - 2; S2.g.visible = true; S2.u.lua.value = 3.4; olha(S2, D0 * (.98 - u * .03), .18 - u * .05 + tr, -.12 + tr2); falha(S2, u, [[.05, .12, .5], [.75, .26, .9]]); }
    else if (t < 6) { const u = t - 4; S3.g.visible = true; S3.u.lua.value = 2.6 * (1 - ss(1.35, 1.6, u)); olha(S3, D0 * (.98 - u * .025), -.12 + tr, .1 + tr2); falha(S3, u, [[.5, .1, .4]]); exp.value = 1 - ss(1.4, 1.6, u); }
    else if (t < 8) { const u = t - 6; S4.g.visible = pisoF.visible = true; S4.u.lua.value = 1; firma(S4, u); const z = u < 1.45 ? mx(1.16, 1, sai(u / 1.45)) : mx(1, .03, ((u - 1.45) / .55) ** 2.2); olha(S4, D0 * z, (-.16 + u * .06) * cl(z * 2) + tr, -.05 * z + tr2, 0); cam.position.x += (1 - ss(.1, .9, z)) * .5; S4.chaoF.value = S4.nivel[0]; F.chaoF.value = F2.chaoF.value = 0; }
    else if (t < 13) {
      const u = t - 8, k = Math.min(4, Math.floor(u)), f = u - k; pisoC.visible = chuva.visible = true; const ler = k => -k * PASSO + 13.6, de = k ? -(k - 1) * PASSO - .9 : 19; const z = f < .3 ? mx(de, ler(k), sai(f / .3)) : f < .68 ? ler(k) - (f - .3) * 3 : mx(ler(k) - 1.14, -k * PASSO - .9, ((f - .68) / .32) ** 2);
      cam.position.set(Math.sin(u * 2.1) * .32 + (f > .68 ? ss(.68, 1, f) * (k % 2 ? -.3 : .3) : 0), .3 + tr2 * 6, z); cam.lookAt(0, -.12, z - 8); cam.rotation.z += Math.sin(u * Math.PI) * .035;
      C.forEach((p, i) => { p.g.visible = i >= k && i < k + 3 && z > p.g.position.z - .5; firma(p, i === k ? (i ? u - i + .1 : u + .3) : i < k ? 9 : u - i + .1); p.chaoF.value = p.nivel[0] * (i === k ? 1 : .8); });
      chuva.u.f.value = 1; chuva.u.cor.value.setRGB(...GASES[C[k].gas].cor); chuva.u.z.value = z; chuva.u.y.value = 0;
    } else if (t < 17.75) {
      const u = t - 13; B.g.visible = true; dobra(ss(.12, 2.35, u) * .5 + cl((u - .12) / 2.23) * .5); const fogo = ss(0, .1, u) * (1 - ss(2.3, 2.5, u)); chF.value = fogo; chT.value = t; B.u.quente.value = fogo; chamas.forEach(c => c.visible = fogo > .01);
      const gi = ss(2.45, 3.15, u), li = Math.sin(gi * Math.PI) * 1.4 + gi * .3; for (const m of [B.tubo, B.tuboLuz]) { m.rotation.y = Math.PI * gi; m.position.z = li; } B.u.h.value = .13 + li; const ac = u > 3.25;
      B.u.dia.value = (1 - ss(2.95, 3.25, u) * .99) * ss(0, .12, u); B.u.enche.value = ss(3.2, 3.6, u) * 1.02 - .01; for (let i = 0; i < partes.length; i++) B.liga(i, ac ? 1 : 0); B.u.muro.value = 1 - ss(4.2, 4.6, u); B.sujo = true; claro.value = B.u.dia.value;
      const m = cl((u - 4) / .75) ** 2.4, d = D0 * mx(1.04, .92, cl(u / 4)) * (1 - m) - m * .8, pq = B.u.pQuente.value, seg = 1 - ss(1.9, 2.6, u); cam.position.set(pq.x * .16 * seg + tr * 9 + m * .35, -.7 * (1 - ss(2, 3, u)) + pq.y * .1 * seg - ss(3.8, 4.4, u) * .1, d); cam.lookAt(pq.x * .1 * seg + m * .35, pq.y * .06 * seg - m * .1, d < 1 ? d - 4 : 0);
    } else {
      const u = t - 17.75; F.g.visible = F2.g.visible = pisoF.visible = true; as.visible = true; F.u.lua.value = 1.2; F2.u.lua.value = 1.2; const off = t > 22.25;
      for (let i = 0; i < F.n; i++) { const l = F.letras[i], q = u - .25 - (l < 2 ? 0 : l < 5 ? .5 : 1); let v = q < 0 ? 0 : q < .07 ? 1 : q < .13 ? .1 : 1; if (l === 5 && q > .5) v = Math.floor((q - .5) * 2) % 2 ? 1 : .06; F.liga(i, off ? 0 : v); }
      for (let i = 0; i < F2.n; i++) { const q = u - 1.75 - i / F2.n * .35; F2.liga(i, off ? 0 : q < 0 ? 0 : q < .06 ? .9 : q < .11 ? .1 : 1); }
      as.material.opacity = ss(2.4, 2.8, u) * (off ? 0 : .92); F.chaoF.value = F.nivel[0]; F2.chaoF.value = F2.nivel[0]; S4.chaoF.value = 0; const d = D0 * mx(1.0, 1.1, sai(u / 4.5)); olha(F, d, mx(-.2, .03, sai(u / 3.5)) + tr, -.03 + tr2, -.75);
    }
    window.__t = t; r._nodes.nodeFrame.update(); todos.forEach(p => p.g.visible && p.atualiza(r)); pp.render();
  }
  return { r, quadro };
}
