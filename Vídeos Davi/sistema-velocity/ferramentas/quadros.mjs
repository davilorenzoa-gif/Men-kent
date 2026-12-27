// Folha de quadros sem renderizar o vídeo. quadros.mjs <composição> <saida.jpg> <t1,t2,t3-t4:n ...> [escala] [colunas]
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
const [, , comp, saida, tempos, esc = '0.25', col = '8'] = process.argv, raiz = path.resolve(import.meta.dirname, '..');
const T = tempos.split(',').flatMap((x) => { const m = x.match(/^([\d.]+)-([\d.]+):(\d+)$/); return m ? Array.from({ length: +m[3] }, (_, i) => +m[1] + ((+m[2] - +m[1]) * i) / (+m[3] - 1)) : [+x]; });
const chromiumOptions = { gl: 'swangle' }, browserExecutable = process.env.CHROME ?? '/opt/pw-browsers/chromium_headless_shell';
const exe = fs.existsSync(browserExecutable) && fs.statSync(browserExecutable).isFile() ? browserExecutable : undefined;
const serveUrl = await bundle({ entryPoint: raiz + '/src/index.ts', publicDir: raiz + '/public', symlinkPublicDir: true });
const N = Math.min(3, T.length), dir = fs.mkdtempSync(os.tmpdir() + '/q-'), fila = T.map((t, i) => [t, i]); const t0 = Date.now();
await Promise.all(Array.from({ length: N }, async () => { const b = await openBrowser('chrome', { browserExecutable: exe, chromiumOptions, logLevel: 'error' }); const c = await selectComposition({ serveUrl, id: comp, puppeteerInstance: b, chromiumOptions, browserExecutable: exe });
  while (fila.length) { const [t, i] = fila.shift(); await renderStill({ composition: c, serveUrl, puppeteerInstance: b, chromiumOptions, browserExecutable: exe, output: `${dir}/${String(i).padStart(4, '0')}.jpeg`, frame: Math.min(c.durationInFrames - 1, Math.round(t * c.fps)), imageFormat: 'jpeg', jpegQuality: 92, scale: +esc, timeoutInMilliseconds: 120000 }); } await b.close({ silent: true }); }));
execFileSync('python3', ['-c', `import cv2,sys,glob,numpy as np
T=[float(x) for x in sys.argv[3].split(',')];c=int(sys.argv[4]);I=[cv2.imread(f) for f in sorted(glob.glob(sys.argv[1]+'/*.jpeg'))]
[cv2.putText(i,f'{t:.2f}',(4,16),0,.5,(0,255,255),1) for i,t in zip(I,T)]
while len(I)%c:I.append(I[0]*0)
cv2.imwrite(sys.argv[2],np.vstack([np.hstack(I[i:i+c]) for i in range(0,len(I),c)]),[1,90])`, dir, saida, T.join(','), col]);
console.log(T.length, 'quadros', ((Date.now() - t0) / 1000).toFixed(1) + 's'); process.exit(0);
