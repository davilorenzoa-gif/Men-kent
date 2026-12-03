// Grava telas dos sites do repositório pra virarem mockups no vídeo.
// node capturar-sites.js            → assets/sites/<nome>-<m|d>/000.jpg …
const {chromium}=require('playwright');const fs=require('fs');
const R=__dirname+'/../../../../sites/';
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
// [nome, página, mobile?, quadros, telas de rolagem]
const J=[
 ['katraka','katraka/index.html',1,90,5],['andrade','andrade-ferro-e-aco/index.html',1,90,5],['pecai','pecai/index.html',1,90,5],
 ['katraka','katraka/index.html',0,45,2.5],['andrade','andrade-ferro-e-aco/index.html',0,45,2.5],['pecai','pecai/index.html',0,45,2.5],
 ['nevoa','nevoa/index.html',1,1,0],['ancora','ancora/index.html',1,1,0],['fio','fio/index.html',1,1,0],['lume','lume/index.html',1,1,0],
 ['reticula','reticula/index.html',1,1,0],['margarida','margarida/index.html',1,1,0],['checkpoint','checkpoint/index.html',1,1,0],
];
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const only=process.argv[2];
for(const [n,p,mob,N,tel] of J){ if(only&&!only.split(',').includes(n))continue;
  const w=mob?390:1440,h=mob?844:900;
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:mob?2:1,isMobile:!!mob,hasTouch:!!mob,reducedMotion:'no-preference'});
  const pg=await c.newPage();
  await pg.goto('file://'+R+p,{waitUntil:'load',timeout:45000}).catch(e=>console.log(n,e.message));
  await pg.addStyleTag({content:'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}'}).catch(()=>{});
  await pg.waitForTimeout(N==1?7000:3500);
  const dir=`assets/sites/${n}-${mob?'m':'d'}`;fs.mkdirSync(dir,{recursive:true});
  for(let i=0;i<N;i++){
    const u=N>1?ease(Math.min(1,i/(N-1))):0;
    await pg.evaluate(y=>window.scrollTo(0,y),Math.round(u*tel*h));
    await pg.waitForTimeout(60);
    await pg.screenshot({path:`${dir}/${String(i).padStart(3,'0')}.jpg`,quality:85,type:'jpeg'});
  }
  await c.close();console.log(n,mob?'m':'d','ok',N);
}
await b.close();})();
