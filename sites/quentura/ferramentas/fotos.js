// fotografa a viagem: node ferramentas/fotos.js LARGxALT saida.jpg p1,p2,...   (ou CAPA=1 pra gerar o pôster)
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');const raiz=path.join(__dirname,'..');
const M={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',woff2:'font/woff2'};
(async()=>{const sv=http.createServer((q,r)=>{const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));try{const d=fs.readFileSync(f.endsWith('/')?f+'index.html':f);r.writeHead(200,{'content-type':M[f.split('.').pop()]||'text/html'});r.end(d)}catch{r.writeHead(404);r.end()}}).listen(0);
const [w,h]=process.argv[2].split('x').map(Number),out=process.argv[3],ps=process.argv[4].split(',').map(Number);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const pg=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce',deviceScaleFactor:+(process.env.DPR||1)});
pg.on('console',m=>/error|warn/.test(m.type())&&!/GPU stall|swiftshader/i.test(m.text())&&console.log(m.type(),m.text().slice(0,600)));pg.on('pageerror',e=>console.log('ERRO',e.message));
await pg.goto(`http://localhost:${sv.address().port}/`);await pg.waitForFunction(()=>window.__q,null,{timeout:30000});await pg.evaluate(()=>window.__q.pronto);
if(process.env.CAPA)await pg.addStyleTag({content:'.topo,.tampa{display:none!important}'});
let i=0;for(const p of ps){await pg.evaluate(p=>window.__q.vai(p),p);await pg.waitForTimeout(250);await pg.screenshot({path:`${out}-${i++}.png`});}
await b.close();sv.close();})().catch(e=>{console.log(e.message);process.exit(1)});
