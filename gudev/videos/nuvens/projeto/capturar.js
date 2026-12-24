// Grava os sites-conceito rolando (40 quadros, 4 batidas) e fotos paradas pro turbilhão.
// Uso: python3 -m http.server 8771 na pasta sites/ ; node capturar.js <saida> <nomes|fotos> 
const { chromium } = require('playwright'),fs=require('fs');const [,,D,Q]=process.argv,U='http://localhost:8771/';
const u=n=>['ancora','orbit-audio','nevoa','fio'].includes(n)?`${n}/${n}-arquivo-unico.html`:`${n}/index.html`;
const V={pingado:[500,3300],fornalha:[1700,4200],faceira:[3500,6750],sola:[0,0],ancora:[700,5000],'varal-claude':[0,2900],prensa:[200,5072],faceta:[1723,8600],respiga:[1000,4450],alva:[0,4278],'orbit-audio':[2270,9760]};
const F={alva:3.9,ancora:1.4,comal:0,cristalina:5.6,curva:2.9,faceira:4,faceta:4,fio:1.3,fornalha:5,lacre:0,'mao-firme':0,margarida:0,nevoa:3,oleira:3,'orbit-audio':4,pingado:1,prensa:3,respiga:3.4,sola:0,'varal-claude':2};
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const foto=Q.startsWith('f:'),L=foto?Q.slice(2).split(','):Q.split(',');
 for(const n of L){const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}),p=await c.newPage();
  await p.goto(U+u(n),{waitUntil:'load',timeout:40000});await p.waitForTimeout(2500);const H=await p.evaluate(()=>document.documentElement.scrollHeight),ir=y=>p.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y);
  if(foto){await ir(200);await p.waitForTimeout(1200);await ir((H-844)*F[n]/7*.85);await p.waitForTimeout(2500);await p.screenshot({path:`${D}/${n}.jpg`,type:'jpeg',quality:92});console.log(n);await c.close();continue}
  fs.mkdirSync(`${D}/${n}`,{recursive:true});const [a,z]=V[n];await ir(a+200);await p.waitForTimeout(1500);await ir(a);await p.waitForTimeout(2500);
  for(let i=0;i<42;i++){const x=i/41,k=x*x*(3-2*x);if(z>a)await ir(a+(z-a)*k);else if([8,18,28].includes(i))await p.touchscreen.tap([270,324,216][[8,18,28].indexOf(i)],604);await p.waitForTimeout(60);await p.screenshot({path:`${D}/${n}/${String(i+1).padStart(4,'0')}.jpg`,type:'jpeg',quality:88})}
  console.log(n,'ok');await c.close()}
 await b.close()})()
