// Grava a vitrine (gudev/efeitos/vitrine-de-pinos) funcionando, no tempo do filme, com o relógio da página controlado.
const {chromium}=require('playwright');const fs=require('fs');
const B=.6123,O=.109,FPS=30,T=b=>O+B*b;
const SEQ={
 chapa:{casa:'Chapa',de:32.5,ate:40.5,passos:[[37,'#por'],[38.2,'#abre-comanda']]},
 sua:{casa:'Sua Hamburgueria',de:50,ate:59.6,passos:[[52,'.ativo-pino3'],[54.4,'#voltar'],[55.2,'#por'],[56.7,'#abre-comanda'],[58.6,null,'#zap']]}};
(async()=>{const br=await chromium.launch();const meta={};
await Promise.all(Object.entries(SEQ).map(async([n,S])=>{
 const dir=__dirname+'/quadros/'+n;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
 const cx=await br.newContext({viewport:{width:400,height:760},deviceScaleFactor:2.2,isMobile:true,hasTouch:true});const pg=await cx.newPage();
 await pg.clock.install();
 const src=fs.readFileSync(__dirname+'/../../../efeitos/vitrine-de-pinos/index.html','utf8').replace('casa: "Chapa"',`casa: "${S.casa}"`).replace('trocaACada: 5200','trocaACada: 0').replace('<span id="nome-casa">Chapa',`<span id="nome-casa">${S.casa}`).replace('</style>','.marca{white-space:nowrap}#sub-casa{display:none}'+(n=='sua'?'.marca span{font-size:19px}.marca{font-size:19px}':'')+'</style>');
 await pg.route('**/index.html',r=>r.fulfill({body:src,contentType:'text/html'}));
 await pg.goto('file://'+__dirname+'/../../../efeitos/vitrine-de-pinos/index.html');
 const adv=async()=>{await pg.clock.runFor(1000/FPS);await pg.evaluate(d=>{for(const a of document.getAnimations()){if(!a.__m){a.__m=1;a.pause()}a.currentTime=(a.currentTime||0)+d}},1000/FPS)};
 for(let i=0;i<60;i++)await adv();
 const taps=[],p=S.passos.slice(),N=Math.round((T(S.ate)-T(S.de))*FPS);
 for(let i=0;i<N;i++){const t=T(S.de)+i/FPS;
  while(p.length&&t>=T(p[0][0])-.001){const[b,s,ver]=p.shift();
   taps.push([b,...await pg.evaluate(([s,ver])=>{let e;
     if(s=='.ativo-pino3'){e=document.querySelector('.pinos').children[2]}else e=document.querySelector(s||ver);
     const r=e.getBoundingClientRect();if(s)e.click();return[r.left+r.width/2,r.top+r.height/2]},[s,ver])])}
  await adv();await pg.screenshot({path:`${dir}/${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:92})}
 meta[n]={de:S.de,n:N,fps:FPS,taps};
}));fs.writeFileSync(__dirname+'/assets/site.js','window.SITE='+JSON.stringify(meta));console.log(JSON.stringify(meta));await br.close()})()
