const {chromium}=require('playwright'),http=require('http'),fs=require('fs');const D='/home/user/Men-kent/sites/primeira-marcha/';
(async()=>{const [,,k,w,h,dpr]=process.argv;
const sv=http.createServer((q,r)=>{const f='/tmp/claude-0/s/939052774656/scratchpad/serra/t'+(q.url=='/'?'/i.html':q.url);fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('js')?'text/javascript':'text/html'});r.end(b)})}).listen(0);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const g=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:+dpr});
g.on('pageerror',e=>console.log('ERRO',e.message.slice(0,600)));
await g.goto('http://localhost:'+sv.address().port+'/');await g.waitForFunction('window.pronto!==undefined');await g.evaluate('window.pronto');
for(const [n,o] of [['apagada',-100],['acesa',9999]]){await g.evaluate(o=>{M.r.setPixelRatio(devicePixelRatio);M.r.setSize(innerWidth,innerHeight,false);M.onda=o;M.quadro(0,20,0);M.quadro(0,20,.016);const gl=M.r.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))},o);await g.screenshot({path:`t/po-${n}-${k}.png`});}
const P=await g.evaluate(()=>M.postes.map(l=>{const v=new T.Vector3(l.lx,l.ly,l.lz),d=v.distanceTo(M.cam.position);v.project(M.cam);return [+(v.x/2+.5).toFixed(4),+(.5-v.y/2).toFixed(4),+(42/d).toFixed(3),v.z]}).filter(v=>v[3]<1&&v[0]>-.05&&v[0]<1.05&&v[1]>-.05&&v[1]<1.05).map(v=>v.slice(0,3)));
fs.writeFileSync(`t/po-${k}.json`,JSON.stringify(P));console.log(k,P.length);await b.close();sv.close()})()
