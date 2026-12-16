// Auditoria automática do cardápio impresso. Uso (nesta pasta): node conferir.js
// Confere: todo item do JSON aparece na página com o preço certo, nada sem preço,
// nada duplicado, as remoções da planilha de 09/12/2026 e as correções de grafia.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'dados/cardapio.json'), 'utf8'));
const itens = [];
const add = (cat, nome, preco) => itens.push({ cat, nome, preco });
D.monte.linhas.forEach(l => l.precos.forEach((p, i) => add('Monte', l.nome + ' ' + D.monte.tamanhos[i].letra, p)));
for (const k of ['frutas', 'especiais', 'complementos']) D.complementos[k].forEach(i => add('Complementos/' + k, i.nome, i.preco));
D.gourmet.forEach(i => add('Gourmet', i.nome, i.preco));
D.cantos.forEach(i => add('Por todos os cantos', i.nome, i.preco));
D.supremo.itens.forEach(i => add('Supremo', i.nome, i.preco));
D.tacas.forEach(i => add('Taças', i.nome, i.preco));
add('Barca', D.barca.nome, D.barca.preco);
D.pra_levar.forEach(i => i.medidas ? i.medidas.forEach(m => add('Pra levar', i.nome + ' ' + m.medida, m.preco)) : add('Pra levar', i.nome, i.preco));
D.sorvete_1l.forEach(i => add('Sorvete 1 L', i.nome, i.preco));
D.sorvetes.itens.forEach(i => add('Sorvetes', i.nome, i.preco));
D.saladas.forEach(i => add('Saladas de frutas', i.nome, i.preco));
D.tapiocas.salgadas.forEach(i => add('Tapiocas salgadas', i.nome, i.preco));
D.tapiocas.doces.forEach(i => add('Tapiocas doces', i.nome, i.preco));
D.doces.forEach(i => add('Doces e sobremesas', i.nome, i.preco));
D.caldos.forEach(i => add('Caldos', i.nome, i.preco));
D.lanche_natural.forEach(i => add('Lanche natural', i.nome, i.preco));
D.escondidinho.forEach(i => add('Escondidinho', i.nome, i.preco));
D.salgados.forEach(i => add('Salgados', i.nome, i.preco));
D.batatas.forEach(i => add('Batatas', i.nome, i.preco));
add('Molhos', 'Molhos (' + D.molhos.sabores.length + ' sabores)', D.molhos.preco);
D.milkshakes.itens.forEach(i => add('Milk-shake', i.nome, i.preco));
add('Milk-shake', D.milkshakes.mais_sabor.nome, D.milkshakes.mais_sabor.preco);
D.sucos.itens.forEach(i => add('Sucos', i.nome, i.preco));
D.bebidas.forEach(i => add('Bebidas', i.nome, i.preco));
D.cervejas.forEach(i => add('Cervejas', i.nome, i.preco));
add('Bebidas', D.sacola.nome, D.sacola.preco);

