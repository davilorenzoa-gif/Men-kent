// Vídeo do cartão de Natal, quadro a quadro. node render.js <parte> <de> <pasta> [teste]   | node render.js som <pasta>
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),cp=require('child_process');
const site=path.resolve(__dirname,'../../../../sites/natal'),FPS=30,INI=.55,CAUDA=3.9;
(async()=>{const som=process.argv[2]==='som',k=som?9:+process.argv[2],N=+process.argv[3],dir=som?process.argv[3]:process.argv[4],porta=4950+k;
const s=cp.spawn('python3',['-m','http.server',''+porta,'-d',site],{stdio:'ignore'});await new Promise(r=>setTimeout(r,800));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
await p.goto(`http://localhost:${porta}/index.html?filme&cartao`);await p.evaluate(()=>__natal.carregou);await p.evaluate(()=>document.fonts.ready);const F=await p.evaluate(()=>__natal.M.fim),tot=Math.round((F+CAUDA-INI)*FPS);
if(som){fs.writeFileSync(dir+'/som.raw',Buffer.from(await p.evaluate(()=>__natal.wav()),'base64'));console.log('som ok, quadros',tot,'inicio',INI)}
else{const t0=Date.now();for(let i=k;i<tot;i+=N){const a=`${dir}/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(a))continue;await p.evaluate(t=>{__natal.vai(t);const F=__natal.M.fim,x=Math.min(1,Math.max(0,(t-F+.6)/.9));document.querySelector('#fim').style.opacity=x*x*(3-2*x);__natal.placar(t);__natal.quadro(Math.min(t,F+1.2),t)},INI+i/FPS);await p.screenshot({path:a,type:'jpeg',quality:94});if(process.argv[5]&&i>=k+N*4){console.log((Date.now()-t0)/5,'ms/quadro');break}}}
await b.close();s.kill()})()
