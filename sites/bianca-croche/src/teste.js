import * as T from 'three'; import { fazCoelho } from './coelho.js';
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(innerWidth, innerHeight); document.body.style.margin = 0; document.body.append(r.domElement);
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
const s = new T.Scene(); s.background = new T.Color('#bfaef2'); const c = new T.PerspectiveCamera(28, innerWidth / innerHeight, .1, 60); c.position.set(0, 1.2, 12); c.lookAt(0, .8, 0);
s.add(new T.HemisphereLight('#ffffff', '#c9a7d8', 1.7)); const d = new T.DirectionalLight('#fff3df', 2.1); d.position.set(-3, 5, 6); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); Object.assign(d.shadow.camera, { left: -3, right: 3, top: 4, bottom: -3 }); d.shadow.bias = -.002; d.shadow.normalBias = .04; s.add(d);
const b = fazCoelho('#fff1df'); b.etiquetar('Pipoca'); s.add(b.raiz); b.raiz.rotation.y = +(location.hash.slice(1) || 0); r.render(s, c); let n = 0; for (const k in b.partes) n += b.partes[k].n; document.title = n + ' ' + r.info.render.triangles + ' ' + r.info.render.calls;