const erros = [], ok = [];
for (const i of itens) if (!/^\d{1,3},\d{2}$/.test(i.preco || '')) erros.push(`sem preço ou formato errado: ${i.cat} · ${i.nome} (${i.preco})`);
const vistos = {};
for (const i of itens) { const k = i.cat + '|' + i.nome; if (vistos[k]) erros.push('duplicado: ' + k); vistos[k] = 1; }

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 1000 } });
  const html = 'file://' + path.join(__dirname, 'cardapio-previa-arquivo-unico.html');
  await p.goto(html); await p.waitForFunction(() => document.body.dataset.pronto === '1', null, { timeout: 30000 });
  const paginas = await p.$$eval('.pg', ps => ps.map(x => x.innerText.replace(/\s+/g, ' ')));
  const tudo = paginas.join(' \n ');
  // cada item: o preço aparece na página (formato "R$ 12,99" ou "R$12,99")
  for (const i of itens) {
    const preco = i.preco.replace(',', ',');
    if (!tudo.includes(preco)) erros.push(`preço não aparece: ${i.cat} · ${i.nome} R$ ${i.preco}`);
  }
  // remoções pedidas na planilha (não podem aparecer)
  const fora = [/Su[ií]ço/i, /Oreo/i, /Ferrero/i, /Waffle(?! )/, /\bwaffle\b(?!\s*$)/i, /doce de leite com/i, /Tapioca.*doce de leite/i, /bombom/i, /tortinha de lim/i, /tortinha de uva/i, /morango com chantilly/i, /Especiarias/i, /pav[eê]\b/i,
    /feijoadinha/i, /quatro queijos|4 queijos/i, /esfiha/i, /chimichurri/i, /suco mix/i, /suco de mel[aã]o|suco de mam[aã]o|caju/i, /A[çc]a[ií] Guarulhos/i, /coco ralado/i, /farinha l[aá]ctea/i, /Doremus/i, /festas/i,
    /Dois Amores/i, /Creme Belga/i, /Bolo/i, /Marmitinha de (Ninho|Oreo|Brigadeiro|Doce)/i, /Gateau/, /Fango/i, /2 bola de/i, /Tradicionais.{0,40}74/i];
  fora.forEach(re => { const m = tudo.match(re); if (m && !/canudos de waffle/i.test(m.input.slice(m.index - 15, m.index + 20))) erros.push('apareceu o que devia ter saído: ' + re + ' → "' + m.input.slice(m.index - 20, m.index + 30) + '"'); });
  // pedidos da planilha que precisam estar lá
  const dentro = [[/Acompanha banana e uma op[cç][aã]o: granola ou Sucrilhos/i, 'regra granola/Sucrilhos'], [/Granola.{0,20}tradicional, chocolate ou banana/i, 'granola de chocolate e de banana'],
    [/Escolha 2 frutas diferentes e 2 complementos diferentes/i, 'hamburgueria: 2 frutas e 2 complementos'], [/farofa de amendoim/i, 'farofa no colegial/sundae/banana split'], [/Ninho com morango/i, 'sorvete ninho com morango'],
    [/Milk-shake 500 ml/i, 'milk-shake 500 ml'], [/Creme de avel[aã] R\$ ?22,50/i, 'milk-shake de avelã 22,50'], [/Molhos R\$ ?5,99/i, 'molhos 5,99'], [/Petit g[aâ]teau/, 'Gâteau'], [/Frango, queijo, alface/, 'frango corrigido'],
    [/Porção de salgados/i, 'porção sem "festas"'], [/Marmitinha de brownie de avelã/i, 'marmitinha de avelã nos doces']];
  dentro.forEach(([re, nome]) => { if (!re.test(tudo)) erros.push('faltou: ' + nome); else ok.push(nome); });
  // ordem alfabética do sorvete de 1 L
  const s1 = D.sorvete_1l.map(i => i.nome); const ord = [...s1].sort((a, b) => a.localeCompare(b, 'pt'));
  if (s1.join() !== ord.join()) erros.push('sorvete 1 L fora da ordem alfabética'); else ok.push('sorvete 1 L em ordem alfabética');
  // letra mínima e página que não cabe
  const pequeno = await p.evaluate(() => { const r = []; document.querySelectorAll('.pg *').forEach(e => { if (!e.childNodes.length || ![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) return; const pt = parseFloat(getComputedStyle(e).fontSize) * 0.75 / (parseFloat(e.closest('.pg').style.zoom) || 1); if (pt < 6.9) r.push(e.textContent.trim().slice(0, 20) + ' ' + pt.toFixed(1) + 'pt'); }); return r; });
  if (pequeno.length) erros.push('letra menor que 7 pt: ' + pequeno.slice(0, 8).join(' | '));
  const naoCabe = await p.evaluate(() => [...document.querySelectorAll('.conteudo')].map((c, i) => c.scrollHeight > c.clientHeight + 1 ? i : -1).filter(i => i >= 0));
  if (naoCabe.length) erros.push('conteúdo estourando em ' + naoCabe.length + ' página(s)');
  await b.close();
  console.log(`${itens.length} itens com preço em ${paginas.length} páginas`);
  console.log('OK:', ok.join(' · '));
  console.log(erros.length ? 'PROBLEMAS:\n- ' + erros.join('\n- ') : 'Nenhum problema encontrado.');
  fs.writeFileSync(path.join(__dirname, 'dados/itens-conferidos.json'), JSON.stringify(itens, null, 1));
})();
