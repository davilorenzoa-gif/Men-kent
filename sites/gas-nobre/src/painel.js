// Um painel = parede + letreiro + mapa de luz. O traço do vidro é desenhado de frente num quadro
// pequeno, borrado em 6 oitavas, e esse borrão É a luz que chega na parede (cor, direção e sombra).
import * as THREE from 'three/webgpu';
import { Fn, texture, uv, uniform, uniformArray, attribute, vec2, vec3, vec4, float, int, mix, smoothstep, clamp, dot, normalize, reflect, max, min, pow, abs, length, sin, fract, positionLocal, positionWorld, normalWorld, cameraPosition, normalLocal, exp, step } from 'three/tsl';

export const GASES = {
  ne: { nome: 'Neônio', simbolo: 'Ne', cor: [1, .13, .02], miolo: [1, .4, .13] },
  ar: { nome: 'Argônio', simbolo: 'Ar', cor: [.06, .25, 1], miolo: [.5, .8, 1] },
  he: { nome: 'Hélio', simbolo: 'He', cor: [1, .3, .42], miolo: [1, .78, .72] },
  kr: { nome: 'Criptônio', simbolo: 'Kr', cor: [.72, .84, .9], miolo: [1, 1, 1] },
  xe: { nome: 'Xenônio', simbolo: 'Xe', cor: [.36, .2, 1], miolo: [.82, .76, 1] },
};
const N = 6, quad = new THREE.QuadMesh();
const HF = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false };

class MapaDeLuz {
  constructor(larg, alt, W, H) {
    this.cam = new THREE.OrthographicCamera(-larg / 2, larg / 2, alt / 2, -alt / 2, .01, 20); this.cam.position.z = 10;
    this.cena = new THREE.Scene();
    this.base = new THREE.RenderTarget(W, H, { ...HF, samples: 4 });
    this.desce = []; this.sobe = [];
    for (let i = 0; i < N; i++) { const w = Math.max(4, W >> (i + 1)), h = Math.max(4, H >> (i + 1)); this.desce.push(new THREE.RenderTarget(w, h, HF)); if (i < N - 1) this.sobe.push(new THREE.RenderTarget(w, h, HF)); }
    this.pesos = [.8, .85, .9, .95, .95];
    const passe = (tex, w, h, espalha, extra, peso) => {
      const m = new THREE.NodeMaterial(); const t = vec2(1 / w, 1 / h).mul(espalha), u = uv();
      m.fragmentNode = Fn(() => {
        const s = texture(tex, u).mul(.25).toVar();
        for (const [x, y, k] of [[1, 0, .125], [-1, 0, .125], [0, 1, .125], [0, -1, .125], [1, 1, .0625], [-1, 1, .0625], [1, -1, .0625], [-1, -1, .0625]]) s.addAssign(texture(tex, u.add(t.mul(vec2(x, y)))).mul(k));
        return extra ? texture(extra, u).add(s.mul(peso)) : s;
      })();
      m.depthTest = m.depthWrite = false; return m;
    };
    this.passes = [];
    let de = this.base; for (let i = 0; i < N; i++) { this.passes.push([passe(de.texture, de.width, de.height, 1.5), this.desce[i]]); de = this.desce[i]; }
    for (let i = N - 2; i >= 0; i--) { const s = i === N - 2 ? this.desce[N - 1] : this.sobe[i + 1]; this.passes.push([passe(s.texture, s.width, s.height, 1, this.desce[i].texture, this.pesos[i]), this.sobe[i]]); }
    this.nitido = this.desce[0].texture; this.luz = this.sobe[0].texture;
  }
  desenha(r) {
    const antes = r.getRenderTarget(), tm = r.toneMapping, a = r.getClearAlpha(), c = new THREE.Color(); r.getClearColor(c);
    r.toneMapping = THREE.NoToneMapping; r.setClearColor(0x000000, 0);
    r.setRenderTarget(this.base); r.render(this.cena, this.cam);
    for (const [m, alvo] of this.passes) { quad.material = m; r.setRenderTarget(alvo); quad.render(r); }
    r.setRenderTarget(antes); r.toneMapping = tm; r.setClearColor(c, a);
  }
}

