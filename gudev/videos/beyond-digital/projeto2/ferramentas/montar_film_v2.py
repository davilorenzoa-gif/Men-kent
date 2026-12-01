#!/usr/bin/env python3
"""Gera projeto2/film.js a partir do film.js da v1 (../projeto/film.js) + ferramentas/v2code.js.
Assim a 2.0 continua usando as cenas da v1 sem duplicar a manutenção. Uso: python3 ferramentas/montar_film_v2.py"""
import os
D = os.path.dirname(os.path.abspath(__file__)); P = os.path.dirname(D)
s = open(os.path.join(P, '..', 'projeto', 'film.js')).read()
def rep(a, b):
    global s
    assert a in s, 'não achei: ' + a[:90]
    s = s.replace(a, b, 1)
rep("// GuDev · BEYOND DIGITAL — filme de marca renderizado quadro a quadro.\n// Tudo é função do tempo: window.seek(t) monta o quadro do segundo t (0–50) e desenha.",
    "// GuDev · BEYOND DIGITAL 2.0 — GERADO por ferramentas/montar_film_v2.py (não editar aqui: editar ../projeto/film.js ou ferramentas/v2code.js).\n// Evolução do filme v1 cortada na música de referência (136 bpm). seek(t) monta o quadro do segundo t (0–33,6).")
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
rep("uniform sampler2D tDiffuse;uniform float uFade,uFlash,uVig,uCA,uAsp;", "uniform sampler2D tDiffuse;uniform float uFade,uFlash,uVig,uCA,uAsp;uniform vec3 uFC;")
rep("    w.i.style.transform = `translateY(${(1 - e) * 108}%)`;",
    "    w.i.style.transform = d.d3 ? `translateY(${(1 - e) * 70}%) rotateX(${(1 - e) * 78}deg)` : `translateY(${(1 - e) * 108}%)`;\n    if (d.d3) w.i.style.transformOrigin = '50% 100%';")
a = s.index("function buildTexts() {"); b = s.index("// ---------------------------------------------------------------- montagem")
s = s[:a] + """function buildTexts() {
  const S = (V ? 1 : .9);
  block({ t0: 2.5, t1: 3.62, y: V ? .66 : .79, out: .3, d3: true, drift: 2, lines: [{ c: 's', size: 70 * S, w: [['SITES', 2.56], ['QUE', 2.7]] }, { c: 'i', size: 150 * S, mt: 2, w: [['vendem.', 2.94]] }] });
  block({ t0: 4.3, t1: 5.9, y: V ? .74 : .8, out: .35, d3: true, lines: [{ c: 's', size: 84 * S, w: [['O', 4.37], ['DIGITAL', 4.5]] }, { c: 'i', size: 168 * S, mt: 4, w: [['não', 4.8], ['para.', 5.02]] }] });
  block({ t0: 6.75, t1: 9.3, y: V ? .75 : .8, out: .4, d3: true, lines: [{ c: 's', size: 76 * S, w: [['SUA', 6.8], ['MARCA', 6.93], ['TAMBÉM', 7.06]] }, { c: 'i', size: 150 * S, mt: 4, w: [['não', 7.33], ['deveria.', 7.55]] }] });
  block({ t0: 20.15, t1: 23.1, y: V ? .17 : .15, out: .35, drift: 3, d3: true, lines: [{ c: 's', size: 66 * S, w: [['NÓS', 20.2], ['TRANSFORMAMOS', 20.33]] }, { c: 's', size: 66 * S, w: [['IDEIAS', 20.64], ['EM', 20.77]] }, { c: 'i', size: 136 * S, mt: 2, w: [['experiências.', 21.0]] }] });
  block({ t0: 27.25, t1: 28.88, y: V ? .66 : .79, out: .4, drift: 2, d3: true, lines: [{ c: 's', size: 70 * S, w: [['SUA', 27.31], ['PRESENÇA', 27.44], ['DIGITAL', 27.58]] }, { c: 'i', size: 150 * S, mt: 4, w: [['começa', 27.82], ['aqui.', 28.05]] }] });
  block({ t0: 29.1, t1: 99, y: V ? .5 : .54, cut: true, drift: 0, d3: true, lines: [{ c: 's', size: 56 * S, w: [['SEU', 29.15], ['PRÓXIMO', 29.27], ['CLIENTE', 29.39]] }, { c: 's', size: 56 * S, w: [['PODE', 29.51], ['ESTAR', 29.63]] }, { c: 'i', size: 100 * S, mt: 4, w: [['a', 29.8], ['um', 29.88], ['clique', 29.96], ['de', 30.08], ['distância.', 30.16]] }] });
  tag({ t0: 10.2, t1: 12.6, n: '01', title: 'Katraka', desc: 'Oficina VW a ar · Tatuapé, SP' });
  tag({ t0: 13.55, t1: 16.15, n: '02', title: 'Andrade Ferro e Aço', desc: 'Ferro e aço sob medida · São Paulo' });
  tag({ t0: 17.05, t1: 19.5, n: '03', title: 'Péçaí', desc: 'Açaí no atacado · Guarulhos, SP' });
  // destaques: só o que o site faz de verdade, apontado na tela
  callout({ t0: 10.62, t1: 11.68, txt: 'Orçamento direto no <b>WhatsApp</b>', anchor: () => DEV.k.ui[2] });
  callout({ t0: 15.3, t1: 16.12, txt: 'A armação se monta <b>na rolagem</b>', anchor: () => DEV.a.scr, local: V3((.7 - .5) * LT.sw, (.5 - .45) * LT.sh, .01), ly: V ? .245 : null, side: V ? undefined : 1, dy: -170 });
  callout({ t0: 18.45, t1: 19.45, txt: 'Pedido de atacado pelo <b>WhatsApp</b>', anchor: () => DEV.p.ui[0], dy: V ? 215 : 150 });
  buildCTA();
}

""" + s[b:]
rep("ENV_V = envVoid(); ENV_S = await envStudio(.2, 2.0, .35); ENV_L = await envStudio(.09, 2.8, .2, 1.35); mats();",
    "ENV_V = envVoid(); ENV_S = await envStudio(.2, 2.0, .35, 0, 2.2); ENV_L = await envStudio(.09, 2.8, .2, 1.35); ENV_O = await envStudio(.06, 2.8, .2, 1.35, 6); mats();")
