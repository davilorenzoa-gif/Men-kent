import * as R from 'three-real';
export * from 'three-real';
import {GLTFExporter} from 'three-real/examples/jsm/exporters/GLTFExporter.js';
const W=window;W.__S=[];W.__THREE=R;
export class Scene extends R.Scene{constructor(){super();W.__S.push(this)}}
W.__exp=async(filtro)=>{const g=new R.Group();const rep=[];
 let s=W.__S.map(s=>{let n=0;s.traverse(o=>{if(o.isMesh)n++});return[n,s]}).sort((a,b)=>b[0]-a[0])[0][1];s.updateMatrixWorld(true);let i=0;
 s.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;const m=Array.isArray(o.material)?o.material[0]:o.material;
  let v=true;for(let p=o;p;p=p.parent)if(!p.visible)v=false;
  const k=o.isInstancedMesh?o.count:1;for(let j=0;j<k;j++){
  let geo=new R.BufferGeometry();const gi=o.geometry;const P=gi.attributes.position,pa=new Float32Array(P.count*3);for(let q=0;q<P.count;q++){pa[q*3]=P.getX(q);pa[q*3+1]=P.getY(q);pa[q*3+2]=P.getZ(q)}geo.setAttribute('position',new R.BufferAttribute(pa,3));
  if(gi.attributes.uv){const U=gi.attributes.uv,ua=new Float32Array(U.count*2);for(let q=0;q<U.count;q++){ua[q*2]=U.getX(q);ua[q*2+1]=U.getY(q)}geo.setAttribute('uv',new R.BufferAttribute(ua,2))}
  if(gi.index)geo.setIndex(new R.BufferAttribute(Uint32Array.from(gi.index.array),1));geo.computeVertexNormals();
  const M=new R.Matrix4().copy(o.matrixWorld);if(o.isInstancedMesh){const a=new R.Matrix4();o.getMatrixAt(j,a);M.multiply(a)}
  const c=m.color?m.color.clone():new R.Color(.8,.8,.8);const mm=new R.MeshStandardMaterial({color:c,metalness:m.metalness??0,roughness:m.roughness??.5});
  try{if(m.map&&m.map.image&&(m.map.image.width))mm.map=m.map}catch(e){}
  const nome=[i++,o.name||'',(o.parent&&o.parent.name)||'',m.name||'',m.type.replace('Material',''),v?'v':'x',m.transparent?'T':'',m.transmission?'vidro':'',P.count].join('|');mm.name=nome;const n=new R.Mesh(geo,mm);n.name=nome;n.matrixAutoUpdate=false;M.decompose(n.position,n.quaternion,n.scale);n.matrixAutoUpdate=true;g.add(n);rep.push(nome+' '+[c.r,c.g,c.b].map(x=>x.toFixed(2))+' m'+(m.metalness??'-')+' r'+(m.roughness??'-'))}});
 const buf=await new GLTFExporter().parseAsync(g,{binary:true,maxTextureSize:2048});let b='';const u=new Uint8Array(buf);for(let q=0;q<u.length;q+=32768)b+=String.fromCharCode.apply(null,u.subarray(q,q+32768));return{b:btoa(b),rep}};