const carr = new THREE.TextureLoader(); const cache = {};
export function corDupla(p, corte, g) { p.u.corte.value = corte; p.u.cor2.value.setRGB(...GASES[g].cor); p.u.miolo2.value.setRGB(...GASES[g].miolo); }
export function parede(nome) {
  if (cache[nome]) return cache[nome];
  const pega = (f, cs) => { const p = (window.IMG && window.IMG[f]) || f; const t = carr.load(p); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = cs; t.anisotropy = 8; return t; };
  return cache[nome] = { cor: pega(`img/${nome}-cor.webp`, THREE.SRGBColorSpace), rel: pega(`img/${nome}-rel.webp`, THREE.NoColorSpace) };
}
export function precarrega(nome) { const p = parede(nome); return Promise.all([p.cor, p.rel].map(t => t.image?.complete || t.image?.width ? 1 : new Promise(r => { const f = () => (t.image && (t.image.width || t.image.complete)) ? r() : setTimeout(f, 30); f(); }))); }

const PAREDES = { tijolo: { rep: 3.1, tinta: [.78, .7, .68], rel: 1.25, brilho: .16 }, boteco: { rep: 4.6, tinta: [.62, .82, .74], rel: .7, brilho: .5 }, azulejo: { rep: 2.7, tinta: [1.5, 1.5, 1.55], rel: 1, brilho: .8 } };

