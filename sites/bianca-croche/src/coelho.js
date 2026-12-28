import * as T from 'three';
import { la, casca, elips, V, tuboLa } from './pontos.js';
export function fazCoelho(LEITE) {
  const PINK = '#ff9db0', MOR = '#f0617e';
  const lam = c => new T.MeshLambertMaterial({ color: c });
  const mat = la({ a: LEITE, b: PINK }), forro = la({ a: LEITE, inst: false, escuro: .62, lado: T.DoubleSide });
  const matF = la({ a: '#fffaf2', b: PINK }), forroF = la({ a: '#fffaf2', inst: false, escuro: .62 });
  const matC = la({ a: MOR, b: '#fff1df' }), forroC = la({ a: MOR, inst: false, escuro: .55 });
  const raiz = new T.Group(), tronco = new T.Group(), cabeca = new T.Group(); raiz.add(tronco); tronco.add(cabeca); cabeca.position.set(0, .52, 0);
  let ord = 0; const partes = {};
  const p = (nome, pai, op, pos, rot, voo) => { const c = casca({ mat, forro, ord0: ord, pelo: 5, ...op }); if (!op.mat) ord += c.n; const piv = new T.Group(); piv.position.set(...pos); if (rot) piv.rotation.set(...rot); piv.add(c.grupo); pai.add(piv); c.piv = piv; c.base = piv.position.clone(); c.rot = piv.rotation.clone(); c.voo = V(...(voo || [0, 0, 0])); c.dentro.userData.lugar = nome; partes[nome] = c; return c; };
  const bochecha = (q) => { let m = 0; for (const s of [-1, 1]) m = Math.max(m, 1 - T.MathUtils.smoothstep(Math.hypot((q.x - s * .7) * .95, q.y + .2), .12, .27)); return q.z > .2 ? m * .8 : 0; };
  p('cabeca', cabeca, { f: elips(1.16, .98, 1.0, (r, y) => [r * (1 - .08 * y), y]), rosa: bochecha }, [0, .86, 0]);
  const orelha = cai => (a, v) => { const h = -Math.PI / 2 + Math.PI * v, r = Math.pow(Math.cos(h), .75), y = (Math.sin(h) + 1) * .84; const larg = .3 * (.78 + .32 * Math.sin(v * 3)); const q = V(larg * r * Math.sin(a), y, .15 * r * Math.cos(a) - .05 * r * (Math.cos(a) > 0 ? Math.cos(a) : 0));
    if (cai && y > .8) { const t = (y - .8), th = Math.min(2.1, t * 2.4), R = 1 / 2.4; const zz = q.z; const ex = t * 2.4 > 2.1 ? t - 2.1 * R : 0; q.y = .8 + R * Math.sin(th) + ex * Math.cos(th) - zz * Math.sin(th) * 1; q.z = R * (1 - Math.cos(th)) + ex * Math.sin(th) + zz * Math.cos(th); } return q; };
  const dentroOr = (q, a, v) => { const c = Math.cos(a); return c > .15 && v > .16 && v < .9 && Math.abs(Math.sin(a)) < .86 ? .85 : 0; };
  p('orelhaE', cabeca, { f: orelha(false), w: .115, rosa: dentroOr }, [-.46, 1.62, 0], [0, .1, .2], [-.7, .5, .3]);
  p('orelhaD', cabeca, { f: orelha(true), w: .115, rosa: dentroOr }, [.46, 1.62, 0], [0, -.1, -.24], [.7, .5, .3]);
  p('corpo', tronco, { f: elips(.86, .92, .78, (r, y) => [r * (1 - .2 * y), y]), inv: true }, [0, -.36, 0]);
  p('bracoE', tronco, { f: elips(.23, .5, .24), w: .115, inv: true }, [-.76, -.2, .28], [-.42, 0, -.42], [-.8, .1, .3]);
  p('bracoD', tronco, { f: elips(.23, .5, .24), w: .115, inv: true }, [.76, -.2, .28], [-.42, 0, .42], [.8, .1, .3]);
  const sola = (q, a, v) => { const d = Math.hypot(q.x / .2, (q.z + .04) / .24); const dedo = [[-.17, .24], [0, .31], [.17, .24]].some(([x, z]) => Math.hypot(q.x - x, q.z + -z) < .075); return v > .6 && (d < .85 || dedo) ? .9 : 0; };
  p('peE', tronco, { f: elips(.36, .42, .4), w: .115, rosa: sola }, [-.58, -1.04, .58], [1.32, 0, .16], [-.7, -.1, .5]);
  p('peD', tronco, { f: elips(.36, .42, .4), w: .115, rosa: sola }, [.58, -1.04, .58], [1.32, 0, -.16], [.7, -.1, .5]);
  p('rabo', tronco, { f: elips(.24, .24, .24), w: .13 }, [0, -.85, -.8]);
  // cachecol: volta no pescoço + ponta caída
  const RC = .6; p('cachecol', tronco, { mat: matC, forro: forroC, w: .125, f: (a, v) => { const t = v * 6.2832 + .5, r = .205; const cr = RC + r * 1.0 * Math.cos(a); return V(cr * 1.04 * Math.sin(t), r * .82 * Math.sin(a) + .02 * Math.sin(t * 3), -cr * -.98 * Math.cos(t)); }, rosa: (q, a, v) => (Math.floor(v * 24) % 4 === 3 ? 1 : 0) }, [0, .47, 0], [.07, 0, 0]);
  p('ponta', tronco, { mat: matC, forro: forroC, w: .125, inv: true, f: (a, v) => { const y = (v - 1) * .92, r = Math.pow(Math.sin(Math.min(1, Math.max(0, .06 + v * .9)) * Math.PI), .22); return V(.19 * r * Math.sin(a), y, .085 * r * Math.cos(a) + .16 * Math.sin((1 - v) * 1.7)); }, rosa: (q, a, v) => (v < .3 && v > .16 ? 1 : 0) }, [.3, .42, .72], [-.1, 0, .16]);
  p('focinho', cabeca, { mat: matF, forro: forroF, w: .1, f: elips(.33, .23, .2) }, [0, .62, .9], [.12, 0, 0]);
  // rosto
  const rosto = new T.Group(); cabeca.add(rosto); const olhos = [], fechos = [];
  const preto = new T.MeshPhongMaterial({ color: '#2a1a35', shininess: 120, specular: '#8a7aa8' }), branco = new T.MeshBasicMaterial({ color: '#ffffff' }), linha = lam('#3a2446');
  for (const s of [-1, 1]) { const o = new T.Group(); o.position.set(s * .49, .88, .925); o.rotation.y = s * .4; const b = new T.Mesh(new T.SphereGeometry(.168, 28, 20), preto); b.scale.set(1, 1.12, .62); const l = new T.Mesh(new T.SphereGeometry(.055, 12, 9), branco); l.position.set(-.045, .075, .098); const l2 = new T.Mesh(new T.SphereGeometry(.026, 8, 6), branco); l2.position.set(.055, -.06, .098); o.add(b, l, l2); rosto.add(o); olhos.push(o);
    const fe = tuboLa([V(-.15, .03, 0), V(-.08, -.045, .03), V(0, -.07, .04), V(.08, -.045, .03), V(.15, .03, 0)], .024, 20, linha, 6).mesh; fe.position.copy(o.position).add(V(0, 0, .035)); fe.rotation.y = o.rotation.y; fe.visible = false; rosto.add(fe); fechos.push(fe); }
  const nariz = new T.Mesh(new T.SphereGeometry(1, 18, 12), lam(MOR)); nariz.scale.set(.105, .07, .06); nariz.position.set(0, .73, 1.095); rosto.add(nariz);
  const boca = new T.Group(); boca.add(tuboLa([V(0, .66, 1.115), V(-.01, .6, 1.115), V(-.07, .555, 1.105), V(-.14, .585, 1.075)], .015, 14, linha, 6).mesh, tuboLa([V(0, .66, 1.115), V(.01, .6, 1.115), V(.07, .555, 1.105), V(.14, .585, 1.075)], .015, 14, linha, 6).mesh); rosto.add(boca);
  // franja do cachecol
  const franja = new T.Group(); for (let i = 0; i < 5; i++) franja.add(tuboLa([V(-.13 + i * .065, -.86, .15), V(-.135 + i * .068, -1.0, .13), V(-.14 + i * .07, -1.1, .15)], .026, 8, la({ a: MOR, inst: false, fio: { uDedo: { value: new T.Vector2(99, 99) }, uPuxa: { value: new T.Vector2() }, uRaio: { value: 1 } } }), 6, 26).mesh); partes.ponta.piv.add(franja);
  // etiqueta com o nome
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 176; const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const eg = new T.PlaneGeometry(.62, .285, 12, 4); const ep = eg.attributes.position; for (let i = 0; i < ep.count; i++) { const x = ep.getX(i); ep.setZ(i, -x * x * .55); } eg.computeVertexNormals();
  const etiqueta = new T.Mesh(eg, new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide })); etiqueta.position.set(0, -.62, .845); etiqueta.rotation.set(.22, 0, 0); tronco.add(etiqueta);
  const etiquetar = (n, sub = 'feito à mão') => { const x = cv.getContext('2d'); x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 384, 176); x.strokeStyle = '#f0617e'; x.lineWidth = 5; x.setLineDash([16, 11]); x.lineCap = 'round'; x.strokeRect(13, 13, 358, 150); x.fillStyle = '#4a2352'; x.textAlign = 'center'; x.textBaseline = 'middle'; let t = 78; do { x.font = `800 ${t}px Grandstander, sans-serif`; t -= 4; } while (x.measureText(n).width > 312 && t > 20); x.fillText(n, 192, 76); x.font = '600 27px Grandstander, sans-serif'; x.fillStyle = '#c2405f'; x.fillText(sub, 192, 130); tex.needsUpdate = true; };
  return { raiz, tronco, cabeca, partes, rosto, olhos, fechos, nariz, boca, etiqueta, etiquetar, franja, mat, forro, total: ord };
}
