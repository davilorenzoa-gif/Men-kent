#!/usr/bin/env python3
"""Gera projeto3/film.js (BEYOND DIGITAL 3.0) a partir do film.js da v1 (../projeto/film.js) + ferramentas/v3code.js.
Uso: python3 ferramentas/montar_film_v3.py"""
import os
D = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(D)
s = open(os.path.join(P, '..', 'projeto', 'film.js')).read()
def rep(a, b):
    global s
    assert a in s, 'não achei: ' + a[:90]
    s = s.replace(a, b, 1)
rep("// GuDev · BEYOND DIGITAL — filme de marca renderizado quadro a quadro.\n// Tudo é função do tempo: window.seek(t) monta o quadro do segundo t (0–50) e desenha.",
    "// GuDev · BEYOND DIGITAL 3.0 — GERADO por ferramentas/montar_film_v3.py (não editar aqui: editar ../projeto/film.js ou ferramentas/v3code.js).\n// Evolução da 2.0 com trilha original (120 bpm). seek(t) monta o quadro do segundo t (0–34).")
rep("async function envStudio(hk = .22, top = 2.2, front = .4, soft = 0) {", "async function envStudio(hk = .22, top = 2.2, front = .4, soft = 0, orange = 0) {")
rep("  return pmrem.fromScene(s, 0, .1, 100).texture;\n}\n\n// ---------------------------------------------------------------- texto",
    """  if (orange) for (const [x, z, I] of [[-10.5, -3, orange], [10.5, 3.5, orange * .7]]) {   // réguas laranja (luz da marca)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, .36, .1).multiplyScalar(I), side: THREE.DoubleSide }));
    m.position.set(x, 0, z); m.lookAt(0, 0, 0); s.add(m);
  }
  return pmrem.fromScene(s, 0, .1, 100).texture;
}

// ---------------------------------------------------------------- texto""")
rep("gl_FragColor=vec4(vec3(.9,.93,1.)*a*uI,1.);}`", "gl_FragColor=vec4(mix(vec3(.9,.93,1.),vec3(1.,.55,.25),.6)*a*uI,1.);}`")
rep("c=mix(c,vec3(0.),uFade); c+=vec3(uFlash); gl_FragColor=vec4(c,1.);}`", "c=mix(c,vec3(0.),uFade); c+=uFlash*uFC; gl_FragColor=vec4(c,1.);}`")
rep("uniforms: { tDiffuse: { value: null }, uFade: { value: 0 }, uFlash: { value: 0 },", "uniforms: { tDiffuse: { value: null }, uFade: { value: 0 }, uFlash: { value: 0 }, uFC: { value: new THREE.Vector3(1, 1, 1) },")
rep("uniform sampler2D tDiffuse;uniform float uFade,uFlash,uVig,uCA,uAsp;", "uniform sampler2D tDiffuse;uniform float uFade,uFlash,uVig,uCA,uAsp;uniform vec3 uFC;uniform vec2 uSt;")
rep("c=mix(c,vec3(0.),uFade); c+=uFlash*uFC;", "c=mix(c,vec3(0.),uFade); c+=uFlash*uFC; float sd=(vUv.x-uSt.x)+(vUv.y-.5)*.42; c+=vec3(1.,.6,.3)*uSt.y*(exp(-sd*sd/.0008)+.12*exp(-sd*sd/.02));")
rep("uFC: { value: new THREE.Vector3(1, 1, 1) },", "uFC: { value: new THREE.Vector3(1, 1, 1) }, uSt: { value: new THREE.Vector2(0, 0) },")
rep("    w.i.style.transform = `translateY(${(1 - e) * 108}%)`;",
    "    w.i.style.transform = d.d3 ? `translateY(${(1 - e) * 70}%) rotateX(${(1 - e) * 78}deg)` : `translateY(${(1 - e) * 108}%)`;\n    if (d.d3) w.i.style.transformOrigin = '50% 100%';")
