// Converte o ferrari.glb (exemplo do three.js, Draco) no formato compacto da Aureon:
// grupos por material, posições u16 (13 bits úteis: ~0,5 mm) + normais i8 (oct), codificado com meshopt, tudo em gzip.
// Pintura e vidro ficam com a malha original: simplificar (sobretudo com 'Permissive') amassa o reflexo do estúdio.
// Uso: node converter_modelo.mjs entrada.glb saida.bin   (rodar com node_modules que tenham @gltf-transform, draco3dgltf, meshoptimizer)
import { NodeIO } from '@gltf-transform/core';
import { KHRDracoMeshCompression } from '@gltf-transform/extensions';
import { weld } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { mat4, vec3 } from './mini-mat.mjs';
import fs from 'fs'; import zlib from 'zlib';

const [,, IN, OUT] = process.argv;
const io = new NodeIO().registerExtensions([KHRDracoMeshCompression]).registerDependencies({ 'draco3d.decoder': await draco3dgltf_dec() });
async function draco3dgltf_dec(){ return await draco3d.createDecoderModule(); }
const doc = await io.read(IN);
await doc.transform(weld());
await MeshoptEncoder.ready; await MeshoptSimplifier.ready;

// grupo de cada primitiva pelo material do modelo do 911 (Karol Miklas, CC BY-SA 4.0)
const GRUPOS = ['pintura','cromo','metal','vidro','pneu','plastico','interior','couro','lanterna','farol','carbono','emblema','pinca'];
function grupo(malha, mat){
  const t={paint:'pintura',coat:'pintura',silver:'cromo',window:'vidro',glass:'farol',lights:'farol',rubber:'pneu',
    plastic:'plastico',full_black:'interior',tex_shiny:'lanterna','Material.001':'pinca',logo:'emblema'};
  return t[mat]||null;
}
const ALVO={pintura:.5,cromo:.35,metal:.3,vidro:.6,pneu:.35,plastico:.35,interior:.25,couro:.5,lanterna:.5,farol:.6,carbono:.3,emblema:1,pinca:.4};
const ERRO={pintura:.002,cromo:.003,metal:.006,vidro:.003,pneu:.005,plastico:.006,interior:.012,couro:.01,lanterna:.004,farol:.003,carbono:.01,emblema:.001,pinca:.006};
const MODO={pintura:process.env.PINT||'original',vidro:'original',farol:'original',emblema:'original',lanterna:'original',cromo:'quinas',carbono:'quinas'};
const acc={}; GRUPOS.forEach(g=>acc[g]={pos:[],nrm:[],idx:[]});
const scene=doc.getRoot().getDefaultScene()||doc.getRoot().listScenes()[0];
scene.traverse(node=>{
  const mesh=node.getMesh(); if(!mesh) return;
  const M=node.getWorldMatrix();
  for(const prim of mesh.listPrimitives()){
    const g=grupo(mesh.getName(), prim.getMaterial()?.getName()); if(!g) continue; const A=acc[g];
    const P=prim.getAttribute('POSITION'), N=prim.getAttribute('NORMAL'), I=prim.getIndices();
    const base=A.pos.length/3, v=[0,0,0], n=[0,0,0];
    for(let i=0;i<P.getCount();i++){
      P.getElement(i,v); const w=vec3.transform(v,M); A.pos.push(w[0],w[1],w[2]);
      N.getElement(i,n); const wn=vec3.normalize(vec3.transformDir(n,M)); A.nrm.push(wn[0],wn[1],wn[2]);
    }
    const ia=I.getArray(); for(let i=0;i<ia.length;i++) A.idx.push(ia[i]+base);
  }
});
// caixa do carro inteiro
let mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9];
for(const g of GRUPOS){const p=acc[g].pos;for(let i=0;i<p.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],p[i+k]);mx[k]=Math.max(mx[k],p[i+k])}}
const ext=mx.map((x,k)=>x-mn[k]);
console.log('caixa',mn.map(x=>x.toFixed(3)),mx.map(x=>x.toFixed(3)));

const partes=[]; const cab={min:[-ext[0]/2,0,-ext[2]/2],ext,grupos:[]};
// pegada para a sombra: grade 128 x 256 cobrindo x ±1,31 e z ±2,6 (mesmo mapa do chão)
{ const GW=128,GH=256, g=new Float32Array(GW*GH);
  for(const k of GRUPOS){const A=acc[k];for(let i=0;i<A.pos.length;i+=3){
    const x=A.pos[i]-mn[0]-ext[0]/2, y=A.pos[i+1]-mn[1], z=A.pos[i+2]-mn[2]-ext[2]/2;
    const u=Math.floor((x/2.62+.5)*GW), v=Math.floor((z/5.2+.5)*GH); if(u<0||v<0||u>=GW||v>=GH) continue;
    g[v*GW+u]+=Math.exp(-y*2.2);}}
  fs.writeFileSync(OUT+'.pegada.bin',Buffer.from(g.buffer)); }
