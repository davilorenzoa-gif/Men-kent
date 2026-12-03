// Telas dos 3 trabalhos reais (Katraka, Andrade, Péçaí) no celular, rolando, pra virarem os "monólitos" do filme.
// node capturar-sites.js → assets/sites/<nome>/000.jpg … (390x844 @2x)
const {chromium}=require('playwright');const fs=require('fs');
const R=__dirname+'/../../../../sites/';
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const J=[['katraka','katraka/index.html'],['andrade','andrade-ferro-e-aco/index.html'],['pecai','pecai/index.html']];
const N=+(process.env.N||40), TEL=+(process.env.TEL||2.2);
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const [n,p] of J){
  const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  const pg=await c.newPage();
  await pg.goto('file://'+R+p,{waitUntil:'load',timeout:45000}).catch(e=>console.log(n,e.message));
  await pg.addStyleTag({content:'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}'}).catch(()=>{});
  await pg.waitForTimeout(4000);
  const dir=`assets/sites/${n}`;fs.mkdirSync(dir,{recursive:true});
  for(let i=0;i<N;i++){
    await pg.evaluate(y=>window.scrollTo(0,y),Math.round(ease(i/(N-1))*TEL*844));
    await pg.waitForTimeout(70);
    await pg.screenshot({path:`${dir}/${String(i).padStart(3,'0')}.jpg`,quality:88,type:'jpeg'});
  }
  await c.close();console.log(n,'ok');
}
await b.close();})();
