// Corredor molhado: 5 símbolos soltos no escuro. O chão reflete cada um lendo o mapa de luz dele
// (raio refletido bate no plano do letreiro), então a poça mostra a letra certa, borrada pela rugosidade.
import * as THREE from 'three/webgpu';
import { Fn, texture, uniform, vec2, vec3, float, mix, smoothstep, clamp, normalize, reflect, max, positionWorld, positionLocal, cameraPosition, time, instanceIndex, hash, uv, exp, abs, fract } from 'three/tsl';
export function chao(paineis, tex, largura, comp) {
  const m = new THREE.MeshBasicNodeMaterial(); m.fog = false;
  const T = texture(tex.rel), C = texture(tex.cor); const fs = paineis.map(p => p.chaoF = uniform(0)), zs = paineis.map(p => p.chaoP = uniform(new THREE.Vector3()));
  m.colorNode = Fn(() => {
    const P = positionWorld, w = P.xz, a = T.sample(w.mul(.17)), b = T.sample(w.mul(.53).add(.3)), poca = smoothstep(.34, .56, C.sample(w.mul(.061)).g.add(b.z.mul(.12))).toVar();
    const n = normalize(vec3(a.x.add(b.x).sub(1).mul(mix(.5, .05, poca)), 1, a.y.add(b.y).sub(1).mul(mix(.5, .05, poca)))), V = normalize(P.sub(cameraPosition)), R = reflect(V, n);
    const s = vec3(.0035, .004, .006).toVar();
    paineis.forEach((p, k) => {
      const [rw, rh] = p.regiao, tz = zs[k].z.sub(P.z).div(R.z.sub(.0001)), H = P.add(R.mul(tz)).sub(zs[k]);
      const U = vec2(H.x.div(rw).add(.5), H.y.div(-rh).add(.5)), d = smoothstep(0, .12, U.x).mul(smoothstep(1, .88, U.x)).mul(smoothstep(0, .12, U.y)).mul(smoothstep(1, .88, U.y)).mul(smoothstep(0, .4, tz));
      const nit = texture(p.mapa.desce[0].texture, U).rgb.mul(2.6), bor = texture(p.mapa.luz, U).rgb.mul(1.15);
      const fres = mix(.1, .85, clamp(float(1).sub(abs(V.y)), 0, 1).pow(3));
      s.addAssign(mix(bor.mul(.5), nit.add(bor.mul(.4)), poca).mul(d).mul(fres).mul(fs[k]));
      const Uc = vec2(P.x.sub(zs[k].x).div(rw).add(.5), .97), perto = exp(abs(P.z.sub(zs[k].z)).mul(-.34));
      s.addAssign(texture(p.mapa.luz, vec2(clamp(Uc.x, .08, .92), .82)).rgb.mul(perto).mul(.35).mul(fs[k]).mul(a.z.mul(.6).add(.3)));
    });
    return s;
  })();
  const g = new THREE.PlaneGeometry(largura, comp); g.rotateX(-Math.PI / 2); return new THREE.Mesh(g, m);
}
// garoa: risco fino que só aparece na cor do gás da vez
export function garoa(n = 700) {
  const u = { cor: uniform(new THREE.Color(1, .3, .1)), z: uniform(0), y: uniform(0), f: uniform(0) };
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }); m.fog = false;
  const i = instanceIndex, vel = hash(i.add(77)).mul(5).add(9);
  m.positionNode = Fn(() => { const p = positionLocal, x = hash(i).sub(.5).mul(17), z = hash(i.add(311)).mul(-17).add(u.z).sub(1.2), y = fract(hash(i.add(901)).sub(time.mul(vel).div(9))).mul(9).sub(2.4).add(u.y); return vec3(p.x.mul(.011).add(x), p.y.mul(.42).add(y), z); })();
  m.colorNode = vec3(u.cor).mul(u.f).mul(.35).mul(smoothstep(0, .5, uv().y)).mul(smoothstep(1, .8, uv().y)); m.opacityNode = float(1);
  const M = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), m, n); const id = new THREE.Matrix4(); for (let k = 0; k < n; k++) M.setMatrixAt(k, id); M.frustumCulled = false; M.u = u; M.renderOrder = 3; return M;
}