let total=0, totV=0, totT=0;
for(const g of GRUPOS){
  const A=acc[g]; if(!A.idx.length) continue;
  // solda por posição+normal (a costura de UV não interessa: o shader não usa UV)
  const mapa=new Map(), P2=[], N2=[], rem=new Uint32Array(A.pos.length/3);
  for(let i=0;i<A.pos.length/3;i++){
    const k=[0,1,2].map(j=>Math.round(A.pos[i*3+j]*2000)).join(',')+'|'+[0,1,2].map(j=>Math.round(A.nrm[i*3+j]*40)).join(',');
    let r=mapa.get(k); if(r===undefined){r=P2.length/3;mapa.set(k,r);P2.push(A.pos[i*3],A.pos[i*3+1],A.pos[i*3+2]);N2.push(A.nrm[i*3],A.nrm[i*3+1],A.nrm[i*3+2])}
    rem[i]=r;
  }
  A.pos=P2; A.nrm=N2;
  const pos=new Float32Array(A.pos), idx=new Uint32Array(A.idx.map(i=>rem[i]));
  // A pintura e os vidros refletem o estúdio inteiro: ficam com a malha original (simplificar amassa o reflexo).
  // Cromo simplifica respeitando as quinas; o resto (interior, metal de baixo, pneu, plástico) simplifica livre.
  let sidx=idx, err=0;
  if(MODO[g]==='quinas') [sidx,err]=MeshoptSimplifier.simplify(idx,pos,3,Math.floor(idx.length*ALVO[g]/3)*3,ERRO[g],['Prune']);
  else if(MODO[g]!=='original') [sidx,err]=MeshoptSimplifier.simplify(idx,pos,3,Math.floor(idx.length*ALVO[g]/3)*3,ERRO[g],['Prune','Permissive']);
  // reordena e compacta vértices
  const [remap,unique]=MeshoptEncoder.reorderMesh(sidx,true,true);
  const vcount=unique, q=new Uint16Array(vcount*4), on=new Int8Array(vcount*4);
  for(let i=0;i<remap.length;i++){const r=remap[i]; if(r===0xffffffff) continue;
    for(let k=0;k<3;k++) {const B=+(process.env.BITS||13), m=(1<<B)-1; q[r*4+k]=Math.round((pos[i*3+k]-mn[k])/ext[k]*m)*((65535)/m);}
    // normal em oct
    let x=A.nrm[i*3],y=A.nrm[i*3+1],z=A.nrm[i*3+2]; const s=Math.abs(x)+Math.abs(y)+Math.abs(z); x/=s;y/=s;
    if(z<0){const ox=x,oy=y; x=(1-Math.abs(oy))*(ox>=0?1:-1); y=(1-Math.abs(ox))*(oy>=0?1:-1);}
    on[r*4]=Math.round(x*127); on[r*4+1]=Math.round(y*127);
  }
  const ui=vcount>65535?4:2; const tri=ui===4?new Uint32Array(sidx):new Uint16Array(sidx);
  const eP=MeshoptEncoder.encodeVertexBuffer(new Uint8Array(q.buffer),vcount,8);
  const eN=MeshoptEncoder.encodeVertexBuffer(new Uint8Array(on.buffer),vcount,4);
  const eI=MeshoptEncoder.encodeIndexBuffer(new Uint8Array(tri.buffer),sidx.length,ui);
  cab.grupos.push({nome:g,v:vcount,i:sidx.length,ui,bP:eP.length,bN:eN.length,bI:eI.length});
  partes.push(eP,eN,eI); total+=eP.length+eN.length+eI.length; totV+=vcount; totT+=sidx.length/3;
  console.log(g.padEnd(9),'tri',A.idx.length/3,'->',sidx.length/3,'err',err.toFixed(5),'bytes',eP.length+eN.length+eI.length);
}
const js=Buffer.from(JSON.stringify(cab)); const hl=Buffer.alloc(4); hl.writeUInt32LE(js.length);
const bin=Buffer.concat([hl,js,...partes.map(p=>Buffer.from(p))]);
const gz=zlib.gzipSync(bin,{level:9});
fs.writeFileSync(OUT,gz);
console.log('vértices',totV,'triângulos',totT,'meshopt',bin.length,'gzip',gz.length);
