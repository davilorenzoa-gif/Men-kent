// Grava o letreiro num MP4 em pé, dentro do navegador (WebCodecs + Mediabunny). Nada sai do aparelho.
import { Output, Mp4OutputFormat, BufferTarget, CanvasSource, AudioBufferSource, getFirstEncodableVideoCodec, getFirstEncodableAudioCodec } from 'mediabunny';
import { linhas3D, geometriaTubo } from './tubo.js'; import { monta, partida } from './som.js';
export async function grava({ r, cam, pp, D, texto, cfg, compor, raioCfg, FOV, qual, esconde, chao, noProgresso }) {
  const L = Math.round(qual / 2) * 2, A = Math.round(L * 16 / 9 / 2) * 2, FPS = 30, DUR = 6, INI = .35;
  const vc = await getFirstEncodableVideoCodec(['avc', 'hevc'], { width: L, height: A, bitrate: 9e6 }); if (!vc) throw new Error('sem-codec');
  const ac = await getFirstEncodableAudioCodec(['aac', 'opus'], { numberOfChannels: 2, sampleRate: 48000, bitrate: 160000 });
  const out = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() }), vs = new CanvasSource(r.domElement, { codec: vc, bitrate: L < 700 ? 3e6 : 9e6 }); out.addVideoTrack(vs, { frameRate: FPS });
  let as; if (ac) { as = new AudioBufferSource({ codec: ac, bitrate: 160000 }); out.addAudioTrack(as); } await out.start();
  esconde.forEach(g => g.visible = false); D.g.visible = true; chao.visible = true;
  r.setPixelRatio(1); r.setSize(L, A, false); cam.aspect = L / A; cam.updateProjectionMatrix();
  const c = compor(texto, cfg.fonte, { retrato: true }), e = Math.min(5.2 / c.w, 5.4 / c.h), raio = raioCfg(c.w * e); D.poeGeometria(geometriaTubo(linhas3D(c, e, raio, D.afasta), raio)); const n = c.tracos.length;
  const tan = Math.tan(FOV / 2 * Math.PI / 180), d0 = Math.max(c.w * e * 1.2 / (2 * tan * cam.aspect), c.h * e * 1.7 / (2 * tan)), P = D.g.position, N = DUR * FPS;
  const suave = t => t * t * (3 - 2 * t);
  for (let f = 0; f < N; f++) {
    const t = f / FPS, k = suave(f / (N - 1)); let s = 0; for (let i = 0; i < Math.min(64, n); i++) { const v = partida(i, t - INI); D.liga(i, v); s += v; } D.chaoF.value = s / n;
    const d = d0 * (1.1 - .16 * k); cam.position.set(P.x - d * .2 * (1 - k * 1.5), Math.max(P.y - 1.1, P.y - d * .1 * (1 - k * .5)), P.z + d); cam.lookAt(P.x, P.y - .25, P.z);
    D.sujo = true; D.atualiza(r); pp.render(); await vs.add(t, 1 / FPS); if (f % 5 === 0) { noProgresso(f / N); await new Promise(q => setTimeout(q)); }
  }
  if (as) {
    const o = new OfflineAudioContext(2, 48000 * DUR, 48000), g = o.createGain(); g.gain.value = .8; g.connect(o.destination); const s = monta(o, g); const nv = t => { let a = 0; for (let i = 0; i < n; i++) a += partida(i, t - INI); return a / n; };
    for (let t = 0; t < DUR; t += .05) s.zumbido.linearRampToValueAtTime(nv(t) * .13, t + .001); s.zumbido.linearRampToValueAtTime(0, DUR);
    for (let i = 0; i < n; i += 2) for (let t = INI, a = 0; t < INI + 1.4; t += 1 / 60) { const v = partida(i, t - INI); if (v > .4 && a < .1) s.estalo(t, .5); a = v; }
    await as.add(await o.startRendering()); }
  await out.finalize(); noProgresso(1); return new Blob([out.target.buffer], { type: 'video/mp4' });
}