a = s.index("function buildTexts() {"); b = s.index("// ---------------------------------------------------------------- montagem")
s = s[:a] + """function buildTexts() {
  const S = (V ? 1 : .9);
  block({ t0: 4.25, t1: 6.75, y: V ? .75 : .8, out: .45, d3: true, lines: [{ c: 's', size: 66 * S, w: [['NÓS', 4.3], ['TRANSFORMAMOS', 4.42]] }, { c: 's', size: 66 * S, w: [['IDEIAS', 4.75], ['EM', 4.87]] }, { c: 'i', size: 136 * S, mt: 2, w: [['experiências.', 5.15]] }] });
  block({ t0: 20.3, t1: 22.75, y: V ? .715 : .78, out: .35, d3: true, lines: [{ c: 's', size: 56 * S, w: [['SEU', 20.35], ['NEGÓCIO', 20.47], ['MERECE', 20.6]] }, { c: 'i', size: 86 * S, mt: 2, w: [['uma', 20.85], ['experiência', 20.95]] }, { c: 'i', size: 86 * S, w: [['digital', 21.12], ['à', 21.25], ['altura.', 21.33]] }] });
  block({ t0: 23.3, t1: 25.5, y: V ? .2 : .2, out: .35, d3: true, lines: [{ c: 's', size: 62 * S, w: [['DESIGN', 23.35], ['QUE', 23.47], ['IMPRESSIONA.', 23.6]] }, { c: 'i', size: 96 * S, mt: 6, w: [['Experiências', 24.0]] }, { c: 'i', size: 96 * S, w: [['que', 24.15], ['conectam.', 24.27]] }] });
  block({ t0: 27.1, t1: 29.35, y: V ? .56 : .72, out: .35, drift: 0, dur: .9, lines: [{ c: 'url', size: 42 * S, ls: .42, w: [['DIGITAL', 27.15], ['EXPERIENCES', 27.35]] }] });
  block({ t0: 29.6, t1: 99, y: V ? .5 : .54, cut: true, drift: 0, d3: true, lines: [{ c: 's', size: 56 * S, w: [['SEU', 29.65], ['PRÓXIMO', 29.77], ['CLIENTE', 29.89]] }, { c: 's', size: 56 * S, w: [['PODE', 30.01], ['ESTAR', 30.13]] }, { c: 'i', size: 100 * S, mt: 4, w: [['a', 30.3], ['um', 30.38], ['clique', 30.46], ['de', 30.58], ['distância.', 30.66]] }] });
  tag({ t0: 8.7, t1: 11.6, n: '01', title: 'Katraka', desc: 'Oficina VW a ar · Tatuapé, SP' });
  tag({ t0: 12.55, t1: 15.6, n: '02', title: 'Andrade Ferro e Aço', desc: 'Ferro e aço sob medida · São Paulo' });
  tag({ t0: 16.55, t1: 19.5, n: '03', title: 'Péçaí', desc: 'Açaí no atacado · Guarulhos, SP' });
  callout({ t0: 9.2, t1: 10.3, txt: 'Orçamento direto no <b>WhatsApp</b>', anchor: () => DEV.k.ui[2] });
  callout({ t0: 14.4, t1: 15.6, txt: 'A armação se monta <b>na rolagem</b>', anchor: () => DEV.a.scr, local: V3((.7 - .5) * LT.sw, (.5 - .45) * LT.sh, .01), ly: V ? .245 : null, side: V ? undefined : 1, dy: -170 });
  callout({ t0: 18.35, t1: 19.15, txt: 'Pedido de atacado pelo <b>WhatsApp</b>', anchor: () => DEV.p.ui[0], dy: V ? 215 : 150 });
  buildCTA();
}

""" + s[b:]
rep("ENV_V = envVoid(); ENV_S = await envStudio(.2, 2.0, .35); ENV_L = await envStudio(.09, 2.8, .2, 1.35); mats();",
    "ENV_V = envVoid(); ENV_S = await envStudio(.2, 2.0, .35, 0, 2.2); ENV_L = await envStudio(.09, 2.8, .2, 1.35); ENV_O = await envStudio(.06, 2.8, .2, 1.35, 6); mats();")
rep("let ENV_S, ENV_V, ENV_L;", "let ENV_S, ENV_V, ENV_L, ENV_O;")
rep("  buildA3(); buildA4(J, logoImg); buildTexts();", "  buildA3(); buildA4(J, logoImg); S4.environment = ENV_O; buildA0(); buildProjLights(); await buildHall(); buildTexts();")
a = s.index("window.seek = async t => {"); b = s.index("window.ready = init()")
s = s[:a] + """window.seek = async t => {
  camera.fov = 30;
  if (t < T3.layers) frameOpen3(t);
  else if (t < T3.projects) frameA2(pw(t, MAP2));
  else if (t < T3.hall) await frameA3(pw(t, MAP3));
  else if (t < T3.logo) frameHall3(t);
  else frameFinal3(t);
  camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const [fl, fc] = flash(t); grade.uniforms.uFlash.value = fl; grade.uniforms.uFC.value.set(...fc);
  grade.uniforms.uSt.value.set(...streak(t));
  composer.render();
  BLOCKS.forEach(d => updBlock(d, t)); TAGS.forEach(d => updTag(d, t)); CALLS.forEach(d => updCallout(d, t)); updCTA(t);
};
// clarões curtos nos cortes (quentes nos da marca) e o feixe que cruza a tela entre os projetos
function flash(t) {
  for (const [t0, a, c] of [[T3.shatter, .1, [1, .72, .5]], [T3.layers, .28, [1, .72, .5]], [T3.projects, .2, [1, 1, 1]], [T3.logo, .08, [1, .72, .5]]]) if (t >= t0 && t - t0 < .25) return [a * Math.exp(-(t - t0) * 26), c];
  return [0, [1, 1, 1]];
}
function streak(t) {
  for (const c of [12.0, 16.0, 19.95]) { const u = (t - (c - .3)) / .6; if (u > 0 && u < 1) return [lerp(-.35, 1.35, u), .75 * Math.sin(Math.PI * u)]; }
  return [0, 0];
}
""" + s[b:]
a = s.index("// ---------------------------------------------------------------- textos")
s = s[:a] + open(os.path.join(D, 'v3code.js')).read() + "\n" + s[a:]
open(os.path.join(P, 'film.js'), 'w').write(s)
print('film.js 3.0 gerado')
