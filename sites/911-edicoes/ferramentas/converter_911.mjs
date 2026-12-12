// Converte o 911 Carrera 4S (991, Karol Miklas, CC BY-SA 4.0) no formato compacto do estúdio:
// grupos por material, posições u16 (13 bits úteis: ~0,5 mm) + normais oct i8 + oclusão de ambiente (AO) assada no vértice,
// coordenadas de textura (u16) só nos grupos com textura (lanterna, emblema, pneu), meshopt + gzip.
// v2 (12/12/2026, auditoria): a pintura fica com a malha inteira (simplificar amassava o reflexo),
// as texturas do modelo voltam (antes a lanterna virava um bloco vermelho) e a AO assada dá o peso de contato.
// Uso: node converter_911.mjs entrada.glb saida.bin   (node_modules com @gltf-transform, draco3dgltf, meshoptimizer)
import { NodeIO } from '@gltf-transform/core';
import { KHRDracoMeshCompression, KHRMaterialsClearcoat } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
import { vec3 } from './mini-mat.mjs';
import fs from 'fs'; import zlib from 'zlib';

const [,, IN, OUT] = process.argv;
const io = new NodeIO().registerExtensions([KHRDracoMeshCompression, KHRMaterialsClearcoat]).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });
const doc = await io.read(IN);
await MeshoptEncoder.ready; await MeshoptSimplifier.ready;

const GRUPOS = ['pintura','cromo','metal','vidro','pneu','plastico','interior','couro','lanterna','farol','carbono','emblema','pinca'];
const MAPA = {paint:'pintura',coat:'pintura',silver:'cromo',window:'vidro',glass:'farol',lights:'farol',rubber:'pneu',
  plastic:'plastico',full_black:'interior',tex_shiny:'lanterna','Material.001':'pinca',logo:'emblema'};
const COM_UV = new Set(['lanterna','emblema','pneu']);
const ALVO={cromo:.45,metal:.3,pneu:.6,plastico:.45,interior:.3,couro:.5,carbono:.3,pinca:.5};
const ERRO={cromo:.002,metal:.006,pneu:.003,plastico:.004,interior:.01,couro:.01,carbono:.01,pinca:.004};
// pintura, vidro, farol, lanterna e emblema: malha original
const LIVRE = new Set(['interior','metal','couro']); // o resto simplifica respeitando as quinas

const acc={}; GRUPOS.forEach(g=>acc[g]={pos:[],nrm:[],uv:[],idx:[]});
const scene=doc.getRoot().getDefaultScene()||doc.getRoot().listScenes()[0];
scene.traverse(node=>{
  const mesh=node.getMesh(); if(!mesh) return;
  const M=node.getWorldMatrix();
  for(const prim of mesh.listPrimitives()){
    const g=MAPA[prim.getMaterial()?.getName()]; if(!g) continue; const A=acc[g];
    const P=prim.getAttribute('POSITION'), N=prim.getAttribute('NORMAL'), T=prim.getAttribute('TEXCOORD_0'), I=prim.getIndices();
    const base=A.pos.length/3, v=[0,0,0], n=[0,0,0], t=[0,0];
    for(let i=0;i<P.getCount();i++){
      P.getElement(i,v); const w=vec3.transform(v,M); A.pos.push(w[0],w[1],w[2]);
      N.getElement(i,n); const wn=vec3.normalize(vec3.transformDir(n,M)); A.nrm.push(wn[0],wn[1],wn[2]);
      if(T) T.getElement(i,t); else t[0]=t[1]=0; A.uv.push(t[0],t[1]);
    }
    const ia=I.getArray(); for(let i=0;i<ia.length;i++) A.idx.push(ia[i]+base);
  }
});
let mn=[1e9,1e9,1e9], mx=[-1e9,-1e9,-1e9];
for(const g of GRUPOS){const p=acc[g].pos;for(let i=0;i<p.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],p[i+k]);mx[k]=Math.max(mx[k],p[i+k])}}
const ext=mx.map((x,k)=>x-mn[k]);
console.log('caixa',mn.map(x=>x.toFixed(3)),mx.map(x=>x.toFixed(3)));