export class Painel {
  // larg/alt: parede; regiao: área que recebe luz
  constructor({ larg = 26, alt = 15, regiao = [18, 11], px = 512, parede: nome = 'tijolo', raio = .06, afasta = .34, papel = null, papelTam = [13, 7.3], solto = false } = {}) {
    Object.assign(this, { papelTam, larg, alt, regiao, raio, afasta }); this.g = new THREE.Group();
    this.mapa = new MapaDeLuz(regiao[0], regiao[1], px, Math.round(px * regiao[1] / regiao[0]));
    this.u = { liga: uniformArray(new Array(64).fill(0), 'float'), cor: uniform(new THREE.Color(...GASES.ne.cor)), miolo: uniform(new THREE.Color(...GASES.ne.miolo)), lua: uniform(1), enche: uniform(1.01), forca: uniform(1), quente: uniform(0), pQuente: uniform(new THREE.Vector2()), rQuente: uniform(.5), dia: uniform(0), some: uniform(1), muro: uniform(1), chama: uniform(0), rep: uniform(3), rel: uniform(1), brilho: uniform(.2), tinta: uniform(new THREE.Color(1, 1, 1)), leite: uniform(0), corte: uniform(99), cor2: uniform(new THREE.Color(1, 1, 1)), miolo2: uniform(new THREE.Color(1, 1, 1)) };
    this.gas = 'ne'; this.nivel = new Float32Array(64); this.sujo = true;
    this._tubo(); if (solto) this._halo(); else this._parede(nome, papel);
  }
  _emissao() {
    const u = this.u, i = attribute('inf', 'vec3');
    const liga = u.liga.element(int(i.y.add(.5)));
    return { liga: liga.mul(i.z.oneMinus()).mul(step(i.x, u.enche)), i, seg: step(u.corte, i.y.add(.5)) };
  }
  _tubo() {
    const u = this.u, m = new THREE.MeshBasicNodeMaterial({ transparent: true, side: THREE.FrontSide }); m.fog = false;
    const { liga, i, seg } = this._emissao(); const corV = mix(vec3(u.cor), vec3(u.cor2), seg), miV = mix(vec3(u.miolo), vec3(u.miolo2), seg);
    const V = normalize(cameraPosition.sub(positionWorld)), Nn = normalize(normalWorld), f = clamp(dot(Nn, V), 0, 1), R = reflect(V.negate(), Nn);
    const quente = exp(length(positionLocal.xy.sub(u.pQuente)).div(u.rQuente).pow(2).negate()).mul(u.quente);
    // reflexo do vidro: duas janelas compridas e o céu
    const jan = smoothstep(.55, .8, R.y).mul(.55).add(smoothstep(.86, .95, dot(R, normalize(vec3(-.6, .5, .62)))).mul(1.8)).add(smoothstep(.93, .985, dot(R, normalize(vec3(.7, .1, .7)))).mul(.7));
    const fres = pow(f.oneMinus(), 2.6);
    const vidro = vec3(.55, .62, .7).mul(jan.mul(.5).add(fres.mul(.62)).add(.05)).mul(mix(u.lua.mul(.55), float(1), u.dia));
    const vidroDia = mix(vec3(.16, .21, .21), vec3(1.25), jan.mul(.8));
    const miolo = smoothstep(.45, 1, f);
    const aceso = mix(corV.mul(1.5), miV.mul(3.4), miolo).mul(liga).mul(u.forca);
    const brasa = mix(vec3(1, .16, .02), vec3(1, .62, .2), quente).mul(quente).mul(3.2);
    const tinta = vec3(.012).add(jan.mul(.035)).add(vec3(u.cor).mul(u.liga.element(int(i.y.add(.5)))).mul(fres).mul(.12));
    m.colorNode = mix(mix(vidro, vidroDia, u.dia).add(aceso).add(brasa), tinta, i.z).mul(u.some);
    const alfaVidro = clamp(fres.mul(.75).add(jan.mul(.5)).add(mix(float(.1), float(.14), u.dia)).add(u.leite.mul(.5)), 0, 1);
    m.opacityNode = max(max(alfaVidro, clamp(liga.mul(1.4), 0, 1)), max(i.z, clamp(quente.mul(1.5), 0, 1))).mul(u.some);
    this.matTubo = m;
    const l = new THREE.NodeMaterial(); l.transparent = false;
    l.fragmentNode = Fn(() => { const e = this._emissao(); const q = exp(length(positionLocal.xy.sub(u.pQuente)).div(u.rQuente).pow(2).negate()).mul(u.quente); return vec4(mix(vec3(u.cor), vec3(u.cor2), e.seg).mul(e.liga).mul(u.forca).add(vec3(1, .32, .06).mul(q).mul(1.4)), 1); })();
    this.matLuz = l;
    this.tubo = new THREE.Mesh(new THREE.BufferGeometry(), m); this.tubo.renderOrder = 2; this.tubo.frustumCulled = false; this.g.add(this.tubo);
    this.tuboLuz = new THREE.Mesh(this.tubo.geometry, l); this.tuboLuz.frustumCulled = false; this.mapa.cena.add(this.tuboLuz);
  }
  _parede(nome, papel) {
    const u = this.u, M = this.mapa, [rw, rh] = this.regiao, m = new THREE.MeshBasicNodeMaterial(); m.fog = false;
    const h = uniform(this.afasta); this.u.h = h;
    const t = parede(nome); this.tCor = texture(t.cor); this.tRel = texture(t.rel); this.papel = papel;
    const P = positionLocal.xy, U = P.div(vec2(rw, -rh)).add(.5); // quadro de luz tem o zero em cima
    const dentro = (q) => smoothstep(0, .06, q.x).mul(smoothstep(1, .94, q.x)).mul(smoothstep(0, .06, q.y)).mul(smoothstep(1, .94, q.y));
    m.colorNode = Fn(() => {
      const uvp = P.div(u.rep);
      const rel = this.tRel.sample(uvp).toVar(), nxy = rel.xy.mul(2).sub(1).mul(u.rel);
      const Np = papel ? vec3(0, 0, 1) : normalize(vec3(nxy, 1));
      const alb = (papel ? texture(papel, positionLocal.xy.div(vec2(...this.papelTam)).add(.5)).rgb : this.tCor.sample(uvp).rgb.mul(vec3(u.tinta))).toVar();
      const d = dentro(U), E = texture(M.luz, U).toVar();
      const lum = (c) => dot(c.rgb, vec3(.4, .4, .3)).add(.0008);
      const e = .014, gx = lum(texture(M.luz, U.add(vec2(e, 0)))).sub(lum(texture(M.luz, U.sub(vec2(e, 0))))), gy = lum(texture(M.luz, U.sub(vec2(0, e * rw / rh)))).sub(lum(texture(M.luz, U.add(vec2(0, e * rw / rh)))));
      const g = vec2(gx, gy).div(lum(E)).div(2 * e * rw).mul(1.05);
      const L = normalize(vec3(g, 1)), ndl = clamp(dot(Np, L).mul(1.16).sub(.1), 0, 2);
      const difusa = E.rgb.mul(ndl).mul(7).mul(d);
      // reflexo do letreiro na parede (azulejo e tinta brilhante)
      const V = normalize(positionWorld.sub(cameraPosition)), R = reflect(V, normalize(vec3(nxy.mul(.55), 1)));
      const Ur = P.add(R.xy.div(max(R.z, .15)).mul(h)).div(vec2(rw, -rh)).add(.5);
      const spec = mix(texture(M.nitido, Ur).rgb.mul(1.6), texture(M.luz, Ur).rgb.mul(.55), smoothstep(.2, .75, rel.z)).mul(dentro(Ur)).mul(u.brilho).mul(papel ? 0 : 1).mul(rel.z.oneMinus().mul(.9).add(.1));
      // lua: luz fria rasante, com a sombra do vidro
      const Ll = normalize(vec3(-.62, .55, .55)), nl = clamp(dot(Np, Ll), 0, 1);
      const sombra = texture(M.desce[1].texture, U.add(vec2(-.62, .55).div(.55).mul(h).mul(.62).div(vec2(rw, -rh)))).a.mul(d);
      const lua = vec3(.12, .15, .22).mul(nl).mul(clamp(sombra.mul(.8).oneMinus(), 0, 1)).mul(u.lua);
      const dia = vec3(1.02, 1, .97).mul(clamp(sombra.mul(.62).oneMinus(), 0, 1)).mul(smoothstep(15, 2, length(P.sub(vec2(-2, 1.5)))).mul(.62).add(.3)).mul(u.dia);
      return alb.mul(difusa.add(lua).add(dia)).add(spec).mul(u.some).mul(u.muro);
    })();
    this.matParede = m; this.muro = new THREE.Mesh(new THREE.PlaneGeometry(this.larg, this.alt), m); this.g.add(this.muro);
    this.mudaParede(nome);
  }
  // sem parede: só a claridade que fica no ar atrás do letreiro
  _halo() {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); m.fog = false;
    const U = uv().toVar(), q = vec2(U.x, U.y.oneMinus()), d = smoothstep(0, .25, U.x).mul(smoothstep(1, .75, U.x)).mul(smoothstep(0, .25, U.y)).mul(smoothstep(1, .75, U.y));
    m.colorNode = texture(this.mapa.luz, q).rgb.mul(d).mul(.42); m.opacityNode = float(1);
    this.halo = new THREE.Mesh(new THREE.PlaneGeometry(...this.regiao), m); this.halo.position.z = -.4; this.halo.renderOrder = 1; this.g.add(this.halo);
  }
  mudaParede(nome) { const p = PAREDES[nome], t = parede(nome); this.tCor.value = t.cor; this.tRel.value = t.rel; this.u.rep.value = p.rep; this.u.rel.value = p.rel; this.u.brilho.value = p.brilho; this.u.tinta.value.setRGB(...p.tinta); this.nomeParede = nome; }
  mudaGas(g) { this.gas = g; this.u.cor.value.setRGB(...GASES[g].cor); this.u.miolo.value.setRGB(...GASES[g].miolo); this.u.leite.value = g === 'ar' ? .25 : 0; this.sujo = true; }
  poeGeometria(geo) { this.tubo.geometry.dispose(); this.tubo.geometry = geo; this.tuboLuz.geometry = geo; this.sujo = true; }
  liga(i, v) { if (this.nivel[i] !== v) { this.nivel[i] = v; this.u.liga.array[i] = v; this.sujo = true; } }
  ligaTudo(v) { for (let i = 0; i < 64; i++) this.liga(i, v); }
  atualiza(r, forca) { if (this.sujo || forca) { this.mapa.desenha(r); this.sujo = false; } }
}