rep("let ENV_S, ENV_V, ENV_L;", "let ENV_S, ENV_V, ENV_L, ENV_O;")
rep("  buildA3(); buildA4(J, logoImg); buildTexts();", "  buildA3(); buildA4(J, logoImg); S4.environment = ENV_O; buildA0(); buildTexts();")
a = s.index("window.seek = async t => {"); b = s.index("window.ready = init()")
s = s[:a] + """window.seek = async t => {
  if (t < Dk(2)) frameA0(t);
  else if (t < Dk(3)) frameA1v2(t);
  else if (t < Dk(5)) frameA2(pw(t, MAP2));
  else if (t < Dk(13)) await frameA3(pw(t, MAP3));
  else if (t < Dk(16)) frameA4v2(t);
  else frameA5v2(t);
  if (t >= Dk(2)) setAtmos(t);
  camera.updateMatrixWorld();
  grade.uniforms.uFlash.value = flash(t); grade.uniforms.uFC.value.set(1, t < Dk(2) + .3 ? .72 : 1, t < Dk(2) + .3 ? .5 : 1);   // o clarão da abertura é quente
  composer.render();
  BLOCKS.forEach(d => updBlock(d, t)); TAGS.forEach(d => updTag(d, t)); CALLS.forEach(d => updCallout(d, t)); updCTA(t);
};
// clarões curtos nos cortes fortes (abertura → linha de luz, mergulho → celular, drop)
function flash(t) {
  let f = 0;
  for (const [t0, a] of [[Dk(2), .3], [Dk(5), .2], [Dk(13), .22]]) if (t >= t0 && t - t0 < .25) f += a * Math.exp(-(t - t0) * 26);
  f += .32 * sm(Dk(2) - .14, Dk(2), t) * (t < Dk(2) ? 1 : 0);      // a luz do "_" ofusca e vira o corte
  return f;
}
""" + s[b:]
a = s.index("// ---------------------------------------------------------------- textos")
s = s[:a] + open(os.path.join(D, 'v2code.js')).read() + "\n" + s[a:]
open(os.path.join(P, 'film.js'), 'w').write(s)
print('film.js 2.0 gerado')
