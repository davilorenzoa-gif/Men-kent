// node render.js stills 1,2,3   |  node render.js seq i0 i1 fps
const {chromium}=require('playwright');const fs=require('fs');const [,,mode,a,b,fps]=process.argv;
(async()=>{const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--allow-file-access-from-files','--ignore-gpu-blocklist']});
const pg=await br.newPage({viewport:{width:1080,height:1920}});pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')console.log('C',m.text().slice(0,300))});pg.on('pageerror',e=>console.log('PE',e.message));
await pg.goto('http://localhost:8772/film4.html'+(process.env.Q||'')+'');await pg.waitForFunction('window.ready',null,{timeout:240000});
if(mode=='stills'){fs.mkdirSync('stills',{recursive:true});for(const t of a.split(',')){const t0=Date.now();await pg.evaluate(t=>seek(t),+t);await pg.screenshot({path:`${process.env.SD||'stills'}/s${(+t).toFixed(2)}.jpg`,type:'jpeg',quality:80});console.log(t,Date.now()-t0,'ms')}}
else{const F=+fps,out=process.env.OUT||'fr';fs.mkdirSync(out,{recursive:true});for(let i=+a;i<+b;i++){const f=`${out}/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(f))continue;await pg.evaluate(t=>seek(t),i/F);await pg.screenshot({path:f,type:'jpeg',quality:93});}}
await br.close()})();
