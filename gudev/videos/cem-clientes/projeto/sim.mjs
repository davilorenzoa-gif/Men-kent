// Física dos 100 clientes (Rapier). node sim.mjs -> dados.bin + dados.json. Determinística: a contagem sai daqui, não é inventada.
import RA from '@dimforge/rapier3d-compat'; import fs from 'fs'; import * as M from './mundo.js';
await RA.init(); const { B, FPS, N, R, H, W, D, FIM, CHAO, TOPO, T, dir, y0, INC, yRampa } = M;
const SUB = 4, dt = 1 / FPS / SUB, F = Math.round(M.DUR * FPS), out = new Float32Array(F * N * 8);
const args = Object.fromEntries(process.argv.slice(2).map(a => a.split('='))); let s = +(args.seed || 4039); const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
if (args.ev) Object.assign(M.EV, JSON.parse(args.ev)); const VEL = +(args.vel || 2.45);
const ST = { ok: 0, hit: 1, flat: 2, suc: 3, gone: 4 }, mortes = [], G = (a, b) => (a << 16) | b;
const GB = 1, GM = 2, GF = 4, GH = 8;       // boneco ok, mundo, parede da frente, boneco atingido
function mundo(run) {
  const w = new RA.World({ x: 0, y: run ? -13 : -22, z: 0 }); w.timestep = dt;
  const cx = (hx, hy, hz, x, y, z, rz = 0, g = G(GM, GB | GH), fr = .5) => w.createCollider(RA.ColliderDesc.cuboid(hx, hy, hz).setTranslation(x, y, z).setRotation({ x: 0, y: 0, z: Math.sin(rz / 2), w: Math.cos(rz / 2) }).setCollisionGroups(g).setFriction(fr));
  const alt = (TOPO + 14 - CHAO) / 2, my = (TOPO + 14 + CHAO) / 2;
  cx(.3, alt, D + .3, -W - .3, my, 0); cx(.3, alt, D + .3, W + .3, my, 0); cx(W + .6, alt, .3, 0, my, -D - .3);
  const pf = run ? -30.5 : CHAO; cx(W + .6, (TOPO + 14 - pf) / 2, .3, 0, (TOPO + 14 + pf) / 2, D + .3, 0, G(GF, GB));
  cx(30, .5, 30, 0, CHAO - .5, 0);
  cx(1.25, .75, .45, -1.6, CHAO + .75, -.1);     // balcão
  if (run) w.createCollider(RA.ColliderDesc.capsule(.5, .5).setTranslation(-1.6, CHAO + 1, -1.2));
  if (!run) for (let i = 0; i < 5; i++) { const L = (W + FIM) / 2 / Math.cos(INC), x = -dir(i) * (W - FIM) / 2; cx(L, .15, D, x, yRampa(i, x) - .15 / Math.cos(INC), 0, -dir(i) * INC); }
  const kin = (hx, hy, hz) => { const b = w.createRigidBody(RA.RigidBodyDesc.kinematicPositionBased()); w.createCollider(RA.ColliderDesc.cuboid(hx, hy, hz).setCollisionGroups(G(GM, GB | GH)), b); return b; };
  const folhas = [-1, 1].map(() => kin(W / 2, .12, D));
  const bs = []; for (let i = 0; i < N; i++) {
    const c = i % 8, l = Math.floor(i / 8) % 3, a = Math.floor(i / 24);
    const b = w.createRigidBody(RA.RigidBodyDesc.dynamic().setTranslation(-3.9 + c * 1.11 + rnd() * .1, TOPO + .8 + a * 1.15 + rnd() * .1, -1.1 + l * 1.1 + rnd() * .08).setCcdEnabled(true).setLinearDamping(.05).setAngularDamping(1.2));
    const co = w.createCollider(RA.ColliderDesc.capsule(H, R).setCollisionGroups(G(GB, 0xffff)).setFriction(.45).setRestitution(.25).setDensity(1), b);
    bs.push({ b, co, st: 0, t: 0, v: .85 + rnd() * .35, j: rnd() * .16, y: rnd() * .7 - .35, nb: -1 }); }
  return { w, bs, folhas, run };
}
const poe = (b, x, y, z, rz) => { b.setNextKinematicTranslation({ x, y, z }); b.setNextKinematicRotation({ x: 0, y: 0, z: Math.sin(rz / 2), w: Math.cos(rz / 2) }); };
function folha(m, t, t0) { const a = Math.pow(M.cl((t - t0) / .22), 2) * 1.5; m.folhas.forEach((f, k) => { const s = k ? 1 : -1; poe(f, s * (W - W / 2 * Math.cos(a)), TOPO - W / 2 * Math.sin(a), 0, s * a); }); }
const giro = (q) => ({ x: 2 * (q.x * q.y - q.w * q.z), y: 1 - 2 * (q.x * q.x + q.z * q.z), z: 2 * (q.y * q.z + q.w * q.x) });
function bate(o, t, v, porque) { if (o.st) return; o.st = ST.hit; o.t = t; o.co.setCollisionGroups(G(GH, GM | GH)); const a = o.b.linvel(); o.b.setLinvel({ x: a.x * .3 + v.x, y: v.y, z: v.z }, true); o.b.setAngvel({ x: rnd() * 16 - 4, y: rnd() * 10 - 5, z: rnd() * 16 - 8 }, true); mortes.push({ i: o.i, t, f: porque }); }
function passo(m, t) {
  folha(m, t, m.run ? T.drop : T.abre);
  m.bs.forEach((o, i) => {
    o.i = i; if (o.st === ST.gone || o.st === ST.flat) return; const p = o.b.translation(), v = o.b.linvel();
    if (o.st === ST.suc) { const dx = M.VA.x - p.x, dy = M.VA.y + .3 - p.y, dz = -p.z, d = Math.hypot(dx, dy, dz); if (d < .75) { o.st = ST.gone; o.b.setEnabled(false); return; } const k = 9 + 5 / d; o.b.setLinvel({ x: v.x * .82 + dx / d * k * .2, y: v.y * .82 + dy / d * k * .2 + .2, z: v.z * .82 + dz / d * k * .2 }, true); return; }
    if (o.st === ST.hit) { if (p.z < D + .5 && t - o.t > .5 && !m.run) o.b.setLinvel({ x: v.x, y: v.y, z: Math.max(v.z, 5) }, true); if (t - o.t > 3) { o.st = ST.gone; o.b.setEnabled(false); } return; }
    // de pé e olhando pro lado que anda
    const up = giro(o.b.rotation()), an = o.b.angvel(); let i_ = M.cl(Math.round((-p.y + 2.2) / 7), 0, 5); const loja = p.y < y0(4) - 2.2; if (loja) i_ = 5; if (p.y > TOPO - .5) i_ = -1;
    const d = i_ === 5 ? -1 : i_ < 0 ? 0 : dir(i_), q = o.b.rotation(), yaw = Math.atan2(2 * (q.w * q.y + q.x * q.z), 1 - 2 * (q.y * q.y + q.x * q.x));
    if (!(m.run && t > T.drop && p.y > CHAO + 2)) { const k = m.run && t > T.drop ? 1.2 : 5; o.b.setAngvel({ x: an.x * .86 - up.z * k * .5, y: an.y * .86 + (d * .75 + o.y - yaw) * .5, z: an.z * .86 + up.x * k * .5 }, true); }
    const bt = Math.floor((t - o.j) / B); const sup = i_ === 5 ? CHAO : i_ >= 0 ? yRampa(i_, p.x) : -99, noChao = p.y - sup < R + H + .35 && p.y - sup > -.3;
    if (bt !== o.nb) { o.nb = bt; if (m.run) { if (p.y < CHAO + 2.4 && t > T.drop + 2.6) { const ax = -1.4 - p.x, az = 1.2 - p.z, l = Math.hypot(ax, az), k = l > 1.6 ? 2.6 / l : .2; o.b.setLinvel({ x: ax * k + rnd() - .5, y: 3 + rnd() * 3.5, z: az * k + rnd() - .5 }, true); } else if (i_ < 0 && t < T.drop) o.b.setLinvel({ x: v.x, y: v.y + 2.2, z: v.z }, true); }
      else if (i_ < 0) { if (t < T.abre) o.b.setLinvel({ x: v.x, y: v.y + 2.2, z: v.z }, true); }
      else if (noChao) { if (i_ === 5) { o.cheg ??= t; const alvo = 1 + (o.vaga ??= m.vagas = (m.vagas || 0) + 1) * .95 - .95, e = alvo - p.x; o.b.setLinvel({ x: M.cl(e * 1.6, -4, 4), y: Math.abs(e) > .3 ? 4 : 0, z: (.3 - p.z) * 1.4 }, true); } else o.b.setLinvel({ x: d * VEL * o.v, y: 3.6 + rnd(), z: v.z * .3 + (rnd() - .5) * 1.8 - p.z * .3 }, true); } }
    if (m.run || i_ < 0) return;
    // obstáculos
    if (i_ === 0 && noChao | p.y - sup < 1.7) M.PX.forEach((x, j) => { const e = M.pistao(j, t), ant = M.pistao(j, t - dt); if (e > ant && Math.abs(p.x - x) < M.PL + .1 && p.z - R < -D + e * 2 * D * .95) bate(o, t, { x: 0, y: 5 + rnd() * 4, z: 9 + rnd() * 6 }, 0); });
    if (i_ === 1) { const a = M.ponteiro(t), va = a - M.ponteiro(t - dt); if (Math.abs(va) > .002) for (const [k, c] of [[0, M.REL.r], [Math.PI, M.REL.r * .97]]) { const ux = Math.cos(a + k), uy = Math.sin(a + k), dx = p.x - M.REL.x, dy = p.y - M.REL.y, l = dx * ux + dy * uy, n = Math.abs(dx * uy - dy * ux); if (l > 0 && l < c + .35 && n < .62) bate(o, t, { x: uy * 9, y: 6 + rnd() * 4, z: 7 + rnd() * 6 }, 1); } }
    if (i_ === 2 && Math.abs(p.x - M.PR.x) < M.PR.l) { const e = M.prensa(t), cai = e < M.prensa(t - dt); if (cai && sup + .1 + e * 2.5 < p.y + .4) { o.st = ST.flat; o.t = t; o.b.setTranslation({ x: p.x, y: sup + .07, z: p.z }, true); o.b.setEnabled(false); mortes.push({ i, t, f: 2 }); return; } }
    if (i_ === 3 && M.suga(t) && Math.hypot(p.x - M.VA.x, (p.y - M.VA.y) * .5) < M.VA.r * (o.v + .1)) { o.st = ST.suc; o.t = t; o.co.setCollisionGroups(G(GH, 0)); mortes.push({ i, t, f: 3 }); return; }
    if (i_ === 4 && p.y - sup < 1.4) M.MO.x.forEach((x, j) => { if (M.mola(j, t) > M.mola(j, t - dt) && Math.abs(p.x - x) < M.MO.l + .1) bate(o, t, { x: rnd() * 6 - 3, y: 10 + rnd() * 5, z: 7 + rnd() * 7 }, 4); });
  });
  m.w.step();
}
const m1 = mundo(0), m2 = mundo(1); for (let k = 0; k < 240; k++) { [m1, m2].forEach(m => { folha(m, 0, 9); m.w.step(); }); }
const TROCA = T.sobe; const vivos = [];
for (let f = 0; f < F; f++) { const t0 = f / FPS, m = t0 < TROCA ? m1 : m2; 
  m.bs.forEach((o, i) => { const p = o.b.translation(), q = o.b.rotation(), k = (f * N + i) * 8; out.set([p.x, p.y, p.z, q.x, q.y, q.z, q.w, o.st + Math.min(.99, (t0 - o.t) / 4) * (o.st ? 1 : 0)], k); });
  for (let u = 0; u < SUB; u++) passo(m, t0 + u * dt);
  if (f % 15 === 0) { const v = m.bs.filter(o => o.st === 0), ys = v.map(o => o.b.translation().y).sort((a, b) => a - b); if (args.log && t0 < 22) console.log((t0 / B).toFixed(1), v.length, '|', [-1, 0, 1, 2, 3, 4, 5].map(k => ys.filter(y => M.cl(Math.round((-y + 2.2) / 7), 0, 5) === k && y <= TOPO - .5 || k < 0 && y > TOPO - .5).length).join(' ')); }
}
if (!args.busca) fs.writeFileSync('dados.bin', Buffer.from(out.buffer)); const por = [0, 0, 0, 0, 0]; mortes.forEach(x => por[x.f]++);
if (!args.busca) fs.writeFileSync('dados.json', JSON.stringify({ mortes, por, sobra: N - mortes.length })); const cheg = m1.bs.filter(o => !o.st).map(o => o.cheg || 99); console.log('seed', args.seed || 4039, 'chega', cheg.map(x => x.toFixed(1)).join(), 'por fase', por.join(' '), 'sobra', N - mortes.length, 'ultima', mortes.at(-1)?.t.toFixed(1));