// ---------- oclusão de ambiente: grade de voxels de 2 cm + raios nos dois hemisférios ----------
const VX=.02, GX=Math.ceil(ext[0]/VX)+8, GY=Math.ceil(ext[1]/VX)+8, GZ=Math.ceil(ext[2]/VX)+8;
const ocup=new Uint8Array(GX*GY*GZ);
const vox=(x,y,z)=>{const i=Math.floor((x-mn[0])/VX)+4,j=Math.floor((y-mn[1])/VX)+4,k=Math.floor((z-mn[2])/VX)+4;return (i<0||j<0||k<0||i>=GX||j>=GY||k>=GZ)?-1:(k*GY+j)*GX+i;};
for(const g of GRUPOS){ if(g==='farol') continue; const {pos,idx}=acc[g];
  for(let t=0;t<idx.length;t+=3){
    const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3;
    const ab=[pos[b]-pos[a],pos[b+1]-pos[a+1],pos[b+2]-pos[a+2]], ac=[pos[c]-pos[a],pos[c+1]-pos[a+1],pos[c+2]-pos[a+2]];
    const s=Math.max(1,Math.ceil(Math.max(Math.hypot(...ab),Math.hypot(...ac))/(VX*.5)));
    for(let i=0;i<=s;i++)for(let j=0;j<=s-i;j++){const u=i/s,w=j/s;const q=vox(pos[a]+ab[0]*u+ac[0]*w,pos[a+1]+ab[1]*u+ac[1]*w,pos[a+2]+ab[2]*u+ac[2]*w);if(q>=0)ocup[q]=1;}
  }}
// 20 direções de Fibonacci no hemisfério (z>0), ponderadas pelo cosseno
const DIRS=[]; { const n=20; for(let i=0;i<n;i++){const z=Math.sqrt(1-(i+.5)/n), r=Math.sqrt(1-z*z), f=i*2.39996; DIRS.push([Math.cos(f)*r,Math.sin(f)*r,z]);} }
function aoLado(p,n){
  const nl=Math.hypot(...n); if(!(nl>1e-6)) return 1; n=n.map(v=>v/nl);
  const tx=Math.abs(n[0])<.9?[1,0,0]:[0,1,0];
  let bx=[n[1]*tx[2]-n[2]*tx[1],n[2]*tx[0]-n[0]*tx[2],n[0]*tx[1]-n[1]*tx[0]]; const l=Math.hypot(...bx); bx=bx.map(v=>v/l);
  const by=[n[1]*bx[2]-n[2]*bx[1],n[2]*bx[0]-n[0]*bx[2],n[0]*bx[1]-n[1]*bx[0]];
  let livre=0;
  for(const d of DIRS){
    const r=[bx[0]*d[0]+by[0]*d[1]+n[0]*d[2],bx[1]*d[0]+by[1]*d[1]+n[1]*d[2],bx[2]*d[0]+by[2]*d[1]+n[2]*d[2]];
    let bate=0;
    for(let s=.055;s<.7;s+=VX*.9){
      const x=p[0]+r[0]*s,y=p[1]+r[1]*s,z=p[2]+r[2]*s;
      if(y<mn[1]){bate=.85;break;}             // o chão
      const q=vox(x,y,z); if(q>=0&&ocup[q]){bate=1-s/1.2;break;}
    }
    livre+=1-bate;
  }
  return livre/DIRS.length;
}

const partes=[]; const cab={versao:2,min:[-ext[0]/2,0,-ext[2]/2],ext,grupos:[]};
{ const GW=128,GH=256, g=new Float32Array(GW*GH);
  for(const k of GRUPOS){const A=acc[k];for(let i=0;i<A.pos.length;i+=3){
    const x=A.pos[i]-mn[0]-ext[0]/2, y=A.pos[i+1]-mn[1], z=A.pos[i+2]-mn[2]-ext[2]/2;
    const u=Math.floor((x/2.62+.5)*GW), v=Math.floor((z/5.2+.5)*GH); if(u<0||v<0||u>=GW||v>=GH) continue;
    g[v*GW+u]+=Math.exp(-y*2.2);}}
  fs.writeFileSync(OUT+'.pegada.bin',Buffer.from(g.buffer)); }
