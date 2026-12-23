// site funcionando pra tela do celular 3D (24 q/s, relógio controlado) -> quadros/s0001.jpg...
const {chromium}=require('playwright');const fs=require('fs');const D=__dirname+'/quadros/',P=__dirname+'/../../../efeitos/vitrine-de-pinos/index.html';
const DE=684;/* quadro do filme em que a gravação começa */const T=b=>Math.round((.109+.6123*b)*24)-DE;const passos=[[48,'.p3'],[50.2,'#voltar'],[51.6,'#por'],[53,'#abre-comanda']];
(async()=>{fs.mkdirSync(D,{recursive:true});const br=await chromium.launch();const cx=await br.newContext({viewport:{width:400,height:882},deviceScaleFactor:2.4,isMobile:true,hasTouch:true});const pg=await cx.newPage();await pg.clock.install();
const src=fs.readFileSync(P,'utf8').replace('casa: "Chapa"','casa: "Sua Hamburgueria"').replace('trocaACada: 5200','trocaACada: 0').replace('<span id="nome-casa">Chapa','<span id="nome-casa">Sua Hamburgueria').replace('</style>','.marca{white-space:nowrap}#sub-casa{display:none}.marca,.marca span{font-size:19px}</style>');
await pg.route('**/index.html',r=>r.fulfill({body:src,contentType:'text/html'}));await pg.goto('file://'+P);
const adv=async()=>{await pg.clock.runFor(1000/24);await pg.evaluate(d=>{for(const a of document.getAnimations()){if(!a.__m){a.__m=1;a.pause()}a.currentTime=(a.currentTime||0)+d}},1000/24)};for(let i=0;i<50;i++)await adv();
for(let i=0;i<116;i++){while(passos.length&&i>=T(passos[0][0])){const s=passos.shift()[1];await pg.evaluate(s=>(s=='.p3'?document.querySelector('.pinos').children[2]:document.querySelector(s)).click(),s)}
await adv();await pg.screenshot({path:D+'s'+String(i+1).padStart(4,'0')+'.jpg',type:'jpeg',quality:93})}await br.close()})()
