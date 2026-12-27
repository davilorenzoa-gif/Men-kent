// render.mjs <composição> <saida.mp4> [navegadores=4] [Mbps=20]
// Um navegador por núcleo, cada um com um pedaço; junta sem recomprimir e põe o áudio em AAC 320k.
import { bundle } from '@remotion/bundler';
import { openBrowser, renderMedia, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const [, , id, saida, nav = '4', mb = '20'] = process.argv, raiz = path.resolve(import.meta.dirname, '..'), t0 = Date.now(), seg = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
const exe = [process.env.CHROME, '/opt/pw-browsers/chromium_headless_shell'].find((x) => x && fs.existsSync(x)), chromiumOptions = { gl: process.env.GL ?? 'swangle' };
const serveUrl = await bundle({ entryPoint: raiz + '/src/index.ts', publicDir: raiz + '/public', symlinkPublicDir: true }), dir = fs.mkdtempSync(os.tmpdir() + '/r-'), N = +nav;
const probe = await selectComposition({ serveUrl, id, browserExecutable: exe, chromiumOptions }), tot = probe.durationInFrames, P = N * 4, ped = Array.from({ length: P }, (_, i) => [Math.floor((i * tot) / P), Math.floor(((i + 1) * tot) / P) - 1, i]).filter((p) => p[1] >= p[0]), fila = [...ped];
await Promise.all(Array.from({ length: N }, async () => { const b = await openBrowser('chrome', { browserExecutable: exe, chromiumOptions, logLevel: 'error' });
  while (fila.length) { const [a, z, i] = fila.shift(); await renderMedia({ composition: probe, serveUrl, puppeteerInstance: b, browserExecutable: exe, chromiumOptions, codec: 'h264', videoBitrate: mb + 'M', encodingMaxRate: 30 + 'M', encodingBufferSize: 40 + 'M', pixelFormat: 'yuv420p', imageFormat: 'jpeg', jpegQuality: 97, frameRange: [a, z], concurrency: 1, muted: true, timeoutInMilliseconds: 120000, logLevel: 'error', outputLocation: `${dir}/${String(i).padStart(3, '0')}.mp4`, colorSpace: 'bt709' }); console.log(seg(), 'pedaço', i, a, z); }
  await b.close({ silent: true }); }));
fs.writeFileSync(dir + '/l.txt', ped.map((p) => `file '${dir}/${String(p[2]).padStart(3, '0')}.mp4'`).join('\n'));
const au = probe.props.edicao.audio ? ['-i', raiz + '/public/' + probe.props.edicao.audio] : [];
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', dir + '/l.txt', ...au, '-map', '0:v', ...(au.length ? ['-map', '1:a', '-c:a', 'aac', '-b:a', '320k'] : []), '-c:v', 'copy', '-t', String(tot / probe.fps), '-movflags', '+faststart', saida]);
fs.rmSync(dir, { recursive: true }); console.log('pronto', saida, tot, 'quadros', seg()); process.exit(0);