let totV=0, totT=0;
for(const g of GRUPOS){
  const A=acc[g]; if(!A.idx.length) continue; const comUV=COM_UV.has(g);
  const mapa=new Map(), P2=[], N2=[], U2=[], rem=new Uint32Array(A.pos.length/3);
  for(let i=0;i<A.pos.length/3;i++){
    let k=[0,1,2].map(j=>Math.round(A.pos[i*3+j]*2000)).join(',')+'|'+[0,1,2].map(j=>Math.round(A.nrm[i*3+j]*40)).join(',');
    if(comUV) k+='|'+Math.round(A.uv[i*2]*4096)+','+Math.round(A.uv[i*2+1]*4096);
    let r=mapa.get(k); if(r===undefined){r=P2.length/3;mapa.set(k,r);P2.push(A.pos[i*3],A.pos[i*3+1],A.pos[i*3+2]);N2.push(A.nrm[i*3],A.nrm[i*3+1],A.nrm[i*3+2]);U2.push(A.uv[i*2],A.uv[i*2+1])}
    rem[i]=r;
  }
  const pos=new Float32Array(P2), idx=new Uint32Array(A.idx.map(i=>rem[i]));
  let sidx=idx, err=0;
  if(ALVO[g]) [sidx,err]=MeshoptSimplifier.simplify(idx,pos,3,Math.floor(idx.length*ALVO[g]/3)*3,ERRO[g],LIVRE.has(g)?['Prune','Permissive']:['Prune']);
  const [remap,unique]=MeshoptEncoder.reorderMesh(sidx,true,true);
  const vcount=unique, q=new Uint16Array(vcount*4), on=new Int8Array(vcount*4), uq=new Uint16Array(vcount*2);
  let umn=[1e9,1e9], umx=[-1e9,-1e9]; if(comUV) for(let i=0;i<U2.length;i+=2){umn[0]=Math.min(umn[0],U2[i]);umn[1]=Math.min(umn[1],U2[i+1]);umx[0]=Math.max(umx[0],U2[i]);umx[1]=Math.max(umx[1],U2[i+1]);}
  const uext=[Math.max(umx[0]-umn[0],1e-6),Math.max(umx[1]-umn[1],1e-6)];
  let aoMedia=0; const aoV=new Float32Array(vcount);
  for(let i=0;i<remap.length;i++){const r=remap[i]; if(r===0xffffffff) continue;
    const nn=[N2[i*3],N2[i*3+1],N2[i*3+2]], p=[pos[i*3],pos[i*3+1],pos[i*3+2]];
    const q=Math.max(aoLado(p,nn),aoLado(p,nn.map(v=>-v))); aoV[r]=Number.isFinite(q)?q:1;}
  // a grade de voxels deixa a AO manchada: alisa pela vizinhança da malha (3 passadas)
  { const tri=sidx; /* o reorderMesh já reescreveu os índices no espaço novo */
    for(let it=0;it<3;it++){ const soma=new Float32Array(vcount), n=new Float32Array(vcount);
      for(let t=0;t<tri.length;t+=3){const a=tri[t],b=tri[t+1],c=tri[t+2];const m=(aoV[a]+aoV[b]+aoV[c])/3;soma[a]+=m;soma[b]+=m;soma[c]+=m;n[a]++;n[b]++;n[c]++;}
      for(let k=0;k<vcount;k++) if(n[k]) aoV[k]=aoV[k]*.4+soma[k]/n[k]*.6; } }
  for(let i=0;i<remap.length;i++){const r=remap[i]; if(r===0xffffffff) continue;
    for(let k=0;k<3;k++){const m=(1<<13)-1; q[r*4+k]=Math.round((pos[i*3+k]-mn[k])/ext[k]*m)*(65535/m);}
    const nn=[N2[i*3],N2[i*3+1],N2[i*3+2]];
    const ao=aoV[r]; aoMedia+=ao;
    let x=nn[0],y=nn[1],z=nn[2]; const s=Math.abs(x)+Math.abs(y)+Math.abs(z); x/=s;y/=s;
    if(z<0){const ox=x,oy=y; x=(1-Math.abs(oy))*(ox>=0?1:-1); y=(1-Math.abs(ox))*(oy>=0?1:-1);}
    on[r*4]=Math.round(x*127); on[r*4+1]=Math.round(y*127); on[r*4+2]=Math.round(ao*127);
    if(comUV){uq[r*2]=Math.round((U2[i*2]-umn[0])/uext[0]*65535);uq[r*2+1]=Math.round((U2[i*2+1]-umn[1])/uext[1]*65535);}
  }
  const ui=vcount>65535?4:2; const tri=ui===4?new Uint32Array(sidx):new Uint16Array(sidx);
  const eP=MeshoptEncoder.encodeVertexBuffer(new Uint8Array(q.buffer),vcount,8);
  const eN=MeshoptEncoder.encodeVertexBuffer(new Uint8Array(on.buffer),vcount,4);
  const eI=MeshoptEncoder.encodeIndexBuffer(new Uint8Array(tri.buffer),sidx.length,ui);
  const eU=comUV?MeshoptEncoder.encodeVertexBuffer(new Uint8Array(uq.buffer),vcount,4):new Uint8Array(0);
  const G={nome:g,v:vcount,i:sidx.length,ui,bP:eP.length,bN:eN.length,bI:eI.length};
  if(comUV) Object.assign(G,{bU:eU.length,uvMin:umn,uvExt:uext});
  cab.grupos.push(G); partes.push(eP,eN,eI,eU); totV+=vcount; totT+=sidx.length/3;
  console.log(g.padEnd(9),'tri',A.idx.length/3,'->',sidx.length/3,'err',err.toFixed(5),'AO média',(aoMedia/vcount).toFixed(2),'bytes',eP.length+eN.length+eI.length+eU.length);
}
const js=Buffer.from(JSON.stringify(cab)); const hl=Buffer.alloc(4); hl.writeUInt32LE(js.length);
const bin=Buffer.concat([hl,js,...partes.map(p=>Buffer.from(p))]);
const gz=zlib.gzipSync(bin,{level:9});
fs.writeFileSync(OUT,gz);
console.log('vértices',totV,'triângulos',totT,'meshopt',bin.length,'gzip',gz.length);
