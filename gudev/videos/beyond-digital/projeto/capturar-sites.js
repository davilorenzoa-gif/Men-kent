// Grava a rolagem real dos 3 sites (Katraka, Andrade, Péçaí) quadro a quadro pra virar tela dos aparelhos 3D.
// Uso: node capturar-sites.js   → seq/<nome>/000.jpg … (30 quadros = 1 s de tela)
const {chromium}=require('playwright');const fs=require('fs');
const R=__dirname+'/../../../../sites/';
const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
// [nome, página, largura, altura, dsf, celular?, roteiro de rolagem: [[quadro, alvo]...]]  alvo = seletor#deslocamento(em telas) ou número de telas
const SITES=[
 ['katraka','katraka/index.html',390,844,2,true,[[0,0],[26,0],[70,'#sobre#-0.05'],[86,'#sobre#-0.05'],[150,'#farol#1.15'],[180,'#farol#1.35']]],
 ['andrade','andrade-ferro-e-aco/index.html',1440,900,1.25,false,[[0,0],[24,0],[150,'#processo#3.2'],[180,'#processo#3.5']]],
 ['pecai','pecai/index.html',390,844,2,true,[[0,0],[30,0],[78,'#medidas#0.12'],[100,'#medidas#0.12'],[150,'#pedido#0'],[180,'#pedido#0.1']]],
];
(async()=>{const b=await chromium.launch();
const only=process.argv[2];
for(const [n,p,w,h,dsf,mob,path] of SITES){ if(only&&only!=n)continue;
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dsf,isMobile:mob,hasTouch:mob});
  const pg=await c.newPage();
  await pg.goto('file://'+R+p,{waitUntil:'load',timeout:30000}).catch(e=>console.log(e.message));
  await pg.addStyleTag({content:'html{scroll-behavior:auto!important}::-webkit-scrollbar{display:none}'});
  await pg.waitForTimeout(3000);
  const alvo=async a=>typeof a=='number'?a*h:await pg.evaluate(([s,h])=>{const [_,id,k]=s.split('#');const el=document.getElementById(id);return el.getBoundingClientRect().top+scrollY+(+k)*h},[a,h]);
  const pts=[];for(const [f,a] of path)pts.push([f,await alvo(a)]);
  fs.mkdirSync(`seq/${n}`,{recursive:true});
  const N=pts[pts.length-1][0];
  for(let i=0;i<=N;i++){
    let k=0;while(k<pts.length-2&&i>pts[k+1][0])k++;
    const [f0,y0]=pts[k],[f1,y1]=pts[k+1];const u=f1>f0?Math.min(1,Math.max(0,(i-f0)/(f1-f0))):1;
    await pg.evaluate(y=>window.scrollTo(0,y),Math.round(y0+(y1-y0)*ease(u)));
    await pg.waitForTimeout(40);
    await pg.screenshot({path:`seq/${n}/${String(i).padStart(3,'0')}.jpg`,quality:88,type:'jpeg'});
  }
  await c.close();console.log(n,'ok',N+1,'quadros');
}
await b.close();})();
