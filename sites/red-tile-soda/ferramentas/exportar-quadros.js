// exporta os quadros ja emendados pela propria pagina, em pacotes: 1 a cada 8, depois 4, 2 e o resto
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,cw,ch,q,dir]=process.argv;fs.mkdirSync(dir,{recursive:true});
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1440,height:900}});
let h=fs.readFileSync('velho.html','utf8').replace("quality: .9","quality: "+q).replace("clips, cw, ch, encoderURL: url","clips, cw:"+cw+", ch:"+ch+", encoderURL: url");
await p.route('**/dump.html',r=>r.fulfill({contentType:'text/html',body:h}));await p.goto('http://localhost:8123/dump.html');await p.waitForFunction(()=>avail>LAST,null,{timeout:25000});
const g=[[],[],[],[]];for(let i=0;i<355;i++)g[i===354||i%8==0?0:i%4==0?1:i%2==0?2:3].push(i);const idx=[];
for(let k=0;k<4;k++){const parts=[];for(const i of g[k]){const s=await p.evaluate(async i=>{const a=new Uint8Array(await slots[i].arrayBuffer());let s='';for(let j=0;j<a.length;j+=8192)s+=String.fromCharCode(...a.subarray(j,j+8192));return btoa(s)},i);parts.push(Buffer.from(s,'base64'))}
fs.writeFileSync(`${dir}/${k}.bin`,Buffer.concat(parts));idx.push(g[k].map((i,j)=>[i,parts[j].length]));}
fs.writeFileSync(`${dir}/index.json`,JSON.stringify(idx));await b.close()})()
