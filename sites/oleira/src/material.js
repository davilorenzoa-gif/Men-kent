// Barro e esmalte num material só (MeshPhysicalMaterial + onBeforeCompile).
// Serve pro vaso do torno e pros vasos do Poly Haven: tudo é medido em "altura normalizada"
// (0 = pé, 1 = boca), então o esmalte escorre igual em qualquer peça.
import * as THREE from 'three';

// TROQUE AQUI: esmaltes (cor, cor de quebra nas bordas, rugosidade depois da queima)
export const ESMALTES = [
  { id: 'celadon', nome: 'Celadon', cor: '#8fb5a1', quebra: '#4f7d68', rug: 0.1, desc: 'verde de jade' },
  { id: 'tenmoku', nome: 'Tenmoku', cor: '#25140d', quebra: '#9a5426', rug: 0.08, desc: 'preto que vira ferrugem na borda' },
  { id: 'shino', nome: 'Shino', cor: '#e2c3a0', quebra: '#c0602a', rug: 0.38, desc: 'creme com laranja de fogo' },
  { id: 'cobalto', nome: 'Cobalto', cor: '#24489b', quebra: '#0e1d4a', rug: 0.09, desc: 'azul fundo' },
  { id: 'cinza', nome: 'Cinza de lenha', cor: '#9a9a78', quebra: '#5b5f3e', rug: 0.3, desc: 'verde-oliva escorrido' },
];

const NOISE = /* glsl */`
varying vec3 vObj;
uniform float uY0, uH, uLinha, uEscorre, uQueima, uFogo, uBiscoito, uMolhado, uTemMapa;
uniform vec3 uBarroUmido, uBarroSeco, uEsm, uEsmQuebra;
uniform float uEsmRug;
float gMasc; float gQuebra;
float h31(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float ruido(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec3 corpoNegro(float t){ // 0..1 -> vermelho escuro, laranja, amarelo
  return mix(mix(vec3(.35,.02,0.), vec3(1.,.28,.03), smoothstep(0.,.55,t)), vec3(1.,.78,.42), smoothstep(.55,1.,t)); }
`;

export function materialCeramica(opts = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', roughness: 0.5, metalness: 0,
    clearcoat: 1, clearcoatRoughness: 0.18,
    map: opts.map || null, normalMap: opts.normalMap || null, roughnessMap: opts.roughnessMap || null,
  });
  if (opts.normalScale) m.normalScale.copy(opts.normalScale);
  const u = {
    uY0: { value: 0 }, uH: { value: 1 }, uLinha: { value: 2 }, uEscorre: { value: 0 },
    uQueima: { value: 0 }, uFogo: { value: 0 }, uBiscoito: { value: 0 }, uMolhado: { value: 1 },
    uTemMapa: { value: opts.map ? 1 : 0 },
    uBarroUmido: { value: new THREE.Color('#6d3a28') }, uBarroSeco: { value: new THREE.Color('#d8a684') },
    uEsm: { value: new THREE.Color(ESMALTES[0].cor) }, uEsmQuebra: { value: new THREE.Color(ESMALTES[0].quebra) },
    uEsmRug: { value: ESMALTES[0].rug },
  };
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'varying vec3 vObj;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;');
    sh.fragmentShader = NOISE + sh.fragmentShader
      .replace('#include <color_fragment>', /* glsl */`#include <color_fragment>
        vec3 P = (vObj - vec3(0., uY0, 0.)) / uH * 1.25;
        float hN = P.y / 1.25;
        float ang = atan(P.z, P.x);
        float n1 = ruido(P * 9.), n2 = ruido(P * 31.);
        // escorrido do esmalte: a linha desce em gotas, mais quando o forno derrete
        float gota = .03*sin(ang*7.+1.3) + .022*sin(ang*13.+.4) + (.07 + .1*uQueima*uEscorre)*pow(max(0., sin(ang*5.+2.)), 10.);
        gMasc = smoothstep(-.006, .006, hN - (uLinha - gota - .015*n1));
        // barro: úmido (escuro e brilhante) -> biscoito (claro e fosco), grão de chamote e anéis do torno
        vec3 barro = mix(uBarroUmido, uBarroSeco, uBiscoito);
        if (uTemMapa > .5) barro = mix(diffuseColor.rgb * vec3(1., .93, .86), diffuseColor.rgb, uBiscoito);
        float aneis = .5 + .5*sin(P.y * 150. + n1 * 3.);
        barro *= (.86 + .2*n1) * (.9 + .1*aneis);
        float pinta = smoothstep(.86, .9, ruido(P * 85.));
        barro = mix(barro, barro * .45, pinta * .8);
        // esmalte: cru é pó claro e fosco; queimado vira vidro, quebra na borda e nos anéis
        gQuebra = clamp(smoothstep(.9, 1.0, hN) * .7 + (1. - aneis) * .14 + smoothstep(.5, .9, n2) * .3, 0., 1.);
        vec3 vidro = mix(uEsm, uEsmQuebra, gQuebra);
        vidro = mix(vidro, vidro * (1. - .35*pinta), .5);
        vec3 cru = mix(vec3(.86,.84,.8), uEsm, .18) * (.94 + .06*n2);
        vec3 esm = mix(cru, vidro, uQueima);
        diffuseColor.rgb = mix(barro, esm, gMasc);
        // no auge do forno tudo vira brasa
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * .25, smoothstep(.3, 1., uFogo));
      `)
      .replace('#include <roughnessmap_fragment>', /* glsl */`#include <roughnessmap_fragment>
        float rBarro = mix(.48, .93, uBiscoito);
        if (uTemMapa > .5) rBarro = max(roughnessFactor, mix(.4, .85, uBiscoito));
        roughnessFactor = mix(rBarro, mix(.95, uEsmRug, uQueima), gMasc);
      `)
      .replace('#include <lights_physical_fragment>', THREE.ShaderChunk.lights_physical_fragment
        .replace('material.clearcoat = clearcoat;', 'material.clearcoat = clearcoat * mix(uMolhado * (1. - uBiscoito) * .28, uQueima, gMasc);'))
      .replace('#include <emissivemap_fragment>', /* glsl */`#include <emissivemap_fragment>
        totalEmissiveRadiance += corpoNegro(uFogo) * pow(uFogo, 1.6) * (2.2 + .6*gQuebra);
      `);
  };
  m.customProgramCacheKey = () => 'ceramica' + (opts.map ? 'm' : '');
  return m;
}

export function aplicaEsmalte(m, e) {
  m.userData.u.uEsm.value.set(e.cor);
  m.userData.u.uEsmQuebra.value.set(e.quebra);
  m.userData.u.uEsmRug.value = e.rug;
}
