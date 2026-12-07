// Converte os estados do Brasil em: litoral+fronteira externa, divisas internas e estados (com sentido certo pro d3).
const fs = require('fs'); const ts = require('topojson-server'); const tc = require('topojson-client'); const tsi = require('topojson-simplify'); const d3 = require('d3-geo');
const gj = JSON.parse(fs.readFileSync(process.argv[2]));
// só o que interessa ao quadro (sul/sudeste), pra ficar leve
gj.features = gj.features.filter(f => ['SC', 'PR', 'RS', 'SP', 'MS', 'RJ', 'MG'].includes(f.properties.sigla));
let topo = ts.topology({ estados: gj }, 1e6);
topo = tsi.presimplify(topo); topo = tsi.simplify(topo, 1e-7);
const est = tc.feature(topo, topo.objects.estados);
for (const f of est.features) if (d3.geoArea(f) > 2 * Math.PI) { // sentido invertido: o d3 pintaria o mundo todo
  const g = f.geometry; const rev = p => p.map(r => r.slice().reverse());
  if (g.type === 'Polygon') g.coordinates = rev(g.coordinates); else g.coordinates = g.coordinates.map(rev);
}
const costa = tc.mesh(topo, topo.objects.estados, (a, b) => a === b);
const divisas = tc.mesh(topo, topo.objects.estados, (a, b) => a !== b);
fs.writeFileSync(process.argv[3], JSON.stringify({ estados: est, costa, divisas }));
console.log('ok', est.features.map(f => f.properties.sigla + ':' + d3.geoArea(f).toFixed(5)).join(' '), (fs.statSync(process.argv[3]).size / 1e6).toFixed(2) + ' MB');
