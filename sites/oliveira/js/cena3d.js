/* Oliveira 3D: Three.js 0.170 (MIT) + HDRI studio do Poly Haven (CC0). Fonte: src/cena.js */
(()=>{var Ha="170";var th=0,ll=1,eh=2;var vc=1,nh=2,An=3,$n=0,Oe=1,je=2,Zn=0,Fi=1,gr=2,cl=3,hl=4,ih=5,li=100,sh=101,rh=102,oh=103,ah=104,lh=200,ch=201,hh=202,uh=203,So=204,bo=205,fh=206,dh=207,ph=208,mh=209,gh=210,vh=211,_h=212,xh=213,yh=214,wo=0,Eo=1,To=2,ki=3,Ao=4,Co=5,Ro=6,Io=7,_c=0,Mh=1,Sh=2,Kn=0,bh=1,wh=2,Eh=3,Th=4,Ah=5,Ch=6,Va=7;var xc=300,Hi=301,Vi=302,_s=303,Po=304,Fr=306,No=1e3,Rn=1001,Do=1002,$e=1003,Rh=1004;var Bs=1005;var Ie=1006,Wr=1007;var Yn=1008;var Dn=1009,yc=1010,Mc=1011,xs=1012,Wa=1013,hi=1014,Ze=1015,xn=1016,Xa=1017,qa=1018,Wi=1020,Sc=35902,bc=1021,wc=1022,Ke=1023,Ec=1024,Tc=1025,Bi=1026,Xi=1027,Br=1028,Ya=1029,Ac=1030,Za=1031;var Ka=1033,ur=33776,fr=33777,dr=33778,pr=33779,Uo=35840,Lo=35841,Oo=35842,Fo=35843,Bo=36196,zo=37492,Go=37496,ko=37808,Ho=37809,Vo=37810,Wo=37811,Xo=37812,qo=37813,Yo=37814,Zo=37815,Ko=37816,$o=37817,Jo=37818,Qo=37819,jo=37820,ta=37821,mr=36492,ea=36494,na=36495,Cc=36283,ia=36284,sa=36285,ra=36286;var vr=2300,oa=2301,Xr=2302,ul=2400,fl=2401,dl=2402;var Ih=3200,Ph=3201;var Rc=0,Nh=1,Ye="",Le="srgb",Fn="srgb-linear",zr="linear",de="srgb";var _i=7680;var pl=519,Dh=512,Uh=513,Lh=514,Ic=515,Oh=516,Fh=517,Bh=518,zh=519,aa=35044;var ml="300 es",In=2e3,_r=2001,Jn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},De=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],gl=1234567,ms=Math.PI/180,qi=180/Math.PI;function Pn(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(De[i&255]+De[i>>8&255]+De[i>>16&255]+De[i>>24&255]+"-"+De[t&255]+De[t>>8&255]+"-"+De[t>>16&15|64]+De[t>>24&255]+"-"+De[e&63|128]+De[e>>8&255]+"-"+De[e>>16&255]+De[e>>24&255]+De[n&255]+De[n>>8&255]+De[n>>16&255]+De[n>>24&255]).toLowerCase()}function Ce(i,t,e){return Math.max(t,Math.min(e,i))}function $a(i,t){return(i%t+t)%t}function Gh(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function kh(i,t,e){return i!==t?(e-i)/(t-i):0}function gs(i,t,e){return(1-e)*i+e*t}function Hh(i,t,e,n){return gs(i,t,1-Math.exp(-e*n))}function Vh(i,t=1){return t-Math.abs($a(i,t*2)-t)}function Wh(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function Xh(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function qh(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Yh(i,t){return i+Math.random()*(t-i)}function Zh(i){return i*(.5-Math.random())}function Kh(i){i!==void 0&&(gl=i);let t=gl+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function $h(i){return i*ms}function Jh(i){return i*qi}function Qh(i){return(i&i-1)===0&&i!==0}function jh(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function tu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function eu(i,t,e,n,s){let r=Math.cos,o=Math.sin,l=r(e/2),c=o(e/2),h=r((t+n)/2),u=o((t+n)/2),f=r((t-n)/2),d=o((t-n)/2),g=r((n-t)/2),x=o((n-t)/2);switch(s){case"XYX":i.set(l*u,c*f,c*d,l*h);break;case"YZY":i.set(c*d,l*u,c*f,l*h);break;case"ZXZ":i.set(c*f,c*d,l*u,l*h);break;case"XZX":i.set(l*u,c*x,c*g,l*h);break;case"YXY":i.set(c*g,l*u,c*x,l*h);break;case"ZYZ":i.set(c*x,c*g,l*u,l*h);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function hn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function fe(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Ps={DEG2RAD:ms,RAD2DEG:qi,generateUUID:Pn,clamp:Ce,euclideanModulo:$a,mapLinear:Gh,inverseLerp:kh,lerp:gs,damp:Hh,pingpong:Vh,smoothstep:Wh,smootherstep:Xh,randInt:qh,randFloat:Yh,randFloatSpread:Zh,seededRandom:Kh,degToRad:$h,radToDeg:Jh,isPowerOfTwo:Qh,ceilPowerOfTwo:jh,floorPowerOfTwo:tu,setQuaternionFromProperEuler:eu,normalize:fe,denormalize:hn},kt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Ce(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Kt=class i{constructor(t,e,n,s,r,o,l,c,h){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,l,c,h)}set(t,e,n,s,r,o,l,c,h){let u=this.elements;return u[0]=t,u[1]=s,u[2]=l,u[3]=e,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=h,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],l=n[3],c=n[6],h=n[1],u=n[4],f=n[7],d=n[2],g=n[5],x=n[8],M=s[0],v=s[3],p=s[6],R=s[1],C=s[4],E=s[7],z=s[2],P=s[5],U=s[8];return r[0]=o*M+l*R+c*z,r[3]=o*v+l*C+c*P,r[6]=o*p+l*E+c*U,r[1]=h*M+u*R+f*z,r[4]=h*v+u*C+f*P,r[7]=h*p+u*E+f*U,r[2]=d*M+g*R+x*z,r[5]=d*v+g*C+x*P,r[8]=d*p+g*E+x*U,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],l=t[5],c=t[6],h=t[7],u=t[8];return e*o*u-e*l*h-n*r*u+n*l*c+s*r*h-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],l=t[5],c=t[6],h=t[7],u=t[8],f=u*o-l*h,d=l*c-u*r,g=h*r-o*c,x=e*f+n*d+s*g;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let M=1/x;return t[0]=f*M,t[1]=(s*h-u*n)*M,t[2]=(l*n-s*o)*M,t[3]=d*M,t[4]=(u*e-s*c)*M,t[5]=(s*r-l*e)*M,t[6]=g*M,t[7]=(n*c-h*e)*M,t[8]=(o*e-n*r)*M,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,l){let c=Math.cos(r),h=Math.sin(r);return this.set(n*c,n*h,-n*(c*o+h*l)+o+t,-s*h,s*c,-s*(-h*o+c*l)+l+e,0,0,1),this}scale(t,e){return this.premultiply(qr.makeScale(t,e)),this}rotate(t){return this.premultiply(qr.makeRotation(-t)),this}translate(t,e){return this.premultiply(qr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},qr=new Kt;function Pc(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function xr(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function nu(){let i=xr("canvas");return i.style.display="block",i}var vl={};function ds(i){i in vl||(vl[i]=!0,console.warn(i))}function iu(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function su(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function ru(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var oe={enabled:!0,workingColorSpace:Fn,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===de&&(i.r=Nn(i.r),i.g=Nn(i.g),i.b=Nn(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===de&&(i.r=zi(i.r),i.g=zi(i.g),i.b=zi(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Ye?zr:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function Nn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function zi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var _l=[.64,.33,.3,.6,.15,.06],xl=[.2126,.7152,.0722],yl=[.3127,.329],Ml=new Kt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Sl=new Kt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);oe.define({[Fn]:{primaries:_l,whitePoint:yl,transfer:zr,toXYZ:Ml,fromXYZ:Sl,luminanceCoefficients:xl,workingColorSpaceConfig:{unpackColorSpace:Le},outputColorSpaceConfig:{drawingBufferColorSpace:Le}},[Le]:{primaries:_l,whitePoint:yl,transfer:de,toXYZ:Ml,fromXYZ:Sl,luminanceCoefficients:xl,outputColorSpaceConfig:{drawingBufferColorSpace:Le}}});var xi,la=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement=="undefined")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{xi===void 0&&(xi=xr("canvas")),xi.width=t.width,xi.height=t.height;let n=xi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=xi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement!="undefined"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&t instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&t instanceof ImageBitmap){let e=xr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Nn(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Nn(e[n]/255)*255):e[n]=Nn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},ou=0,yr=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ou++}),this.uuid=Pn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,l=s.length;o<l;o++)s[o].isDataTexture?r.push(Yr(s[o].image)):r.push(Yr(s[o]))}else r=Yr(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Yr(i){return typeof HTMLImageElement!="undefined"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&i instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&i instanceof ImageBitmap?la.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var au=0,Fe=class i extends Jn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Rn,s=Rn,r=Ie,o=Yn,l=Ke,c=Dn,h=i.DEFAULT_ANISOTROPY,u=Ye){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:au++}),this.uuid=Pn(),this.name="",this.source=new yr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=h,this.format=l,this.internalFormat=null,this.type=c,this.offset=new kt(0,0),this.repeat=new kt(1,1),this.center=new kt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Kt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==xc)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case No:t.x=t.x-Math.floor(t.x);break;case Rn:t.x=t.x<0?0:1;break;case Do:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case No:t.y=t.y-Math.floor(t.y);break;case Rn:t.y=t.y<0?0:1;break;case Do:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Fe.DEFAULT_IMAGE=null;Fe.DEFAULT_MAPPING=xc;Fe.DEFAULT_ANISOTROPY=1;var pe=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,h=c[0],u=c[4],f=c[8],d=c[1],g=c[5],x=c[9],M=c[2],v=c[6],p=c[10];if(Math.abs(u-d)<.01&&Math.abs(f-M)<.01&&Math.abs(x-v)<.01){if(Math.abs(u+d)<.1&&Math.abs(f+M)<.1&&Math.abs(x+v)<.1&&Math.abs(h+g+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let C=(h+1)/2,E=(g+1)/2,z=(p+1)/2,P=(u+d)/4,U=(f+M)/4,O=(x+v)/4;return C>E&&C>z?C<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(C),s=P/n,r=U/n):E>z?E<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(E),n=P/s,r=O/s):z<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(z),n=U/r,s=O/r),this.set(n,s,r,e),this}let R=Math.sqrt((v-x)*(v-x)+(f-M)*(f-M)+(d-u)*(d-u));return Math.abs(R)<.001&&(R=1),this.x=(v-x)/R,this.y=(f-M)/R,this.z=(d-u)/R,this.w=Math.acos((h+g+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ca=class extends Jn{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new pe(0,0,t,e),this.scissorTest=!1,this.viewport=new pe(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ie,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Fe(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let l=0;l<o;l++)this.textures[l]=r.clone(),this.textures[l].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new yr(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Un=class extends ca{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Mr=class extends Fe{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=$e,this.minFilter=$e,this.wrapR=Rn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ha=class extends Fe{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=$e,this.minFilter=$e,this.wrapR=Rn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Qn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,l){let c=n[s+0],h=n[s+1],u=n[s+2],f=n[s+3],d=r[o+0],g=r[o+1],x=r[o+2],M=r[o+3];if(l===0){t[e+0]=c,t[e+1]=h,t[e+2]=u,t[e+3]=f;return}if(l===1){t[e+0]=d,t[e+1]=g,t[e+2]=x,t[e+3]=M;return}if(f!==M||c!==d||h!==g||u!==x){let v=1-l,p=c*d+h*g+u*x+f*M,R=p>=0?1:-1,C=1-p*p;if(C>Number.EPSILON){let z=Math.sqrt(C),P=Math.atan2(z,p*R);v=Math.sin(v*P)/z,l=Math.sin(l*P)/z}let E=l*R;if(c=c*v+d*E,h=h*v+g*E,u=u*v+x*E,f=f*v+M*E,v===1-l){let z=1/Math.sqrt(c*c+h*h+u*u+f*f);c*=z,h*=z,u*=z,f*=z}}t[e]=c,t[e+1]=h,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,r,o){let l=n[s],c=n[s+1],h=n[s+2],u=n[s+3],f=r[o],d=r[o+1],g=r[o+2],x=r[o+3];return t[e]=l*x+u*f+c*g-h*d,t[e+1]=c*x+u*d+h*f-l*g,t[e+2]=h*x+u*g+l*d-c*f,t[e+3]=u*x-l*f-c*d-h*g,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,l=Math.cos,c=Math.sin,h=l(n/2),u=l(s/2),f=l(r/2),d=c(n/2),g=c(s/2),x=c(r/2);switch(o){case"XYZ":this._x=d*u*f+h*g*x,this._y=h*g*f-d*u*x,this._z=h*u*x+d*g*f,this._w=h*u*f-d*g*x;break;case"YXZ":this._x=d*u*f+h*g*x,this._y=h*g*f-d*u*x,this._z=h*u*x-d*g*f,this._w=h*u*f+d*g*x;break;case"ZXY":this._x=d*u*f-h*g*x,this._y=h*g*f+d*u*x,this._z=h*u*x+d*g*f,this._w=h*u*f-d*g*x;break;case"ZYX":this._x=d*u*f-h*g*x,this._y=h*g*f+d*u*x,this._z=h*u*x-d*g*f,this._w=h*u*f+d*g*x;break;case"YZX":this._x=d*u*f+h*g*x,this._y=h*g*f+d*u*x,this._z=h*u*x-d*g*f,this._w=h*u*f-d*g*x;break;case"XZY":this._x=d*u*f-h*g*x,this._y=h*g*f-d*u*x,this._z=h*u*x+d*g*f,this._w=h*u*f+d*g*x;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],l=e[5],c=e[9],h=e[2],u=e[6],f=e[10],d=n+l+f;if(d>0){let g=.5/Math.sqrt(d+1);this._w=.25/g,this._x=(u-c)*g,this._y=(r-h)*g,this._z=(o-s)*g}else if(n>l&&n>f){let g=2*Math.sqrt(1+n-l-f);this._w=(u-c)/g,this._x=.25*g,this._y=(s+o)/g,this._z=(r+h)/g}else if(l>f){let g=2*Math.sqrt(1+l-n-f);this._w=(r-h)/g,this._x=(s+o)/g,this._y=.25*g,this._z=(c+u)/g}else{let g=2*Math.sqrt(1+f-n-l);this._w=(o-s)/g,this._x=(r+h)/g,this._y=(c+u)/g,this._z=.25*g}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Ce(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,l=e._x,c=e._y,h=e._z,u=e._w;return this._x=n*u+o*l+s*h-r*c,this._y=s*u+o*c+r*l-n*h,this._z=r*u+o*h+n*c-s*l,this._w=o*u-n*l-s*c-r*h,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,l=o*t._w+n*t._x+s*t._y+r*t._z;if(l<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,l=-l):this.copy(t),l>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-l*l;if(c<=Number.EPSILON){let g=1-e;return this._w=g*o+e*this._w,this._x=g*n+e*this._x,this._y=g*s+e*this._y,this._z=g*r+e*this._z,this.normalize(),this}let h=Math.sqrt(c),u=Math.atan2(h,l),f=Math.sin((1-e)*u)/h,d=Math.sin(e*u)/h;return this._w=o*f+this._w*d,this._x=n*f+this._x*d,this._y=s*f+this._y*d,this._z=r*f+this._z*d,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},F=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(bl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(bl.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,l=t.z,c=t.w,h=2*(o*s-l*n),u=2*(l*e-r*s),f=2*(r*n-o*e);return this.x=e+c*h+o*f-l*u,this.y=n+c*u+l*h-r*f,this.z=s+c*f+r*u-o*h,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,l=e.y,c=e.z;return this.x=s*c-r*l,this.y=r*o-n*c,this.z=n*l-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Zr.copy(this).projectOnVector(t),this.sub(Zr)}reflect(t){return this.sub(Zr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Ce(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Zr=new F,bl=new Qn,ui=class{constructor(t=new F(1/0,1/0,1/0),e=new F(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(on.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(on.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=on.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,l=r.count;o<l;o++)t.isMesh===!0?t.getVertexPosition(o,on):on.fromBufferAttribute(r,o),on.applyMatrix4(t.matrixWorld),this.expandByPoint(on);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),zs.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),zs.copy(n.boundingBox)),zs.applyMatrix4(t.matrixWorld),this.union(zs)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,on),on.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(rs),Gs.subVectors(this.max,rs),yi.subVectors(t.a,rs),Mi.subVectors(t.b,rs),Si.subVectors(t.c,rs),Gn.subVectors(Mi,yi),kn.subVectors(Si,Mi),ei.subVectors(yi,Si);let e=[0,-Gn.z,Gn.y,0,-kn.z,kn.y,0,-ei.z,ei.y,Gn.z,0,-Gn.x,kn.z,0,-kn.x,ei.z,0,-ei.x,-Gn.y,Gn.x,0,-kn.y,kn.x,0,-ei.y,ei.x,0];return!Kr(e,yi,Mi,Si,Gs)||(e=[1,0,0,0,1,0,0,0,1],!Kr(e,yi,Mi,Si,Gs))?!1:(ks.crossVectors(Gn,kn),e=[ks.x,ks.y,ks.z],Kr(e,yi,Mi,Si,Gs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,on).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(on).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Mn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Mn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Mn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Mn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Mn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Mn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Mn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Mn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Mn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Mn=[new F,new F,new F,new F,new F,new F,new F,new F],on=new F,zs=new ui,yi=new F,Mi=new F,Si=new F,Gn=new F,kn=new F,ei=new F,rs=new F,Gs=new F,ks=new F,ni=new F;function Kr(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ni.fromArray(i,r);let l=s.x*Math.abs(ni.x)+s.y*Math.abs(ni.y)+s.z*Math.abs(ni.z),c=t.dot(ni),h=e.dot(ni),u=n.dot(ni);if(Math.max(-Math.max(c,h,u),Math.min(c,h,u))>l)return!1}return!0}var lu=new ui,os=new F,$r=new F,jn=class{constructor(t=new F,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):lu.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;os.subVectors(t,this.center);let e=os.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(os,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):($r.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(os.copy(t.center).add($r)),this.expandByPoint(os.copy(t.center).sub($r))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Sn=new F,Jr=new F,Hs=new F,Hn=new F,Qr=new F,Vs=new F,jr=new F,ys=class{constructor(t=new F,e=new F(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Sn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Sn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Sn.copy(this.origin).addScaledVector(this.direction,e),Sn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Jr.copy(t).add(e).multiplyScalar(.5),Hs.copy(e).sub(t).normalize(),Hn.copy(this.origin).sub(Jr);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Hs),l=Hn.dot(this.direction),c=-Hn.dot(Hs),h=Hn.lengthSq(),u=Math.abs(1-o*o),f,d,g,x;if(u>0)if(f=o*c-l,d=o*l-c,x=r*u,f>=0)if(d>=-x)if(d<=x){let M=1/u;f*=M,d*=M,g=f*(f+o*d+2*l)+d*(o*f+d+2*c)+h}else d=r,f=Math.max(0,-(o*d+l)),g=-f*f+d*(d+2*c)+h;else d=-r,f=Math.max(0,-(o*d+l)),g=-f*f+d*(d+2*c)+h;else d<=-x?(f=Math.max(0,-(-o*r+l)),d=f>0?-r:Math.min(Math.max(-r,-c),r),g=-f*f+d*(d+2*c)+h):d<=x?(f=0,d=Math.min(Math.max(-r,-c),r),g=d*(d+2*c)+h):(f=Math.max(0,-(o*r+l)),d=f>0?r:Math.min(Math.max(-r,-c),r),g=-f*f+d*(d+2*c)+h);else d=o>0?-r:r,f=Math.max(0,-(o*d+l)),g=-f*f+d*(d+2*c)+h;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(Jr).addScaledVector(Hs,d),g}intersectSphere(t,e){Sn.subVectors(t.center,this.origin);let n=Sn.dot(this.direction),s=Sn.dot(Sn)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),l=n-o,c=n+o;return c<0?null:l<0?this.at(c,e):this.at(l,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,l,c,h=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,d=this.origin;return h>=0?(n=(t.min.x-d.x)*h,s=(t.max.x-d.x)*h):(n=(t.max.x-d.x)*h,s=(t.min.x-d.x)*h),u>=0?(r=(t.min.y-d.y)*u,o=(t.max.y-d.y)*u):(r=(t.max.y-d.y)*u,o=(t.min.y-d.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),f>=0?(l=(t.min.z-d.z)*f,c=(t.max.z-d.z)*f):(l=(t.max.z-d.z)*f,c=(t.min.z-d.z)*f),n>c||l>s)||((l>n||n!==n)&&(n=l),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Sn)!==null}intersectTriangle(t,e,n,s,r){Qr.subVectors(e,t),Vs.subVectors(n,t),jr.crossVectors(Qr,Vs);let o=this.direction.dot(jr),l;if(o>0){if(s)return null;l=1}else if(o<0)l=-1,o=-o;else return null;Hn.subVectors(this.origin,t);let c=l*this.direction.dot(Vs.crossVectors(Hn,Vs));if(c<0)return null;let h=l*this.direction.dot(Qr.cross(Hn));if(h<0||c+h>o)return null;let u=-l*Hn.dot(jr);return u<0?null:this.at(u/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ve=class i{constructor(t,e,n,s,r,o,l,c,h,u,f,d,g,x,M,v){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,l,c,h,u,f,d,g,x,M,v)}set(t,e,n,s,r,o,l,c,h,u,f,d,g,x,M,v){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=l,p[13]=c,p[2]=h,p[6]=u,p[10]=f,p[14]=d,p[3]=g,p[7]=x,p[11]=M,p[15]=v,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/bi.setFromMatrixColumn(t,0).length(),r=1/bi.setFromMatrixColumn(t,1).length(),o=1/bi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),l=Math.sin(n),c=Math.cos(s),h=Math.sin(s),u=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let d=o*u,g=o*f,x=l*u,M=l*f;e[0]=c*u,e[4]=-c*f,e[8]=h,e[1]=g+x*h,e[5]=d-M*h,e[9]=-l*c,e[2]=M-d*h,e[6]=x+g*h,e[10]=o*c}else if(t.order==="YXZ"){let d=c*u,g=c*f,x=h*u,M=h*f;e[0]=d+M*l,e[4]=x*l-g,e[8]=o*h,e[1]=o*f,e[5]=o*u,e[9]=-l,e[2]=g*l-x,e[6]=M+d*l,e[10]=o*c}else if(t.order==="ZXY"){let d=c*u,g=c*f,x=h*u,M=h*f;e[0]=d-M*l,e[4]=-o*f,e[8]=x+g*l,e[1]=g+x*l,e[5]=o*u,e[9]=M-d*l,e[2]=-o*h,e[6]=l,e[10]=o*c}else if(t.order==="ZYX"){let d=o*u,g=o*f,x=l*u,M=l*f;e[0]=c*u,e[4]=x*h-g,e[8]=d*h+M,e[1]=c*f,e[5]=M*h+d,e[9]=g*h-x,e[2]=-h,e[6]=l*c,e[10]=o*c}else if(t.order==="YZX"){let d=o*c,g=o*h,x=l*c,M=l*h;e[0]=c*u,e[4]=M-d*f,e[8]=x*f+g,e[1]=f,e[5]=o*u,e[9]=-l*u,e[2]=-h*u,e[6]=g*f+x,e[10]=d-M*f}else if(t.order==="XZY"){let d=o*c,g=o*h,x=l*c,M=l*h;e[0]=c*u,e[4]=-f,e[8]=h*u,e[1]=d*f+M,e[5]=o*u,e[9]=g*f-x,e[2]=x*f-g,e[6]=l*u,e[10]=M*f+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(cu,t,hu)}lookAt(t,e,n){let s=this.elements;return Xe.subVectors(t,e),Xe.lengthSq()===0&&(Xe.z=1),Xe.normalize(),Vn.crossVectors(n,Xe),Vn.lengthSq()===0&&(Math.abs(n.z)===1?Xe.x+=1e-4:Xe.z+=1e-4,Xe.normalize(),Vn.crossVectors(n,Xe)),Vn.normalize(),Ws.crossVectors(Xe,Vn),s[0]=Vn.x,s[4]=Ws.x,s[8]=Xe.x,s[1]=Vn.y,s[5]=Ws.y,s[9]=Xe.y,s[2]=Vn.z,s[6]=Ws.z,s[10]=Xe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],l=n[4],c=n[8],h=n[12],u=n[1],f=n[5],d=n[9],g=n[13],x=n[2],M=n[6],v=n[10],p=n[14],R=n[3],C=n[7],E=n[11],z=n[15],P=s[0],U=s[4],O=s[8],T=s[12],b=s[1],N=s[5],Q=s[9],Y=s[13],$=s[2],ot=s[6],J=s[10],rt=s[14],V=s[3],gt=s[7],vt=s[11],It=s[15];return r[0]=o*P+l*b+c*$+h*V,r[4]=o*U+l*N+c*ot+h*gt,r[8]=o*O+l*Q+c*J+h*vt,r[12]=o*T+l*Y+c*rt+h*It,r[1]=u*P+f*b+d*$+g*V,r[5]=u*U+f*N+d*ot+g*gt,r[9]=u*O+f*Q+d*J+g*vt,r[13]=u*T+f*Y+d*rt+g*It,r[2]=x*P+M*b+v*$+p*V,r[6]=x*U+M*N+v*ot+p*gt,r[10]=x*O+M*Q+v*J+p*vt,r[14]=x*T+M*Y+v*rt+p*It,r[3]=R*P+C*b+E*$+z*V,r[7]=R*U+C*N+E*ot+z*gt,r[11]=R*O+C*Q+E*J+z*vt,r[15]=R*T+C*Y+E*rt+z*It,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],l=t[5],c=t[9],h=t[13],u=t[2],f=t[6],d=t[10],g=t[14],x=t[3],M=t[7],v=t[11],p=t[15];return x*(+r*c*f-s*h*f-r*l*d+n*h*d+s*l*g-n*c*g)+M*(+e*c*g-e*h*d+r*o*d-s*o*g+s*h*u-r*c*u)+v*(+e*h*f-e*l*g-r*o*f+n*o*g+r*l*u-n*h*u)+p*(-s*l*u-e*c*f+e*l*d+s*o*f-n*o*d+n*c*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],l=t[5],c=t[6],h=t[7],u=t[8],f=t[9],d=t[10],g=t[11],x=t[12],M=t[13],v=t[14],p=t[15],R=f*v*h-M*d*h+M*c*g-l*v*g-f*c*p+l*d*p,C=x*d*h-u*v*h-x*c*g+o*v*g+u*c*p-o*d*p,E=u*M*h-x*f*h+x*l*g-o*M*g-u*l*p+o*f*p,z=x*f*c-u*M*c-x*l*d+o*M*d+u*l*v-o*f*v,P=e*R+n*C+s*E+r*z;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let U=1/P;return t[0]=R*U,t[1]=(M*d*r-f*v*r-M*s*g+n*v*g+f*s*p-n*d*p)*U,t[2]=(l*v*r-M*c*r+M*s*h-n*v*h-l*s*p+n*c*p)*U,t[3]=(f*c*r-l*d*r-f*s*h+n*d*h+l*s*g-n*c*g)*U,t[4]=C*U,t[5]=(u*v*r-x*d*r+x*s*g-e*v*g-u*s*p+e*d*p)*U,t[6]=(x*c*r-o*v*r-x*s*h+e*v*h+o*s*p-e*c*p)*U,t[7]=(o*d*r-u*c*r+u*s*h-e*d*h-o*s*g+e*c*g)*U,t[8]=E*U,t[9]=(x*f*r-u*M*r-x*n*g+e*M*g+u*n*p-e*f*p)*U,t[10]=(o*M*r-x*l*r+x*n*h-e*M*h-o*n*p+e*l*p)*U,t[11]=(u*l*r-o*f*r-u*n*h+e*f*h+o*n*g-e*l*g)*U,t[12]=z*U,t[13]=(u*M*s-x*f*s+x*n*d-e*M*d-u*n*v+e*f*v)*U,t[14]=(x*l*s-o*M*s-x*n*c+e*M*c+o*n*v-e*l*v)*U,t[15]=(o*f*s-u*l*s+u*n*c-e*f*c-o*n*d+e*l*d)*U,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,l=t.y,c=t.z,h=r*o,u=r*l;return this.set(h*o+n,h*l-s*c,h*c+s*l,0,h*l+s*c,u*l+n,u*c-s*o,0,h*c-s*l,u*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,l=e._z,c=e._w,h=r+r,u=o+o,f=l+l,d=r*h,g=r*u,x=r*f,M=o*u,v=o*f,p=l*f,R=c*h,C=c*u,E=c*f,z=n.x,P=n.y,U=n.z;return s[0]=(1-(M+p))*z,s[1]=(g+E)*z,s[2]=(x-C)*z,s[3]=0,s[4]=(g-E)*P,s[5]=(1-(d+p))*P,s[6]=(v+R)*P,s[7]=0,s[8]=(x+C)*U,s[9]=(v-R)*U,s[10]=(1-(d+M))*U,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=bi.set(s[0],s[1],s[2]).length(),o=bi.set(s[4],s[5],s[6]).length(),l=bi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],an.copy(this);let h=1/r,u=1/o,f=1/l;return an.elements[0]*=h,an.elements[1]*=h,an.elements[2]*=h,an.elements[4]*=u,an.elements[5]*=u,an.elements[6]*=u,an.elements[8]*=f,an.elements[9]*=f,an.elements[10]*=f,e.setFromRotationMatrix(an),n.x=r,n.y=o,n.z=l,this}makePerspective(t,e,n,s,r,o,l=In){let c=this.elements,h=2*r/(e-t),u=2*r/(n-s),f=(e+t)/(e-t),d=(n+s)/(n-s),g,x;if(l===In)g=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(l===_r)g=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+l);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=g,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,l=In){let c=this.elements,h=1/(e-t),u=1/(n-s),f=1/(o-r),d=(e+t)*h,g=(n+s)*u,x,M;if(l===In)x=(o+r)*f,M=-2*f;else if(l===_r)x=r*f,M=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+l);return c[0]=2*h,c[4]=0,c[8]=0,c[12]=-d,c[1]=0,c[5]=2*u,c[9]=0,c[13]=-g,c[2]=0,c[6]=0,c[10]=M,c[14]=-x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},bi=new F,an=new ve,cu=new F(0,0,0),hu=new F(1,1,1),Vn=new F,Ws=new F,Xe=new F,wl=new ve,El=new Qn,gn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],l=s[8],c=s[1],h=s[5],u=s[9],f=s[2],d=s[6],g=s[10];switch(e){case"XYZ":this._y=Math.asin(Ce(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,g),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,h),this._z=0);break;case"YXZ":this._x=Math.asin(-Ce(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(l,g),this._z=Math.atan2(c,h)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(Ce(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-f,g),this._z=Math.atan2(-o,h)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-Ce(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(d,g),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,h));break;case"YZX":this._z=Math.asin(Ce(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,h),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(l,g));break;case"XZY":this._z=Math.asin(-Ce(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,h),this._y=Math.atan2(l,r)):(this._x=Math.atan2(-u,g),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return wl.makeRotationFromQuaternion(t),this.setFromRotationMatrix(wl,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return El.setFromEuler(this),this.setFromQuaternion(El,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};gn.DEFAULT_ORDER="XYZ";var Ms=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},uu=0,Tl=new F,wi=new Qn,bn=new ve,Xs=new F,as=new F,fu=new F,du=new Qn,Al=new F(1,0,0),Cl=new F(0,1,0),Rl=new F(0,0,1),Il={type:"added"},pu={type:"removed"},Ei={type:"childadded",child:null},to={type:"childremoved",child:null},Se=class i extends Jn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:uu++}),this.uuid=Pn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new F,e=new gn,n=new Qn,s=new F(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ve},normalMatrix:{value:new Kt}}),this.matrix=new ve,this.matrixWorld=new ve,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ms,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return wi.setFromAxisAngle(t,e),this.quaternion.multiply(wi),this}rotateOnWorldAxis(t,e){return wi.setFromAxisAngle(t,e),this.quaternion.premultiply(wi),this}rotateX(t){return this.rotateOnAxis(Al,t)}rotateY(t){return this.rotateOnAxis(Cl,t)}rotateZ(t){return this.rotateOnAxis(Rl,t)}translateOnAxis(t,e){return Tl.copy(t).applyQuaternion(this.quaternion),this.position.add(Tl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Al,t)}translateY(t){return this.translateOnAxis(Cl,t)}translateZ(t){return this.translateOnAxis(Rl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(bn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Xs.copy(t):Xs.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),as.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?bn.lookAt(as,Xs,this.up):bn.lookAt(Xs,as,this.up),this.quaternion.setFromRotationMatrix(bn),s&&(bn.extractRotation(s.matrixWorld),wi.setFromRotationMatrix(bn),this.quaternion.premultiply(wi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Il),Ei.child=t,this.dispatchEvent(Ei),Ei.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(pu),to.child=t,this.dispatchEvent(to),to.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),bn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),bn.multiply(t.parent.matrixWorld)),t.applyMatrix4(bn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Il),Ei.child=t,this.dispatchEvent(Ei),Ei.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(as,t,fu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(as,du,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(l=>({boxInitialized:l.boxInitialized,boxMin:l.box.min.toArray(),boxMax:l.box.max.toArray(),sphereInitialized:l.sphereInitialized,sphereRadius:l.sphere.radius,sphereCenter:l.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(l,c){return l[c.uuid]===void 0&&(l[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let l=this.geometry.parameters;if(l!==void 0&&l.shapes!==void 0){let c=l.shapes;if(Array.isArray(c))for(let h=0,u=c.length;h<u;h++){let f=c[h];r(t.shapes,f)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let l=[];for(let c=0,h=this.material.length;c<h;c++)l.push(r(t.materials,this.material[c]));s.material=l}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let l=0;l<this.children.length;l++)s.children.push(this.children[l].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let l=0;l<this.animations.length;l++){let c=this.animations[l];s.animations.push(r(t.animations,c))}}if(e){let l=o(t.geometries),c=o(t.materials),h=o(t.textures),u=o(t.images),f=o(t.shapes),d=o(t.skeletons),g=o(t.animations),x=o(t.nodes);l.length>0&&(n.geometries=l),c.length>0&&(n.materials=c),h.length>0&&(n.textures=h),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),d.length>0&&(n.skeletons=d),g.length>0&&(n.animations=g),x.length>0&&(n.nodes=x)}return n.object=s,n;function o(l){let c=[];for(let h in l){let u=l[h];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Se.DEFAULT_UP=new F(0,1,0);Se.DEFAULT_MATRIX_AUTO_UPDATE=!0;Se.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ln=new F,wn=new F,eo=new F,En=new F,Ti=new F,Ai=new F,Pl=new F,no=new F,io=new F,so=new F,ro=new pe,oo=new pe,ao=new pe,qn=class i{constructor(t=new F,e=new F,n=new F){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),ln.subVectors(t,e),s.cross(ln);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){ln.subVectors(s,e),wn.subVectors(n,e),eo.subVectors(t,e);let o=ln.dot(ln),l=ln.dot(wn),c=ln.dot(eo),h=wn.dot(wn),u=wn.dot(eo),f=o*h-l*l;if(f===0)return r.set(0,0,0),null;let d=1/f,g=(h*c-l*u)*d,x=(o*u-l*c)*d;return r.set(1-g-x,x,g)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,En)===null?!1:En.x>=0&&En.y>=0&&En.x+En.y<=1}static getInterpolation(t,e,n,s,r,o,l,c){return this.getBarycoord(t,e,n,s,En)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,En.x),c.addScaledVector(o,En.y),c.addScaledVector(l,En.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return ro.setScalar(0),oo.setScalar(0),ao.setScalar(0),ro.fromBufferAttribute(t,e),oo.fromBufferAttribute(t,n),ao.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(ro,r.x),o.addScaledVector(oo,r.y),o.addScaledVector(ao,r.z),o}static isFrontFacing(t,e,n,s){return ln.subVectors(n,e),wn.subVectors(t,e),ln.cross(wn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ln.subVectors(this.c,this.b),wn.subVectors(this.a,this.b),ln.cross(wn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,l;Ti.subVectors(s,n),Ai.subVectors(r,n),no.subVectors(t,n);let c=Ti.dot(no),h=Ai.dot(no);if(c<=0&&h<=0)return e.copy(n);io.subVectors(t,s);let u=Ti.dot(io),f=Ai.dot(io);if(u>=0&&f<=u)return e.copy(s);let d=c*f-u*h;if(d<=0&&c>=0&&u<=0)return o=c/(c-u),e.copy(n).addScaledVector(Ti,o);so.subVectors(t,r);let g=Ti.dot(so),x=Ai.dot(so);if(x>=0&&g<=x)return e.copy(r);let M=g*h-c*x;if(M<=0&&h>=0&&x<=0)return l=h/(h-x),e.copy(n).addScaledVector(Ai,l);let v=u*x-g*f;if(v<=0&&f-u>=0&&g-x>=0)return Pl.subVectors(r,s),l=(f-u)/(f-u+(g-x)),e.copy(s).addScaledVector(Pl,l);let p=1/(v+M+d);return o=M*p,l=d*p,e.copy(n).addScaledVector(Ti,o).addScaledVector(Ai,l)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Nc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Wn={h:0,s:0,l:0},qs={h:0,s:0,l:0};function lo(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Qt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Le){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=n,oe.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=oe.workingColorSpace){if(t=$a(t,1),e=Ce(e,0,1),n=Ce(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=lo(o,r,t+1/3),this.g=lo(o,r,t),this.b=lo(o,r,t-1/3)}return oe.toWorkingColorSpace(this,s),this}setStyle(t,e=Le){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],l=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(l))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Le){let n=Nc[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Nn(t.r),this.g=Nn(t.g),this.b=Nn(t.b),this}copyLinearToSRGB(t){return this.r=zi(t.r),this.g=zi(t.g),this.b=zi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Le){return oe.fromWorkingColorSpace(Ue.copy(this),t),Math.round(Ce(Ue.r*255,0,255))*65536+Math.round(Ce(Ue.g*255,0,255))*256+Math.round(Ce(Ue.b*255,0,255))}getHexString(t=Le){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.fromWorkingColorSpace(Ue.copy(this),e);let n=Ue.r,s=Ue.g,r=Ue.b,o=Math.max(n,s,r),l=Math.min(n,s,r),c,h,u=(l+o)/2;if(l===o)c=0,h=0;else{let f=o-l;switch(h=u<=.5?f/(o+l):f/(2-o-l),o){case n:c=(s-r)/f+(s<r?6:0);break;case s:c=(r-n)/f+2;break;case r:c=(n-s)/f+4;break}c/=6}return t.h=c,t.s=h,t.l=u,t}getRGB(t,e=oe.workingColorSpace){return oe.fromWorkingColorSpace(Ue.copy(this),e),t.r=Ue.r,t.g=Ue.g,t.b=Ue.b,t}getStyle(t=Le){oe.fromWorkingColorSpace(Ue.copy(this),t);let e=Ue.r,n=Ue.g,s=Ue.b;return t!==Le?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Wn),this.setHSL(Wn.h+t,Wn.s+e,Wn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Wn),t.getHSL(qs);let n=gs(Wn.h,qs.h,e),s=gs(Wn.s,qs.s,e),r=gs(Wn.l,qs.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ue=new Qt;Qt.NAMES=Nc;var mu=0,Ln=class extends Jn{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=Pn(),this.name="",this.blending=Fi,this.side=$n,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=So,this.blendDst=bo,this.blendEquation=li,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Qt(0,0,0),this.blendAlpha=0,this.depthFunc=ki,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=pl,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=_i,this.stencilZFail=_i,this.stencilZPass=_i,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Fi&&(n.blending=this.blending),this.side!==$n&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==So&&(n.blendSrc=this.blendSrc),this.blendDst!==bo&&(n.blendDst=this.blendDst),this.blendEquation!==li&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ki&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==pl&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==_i&&(n.stencilFail=this.stencilFail),this.stencilZFail!==_i&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==_i&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let l in r){let c=r[l];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},On=class extends Ln{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Qt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.combine=_c,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Cn=gu();function gu(){let i=new ArrayBuffer(4),t=new Float32Array(i),e=new Uint32Array(i),n=new Uint32Array(512),s=new Uint32Array(512);for(let c=0;c<256;++c){let h=c-127;h<-27?(n[c]=0,n[c|256]=32768,s[c]=24,s[c|256]=24):h<-14?(n[c]=1024>>-h-14,n[c|256]=1024>>-h-14|32768,s[c]=-h-1,s[c|256]=-h-1):h<=15?(n[c]=h+15<<10,n[c|256]=h+15<<10|32768,s[c]=13,s[c|256]=13):h<128?(n[c]=31744,n[c|256]=64512,s[c]=24,s[c|256]=24):(n[c]=31744,n[c|256]=64512,s[c]=13,s[c|256]=13)}let r=new Uint32Array(2048),o=new Uint32Array(64),l=new Uint32Array(64);for(let c=1;c<1024;++c){let h=c<<13,u=0;for(;!(h&8388608);)h<<=1,u-=8388608;h&=-8388609,u+=947912704,r[c]=h|u}for(let c=1024;c<2048;++c)r[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)o[c]=c<<23;o[31]=1199570944,o[32]=2147483648;for(let c=33;c<63;++c)o[c]=2147483648+(c-32<<23);o[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(l[c]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:s,mantissaTable:r,exponentTable:o,offsetTable:l}}function vu(i){Math.abs(i)>65504&&console.warn("THREE.DataUtils.toHalfFloat(): Value out of range."),i=Ce(i,-65504,65504),Cn.floatView[0]=i;let t=Cn.uint32View[0],e=t>>23&511;return Cn.baseTable[e]+((t&8388607)>>Cn.shiftTable[e])}function _u(i){let t=i>>10;return Cn.uint32View[0]=Cn.mantissaTable[Cn.offsetTable[t]+(i&1023)]+Cn.exponentTable[t],Cn.floatView[0]}var Ja={toHalfFloat:vu,fromHalfFloat:_u},Me=new F,Ys=new kt,Pe=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=aa,this.updateRanges=[],this.gpuType=Ze,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ys.fromBufferAttribute(this,e),Ys.applyMatrix3(t),this.setXY(e,Ys.x,Ys.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.applyMatrix3(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.applyMatrix4(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.applyNormalMatrix(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Me.fromBufferAttribute(this,e),Me.transformDirection(t),this.setXYZ(e,Me.x,Me.y,Me.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=hn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=fe(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=hn(e,this.array)),e}setX(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=hn(e,this.array)),e}setY(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=hn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=hn(e,this.array)),e}setW(t,e){return this.normalized&&(e=fe(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array),r=fe(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==aa&&(t.usage=this.usage),t}};var Sr=class extends Pe{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var br=class extends Pe{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ye=class extends Pe{constructor(t,e,n){super(new Float32Array(t),e,n)}},xu=0,Qe=new ve,co=new Se,Ci=new F,qe=new ui,ls=new ui,Ae=new F,Be=class i extends Jn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:xu++}),this.uuid=Pn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Pc(t)?br:Sr)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Kt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Qe.makeRotationFromQuaternion(t),this.applyMatrix4(Qe),this}rotateX(t){return Qe.makeRotationX(t),this.applyMatrix4(Qe),this}rotateY(t){return Qe.makeRotationY(t),this.applyMatrix4(Qe),this}rotateZ(t){return Qe.makeRotationZ(t),this.applyMatrix4(Qe),this}translate(t,e,n){return Qe.makeTranslation(t,e,n),this.applyMatrix4(Qe),this}scale(t,e,n){return Qe.makeScale(t,e,n),this.applyMatrix4(Qe),this}lookAt(t){return co.lookAt(t),co.updateMatrix(),this.applyMatrix4(co.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ci).negate(),this.translate(Ci.x,Ci.y,Ci.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ye(n,3))}else{for(let n=0,s=e.count;n<s;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new ui);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new F(-1/0,-1/0,-1/0),new F(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];qe.setFromBufferAttribute(r),this.morphTargetsRelative?(Ae.addVectors(this.boundingBox.min,qe.min),this.boundingBox.expandByPoint(Ae),Ae.addVectors(this.boundingBox.max,qe.max),this.boundingBox.expandByPoint(Ae)):(this.boundingBox.expandByPoint(qe.min),this.boundingBox.expandByPoint(qe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new jn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new F,1/0);return}if(t){let n=this.boundingSphere.center;if(qe.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let l=e[r];ls.setFromBufferAttribute(l),this.morphTargetsRelative?(Ae.addVectors(qe.min,ls.min),qe.expandByPoint(Ae),Ae.addVectors(qe.max,ls.max),qe.expandByPoint(Ae)):(qe.expandByPoint(ls.min),qe.expandByPoint(ls.max))}qe.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)Ae.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ae));if(e)for(let r=0,o=e.length;r<o;r++){let l=e[r],c=this.morphTargetsRelative;for(let h=0,u=l.count;h<u;h++)Ae.fromBufferAttribute(l,h),c&&(Ci.fromBufferAttribute(t,h),Ae.add(Ci)),s=Math.max(s,n.distanceToSquared(Ae))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Pe(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),l=[],c=[];for(let O=0;O<n.count;O++)l[O]=new F,c[O]=new F;let h=new F,u=new F,f=new F,d=new kt,g=new kt,x=new kt,M=new F,v=new F;function p(O,T,b){h.fromBufferAttribute(n,O),u.fromBufferAttribute(n,T),f.fromBufferAttribute(n,b),d.fromBufferAttribute(r,O),g.fromBufferAttribute(r,T),x.fromBufferAttribute(r,b),u.sub(h),f.sub(h),g.sub(d),x.sub(d);let N=1/(g.x*x.y-x.x*g.y);isFinite(N)&&(M.copy(u).multiplyScalar(x.y).addScaledVector(f,-g.y).multiplyScalar(N),v.copy(f).multiplyScalar(g.x).addScaledVector(u,-x.x).multiplyScalar(N),l[O].add(M),l[T].add(M),l[b].add(M),c[O].add(v),c[T].add(v),c[b].add(v))}let R=this.groups;R.length===0&&(R=[{start:0,count:t.count}]);for(let O=0,T=R.length;O<T;++O){let b=R[O],N=b.start,Q=b.count;for(let Y=N,$=N+Q;Y<$;Y+=3)p(t.getX(Y+0),t.getX(Y+1),t.getX(Y+2))}let C=new F,E=new F,z=new F,P=new F;function U(O){z.fromBufferAttribute(s,O),P.copy(z);let T=l[O];C.copy(T),C.sub(z.multiplyScalar(z.dot(T))).normalize(),E.crossVectors(P,T);let N=E.dot(c[O])<0?-1:1;o.setXYZW(O,C.x,C.y,C.z,N)}for(let O=0,T=R.length;O<T;++O){let b=R[O],N=b.start,Q=b.count;for(let Y=N,$=N+Q;Y<$;Y+=3)U(t.getX(Y+0)),U(t.getX(Y+1)),U(t.getX(Y+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Pe(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,g=n.count;d<g;d++)n.setXYZ(d,0,0,0);let s=new F,r=new F,o=new F,l=new F,c=new F,h=new F,u=new F,f=new F;if(t)for(let d=0,g=t.count;d<g;d+=3){let x=t.getX(d+0),M=t.getX(d+1),v=t.getX(d+2);s.fromBufferAttribute(e,x),r.fromBufferAttribute(e,M),o.fromBufferAttribute(e,v),u.subVectors(o,r),f.subVectors(s,r),u.cross(f),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,M),h.fromBufferAttribute(n,v),l.add(u),c.add(u),h.add(u),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(M,c.x,c.y,c.z),n.setXYZ(v,h.x,h.y,h.z)}else for(let d=0,g=e.count;d<g;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),u.subVectors(o,r),f.subVectors(s,r),u.cross(f),n.setXYZ(d+0,u.x,u.y,u.z),n.setXYZ(d+1,u.x,u.y,u.z),n.setXYZ(d+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ae.fromBufferAttribute(t,e),Ae.normalize(),t.setXYZ(e,Ae.x,Ae.y,Ae.z)}toNonIndexed(){function t(l,c){let h=l.array,u=l.itemSize,f=l.normalized,d=new h.constructor(c.length*u),g=0,x=0;for(let M=0,v=c.length;M<v;M++){l.isInterleavedBufferAttribute?g=c[M]*l.data.stride+l.offset:g=c[M]*u;for(let p=0;p<u;p++)d[x++]=h[g++]}return new Pe(d,u,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let l in s){let c=s[l],h=t(c,n);e.setAttribute(l,h)}let r=this.morphAttributes;for(let l in r){let c=[],h=r[l];for(let u=0,f=h.length;u<f;u++){let d=h[u],g=t(d,n);c.push(g)}e.morphAttributes[l]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let l=0,c=o.length;l<c;l++){let h=o[l];e.addGroup(h.start,h.count,h.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let h in c)c[h]!==void 0&&(t[h]=c[h]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let h=n[c];t.data.attributes[c]=h.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let h=this.morphAttributes[c],u=[];for(let f=0,d=h.length;f<d;f++){let g=h[f];u.push(g.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let l=this.boundingSphere;return l!==null&&(t.data.boundingSphere={center:l.center.toArray(),radius:l.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let h in s){let u=s[h];this.setAttribute(h,u.clone(e))}let r=t.morphAttributes;for(let h in r){let u=[],f=r[h];for(let d=0,g=f.length;d<g;d++)u.push(f[d].clone(e));this.morphAttributes[h]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let h=0,u=o.length;h<u;h++){let f=o[h];this.addGroup(f.start,f.count,f.materialIndex)}let l=t.boundingBox;l!==null&&(this.boundingBox=l.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Nl=new ve,ii=new ys,Zs=new jn,Dl=new F,Ks=new F,$s=new F,Js=new F,ho=new F,Qs=new F,Ul=new F,js=new F,ie=class extends Se{constructor(t=new Be,e=new On){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let l=this.morphTargetInfluences;if(r&&l){Qs.set(0,0,0);for(let c=0,h=r.length;c<h;c++){let u=l[c],f=r[c];u!==0&&(ho.fromBufferAttribute(f,t),o?Qs.addScaledVector(ho,u):Qs.addScaledVector(ho.sub(e),u))}e.add(Qs)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Zs.copy(n.boundingSphere),Zs.applyMatrix4(r),ii.copy(t.ray).recast(t.near),!(Zs.containsPoint(ii.origin)===!1&&(ii.intersectSphere(Zs,Dl)===null||ii.origin.distanceToSquared(Dl)>(t.far-t.near)**2))&&(Nl.copy(r).invert(),ii.copy(t.ray).applyMatrix4(Nl),!(n.boundingBox!==null&&ii.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ii)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,l=r.index,c=r.attributes.position,h=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,d=r.groups,g=r.drawRange;if(l!==null)if(Array.isArray(o))for(let x=0,M=d.length;x<M;x++){let v=d[x],p=o[v.materialIndex],R=Math.max(v.start,g.start),C=Math.min(l.count,Math.min(v.start+v.count,g.start+g.count));for(let E=R,z=C;E<z;E+=3){let P=l.getX(E),U=l.getX(E+1),O=l.getX(E+2);s=tr(this,p,t,n,h,u,f,P,U,O),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=v.materialIndex,e.push(s))}}else{let x=Math.max(0,g.start),M=Math.min(l.count,g.start+g.count);for(let v=x,p=M;v<p;v+=3){let R=l.getX(v),C=l.getX(v+1),E=l.getX(v+2);s=tr(this,o,t,n,h,u,f,R,C,E),s&&(s.faceIndex=Math.floor(v/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let x=0,M=d.length;x<M;x++){let v=d[x],p=o[v.materialIndex],R=Math.max(v.start,g.start),C=Math.min(c.count,Math.min(v.start+v.count,g.start+g.count));for(let E=R,z=C;E<z;E+=3){let P=E,U=E+1,O=E+2;s=tr(this,p,t,n,h,u,f,P,U,O),s&&(s.faceIndex=Math.floor(E/3),s.face.materialIndex=v.materialIndex,e.push(s))}}else{let x=Math.max(0,g.start),M=Math.min(c.count,g.start+g.count);for(let v=x,p=M;v<p;v+=3){let R=v,C=v+1,E=v+2;s=tr(this,o,t,n,h,u,f,R,C,E),s&&(s.faceIndex=Math.floor(v/3),e.push(s))}}}};function yu(i,t,e,n,s,r,o,l){let c;if(t.side===Oe?c=n.intersectTriangle(o,r,s,!0,l):c=n.intersectTriangle(s,r,o,t.side===$n,l),c===null)return null;js.copy(l),js.applyMatrix4(i.matrixWorld);let h=e.ray.origin.distanceTo(js);return h<e.near||h>e.far?null:{distance:h,point:js.clone(),object:i}}function tr(i,t,e,n,s,r,o,l,c,h){i.getVertexPosition(l,Ks),i.getVertexPosition(c,$s),i.getVertexPosition(h,Js);let u=yu(i,t,e,n,Ks,$s,Js,Ul);if(u){let f=new F;qn.getBarycoord(Ul,Ks,$s,Js,f),s&&(u.uv=qn.getInterpolatedAttribute(s,l,c,h,f,new kt)),r&&(u.uv1=qn.getInterpolatedAttribute(r,l,c,h,f,new kt)),o&&(u.normal=qn.getInterpolatedAttribute(o,l,c,h,f,new F),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let d={a:l,b:c,c:h,normal:new F,materialIndex:0};qn.getNormal(Ks,$s,Js,d.normal),u.face=d,u.barycoord=f}return u}var fi=class i extends Be{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let l=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],h=[],u=[],f=[],d=0,g=0;x("z","y","x",-1,-1,n,e,t,o,r,0),x("z","y","x",1,-1,n,e,-t,o,r,1),x("x","z","y",1,1,t,n,e,s,o,2),x("x","z","y",1,-1,t,n,-e,s,o,3),x("x","y","z",1,-1,t,e,n,s,r,4),x("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new ye(h,3)),this.setAttribute("normal",new ye(u,3)),this.setAttribute("uv",new ye(f,2));function x(M,v,p,R,C,E,z,P,U,O,T){let b=E/U,N=z/O,Q=E/2,Y=z/2,$=P/2,ot=U+1,J=O+1,rt=0,V=0,gt=new F;for(let vt=0;vt<J;vt++){let It=vt*N-Y;for(let Nt=0;Nt<ot;Nt++){let Xt=Nt*b-Q;gt[M]=Xt*R,gt[v]=It*C,gt[p]=$,h.push(gt.x,gt.y,gt.z),gt[M]=0,gt[v]=0,gt[p]=P>0?1:-1,u.push(gt.x,gt.y,gt.z),f.push(Nt/U),f.push(1-vt/O),rt+=1}}for(let vt=0;vt<O;vt++)for(let It=0;It<U;It++){let Nt=d+It+ot*vt,Xt=d+It+ot*(vt+1),tt=d+(It+1)+ot*(vt+1),ht=d+(It+1)+ot*vt;c.push(Nt,Xt,ht),c.push(Xt,tt,ht),V+=6}l.addGroup(g,V,T),g+=V,d+=rt}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Yi(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Ge(i){let t={};for(let e=0;e<i.length;e++){let n=Yi(i[e]);for(let s in n)t[s]=n[s]}return t}function Mu(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Dc(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}var Su={clone:Yi,merge:Ge},bu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,wu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ke=class extends Ln{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=bu,this.fragmentShader=wu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Yi(t.uniforms),this.uniformsGroups=Mu(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},wr=class extends Se{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ve,this.projectionMatrix=new ve,this.projectionMatrixInverse=new ve,this.coordinateSystem=In}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Xn=new F,Ll=new kt,Ol=new kt,Re=class extends wr{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=qi*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(ms*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return qi*2*Math.atan(Math.tan(ms*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Xn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Xn.x,Xn.y).multiplyScalar(-t/Xn.z),Xn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Xn.x,Xn.y).multiplyScalar(-t/Xn.z)}getViewSize(t,e){return this.getViewBounds(t,Ll,Ol),e.subVectors(Ol,Ll)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(ms*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,h=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/h,s*=o.width/c,n*=o.height/h}let l=this.filmOffset;l!==0&&(r+=t*l/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Ri=-90,Ii=1,ua=class extends Se{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Re(Ri,Ii,t,e);s.layers=this.layers,this.add(s);let r=new Re(Ri,Ii,t,e);r.layers=this.layers,this.add(r);let o=new Re(Ri,Ii,t,e);o.layers=this.layers,this.add(o);let l=new Re(Ri,Ii,t,e);l.layers=this.layers,this.add(l);let c=new Re(Ri,Ii,t,e);c.layers=this.layers,this.add(c);let h=new Re(Ri,Ii,t,e);h.layers=this.layers,this.add(h)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,l,c]=e;for(let h of e)this.remove(h);if(t===In)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),l.up.set(0,1,0),l.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===_r)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),l.up.set(0,-1,0),l.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let h of e)this.add(h),h.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,l,c,h,u]=this.children,f=t.getRenderTarget(),d=t.getActiveCubeFace(),g=t.getActiveMipmapLevel(),x=t.xr.enabled;t.xr.enabled=!1;let M=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,l),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,h),n.texture.generateMipmaps=M,t.setRenderTarget(n,5,s),t.render(e,u),t.setRenderTarget(f,d,g),t.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},Er=class extends Fe{constructor(t,e,n,s,r,o,l,c,h,u){t=t!==void 0?t:[],e=e!==void 0?e:Hi,super(t,e,n,s,r,o,l,c,h,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},fa=class extends Un{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Er(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Ie}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new fi(5,5,5),r=new ke({name:"CubemapFromEquirect",uniforms:Yi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Oe,blending:Zn});r.uniforms.tEquirect.value=e;let o=new ie(s,r),l=e.minFilter;return e.minFilter===Yn&&(e.minFilter=Ie),new ua(1,10,this).update(t,o),e.minFilter=l,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},uo=new F,Eu=new F,Tu=new Kt,cn=class{constructor(t=new F(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=uo.subVectors(n,e).cross(Eu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(uo),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Tu.getNormalMatrix(t),s=this.coplanarPoint(uo).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},si=new jn,er=new F,Ss=class{constructor(t=new cn,e=new cn,n=new cn,s=new cn,r=new cn,o=new cn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let l=this.planes;return l[0].copy(t),l[1].copy(e),l[2].copy(n),l[3].copy(s),l[4].copy(r),l[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=In){let n=this.planes,s=t.elements,r=s[0],o=s[1],l=s[2],c=s[3],h=s[4],u=s[5],f=s[6],d=s[7],g=s[8],x=s[9],M=s[10],v=s[11],p=s[12],R=s[13],C=s[14],E=s[15];if(n[0].setComponents(c-r,d-h,v-g,E-p).normalize(),n[1].setComponents(c+r,d+h,v+g,E+p).normalize(),n[2].setComponents(c+o,d+u,v+x,E+R).normalize(),n[3].setComponents(c-o,d-u,v-x,E-R).normalize(),n[4].setComponents(c-l,d-f,v-M,E-C).normalize(),e===In)n[5].setComponents(c+l,d+f,v+M,E+C).normalize();else if(e===_r)n[5].setComponents(l,f,M,C).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),si.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),si.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(si)}intersectsSprite(t){return si.center.set(0,0,0),si.radius=.7071067811865476,si.applyMatrix4(t.matrixWorld),this.intersectsSphere(si)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(er.x=s.normal.x>0?t.max.x:t.min.x,er.y=s.normal.y>0?t.max.y:t.min.y,er.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(er)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Uc(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Au(i){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,f=h.byteLength,d=i.createBuffer();i.bindBuffer(c,d),i.bufferData(c,h,u),l.onUploadCallback();let g;if(h instanceof Float32Array)g=i.FLOAT;else if(h instanceof Uint16Array)l.isFloat16BufferAttribute?g=i.HALF_FLOAT:g=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)g=i.SHORT;else if(h instanceof Uint32Array)g=i.UNSIGNED_INT;else if(h instanceof Int32Array)g=i.INT;else if(h instanceof Int8Array)g=i.BYTE;else if(h instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:g,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:f}}function n(l,c,h){let u=c.array,f=c.updateRanges;if(i.bindBuffer(h,l),f.length===0)i.bufferSubData(h,0,u);else{f.sort((g,x)=>g.start-x.start);let d=0;for(let g=1;g<f.length;g++){let x=f[d],M=f[g];M.start<=x.start+x.count+1?x.count=Math.max(x.count,M.start+M.count-x.start):(++d,f[d]=M)}f.length=d+1;for(let g=0,x=f.length;g<x;g++){let M=f[g];i.bufferSubData(h,M.start*u.BYTES_PER_ELEMENT,u,M.start,M.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function r(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:s,remove:r,update:o}}var vn=class i extends Be{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,l=Math.floor(n),c=Math.floor(s),h=l+1,u=c+1,f=t/l,d=e/c,g=[],x=[],M=[],v=[];for(let p=0;p<u;p++){let R=p*d-o;for(let C=0;C<h;C++){let E=C*f-r;x.push(E,-R,0),M.push(0,0,1),v.push(C/l),v.push(1-p/c)}}for(let p=0;p<c;p++)for(let R=0;R<l;R++){let C=R+h*p,E=R+h*(p+1),z=R+1+h*(p+1),P=R+1+h*p;g.push(C,E,P),g.push(E,z,P)}this.setIndex(g),this.setAttribute("position",new ye(x,3)),this.setAttribute("normal",new ye(M,3)),this.setAttribute("uv",new ye(v,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Cu=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ru=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Iu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Pu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Nu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Du=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Uu=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Lu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ou=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Fu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Bu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,zu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Gu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,ku=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Hu=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Vu=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Wu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Xu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,qu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Yu=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Zu=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Ku=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,$u=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,Ju=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Qu=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,ju=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,tf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,ef=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,nf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,sf=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,rf="gl_FragColor = linearToOutputTexel( gl_FragColor );",of=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,af=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,lf=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,cf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,hf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,uf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,ff=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,df=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,pf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,mf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gf=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,vf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,_f=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,xf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,yf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Mf=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Sf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,bf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ef=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Tf=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Af=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Cf=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Rf=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,If=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Pf=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Nf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Df=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Uf=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Lf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Of=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ff=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Bf=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Gf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,kf=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Hf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Vf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Wf=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Xf=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qf=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Yf=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Zf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Kf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,$f=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Jf=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Qf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,jf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,td=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,ed=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,nd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,id=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,sd=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,rd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,od=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ad=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,ld=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,cd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,ud=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,fd=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,dd=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,pd=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,md=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,gd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,vd=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,_d=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,xd=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,yd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Md=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Sd=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,bd=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,wd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Ed=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Td=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Ad=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Cd=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Rd=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Id=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Pd=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Nd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Dd=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ud=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Ld=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Od=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Fd=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Bd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,zd=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gd=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,kd=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Hd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Vd=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Wd=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Xd=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qd=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Yd=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Zd=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Kd=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,$d=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Jd=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Qd=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,jd=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,tp=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ep=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,np=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,ip=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sp=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,rp=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,op=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ap=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,$t={alphahash_fragment:Cu,alphahash_pars_fragment:Ru,alphamap_fragment:Iu,alphamap_pars_fragment:Pu,alphatest_fragment:Nu,alphatest_pars_fragment:Du,aomap_fragment:Uu,aomap_pars_fragment:Lu,batching_pars_vertex:Ou,batching_vertex:Fu,begin_vertex:Bu,beginnormal_vertex:zu,bsdfs:Gu,iridescence_fragment:ku,bumpmap_pars_fragment:Hu,clipping_planes_fragment:Vu,clipping_planes_pars_fragment:Wu,clipping_planes_pars_vertex:Xu,clipping_planes_vertex:qu,color_fragment:Yu,color_pars_fragment:Zu,color_pars_vertex:Ku,color_vertex:$u,common:Ju,cube_uv_reflection_fragment:Qu,defaultnormal_vertex:ju,displacementmap_pars_vertex:tf,displacementmap_vertex:ef,emissivemap_fragment:nf,emissivemap_pars_fragment:sf,colorspace_fragment:rf,colorspace_pars_fragment:of,envmap_fragment:af,envmap_common_pars_fragment:lf,envmap_pars_fragment:cf,envmap_pars_vertex:hf,envmap_physical_pars_fragment:Mf,envmap_vertex:uf,fog_vertex:ff,fog_pars_vertex:df,fog_fragment:pf,fog_pars_fragment:mf,gradientmap_pars_fragment:gf,lightmap_pars_fragment:vf,lights_lambert_fragment:_f,lights_lambert_pars_fragment:xf,lights_pars_begin:yf,lights_toon_fragment:Sf,lights_toon_pars_fragment:bf,lights_phong_fragment:wf,lights_phong_pars_fragment:Ef,lights_physical_fragment:Tf,lights_physical_pars_fragment:Af,lights_fragment_begin:Cf,lights_fragment_maps:Rf,lights_fragment_end:If,logdepthbuf_fragment:Pf,logdepthbuf_pars_fragment:Nf,logdepthbuf_pars_vertex:Df,logdepthbuf_vertex:Uf,map_fragment:Lf,map_pars_fragment:Of,map_particle_fragment:Ff,map_particle_pars_fragment:Bf,metalnessmap_fragment:zf,metalnessmap_pars_fragment:Gf,morphinstance_vertex:kf,morphcolor_vertex:Hf,morphnormal_vertex:Vf,morphtarget_pars_vertex:Wf,morphtarget_vertex:Xf,normal_fragment_begin:qf,normal_fragment_maps:Yf,normal_pars_fragment:Zf,normal_pars_vertex:Kf,normal_vertex:$f,normalmap_pars_fragment:Jf,clearcoat_normal_fragment_begin:Qf,clearcoat_normal_fragment_maps:jf,clearcoat_pars_fragment:td,iridescence_pars_fragment:ed,opaque_fragment:nd,packing:id,premultiplied_alpha_fragment:sd,project_vertex:rd,dithering_fragment:od,dithering_pars_fragment:ad,roughnessmap_fragment:ld,roughnessmap_pars_fragment:cd,shadowmap_pars_fragment:hd,shadowmap_pars_vertex:ud,shadowmap_vertex:fd,shadowmask_pars_fragment:dd,skinbase_vertex:pd,skinning_pars_vertex:md,skinning_vertex:gd,skinnormal_vertex:vd,specularmap_fragment:_d,specularmap_pars_fragment:xd,tonemapping_fragment:yd,tonemapping_pars_fragment:Md,transmission_fragment:Sd,transmission_pars_fragment:bd,uv_pars_fragment:wd,uv_pars_vertex:Ed,uv_vertex:Td,worldpos_vertex:Ad,background_vert:Cd,background_frag:Rd,backgroundCube_vert:Id,backgroundCube_frag:Pd,cube_vert:Nd,cube_frag:Dd,depth_vert:Ud,depth_frag:Ld,distanceRGBA_vert:Od,distanceRGBA_frag:Fd,equirect_vert:Bd,equirect_frag:zd,linedashed_vert:Gd,linedashed_frag:kd,meshbasic_vert:Hd,meshbasic_frag:Vd,meshlambert_vert:Wd,meshlambert_frag:Xd,meshmatcap_vert:qd,meshmatcap_frag:Yd,meshnormal_vert:Zd,meshnormal_frag:Kd,meshphong_vert:$d,meshphong_frag:Jd,meshphysical_vert:Qd,meshphysical_frag:jd,meshtoon_vert:tp,meshtoon_frag:ep,points_vert:np,points_frag:ip,shadow_vert:sp,shadow_frag:rp,sprite_vert:op,sprite_frag:ap},At={common:{diffuse:{value:new Qt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Kt}},envmap:{envMap:{value:null},envMapRotation:{value:new Kt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Kt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Kt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Kt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Kt},normalScale:{value:new kt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Kt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Kt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Kt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Kt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Qt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Qt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0},uvTransform:{value:new Kt}},sprite:{diffuse:{value:new Qt(16777215)},opacity:{value:1},center:{value:new kt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Kt},alphaMap:{value:null},alphaMapTransform:{value:new Kt},alphaTest:{value:0}}},pn={basic:{uniforms:Ge([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.fog]),vertexShader:$t.meshbasic_vert,fragmentShader:$t.meshbasic_frag},lambert:{uniforms:Ge([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Qt(0)}}]),vertexShader:$t.meshlambert_vert,fragmentShader:$t.meshlambert_frag},phong:{uniforms:Ge([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Qt(0)},specular:{value:new Qt(1118481)},shininess:{value:30}}]),vertexShader:$t.meshphong_vert,fragmentShader:$t.meshphong_frag},standard:{uniforms:Ge([At.common,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.roughnessmap,At.metalnessmap,At.fog,At.lights,{emissive:{value:new Qt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag},toon:{uniforms:Ge([At.common,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.gradientmap,At.fog,At.lights,{emissive:{value:new Qt(0)}}]),vertexShader:$t.meshtoon_vert,fragmentShader:$t.meshtoon_frag},matcap:{uniforms:Ge([At.common,At.bumpmap,At.normalmap,At.displacementmap,At.fog,{matcap:{value:null}}]),vertexShader:$t.meshmatcap_vert,fragmentShader:$t.meshmatcap_frag},points:{uniforms:Ge([At.points,At.fog]),vertexShader:$t.points_vert,fragmentShader:$t.points_frag},dashed:{uniforms:Ge([At.common,At.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:$t.linedashed_vert,fragmentShader:$t.linedashed_frag},depth:{uniforms:Ge([At.common,At.displacementmap]),vertexShader:$t.depth_vert,fragmentShader:$t.depth_frag},normal:{uniforms:Ge([At.common,At.bumpmap,At.normalmap,At.displacementmap,{opacity:{value:1}}]),vertexShader:$t.meshnormal_vert,fragmentShader:$t.meshnormal_frag},sprite:{uniforms:Ge([At.sprite,At.fog]),vertexShader:$t.sprite_vert,fragmentShader:$t.sprite_frag},background:{uniforms:{uvTransform:{value:new Kt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:$t.background_vert,fragmentShader:$t.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Kt}},vertexShader:$t.backgroundCube_vert,fragmentShader:$t.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:$t.cube_vert,fragmentShader:$t.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:$t.equirect_vert,fragmentShader:$t.equirect_frag},distanceRGBA:{uniforms:Ge([At.common,At.displacementmap,{referencePosition:{value:new F},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:$t.distanceRGBA_vert,fragmentShader:$t.distanceRGBA_frag},shadow:{uniforms:Ge([At.lights,At.fog,{color:{value:new Qt(0)},opacity:{value:1}}]),vertexShader:$t.shadow_vert,fragmentShader:$t.shadow_frag}};pn.physical={uniforms:Ge([pn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Kt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Kt},clearcoatNormalScale:{value:new kt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Kt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Kt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Kt},sheen:{value:0},sheenColor:{value:new Qt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Kt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Kt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Kt},transmissionSamplerSize:{value:new kt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Kt},attenuationDistance:{value:0},attenuationColor:{value:new Qt(0)},specularColor:{value:new Qt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Kt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Kt},anisotropyVector:{value:new kt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Kt}}]),vertexShader:$t.meshphysical_vert,fragmentShader:$t.meshphysical_frag};var nr={r:0,b:0,g:0},ri=new gn,lp=new ve;function cp(i,t,e,n,s,r,o){let l=new Qt(0),c=r===!0?0:1,h,u,f=null,d=0,g=null;function x(R){let C=R.isScene===!0?R.background:null;return C&&C.isTexture&&(C=(R.backgroundBlurriness>0?e:t).get(C)),C}function M(R){let C=!1,E=x(R);E===null?p(l,c):E&&E.isColor&&(p(E,1),C=!0);let z=i.xr.getEnvironmentBlendMode();z==="additive"?n.buffers.color.setClear(0,0,0,1,o):z==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||C)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(R,C){let E=x(C);E&&(E.isCubeTexture||E.mapping===Fr)?(u===void 0&&(u=new ie(new fi(1,1,1),new ke({name:"BackgroundCubeMaterial",uniforms:Yi(pn.backgroundCube.uniforms),vertexShader:pn.backgroundCube.vertexShader,fragmentShader:pn.backgroundCube.fragmentShader,side:Oe,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(z,P,U){this.matrixWorld.copyPosition(U.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),ri.copy(C.backgroundRotation),ri.x*=-1,ri.y*=-1,ri.z*=-1,E.isCubeTexture&&E.isRenderTargetTexture===!1&&(ri.y*=-1,ri.z*=-1),u.material.uniforms.envMap.value=E,u.material.uniforms.flipEnvMap.value=E.isCubeTexture&&E.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=C.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(lp.makeRotationFromEuler(ri)),u.material.toneMapped=oe.getTransfer(E.colorSpace)!==de,(f!==E||d!==E.version||g!==i.toneMapping)&&(u.material.needsUpdate=!0,f=E,d=E.version,g=i.toneMapping),u.layers.enableAll(),R.unshift(u,u.geometry,u.material,0,0,null)):E&&E.isTexture&&(h===void 0&&(h=new ie(new vn(2,2),new ke({name:"BackgroundMaterial",uniforms:Yi(pn.background.uniforms),vertexShader:pn.background.vertexShader,fragmentShader:pn.background.fragmentShader,side:$n,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),Object.defineProperty(h.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(h)),h.material.uniforms.t2D.value=E,h.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,h.material.toneMapped=oe.getTransfer(E.colorSpace)!==de,E.matrixAutoUpdate===!0&&E.updateMatrix(),h.material.uniforms.uvTransform.value.copy(E.matrix),(f!==E||d!==E.version||g!==i.toneMapping)&&(h.material.needsUpdate=!0,f=E,d=E.version,g=i.toneMapping),h.layers.enableAll(),R.unshift(h,h.geometry,h.material,0,0,null))}function p(R,C){R.getRGB(nr,Dc(i)),n.buffers.color.setClear(nr.r,nr.g,nr.b,C,o)}return{getClearColor:function(){return l},setClearColor:function(R,C=1){l.set(R),c=C,p(l,c)},getClearAlpha:function(){return c},setClearAlpha:function(R){c=R,p(l,c)},render:M,addToRenderList:v}}function hp(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,o=!1;function l(b,N,Q,Y,$){let ot=!1,J=f(Y,Q,N);r!==J&&(r=J,h(r.object)),ot=g(b,Y,Q,$),ot&&x(b,Y,Q,$),$!==null&&t.update($,i.ELEMENT_ARRAY_BUFFER),(ot||o)&&(o=!1,E(b,N,Q,Y),$!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get($).buffer))}function c(){return i.createVertexArray()}function h(b){return i.bindVertexArray(b)}function u(b){return i.deleteVertexArray(b)}function f(b,N,Q){let Y=Q.wireframe===!0,$=n[b.id];$===void 0&&($={},n[b.id]=$);let ot=$[N.id];ot===void 0&&(ot={},$[N.id]=ot);let J=ot[Y];return J===void 0&&(J=d(c()),ot[Y]=J),J}function d(b){let N=[],Q=[],Y=[];for(let $=0;$<e;$++)N[$]=0,Q[$]=0,Y[$]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:Q,attributeDivisors:Y,object:b,attributes:{},index:null}}function g(b,N,Q,Y){let $=r.attributes,ot=N.attributes,J=0,rt=Q.getAttributes();for(let V in rt)if(rt[V].location>=0){let vt=$[V],It=ot[V];if(It===void 0&&(V==="instanceMatrix"&&b.instanceMatrix&&(It=b.instanceMatrix),V==="instanceColor"&&b.instanceColor&&(It=b.instanceColor)),vt===void 0||vt.attribute!==It||It&&vt.data!==It.data)return!0;J++}return r.attributesNum!==J||r.index!==Y}function x(b,N,Q,Y){let $={},ot=N.attributes,J=0,rt=Q.getAttributes();for(let V in rt)if(rt[V].location>=0){let vt=ot[V];vt===void 0&&(V==="instanceMatrix"&&b.instanceMatrix&&(vt=b.instanceMatrix),V==="instanceColor"&&b.instanceColor&&(vt=b.instanceColor));let It={};It.attribute=vt,vt&&vt.data&&(It.data=vt.data),$[V]=It,J++}r.attributes=$,r.attributesNum=J,r.index=Y}function M(){let b=r.newAttributes;for(let N=0,Q=b.length;N<Q;N++)b[N]=0}function v(b){p(b,0)}function p(b,N){let Q=r.newAttributes,Y=r.enabledAttributes,$=r.attributeDivisors;Q[b]=1,Y[b]===0&&(i.enableVertexAttribArray(b),Y[b]=1),$[b]!==N&&(i.vertexAttribDivisor(b,N),$[b]=N)}function R(){let b=r.newAttributes,N=r.enabledAttributes;for(let Q=0,Y=N.length;Q<Y;Q++)N[Q]!==b[Q]&&(i.disableVertexAttribArray(Q),N[Q]=0)}function C(b,N,Q,Y,$,ot,J){J===!0?i.vertexAttribIPointer(b,N,Q,$,ot):i.vertexAttribPointer(b,N,Q,Y,$,ot)}function E(b,N,Q,Y){M();let $=Y.attributes,ot=Q.getAttributes(),J=N.defaultAttributeValues;for(let rt in ot){let V=ot[rt];if(V.location>=0){let gt=$[rt];if(gt===void 0&&(rt==="instanceMatrix"&&b.instanceMatrix&&(gt=b.instanceMatrix),rt==="instanceColor"&&b.instanceColor&&(gt=b.instanceColor)),gt!==void 0){let vt=gt.normalized,It=gt.itemSize,Nt=t.get(gt);if(Nt===void 0)continue;let Xt=Nt.buffer,tt=Nt.type,ht=Nt.bytesPerElement,ft=tt===i.INT||tt===i.UNSIGNED_INT||gt.gpuType===Wa;if(gt.isInterleavedBufferAttribute){let xt=gt.data,dt=xt.stride,yt=gt.offset;if(xt.isInstancedInterleavedBuffer){for(let Ot=0;Ot<V.locationSize;Ot++)p(V.location+Ot,xt.meshPerAttribute);b.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=xt.meshPerAttribute*xt.count)}else for(let Ot=0;Ot<V.locationSize;Ot++)v(V.location+Ot);i.bindBuffer(i.ARRAY_BUFFER,Xt);for(let Ot=0;Ot<V.locationSize;Ot++)C(V.location+Ot,It/V.locationSize,tt,vt,dt*ht,(yt+It/V.locationSize*Ot)*ht,ft)}else{if(gt.isInstancedBufferAttribute){for(let xt=0;xt<V.locationSize;xt++)p(V.location+xt,gt.meshPerAttribute);b.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=gt.meshPerAttribute*gt.count)}else for(let xt=0;xt<V.locationSize;xt++)v(V.location+xt);i.bindBuffer(i.ARRAY_BUFFER,Xt);for(let xt=0;xt<V.locationSize;xt++)C(V.location+xt,It/V.locationSize,tt,vt,It*ht,It/V.locationSize*xt*ht,ft)}}else if(J!==void 0){let vt=J[rt];if(vt!==void 0)switch(vt.length){case 2:i.vertexAttrib2fv(V.location,vt);break;case 3:i.vertexAttrib3fv(V.location,vt);break;case 4:i.vertexAttrib4fv(V.location,vt);break;default:i.vertexAttrib1fv(V.location,vt)}}}}R()}function z(){O();for(let b in n){let N=n[b];for(let Q in N){let Y=N[Q];for(let $ in Y)u(Y[$].object),delete Y[$];delete N[Q]}delete n[b]}}function P(b){if(n[b.id]===void 0)return;let N=n[b.id];for(let Q in N){let Y=N[Q];for(let $ in Y)u(Y[$].object),delete Y[$];delete N[Q]}delete n[b.id]}function U(b){for(let N in n){let Q=n[N];if(Q[b.id]===void 0)continue;let Y=Q[b.id];for(let $ in Y)u(Y[$].object),delete Y[$];delete Q[b.id]}}function O(){T(),o=!0,r!==s&&(r=s,h(r.object))}function T(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:l,reset:O,resetDefaultState:T,dispose:z,releaseStatesOfGeometry:P,releaseStatesOfProgram:U,initAttributes:M,enableAttribute:v,disableUnusedAttributes:R}}function up(i,t,e){let n;function s(h){n=h}function r(h,u){i.drawArrays(n,h,u),e.update(u,n,1)}function o(h,u,f){f!==0&&(i.drawArraysInstanced(n,h,u,f),e.update(u,n,f))}function l(h,u,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,h,0,u,0,f);let g=0;for(let x=0;x<f;x++)g+=u[x];e.update(g,n,1)}function c(h,u,f,d){if(f===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let x=0;x<h.length;x++)o(h[x],u[x],d[x]);else{g.multiDrawArraysInstancedWEBGL(n,h,0,u,0,d,0,f);let x=0;for(let M=0;M<f;M++)x+=u[M]*d[M];e.update(x,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=l,this.renderMultiDrawInstances=c}function fp(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let U=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(U.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(U){return!(U!==Ke&&n.convert(U)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function l(U){let O=U===xn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(U!==Dn&&n.convert(U)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&U!==Ze&&!O)}function c(U){if(U==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";U="mediump"}return U==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let h=e.precision!==void 0?e.precision:"highp",u=c(h);u!==h&&(console.warn("THREE.WebGLRenderer:",h,"not supported, using",u,"instead."),h=u);let f=e.logarithmicDepthBuffer===!0,d=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),g=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=i.getParameter(i.MAX_TEXTURE_SIZE),v=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),R=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),C=i.getParameter(i.MAX_VARYING_VECTORS),E=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),z=x>0,P=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:l,precision:h,logarithmicDepthBuffer:f,reverseDepthBuffer:d,maxTextures:g,maxVertexTextures:x,maxTextureSize:M,maxCubemapSize:v,maxAttributes:p,maxVertexUniforms:R,maxVaryings:C,maxFragmentUniforms:E,vertexTextures:z,maxSamples:P}}function dp(i){let t=this,e=null,n=0,s=!1,r=!1,o=new cn,l=new Kt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,d){let g=f.length!==0||d||n!==0||s;return s=d,n=f.length,g},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,d){e=u(f,d,0)},this.setState=function(f,d,g){let x=f.clippingPlanes,M=f.clipIntersection,v=f.clipShadows,p=i.get(f);if(!s||x===null||x.length===0||r&&!v)r?u(null):h();else{let R=r?0:n,C=R*4,E=p.clippingState||null;c.value=E,E=u(x,d,C,g);for(let z=0;z!==C;++z)E[z]=e[z];p.clippingState=E,this.numIntersection=M?this.numPlanes:0,this.numPlanes+=R}};function h(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(f,d,g,x){let M=f!==null?f.length:0,v=null;if(M!==0){if(v=c.value,x!==!0||v===null){let p=g+M*4,R=d.matrixWorldInverse;l.getNormalMatrix(R),(v===null||v.length<p)&&(v=new Float32Array(p));for(let C=0,E=g;C!==M;++C,E+=4)o.copy(f[C]).applyMatrix4(R,l),o.normal.toArray(v,E),v[E+3]=o.constant}c.value=v,c.needsUpdate=!0}return t.numPlanes=M,t.numIntersection=0,v}}function pp(i){let t=new WeakMap;function e(o,l){return l===_s?o.mapping=Hi:l===Po&&(o.mapping=Vi),o}function n(o){if(o&&o.isTexture){let l=o.mapping;if(l===_s||l===Po)if(t.has(o)){let c=t.get(o).texture;return e(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let h=new fa(c.height);return h.fromEquirectangularTexture(i,o),t.set(o,h),o.addEventListener("dispose",s),e(h.texture,o.mapping)}else return null}}return o}function s(o){let l=o.target;l.removeEventListener("dispose",s);let c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var Tr=class extends wr{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,l=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let h=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=h*this.view.offsetX,o=r+h*this.view.width,l-=u*this.view.offsetY,c=l-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,l,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Oi=4,Fl=[.125,.215,.35,.446,.526,.582],ci=20,fo=new Tr,Bl=new Qt,po=null,mo=0,go=0,vo=!1,ai=(1+Math.sqrt(5))/2,Pi=1/ai,zl=[new F(-ai,Pi,0),new F(ai,Pi,0),new F(-Pi,0,ai),new F(Pi,0,ai),new F(0,ai,-Pi),new F(0,ai,Pi),new F(-1,1,-1),new F(1,1,-1),new F(-1,1,1),new F(1,1,1)],Zi=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){po=this._renderer.getRenderTarget(),mo=this._renderer.getActiveCubeFace(),go=this._renderer.getActiveMipmapLevel(),vo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Hl(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=kl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(po,mo,go),this._renderer.xr.enabled=vo,t.scissorTest=!1,ir(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Hi||t.mapping===Vi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),po=this._renderer.getRenderTarget(),mo=this._renderer.getActiveCubeFace(),go=this._renderer.getActiveMipmapLevel(),vo=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Ie,minFilter:Ie,generateMipmaps:!1,type:xn,format:Ke,colorSpace:Fn,depthBuffer:!1},s=Gl(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Gl(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=mp(r)),this._blurMaterial=gp(r,t,e)}return s}_compileMaterial(t){let e=new ie(this._lodPlanes[0],t);this._renderer.compile(e,fo)}_sceneToCubeUV(t,e,n,s){let l=new Re(90,1,e,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(Bl),u.toneMapping=Kn,u.autoClear=!1;let g=new On({name:"PMREM.Background",side:Oe,depthWrite:!1,depthTest:!1}),x=new ie(new fi,g),M=!1,v=t.background;v?v.isColor&&(g.color.copy(v),t.background=null,M=!0):(g.color.copy(Bl),M=!0);for(let p=0;p<6;p++){let R=p%3;R===0?(l.up.set(0,c[p],0),l.lookAt(h[p],0,0)):R===1?(l.up.set(0,0,c[p]),l.lookAt(0,h[p],0)):(l.up.set(0,c[p],0),l.lookAt(0,0,h[p]));let C=this._cubeSize;ir(s,R*C,p>2?C:0,C,C),u.setRenderTarget(s),M&&u.render(x,l),u.render(t,l)}x.geometry.dispose(),x.material.dispose(),u.toneMapping=d,u.autoClear=f,t.background=v}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Hi||t.mapping===Vi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Hl()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=kl());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new ie(this._lodPlanes[0],r),l=r.uniforms;l.envMap.value=t;let c=this._cubeSize;ir(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,fo)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),l=zl[(s-r-1)%zl.length];this._blur(t,r-1,r,o,l)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,l){let c=this._renderer,h=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,f=new ie(this._lodPlanes[s],h),d=h.uniforms,g=this._sizeLods[n]-1,x=isFinite(r)?Math.PI/(2*g):2*Math.PI/(2*ci-1),M=r/x,v=isFinite(r)?1+Math.floor(u*M):ci;v>ci&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${v} samples when the maximum is set to ${ci}`);let p=[],R=0;for(let U=0;U<ci;++U){let O=U/M,T=Math.exp(-O*O/2);p.push(T),U===0?R+=T:U<v&&(R+=2*T)}for(let U=0;U<p.length;U++)p[U]=p[U]/R;d.envMap.value=t.texture,d.samples.value=v,d.weights.value=p,d.latitudinal.value=o==="latitudinal",l&&(d.poleAxis.value=l);let{_lodMax:C}=this;d.dTheta.value=x,d.mipInt.value=C-n;let E=this._sizeLods[s],z=3*E*(s>C-Oi?s-C+Oi:0),P=4*(this._cubeSize-E);ir(e,z,P,3*E,2*E),c.setRenderTarget(e),c.render(f,fo)}};function mp(i){let t=[],e=[],n=[],s=i,r=i-Oi+1+Fl.length;for(let o=0;o<r;o++){let l=Math.pow(2,s);e.push(l);let c=1/l;o>i-Oi?c=Fl[o-i+Oi-1]:o===0&&(c=0),n.push(c);let h=1/(l-2),u=-h,f=1+h,d=[u,u,f,u,f,f,u,u,f,f,u,f],g=6,x=6,M=3,v=2,p=1,R=new Float32Array(M*x*g),C=new Float32Array(v*x*g),E=new Float32Array(p*x*g);for(let P=0;P<g;P++){let U=P%3*2/3-1,O=P>2?0:-1,T=[U,O,0,U+2/3,O,0,U+2/3,O+1,0,U,O,0,U+2/3,O+1,0,U,O+1,0];R.set(T,M*x*P),C.set(d,v*x*P);let b=[P,P,P,P,P,P];E.set(b,p*x*P)}let z=new Be;z.setAttribute("position",new Pe(R,M)),z.setAttribute("uv",new Pe(C,v)),z.setAttribute("faceIndex",new Pe(E,p)),t.push(z),s>Oi&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Gl(i,t,e){let n=new Un(i,t,e);return n.texture.mapping=Fr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ir(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function gp(i,t,e){let n=new Float32Array(ci),s=new F(0,1,0);return new ke({name:"SphericalGaussianBlur",defines:{n:ci,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Qa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Zn,depthTest:!1,depthWrite:!1})}function kl(){return new ke({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Qa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Zn,depthTest:!1,depthWrite:!1})}function Hl(){return new ke({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Qa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Zn,depthTest:!1,depthWrite:!1})}function Qa(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function vp(i){let t=new WeakMap,e=null;function n(l){if(l&&l.isTexture){let c=l.mapping,h=c===_s||c===Po,u=c===Hi||c===Vi;if(h||u){let f=t.get(l),d=f!==void 0?f.texture.pmremVersion:0;if(l.isRenderTargetTexture&&l.pmremVersion!==d)return e===null&&(e=new Zi(i)),f=h?e.fromEquirectangular(l,f):e.fromCubemap(l,f),f.texture.pmremVersion=l.pmremVersion,t.set(l,f),f.texture;if(f!==void 0)return f.texture;{let g=l.image;return h&&g&&g.height>0||u&&g&&s(g)?(e===null&&(e=new Zi(i)),f=h?e.fromEquirectangular(l):e.fromCubemap(l),f.texture.pmremVersion=l.pmremVersion,t.set(l,f),l.addEventListener("dispose",r),f.texture):null}}}return l}function s(l){let c=0,h=6;for(let u=0;u<h;u++)l[u]!==void 0&&c++;return c===h}function r(l){let c=l.target;c.removeEventListener("dispose",r);let h=t.get(c);h!==void 0&&(t.delete(c),h.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function _p(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&ds("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function xp(i,t,e,n){let s={},r=new WeakMap;function o(f){let d=f.target;d.index!==null&&t.remove(d.index);for(let x in d.attributes)t.remove(d.attributes[x]);for(let x in d.morphAttributes){let M=d.morphAttributes[x];for(let v=0,p=M.length;v<p;v++)t.remove(M[v])}d.removeEventListener("dispose",o),delete s[d.id];let g=r.get(d);g&&(t.remove(g),r.delete(d)),n.releaseStatesOfGeometry(d),d.isInstancedBufferGeometry===!0&&delete d._maxInstanceCount,e.memory.geometries--}function l(f,d){return s[d.id]===!0||(d.addEventListener("dispose",o),s[d.id]=!0,e.memory.geometries++),d}function c(f){let d=f.attributes;for(let x in d)t.update(d[x],i.ARRAY_BUFFER);let g=f.morphAttributes;for(let x in g){let M=g[x];for(let v=0,p=M.length;v<p;v++)t.update(M[v],i.ARRAY_BUFFER)}}function h(f){let d=[],g=f.index,x=f.attributes.position,M=0;if(g!==null){let R=g.array;M=g.version;for(let C=0,E=R.length;C<E;C+=3){let z=R[C+0],P=R[C+1],U=R[C+2];d.push(z,P,P,U,U,z)}}else if(x!==void 0){let R=x.array;M=x.version;for(let C=0,E=R.length/3-1;C<E;C+=3){let z=C+0,P=C+1,U=C+2;d.push(z,P,P,U,U,z)}}else return;let v=new(Pc(d)?br:Sr)(d,1);v.version=M;let p=r.get(f);p&&t.remove(p),r.set(f,v)}function u(f){let d=r.get(f);if(d){let g=f.index;g!==null&&d.version<g.version&&h(f)}else h(f);return r.get(f)}return{get:l,update:c,getWireframeAttribute:u}}function yp(i,t,e){let n;function s(d){n=d}let r,o;function l(d){r=d.type,o=d.bytesPerElement}function c(d,g){i.drawElements(n,g,r,d*o),e.update(g,n,1)}function h(d,g,x){x!==0&&(i.drawElementsInstanced(n,g,r,d*o,x),e.update(g,n,x))}function u(d,g,x){if(x===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,g,0,r,d,0,x);let v=0;for(let p=0;p<x;p++)v+=g[p];e.update(v,n,1)}function f(d,g,x,M){if(x===0)return;let v=t.get("WEBGL_multi_draw");if(v===null)for(let p=0;p<d.length;p++)h(d[p]/o,g[p],M[p]);else{v.multiDrawElementsInstancedWEBGL(n,g,0,r,d,0,M,0,x);let p=0;for(let R=0;R<x;R++)p+=g[R]*M[R];e.update(p,n,1)}}this.setMode=s,this.setIndex=l,this.render=c,this.renderInstances=h,this.renderMultiDraw=u,this.renderMultiDrawInstances=f}function Mp(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,l){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=l*(r/3);break;case i.LINES:e.lines+=l*(r/2);break;case i.LINE_STRIP:e.lines+=l*(r-1);break;case i.LINE_LOOP:e.lines+=l*r;break;case i.POINTS:e.points+=l*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Sp(i,t,e){let n=new WeakMap,s=new pe;function r(o,l,c){let h=o.morphTargetInfluences,u=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,f=u!==void 0?u.length:0,d=n.get(l);if(d===void 0||d.count!==f){let T=function(){U.dispose(),n.delete(l),l.removeEventListener("dispose",T)};d!==void 0&&d.texture.dispose();let g=l.morphAttributes.position!==void 0,x=l.morphAttributes.normal!==void 0,M=l.morphAttributes.color!==void 0,v=l.morphAttributes.position||[],p=l.morphAttributes.normal||[],R=l.morphAttributes.color||[],C=0;g===!0&&(C=1),x===!0&&(C=2),M===!0&&(C=3);let E=l.attributes.position.count*C,z=1;E>t.maxTextureSize&&(z=Math.ceil(E/t.maxTextureSize),E=t.maxTextureSize);let P=new Float32Array(E*z*4*f),U=new Mr(P,E,z,f);U.type=Ze,U.needsUpdate=!0;let O=C*4;for(let b=0;b<f;b++){let N=v[b],Q=p[b],Y=R[b],$=E*z*4*b;for(let ot=0;ot<N.count;ot++){let J=ot*O;g===!0&&(s.fromBufferAttribute(N,ot),P[$+J+0]=s.x,P[$+J+1]=s.y,P[$+J+2]=s.z,P[$+J+3]=0),x===!0&&(s.fromBufferAttribute(Q,ot),P[$+J+4]=s.x,P[$+J+5]=s.y,P[$+J+6]=s.z,P[$+J+7]=0),M===!0&&(s.fromBufferAttribute(Y,ot),P[$+J+8]=s.x,P[$+J+9]=s.y,P[$+J+10]=s.z,P[$+J+11]=Y.itemSize===4?s.w:1)}}d={count:f,texture:U,size:new kt(E,z)},n.set(l,d),l.addEventListener("dispose",T)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let g=0;for(let M=0;M<h.length;M++)g+=h[M];let x=l.morphTargetsRelative?1:1-g;c.getUniforms().setValue(i,"morphTargetBaseInfluence",x),c.getUniforms().setValue(i,"morphTargetInfluences",h)}c.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function bp(i,t,e,n){let s=new WeakMap;function r(c){let h=n.render.frame,u=c.geometry,f=t.get(c,u);if(s.get(f)!==h&&(t.update(f),s.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==h&&(d.update(),s.set(d,h))}return f}function o(){s=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:r,dispose:o}}var Ar=class extends Fe{constructor(t,e,n,s,r,o,l,c,h,u=Bi){if(u!==Bi&&u!==Xi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===Bi&&(n=hi),n===void 0&&u===Xi&&(n=Wi),super(null,s,r,o,l,c,u,n,h),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=l!==void 0?l:$e,this.minFilter=c!==void 0?c:$e,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Lc=new Fe,Vl=new Ar(1,1),Oc=new Mr,Fc=new ha,Bc=new Er,Wl=[],Xl=[],ql=new Float32Array(16),Yl=new Float32Array(9),Zl=new Float32Array(4);function Qi(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Wl[s];if(r===void 0&&(r=new Float32Array(s),Wl[s]=r),t!==0){n.toArray(r,0);for(let o=1,l=0;o!==t;++o)l+=e,i[o].toArray(r,l)}return r}function be(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function we(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Gr(i,t){let e=Xl[t];e===void 0&&(e=new Int32Array(t),Xl[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function wp(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Ep(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(be(e,t))return;i.uniform2fv(this.addr,t),we(e,t)}}function Tp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(be(e,t))return;i.uniform3fv(this.addr,t),we(e,t)}}function Ap(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(be(e,t))return;i.uniform4fv(this.addr,t),we(e,t)}}function Cp(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(be(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),we(e,t)}else{if(be(e,n))return;Zl.set(n),i.uniformMatrix2fv(this.addr,!1,Zl),we(e,n)}}function Rp(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(be(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),we(e,t)}else{if(be(e,n))return;Yl.set(n),i.uniformMatrix3fv(this.addr,!1,Yl),we(e,n)}}function Ip(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(be(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),we(e,t)}else{if(be(e,n))return;ql.set(n),i.uniformMatrix4fv(this.addr,!1,ql),we(e,n)}}function Pp(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Np(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(be(e,t))return;i.uniform2iv(this.addr,t),we(e,t)}}function Dp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(be(e,t))return;i.uniform3iv(this.addr,t),we(e,t)}}function Up(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(be(e,t))return;i.uniform4iv(this.addr,t),we(e,t)}}function Lp(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Op(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(be(e,t))return;i.uniform2uiv(this.addr,t),we(e,t)}}function Fp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(be(e,t))return;i.uniform3uiv(this.addr,t),we(e,t)}}function Bp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(be(e,t))return;i.uniform4uiv(this.addr,t),we(e,t)}}function zp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Vl.compareFunction=Ic,r=Vl):r=Lc,e.setTexture2D(t||r,s)}function Gp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Fc,s)}function kp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Bc,s)}function Hp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Oc,s)}function Vp(i){switch(i){case 5126:return wp;case 35664:return Ep;case 35665:return Tp;case 35666:return Ap;case 35674:return Cp;case 35675:return Rp;case 35676:return Ip;case 5124:case 35670:return Pp;case 35667:case 35671:return Np;case 35668:case 35672:return Dp;case 35669:case 35673:return Up;case 5125:return Lp;case 36294:return Op;case 36295:return Fp;case 36296:return Bp;case 35678:case 36198:case 36298:case 36306:case 35682:return zp;case 35679:case 36299:case 36307:return Gp;case 35680:case 36300:case 36308:case 36293:return kp;case 36289:case 36303:case 36311:case 36292:return Hp}}function Wp(i,t){i.uniform1fv(this.addr,t)}function Xp(i,t){let e=Qi(t,this.size,2);i.uniform2fv(this.addr,e)}function qp(i,t){let e=Qi(t,this.size,3);i.uniform3fv(this.addr,e)}function Yp(i,t){let e=Qi(t,this.size,4);i.uniform4fv(this.addr,e)}function Zp(i,t){let e=Qi(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Kp(i,t){let e=Qi(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function $p(i,t){let e=Qi(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Jp(i,t){i.uniform1iv(this.addr,t)}function Qp(i,t){i.uniform2iv(this.addr,t)}function jp(i,t){i.uniform3iv(this.addr,t)}function tm(i,t){i.uniform4iv(this.addr,t)}function em(i,t){i.uniform1uiv(this.addr,t)}function nm(i,t){i.uniform2uiv(this.addr,t)}function im(i,t){i.uniform3uiv(this.addr,t)}function sm(i,t){i.uniform4uiv(this.addr,t)}function rm(i,t,e){let n=this.cache,s=t.length,r=Gr(e,s);be(n,r)||(i.uniform1iv(this.addr,r),we(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Lc,r[o])}function om(i,t,e){let n=this.cache,s=t.length,r=Gr(e,s);be(n,r)||(i.uniform1iv(this.addr,r),we(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Fc,r[o])}function am(i,t,e){let n=this.cache,s=t.length,r=Gr(e,s);be(n,r)||(i.uniform1iv(this.addr,r),we(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Bc,r[o])}function lm(i,t,e){let n=this.cache,s=t.length,r=Gr(e,s);be(n,r)||(i.uniform1iv(this.addr,r),we(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Oc,r[o])}function cm(i){switch(i){case 5126:return Wp;case 35664:return Xp;case 35665:return qp;case 35666:return Yp;case 35674:return Zp;case 35675:return Kp;case 35676:return $p;case 5124:case 35670:return Jp;case 35667:case 35671:return Qp;case 35668:case 35672:return jp;case 35669:case 35673:return tm;case 5125:return em;case 36294:return nm;case 36295:return im;case 36296:return sm;case 35678:case 36198:case 36298:case 36306:case 35682:return rm;case 35679:case 36299:case 36307:return om;case 35680:case 36300:case 36308:case 36293:return am;case 36289:case 36303:case 36311:case 36292:return lm}}var da=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Vp(e.type)}},pa=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=cm(e.type)}},ma=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let l=s[r];l.setValue(t,e[l.id],n)}}},_o=/(\w+)(\])?(\[|\.)?/g;function Kl(i,t){i.seq.push(t),i.map[t.id]=t}function hm(i,t,e){let n=i.name,s=n.length;for(_o.lastIndex=0;;){let r=_o.exec(n),o=_o.lastIndex,l=r[1],c=r[2]==="]",h=r[3];if(c&&(l=l|0),h===void 0||h==="["&&o+2===s){Kl(e,h===void 0?new da(l,i,t):new pa(l,i,t));break}else{let f=e.map[l];f===void 0&&(f=new ma(l),Kl(e,f)),e=f}}}var Gi=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);hm(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let l=e[r],c=n[l.id];c.needsUpdate!==!1&&l.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function $l(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var um=37297,fm=0;function dm(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let l=o+1;n.push(`${l===t?">":" "} ${l}: ${e[o]}`)}return n.join(`
`)}var Jl=new Kt;function pm(i){oe._getMatrix(Jl,oe.workingColorSpace,i);let t=`mat3( ${Jl.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(i)){case zr:return[t,"LinearTransferOETF"];case de:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Ql(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+dm(i.getShaderSource(t),o)}else return s}function mm(i,t){let e=pm(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function gm(i,t){let e;switch(t){case bh:e="Linear";break;case wh:e="Reinhard";break;case Eh:e="Cineon";break;case Th:e="ACESFilmic";break;case Ch:e="AgX";break;case Va:e="Neutral";break;case Ah:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var sr=new F;function vm(){oe.getLuminanceCoefficients(sr);let i=sr.x.toFixed(4),t=sr.y.toFixed(4),e=sr.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function _m(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ps).join(`
`)}function xm(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function ym(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,l=1;r.type===i.FLOAT_MAT2&&(l=2),r.type===i.FLOAT_MAT3&&(l=3),r.type===i.FLOAT_MAT4&&(l=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:l}}return e}function ps(i){return i!==""}function jl(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function tc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Mm=/^[ \t]*#include +<([\w\d./]+)>/gm;function ga(i){return i.replace(Mm,bm)}var Sm=new Map;function bm(i,t){let e=$t[t];if(e===void 0){let n=Sm.get(t);if(n!==void 0)e=$t[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return ga(e)}var wm=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ec(i){return i.replace(wm,Em)}function Em(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function nc(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Tm(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===vc?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===nh?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===An&&(t="SHADOWMAP_TYPE_VSM"),t}function Am(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Hi:case Vi:t="ENVMAP_TYPE_CUBE";break;case Fr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Cm(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Vi:t="ENVMAP_MODE_REFRACTION";break}return t}function Rm(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case _c:t="ENVMAP_BLENDING_MULTIPLY";break;case Mh:t="ENVMAP_BLENDING_MIX";break;case Sh:t="ENVMAP_BLENDING_ADD";break}return t}function Im(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function Pm(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,l=e.fragmentShader,c=Tm(e),h=Am(e),u=Cm(e),f=Rm(e),d=Im(e),g=_m(e),x=xm(r),M=s.createProgram(),v,p,R=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(ps).join(`
`),v.length>0&&(v+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x].filter(ps).join(`
`),p.length>0&&(p+=`
`)):(v=[nc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ps).join(`
`),p=[nc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,x,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMap?"#define "+f:"",d?"#define CUBEUV_TEXEL_WIDTH "+d.texelWidth:"",d?"#define CUBEUV_TEXEL_HEIGHT "+d.texelHeight:"",d?"#define CUBEUV_MAX_MIP "+d.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Kn?"#define TONE_MAPPING":"",e.toneMapping!==Kn?$t.tonemapping_pars_fragment:"",e.toneMapping!==Kn?gm("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",$t.colorspace_pars_fragment,mm("linearToOutputTexel",e.outputColorSpace),vm(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ps).join(`
`)),o=ga(o),o=jl(o,e),o=tc(o,e),l=ga(l),l=jl(l,e),l=tc(l,e),o=ec(o),l=ec(l),e.isRawShaderMaterial!==!0&&(R=`#version 300 es
`,v=[g,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,p=["#define varying in",e.glslVersion===ml?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===ml?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let C=R+v+o,E=R+p+l,z=$l(s,s.VERTEX_SHADER,C),P=$l(s,s.FRAGMENT_SHADER,E);s.attachShader(M,z),s.attachShader(M,P),e.index0AttributeName!==void 0?s.bindAttribLocation(M,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(M,0,"position"),s.linkProgram(M);function U(N){if(i.debug.checkShaderErrors){let Q=s.getProgramInfoLog(M).trim(),Y=s.getShaderInfoLog(z).trim(),$=s.getShaderInfoLog(P).trim(),ot=!0,J=!0;if(s.getProgramParameter(M,s.LINK_STATUS)===!1)if(ot=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,M,z,P);else{let rt=Ql(s,z,"vertex"),V=Ql(s,P,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(M,s.VALIDATE_STATUS)+`

Material Name: `+N.name+`
Material Type: `+N.type+`

Program Info Log: `+Q+`
`+rt+`
`+V)}else Q!==""?console.warn("THREE.WebGLProgram: Program Info Log:",Q):(Y===""||$==="")&&(J=!1);J&&(N.diagnostics={runnable:ot,programLog:Q,vertexShader:{log:Y,prefix:v},fragmentShader:{log:$,prefix:p}})}s.deleteShader(z),s.deleteShader(P),O=new Gi(s,M),T=ym(s,M)}let O;this.getUniforms=function(){return O===void 0&&U(this),O};let T;this.getAttributes=function(){return T===void 0&&U(this),T};let b=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return b===!1&&(b=s.getProgramParameter(M,um)),b},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(M),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=fm++,this.cacheKey=t,this.usedTimes=1,this.program=M,this.vertexShader=z,this.fragmentShader=P,this}var Nm=0,va=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new _a(t),e.set(t,n)),n}},_a=class{constructor(t){this.id=Nm++,this.code=t,this.usedTimes=0}};function Dm(i,t,e,n,s,r,o){let l=new Ms,c=new va,h=new Set,u=[],f=s.logarithmicDepthBuffer,d=s.vertexTextures,g=s.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function M(T){return h.add(T),T===0?"uv":`uv${T}`}function v(T,b,N,Q,Y){let $=Q.fog,ot=Y.geometry,J=T.isMeshStandardMaterial?Q.environment:null,rt=(T.isMeshStandardMaterial?e:t).get(T.envMap||J),V=rt&&rt.mapping===Fr?rt.image.height:null,gt=x[T.type];T.precision!==null&&(g=s.getMaxPrecision(T.precision),g!==T.precision&&console.warn("THREE.WebGLProgram.getParameters:",T.precision,"not supported, using",g,"instead."));let vt=ot.morphAttributes.position||ot.morphAttributes.normal||ot.morphAttributes.color,It=vt!==void 0?vt.length:0,Nt=0;ot.morphAttributes.position!==void 0&&(Nt=1),ot.morphAttributes.normal!==void 0&&(Nt=2),ot.morphAttributes.color!==void 0&&(Nt=3);let Xt,tt,ht,ft;if(gt){let Wt=pn[gt];Xt=Wt.vertexShader,tt=Wt.fragmentShader}else Xt=T.vertexShader,tt=T.fragmentShader,c.update(T),ht=c.getVertexShaderID(T),ft=c.getFragmentShaderID(T);let xt=i.getRenderTarget(),dt=i.state.buffers.depth.getReversed(),yt=Y.isInstancedMesh===!0,Ot=Y.isBatchedMesh===!0,qt=!!T.map,Ht=!!T.matcap,jt=!!rt,L=!!T.aoMap,xe=!!T.lightMap,Yt=!!T.bumpMap,Zt=!!T.normalMap,Dt=!!T.displacementMap,re=!!T.emissiveMap,Bt=!!T.metalnessMap,A=!!T.roughnessMap,y=T.anisotropy>0,k=T.clearcoat>0,it=T.dispersion>0,at=T.iridescence>0,nt=T.sheen>0,Ut=T.transmission>0,j=y&&!!T.anisotropyMap,lt=k&&!!T.clearcoatMap,Rt=k&&!!T.clearcoatNormalMap,st=k&&!!T.clearcoatRoughnessMap,pt=at&&!!T.iridescenceMap,Mt=at&&!!T.iridescenceThicknessMap,Ct=nt&&!!T.sheenColorMap,Tt=nt&&!!T.sheenRoughnessMap,Ft=!!T.specularMap,Pt=!!T.specularColorMap,zt=!!T.specularIntensityMap,D=Ut&&!!T.transmissionMap,H=Ut&&!!T.thicknessMap,q=!!T.gradientMap,et=!!T.alphaMap,wt=T.alphaTest>0,bt=!!T.alphaHash,Lt=!!T.extensions,ne=Kn;T.toneMapped&&(xt===null||xt.isXRRenderTarget===!0)&&(ne=i.toneMapping);let ce={shaderID:gt,shaderType:T.type,shaderName:T.name,vertexShader:Xt,fragmentShader:tt,defines:T.defines,customVertexShaderID:ht,customFragmentShaderID:ft,isRawShaderMaterial:T.isRawShaderMaterial===!0,glslVersion:T.glslVersion,precision:g,batching:Ot,batchingColor:Ot&&Y._colorsTexture!==null,instancing:yt,instancingColor:yt&&Y.instanceColor!==null,instancingMorph:yt&&Y.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:xt===null?i.outputColorSpace:xt.isXRRenderTarget===!0?xt.texture.colorSpace:Fn,alphaToCoverage:!!T.alphaToCoverage,map:qt,matcap:Ht,envMap:jt,envMapMode:jt&&rt.mapping,envMapCubeUVHeight:V,aoMap:L,lightMap:xe,bumpMap:Yt,normalMap:Zt,displacementMap:d&&Dt,emissiveMap:re,normalMapObjectSpace:Zt&&T.normalMapType===Nh,normalMapTangentSpace:Zt&&T.normalMapType===Rc,metalnessMap:Bt,roughnessMap:A,anisotropy:y,anisotropyMap:j,clearcoat:k,clearcoatMap:lt,clearcoatNormalMap:Rt,clearcoatRoughnessMap:st,dispersion:it,iridescence:at,iridescenceMap:pt,iridescenceThicknessMap:Mt,sheen:nt,sheenColorMap:Ct,sheenRoughnessMap:Tt,specularMap:Ft,specularColorMap:Pt,specularIntensityMap:zt,transmission:Ut,transmissionMap:D,thicknessMap:H,gradientMap:q,opaque:T.transparent===!1&&T.blending===Fi&&T.alphaToCoverage===!1,alphaMap:et,alphaTest:wt,alphaHash:bt,combine:T.combine,mapUv:qt&&M(T.map.channel),aoMapUv:L&&M(T.aoMap.channel),lightMapUv:xe&&M(T.lightMap.channel),bumpMapUv:Yt&&M(T.bumpMap.channel),normalMapUv:Zt&&M(T.normalMap.channel),displacementMapUv:Dt&&M(T.displacementMap.channel),emissiveMapUv:re&&M(T.emissiveMap.channel),metalnessMapUv:Bt&&M(T.metalnessMap.channel),roughnessMapUv:A&&M(T.roughnessMap.channel),anisotropyMapUv:j&&M(T.anisotropyMap.channel),clearcoatMapUv:lt&&M(T.clearcoatMap.channel),clearcoatNormalMapUv:Rt&&M(T.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:st&&M(T.clearcoatRoughnessMap.channel),iridescenceMapUv:pt&&M(T.iridescenceMap.channel),iridescenceThicknessMapUv:Mt&&M(T.iridescenceThicknessMap.channel),sheenColorMapUv:Ct&&M(T.sheenColorMap.channel),sheenRoughnessMapUv:Tt&&M(T.sheenRoughnessMap.channel),specularMapUv:Ft&&M(T.specularMap.channel),specularColorMapUv:Pt&&M(T.specularColorMap.channel),specularIntensityMapUv:zt&&M(T.specularIntensityMap.channel),transmissionMapUv:D&&M(T.transmissionMap.channel),thicknessMapUv:H&&M(T.thicknessMap.channel),alphaMapUv:et&&M(T.alphaMap.channel),vertexTangents:!!ot.attributes.tangent&&(Zt||y),vertexColors:T.vertexColors,vertexAlphas:T.vertexColors===!0&&!!ot.attributes.color&&ot.attributes.color.itemSize===4,pointsUvs:Y.isPoints===!0&&!!ot.attributes.uv&&(qt||et),fog:!!$,useFog:T.fog===!0,fogExp2:!!$&&$.isFogExp2,flatShading:T.flatShading===!0,sizeAttenuation:T.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:dt,skinning:Y.isSkinnedMesh===!0,morphTargets:ot.morphAttributes.position!==void 0,morphNormals:ot.morphAttributes.normal!==void 0,morphColors:ot.morphAttributes.color!==void 0,morphTargetsCount:It,morphTextureStride:Nt,numDirLights:b.directional.length,numPointLights:b.point.length,numSpotLights:b.spot.length,numSpotLightMaps:b.spotLightMap.length,numRectAreaLights:b.rectArea.length,numHemiLights:b.hemi.length,numDirLightShadows:b.directionalShadowMap.length,numPointLightShadows:b.pointShadowMap.length,numSpotLightShadows:b.spotShadowMap.length,numSpotLightShadowsWithMaps:b.numSpotLightShadowsWithMaps,numLightProbes:b.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:T.dithering,shadowMapEnabled:i.shadowMap.enabled&&N.length>0,shadowMapType:i.shadowMap.type,toneMapping:ne,decodeVideoTexture:qt&&T.map.isVideoTexture===!0&&oe.getTransfer(T.map.colorSpace)===de,decodeVideoTextureEmissive:re&&T.emissiveMap.isVideoTexture===!0&&oe.getTransfer(T.emissiveMap.colorSpace)===de,premultipliedAlpha:T.premultipliedAlpha,doubleSided:T.side===je,flipSided:T.side===Oe,useDepthPacking:T.depthPacking>=0,depthPacking:T.depthPacking||0,index0AttributeName:T.index0AttributeName,extensionClipCullDistance:Lt&&T.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Lt&&T.extensions.multiDraw===!0||Ot)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:T.customProgramCacheKey()};return ce.vertexUv1s=h.has(1),ce.vertexUv2s=h.has(2),ce.vertexUv3s=h.has(3),h.clear(),ce}function p(T){let b=[];if(T.shaderID?b.push(T.shaderID):(b.push(T.customVertexShaderID),b.push(T.customFragmentShaderID)),T.defines!==void 0)for(let N in T.defines)b.push(N),b.push(T.defines[N]);return T.isRawShaderMaterial===!1&&(R(b,T),C(b,T),b.push(i.outputColorSpace)),b.push(T.customProgramCacheKey),b.join()}function R(T,b){T.push(b.precision),T.push(b.outputColorSpace),T.push(b.envMapMode),T.push(b.envMapCubeUVHeight),T.push(b.mapUv),T.push(b.alphaMapUv),T.push(b.lightMapUv),T.push(b.aoMapUv),T.push(b.bumpMapUv),T.push(b.normalMapUv),T.push(b.displacementMapUv),T.push(b.emissiveMapUv),T.push(b.metalnessMapUv),T.push(b.roughnessMapUv),T.push(b.anisotropyMapUv),T.push(b.clearcoatMapUv),T.push(b.clearcoatNormalMapUv),T.push(b.clearcoatRoughnessMapUv),T.push(b.iridescenceMapUv),T.push(b.iridescenceThicknessMapUv),T.push(b.sheenColorMapUv),T.push(b.sheenRoughnessMapUv),T.push(b.specularMapUv),T.push(b.specularColorMapUv),T.push(b.specularIntensityMapUv),T.push(b.transmissionMapUv),T.push(b.thicknessMapUv),T.push(b.combine),T.push(b.fogExp2),T.push(b.sizeAttenuation),T.push(b.morphTargetsCount),T.push(b.morphAttributeCount),T.push(b.numDirLights),T.push(b.numPointLights),T.push(b.numSpotLights),T.push(b.numSpotLightMaps),T.push(b.numHemiLights),T.push(b.numRectAreaLights),T.push(b.numDirLightShadows),T.push(b.numPointLightShadows),T.push(b.numSpotLightShadows),T.push(b.numSpotLightShadowsWithMaps),T.push(b.numLightProbes),T.push(b.shadowMapType),T.push(b.toneMapping),T.push(b.numClippingPlanes),T.push(b.numClipIntersection),T.push(b.depthPacking)}function C(T,b){l.disableAll(),b.supportsVertexTextures&&l.enable(0),b.instancing&&l.enable(1),b.instancingColor&&l.enable(2),b.instancingMorph&&l.enable(3),b.matcap&&l.enable(4),b.envMap&&l.enable(5),b.normalMapObjectSpace&&l.enable(6),b.normalMapTangentSpace&&l.enable(7),b.clearcoat&&l.enable(8),b.iridescence&&l.enable(9),b.alphaTest&&l.enable(10),b.vertexColors&&l.enable(11),b.vertexAlphas&&l.enable(12),b.vertexUv1s&&l.enable(13),b.vertexUv2s&&l.enable(14),b.vertexUv3s&&l.enable(15),b.vertexTangents&&l.enable(16),b.anisotropy&&l.enable(17),b.alphaHash&&l.enable(18),b.batching&&l.enable(19),b.dispersion&&l.enable(20),b.batchingColor&&l.enable(21),T.push(l.mask),l.disableAll(),b.fog&&l.enable(0),b.useFog&&l.enable(1),b.flatShading&&l.enable(2),b.logarithmicDepthBuffer&&l.enable(3),b.reverseDepthBuffer&&l.enable(4),b.skinning&&l.enable(5),b.morphTargets&&l.enable(6),b.morphNormals&&l.enable(7),b.morphColors&&l.enable(8),b.premultipliedAlpha&&l.enable(9),b.shadowMapEnabled&&l.enable(10),b.doubleSided&&l.enable(11),b.flipSided&&l.enable(12),b.useDepthPacking&&l.enable(13),b.dithering&&l.enable(14),b.transmission&&l.enable(15),b.sheen&&l.enable(16),b.opaque&&l.enable(17),b.pointsUvs&&l.enable(18),b.decodeVideoTexture&&l.enable(19),b.decodeVideoTextureEmissive&&l.enable(20),b.alphaToCoverage&&l.enable(21),T.push(l.mask)}function E(T){let b=x[T.type],N;if(b){let Q=pn[b];N=Su.clone(Q.uniforms)}else N=T.uniforms;return N}function z(T,b){let N;for(let Q=0,Y=u.length;Q<Y;Q++){let $=u[Q];if($.cacheKey===b){N=$,++N.usedTimes;break}}return N===void 0&&(N=new Pm(i,b,T,r),u.push(N)),N}function P(T){if(--T.usedTimes===0){let b=u.indexOf(T);u[b]=u[u.length-1],u.pop(),T.destroy()}}function U(T){c.remove(T)}function O(){c.dispose()}return{getParameters:v,getProgramCacheKey:p,getUniforms:E,acquireProgram:z,releaseProgram:P,releaseShaderCache:U,programs:u,dispose:O}}function Um(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let l=i.get(o);return l===void 0&&(l={},i.set(o,l)),l}function n(o){i.delete(o)}function s(o,l,c){i.get(o)[l]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Lm(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function ic(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function sc(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(f,d,g,x,M,v){let p=i[t];return p===void 0?(p={id:f.id,object:f,geometry:d,material:g,groupOrder:x,renderOrder:f.renderOrder,z:M,group:v},i[t]=p):(p.id=f.id,p.object=f,p.geometry=d,p.material=g,p.groupOrder=x,p.renderOrder=f.renderOrder,p.z=M,p.group=v),t++,p}function l(f,d,g,x,M,v){let p=o(f,d,g,x,M,v);g.transmission>0?n.push(p):g.transparent===!0?s.push(p):e.push(p)}function c(f,d,g,x,M,v){let p=o(f,d,g,x,M,v);g.transmission>0?n.unshift(p):g.transparent===!0?s.unshift(p):e.unshift(p)}function h(f,d){e.length>1&&e.sort(f||Lm),n.length>1&&n.sort(d||ic),s.length>1&&s.sort(d||ic)}function u(){for(let f=t,d=i.length;f<d;f++){let g=i[f];if(g.id===null)break;g.id=null,g.object=null,g.geometry=null,g.material=null,g.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function Om(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new sc,i.set(n,[o])):s>=r.length?(o=new sc,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Fm(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new F,color:new Qt};break;case"SpotLight":e={position:new F,direction:new F,color:new Qt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new F,color:new Qt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new F,skyColor:new Qt,groundColor:new Qt};break;case"RectAreaLight":e={color:new Qt,position:new F,halfWidth:new F,halfHeight:new F};break}return i[t.id]=e,e}}}function Bm(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var zm=0;function Gm(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function km(i){let t=new Fm,e=Bm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)n.probe.push(new F);let s=new F,r=new ve,o=new ve;function l(h){let u=0,f=0,d=0;for(let T=0;T<9;T++)n.probe[T].set(0,0,0);let g=0,x=0,M=0,v=0,p=0,R=0,C=0,E=0,z=0,P=0,U=0;h.sort(Gm);for(let T=0,b=h.length;T<b;T++){let N=h[T],Q=N.color,Y=N.intensity,$=N.distance,ot=N.shadow&&N.shadow.map?N.shadow.map.texture:null;if(N.isAmbientLight)u+=Q.r*Y,f+=Q.g*Y,d+=Q.b*Y;else if(N.isLightProbe){for(let J=0;J<9;J++)n.probe[J].addScaledVector(N.sh.coefficients[J],Y);U++}else if(N.isDirectionalLight){let J=t.get(N);if(J.color.copy(N.color).multiplyScalar(N.intensity),N.castShadow){let rt=N.shadow,V=e.get(N);V.shadowIntensity=rt.intensity,V.shadowBias=rt.bias,V.shadowNormalBias=rt.normalBias,V.shadowRadius=rt.radius,V.shadowMapSize=rt.mapSize,n.directionalShadow[g]=V,n.directionalShadowMap[g]=ot,n.directionalShadowMatrix[g]=N.shadow.matrix,R++}n.directional[g]=J,g++}else if(N.isSpotLight){let J=t.get(N);J.position.setFromMatrixPosition(N.matrixWorld),J.color.copy(Q).multiplyScalar(Y),J.distance=$,J.coneCos=Math.cos(N.angle),J.penumbraCos=Math.cos(N.angle*(1-N.penumbra)),J.decay=N.decay,n.spot[M]=J;let rt=N.shadow;if(N.map&&(n.spotLightMap[z]=N.map,z++,rt.updateMatrices(N),N.castShadow&&P++),n.spotLightMatrix[M]=rt.matrix,N.castShadow){let V=e.get(N);V.shadowIntensity=rt.intensity,V.shadowBias=rt.bias,V.shadowNormalBias=rt.normalBias,V.shadowRadius=rt.radius,V.shadowMapSize=rt.mapSize,n.spotShadow[M]=V,n.spotShadowMap[M]=ot,E++}M++}else if(N.isRectAreaLight){let J=t.get(N);J.color.copy(Q).multiplyScalar(Y),J.halfWidth.set(N.width*.5,0,0),J.halfHeight.set(0,N.height*.5,0),n.rectArea[v]=J,v++}else if(N.isPointLight){let J=t.get(N);if(J.color.copy(N.color).multiplyScalar(N.intensity),J.distance=N.distance,J.decay=N.decay,N.castShadow){let rt=N.shadow,V=e.get(N);V.shadowIntensity=rt.intensity,V.shadowBias=rt.bias,V.shadowNormalBias=rt.normalBias,V.shadowRadius=rt.radius,V.shadowMapSize=rt.mapSize,V.shadowCameraNear=rt.camera.near,V.shadowCameraFar=rt.camera.far,n.pointShadow[x]=V,n.pointShadowMap[x]=ot,n.pointShadowMatrix[x]=N.shadow.matrix,C++}n.point[x]=J,x++}else if(N.isHemisphereLight){let J=t.get(N);J.skyColor.copy(N.color).multiplyScalar(Y),J.groundColor.copy(N.groundColor).multiplyScalar(Y),n.hemi[p]=J,p++}}v>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=At.LTC_FLOAT_1,n.rectAreaLTC2=At.LTC_FLOAT_2):(n.rectAreaLTC1=At.LTC_HALF_1,n.rectAreaLTC2=At.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=f,n.ambient[2]=d;let O=n.hash;(O.directionalLength!==g||O.pointLength!==x||O.spotLength!==M||O.rectAreaLength!==v||O.hemiLength!==p||O.numDirectionalShadows!==R||O.numPointShadows!==C||O.numSpotShadows!==E||O.numSpotMaps!==z||O.numLightProbes!==U)&&(n.directional.length=g,n.spot.length=M,n.rectArea.length=v,n.point.length=x,n.hemi.length=p,n.directionalShadow.length=R,n.directionalShadowMap.length=R,n.pointShadow.length=C,n.pointShadowMap.length=C,n.spotShadow.length=E,n.spotShadowMap.length=E,n.directionalShadowMatrix.length=R,n.pointShadowMatrix.length=C,n.spotLightMatrix.length=E+z-P,n.spotLightMap.length=z,n.numSpotLightShadowsWithMaps=P,n.numLightProbes=U,O.directionalLength=g,O.pointLength=x,O.spotLength=M,O.rectAreaLength=v,O.hemiLength=p,O.numDirectionalShadows=R,O.numPointShadows=C,O.numSpotShadows=E,O.numSpotMaps=z,O.numLightProbes=U,n.version=zm++)}function c(h,u){let f=0,d=0,g=0,x=0,M=0,v=u.matrixWorldInverse;for(let p=0,R=h.length;p<R;p++){let C=h[p];if(C.isDirectionalLight){let E=n.directional[f];E.direction.setFromMatrixPosition(C.matrixWorld),s.setFromMatrixPosition(C.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(v),f++}else if(C.isSpotLight){let E=n.spot[g];E.position.setFromMatrixPosition(C.matrixWorld),E.position.applyMatrix4(v),E.direction.setFromMatrixPosition(C.matrixWorld),s.setFromMatrixPosition(C.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(v),g++}else if(C.isRectAreaLight){let E=n.rectArea[x];E.position.setFromMatrixPosition(C.matrixWorld),E.position.applyMatrix4(v),o.identity(),r.copy(C.matrixWorld),r.premultiply(v),o.extractRotation(r),E.halfWidth.set(C.width*.5,0,0),E.halfHeight.set(0,C.height*.5,0),E.halfWidth.applyMatrix4(o),E.halfHeight.applyMatrix4(o),x++}else if(C.isPointLight){let E=n.point[d];E.position.setFromMatrixPosition(C.matrixWorld),E.position.applyMatrix4(v),d++}else if(C.isHemisphereLight){let E=n.hemi[M];E.direction.setFromMatrixPosition(C.matrixWorld),E.direction.transformDirection(v),M++}}}return{setup:l,setupView:c,state:n}}function rc(i){let t=new km(i),e=[],n=[];function s(u){h.camera=u,e.length=0,n.length=0}function r(u){e.push(u)}function o(u){n.push(u)}function l(){t.setup(e)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:h,setupLights:l,setupLightsView:c,pushLight:r,pushShadow:o}}function Hm(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),l;return o===void 0?(l=new rc(i),t.set(s,[l])):r>=o.length?(l=new rc(i),o.push(l)):l=o[r],l}function n(){t=new WeakMap}return{get:e,dispose:n}}var xa=class extends Ln{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Ih,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ya=class extends Ln{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Vm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Wm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Xm(i,t,e){let n=new Ss,s=new kt,r=new kt,o=new pe,l=new xa({depthPacking:Ph}),c=new ya,h={},u=e.maxTextureSize,f={[$n]:Oe,[Oe]:$n,[je]:je},d=new ke({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new kt},radius:{value:4}},vertexShader:Vm,fragmentShader:Wm}),g=d.clone();g.defines.HORIZONTAL_PASS=1;let x=new Be;x.setAttribute("position",new Pe(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let M=new ie(x,d),v=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=vc;let p=this.type;this.render=function(P,U,O){if(v.enabled===!1||v.autoUpdate===!1&&v.needsUpdate===!1||P.length===0)return;let T=i.getRenderTarget(),b=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),Q=i.state;Q.setBlending(Zn),Q.buffers.color.setClear(1,1,1,1),Q.buffers.depth.setTest(!0),Q.setScissorTest(!1);let Y=p!==An&&this.type===An,$=p===An&&this.type!==An;for(let ot=0,J=P.length;ot<J;ot++){let rt=P[ot],V=rt.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",rt,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let gt=V.getFrameExtents();if(s.multiply(gt),r.copy(V.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/gt.x),s.x=r.x*gt.x,V.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/gt.y),s.y=r.y*gt.y,V.mapSize.y=r.y)),V.map===null||Y===!0||$===!0){let It=this.type!==An?{minFilter:$e,magFilter:$e}:{};V.map!==null&&V.map.dispose(),V.map=new Un(s.x,s.y,It),V.map.texture.name=rt.name+".shadowMap",V.camera.updateProjectionMatrix()}i.setRenderTarget(V.map),i.clear();let vt=V.getViewportCount();for(let It=0;It<vt;It++){let Nt=V.getViewport(It);o.set(r.x*Nt.x,r.y*Nt.y,r.x*Nt.z,r.y*Nt.w),Q.viewport(o),V.updateMatrices(rt,It),n=V.getFrustum(),E(U,O,V.camera,rt,this.type)}V.isPointLightShadow!==!0&&this.type===An&&R(V,O),V.needsUpdate=!1}p=this.type,v.needsUpdate=!1,i.setRenderTarget(T,b,N)};function R(P,U){let O=t.update(M);d.defines.VSM_SAMPLES!==P.blurSamples&&(d.defines.VSM_SAMPLES=P.blurSamples,g.defines.VSM_SAMPLES=P.blurSamples,d.needsUpdate=!0,g.needsUpdate=!0),P.mapPass===null&&(P.mapPass=new Un(s.x,s.y)),d.uniforms.shadow_pass.value=P.map.texture,d.uniforms.resolution.value=P.mapSize,d.uniforms.radius.value=P.radius,i.setRenderTarget(P.mapPass),i.clear(),i.renderBufferDirect(U,null,O,d,M,null),g.uniforms.shadow_pass.value=P.mapPass.texture,g.uniforms.resolution.value=P.mapSize,g.uniforms.radius.value=P.radius,i.setRenderTarget(P.map),i.clear(),i.renderBufferDirect(U,null,O,g,M,null)}function C(P,U,O,T){let b=null,N=O.isPointLight===!0?P.customDistanceMaterial:P.customDepthMaterial;if(N!==void 0)b=N;else if(b=O.isPointLight===!0?c:l,i.localClippingEnabled&&U.clipShadows===!0&&Array.isArray(U.clippingPlanes)&&U.clippingPlanes.length!==0||U.displacementMap&&U.displacementScale!==0||U.alphaMap&&U.alphaTest>0||U.map&&U.alphaTest>0){let Q=b.uuid,Y=U.uuid,$=h[Q];$===void 0&&($={},h[Q]=$);let ot=$[Y];ot===void 0&&(ot=b.clone(),$[Y]=ot,U.addEventListener("dispose",z)),b=ot}if(b.visible=U.visible,b.wireframe=U.wireframe,T===An?b.side=U.shadowSide!==null?U.shadowSide:U.side:b.side=U.shadowSide!==null?U.shadowSide:f[U.side],b.alphaMap=U.alphaMap,b.alphaTest=U.alphaTest,b.map=U.map,b.clipShadows=U.clipShadows,b.clippingPlanes=U.clippingPlanes,b.clipIntersection=U.clipIntersection,b.displacementMap=U.displacementMap,b.displacementScale=U.displacementScale,b.displacementBias=U.displacementBias,b.wireframeLinewidth=U.wireframeLinewidth,b.linewidth=U.linewidth,O.isPointLight===!0&&b.isMeshDistanceMaterial===!0){let Q=i.properties.get(b);Q.light=O}return b}function E(P,U,O,T,b){if(P.visible===!1)return;if(P.layers.test(U.layers)&&(P.isMesh||P.isLine||P.isPoints)&&(P.castShadow||P.receiveShadow&&b===An)&&(!P.frustumCulled||n.intersectsObject(P))){P.modelViewMatrix.multiplyMatrices(O.matrixWorldInverse,P.matrixWorld);let Y=t.update(P),$=P.material;if(Array.isArray($)){let ot=Y.groups;for(let J=0,rt=ot.length;J<rt;J++){let V=ot[J],gt=$[V.materialIndex];if(gt&&gt.visible){let vt=C(P,gt,T,b);P.onBeforeShadow(i,P,U,O,Y,vt,V),i.renderBufferDirect(O,null,Y,vt,P,V),P.onAfterShadow(i,P,U,O,Y,vt,V)}}}else if($.visible){let ot=C(P,$,T,b);P.onBeforeShadow(i,P,U,O,Y,ot,null),i.renderBufferDirect(O,null,Y,ot,P,null),P.onAfterShadow(i,P,U,O,Y,ot,null)}}let Q=P.children;for(let Y=0,$=Q.length;Y<$;Y++)E(Q[Y],U,O,T,b)}function z(P){P.target.removeEventListener("dispose",z);for(let O in h){let T=h[O],b=P.target.uuid;b in T&&(T[b].dispose(),delete T[b])}}}var qm={[wo]:Eo,[To]:Ro,[Ao]:Io,[ki]:Co,[Eo]:wo,[Ro]:To,[Io]:Ao,[Co]:ki};function Ym(i,t){function e(){let D=!1,H=new pe,q=null,et=new pe(0,0,0,0);return{setMask:function(wt){q!==wt&&!D&&(i.colorMask(wt,wt,wt,wt),q=wt)},setLocked:function(wt){D=wt},setClear:function(wt,bt,Lt,ne,ce){ce===!0&&(wt*=ne,bt*=ne,Lt*=ne),H.set(wt,bt,Lt,ne),et.equals(H)===!1&&(i.clearColor(wt,bt,Lt,ne),et.copy(H))},reset:function(){D=!1,q=null,et.set(-1,0,0,0)}}}function n(){let D=!1,H=!1,q=null,et=null,wt=null;return{setReversed:function(bt){if(H!==bt){let Lt=t.get("EXT_clip_control");H?Lt.clipControlEXT(Lt.LOWER_LEFT_EXT,Lt.ZERO_TO_ONE_EXT):Lt.clipControlEXT(Lt.LOWER_LEFT_EXT,Lt.NEGATIVE_ONE_TO_ONE_EXT);let ne=wt;wt=null,this.setClear(ne)}H=bt},getReversed:function(){return H},setTest:function(bt){bt?xt(i.DEPTH_TEST):dt(i.DEPTH_TEST)},setMask:function(bt){q!==bt&&!D&&(i.depthMask(bt),q=bt)},setFunc:function(bt){if(H&&(bt=qm[bt]),et!==bt){switch(bt){case wo:i.depthFunc(i.NEVER);break;case Eo:i.depthFunc(i.ALWAYS);break;case To:i.depthFunc(i.LESS);break;case ki:i.depthFunc(i.LEQUAL);break;case Ao:i.depthFunc(i.EQUAL);break;case Co:i.depthFunc(i.GEQUAL);break;case Ro:i.depthFunc(i.GREATER);break;case Io:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}et=bt}},setLocked:function(bt){D=bt},setClear:function(bt){wt!==bt&&(H&&(bt=1-bt),i.clearDepth(bt),wt=bt)},reset:function(){D=!1,q=null,et=null,wt=null,H=!1}}}function s(){let D=!1,H=null,q=null,et=null,wt=null,bt=null,Lt=null,ne=null,ce=null;return{setTest:function(Wt){D||(Wt?xt(i.STENCIL_TEST):dt(i.STENCIL_TEST))},setMask:function(Wt){H!==Wt&&!D&&(i.stencilMask(Wt),H=Wt)},setFunc:function(Wt,ae,Ee){(q!==Wt||et!==ae||wt!==Ee)&&(i.stencilFunc(Wt,ae,Ee),q=Wt,et=ae,wt=Ee)},setOp:function(Wt,ae,Ee){(bt!==Wt||Lt!==ae||ne!==Ee)&&(i.stencilOp(Wt,ae,Ee),bt=Wt,Lt=ae,ne=Ee)},setLocked:function(Wt){D=Wt},setClear:function(Wt){ce!==Wt&&(i.clearStencil(Wt),ce=Wt)},reset:function(){D=!1,H=null,q=null,et=null,wt=null,bt=null,Lt=null,ne=null,ce=null}}}let r=new e,o=new n,l=new s,c=new WeakMap,h=new WeakMap,u={},f={},d=new WeakMap,g=[],x=null,M=!1,v=null,p=null,R=null,C=null,E=null,z=null,P=null,U=new Qt(0,0,0),O=0,T=!1,b=null,N=null,Q=null,Y=null,$=null,ot=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),J=!1,rt=0,V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?(rt=parseFloat(/^WebGL (\d)/.exec(V)[1]),J=rt>=1):V.indexOf("OpenGL ES")!==-1&&(rt=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),J=rt>=2);let gt=null,vt={},It=i.getParameter(i.SCISSOR_BOX),Nt=i.getParameter(i.VIEWPORT),Xt=new pe().fromArray(It),tt=new pe().fromArray(Nt);function ht(D,H,q,et){let wt=new Uint8Array(4),bt=i.createTexture();i.bindTexture(D,bt),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Lt=0;Lt<q;Lt++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(H,0,i.RGBA,1,1,et,0,i.RGBA,i.UNSIGNED_BYTE,wt):i.texImage2D(H+Lt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,wt);return bt}let ft={};ft[i.TEXTURE_2D]=ht(i.TEXTURE_2D,i.TEXTURE_2D,1),ft[i.TEXTURE_CUBE_MAP]=ht(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),ft[i.TEXTURE_2D_ARRAY]=ht(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),ft[i.TEXTURE_3D]=ht(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),l.setClear(0),xt(i.DEPTH_TEST),o.setFunc(ki),Yt(!1),Zt(ll),xt(i.CULL_FACE),L(Zn);function xt(D){u[D]!==!0&&(i.enable(D),u[D]=!0)}function dt(D){u[D]!==!1&&(i.disable(D),u[D]=!1)}function yt(D,H){return f[D]!==H?(i.bindFramebuffer(D,H),f[D]=H,D===i.DRAW_FRAMEBUFFER&&(f[i.FRAMEBUFFER]=H),D===i.FRAMEBUFFER&&(f[i.DRAW_FRAMEBUFFER]=H),!0):!1}function Ot(D,H){let q=g,et=!1;if(D){q=d.get(H),q===void 0&&(q=[],d.set(H,q));let wt=D.textures;if(q.length!==wt.length||q[0]!==i.COLOR_ATTACHMENT0){for(let bt=0,Lt=wt.length;bt<Lt;bt++)q[bt]=i.COLOR_ATTACHMENT0+bt;q.length=wt.length,et=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,et=!0);et&&i.drawBuffers(q)}function qt(D){return x!==D?(i.useProgram(D),x=D,!0):!1}let Ht={[li]:i.FUNC_ADD,[sh]:i.FUNC_SUBTRACT,[rh]:i.FUNC_REVERSE_SUBTRACT};Ht[oh]=i.MIN,Ht[ah]=i.MAX;let jt={[lh]:i.ZERO,[ch]:i.ONE,[hh]:i.SRC_COLOR,[So]:i.SRC_ALPHA,[gh]:i.SRC_ALPHA_SATURATE,[ph]:i.DST_COLOR,[fh]:i.DST_ALPHA,[uh]:i.ONE_MINUS_SRC_COLOR,[bo]:i.ONE_MINUS_SRC_ALPHA,[mh]:i.ONE_MINUS_DST_COLOR,[dh]:i.ONE_MINUS_DST_ALPHA,[vh]:i.CONSTANT_COLOR,[_h]:i.ONE_MINUS_CONSTANT_COLOR,[xh]:i.CONSTANT_ALPHA,[yh]:i.ONE_MINUS_CONSTANT_ALPHA};function L(D,H,q,et,wt,bt,Lt,ne,ce,Wt){if(D===Zn){M===!0&&(dt(i.BLEND),M=!1);return}if(M===!1&&(xt(i.BLEND),M=!0),D!==ih){if(D!==v||Wt!==T){if((p!==li||E!==li)&&(i.blendEquation(i.FUNC_ADD),p=li,E=li),Wt)switch(D){case Fi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case gr:i.blendFunc(i.ONE,i.ONE);break;case cl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case hl:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case Fi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case gr:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case cl:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case hl:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}R=null,C=null,z=null,P=null,U.set(0,0,0),O=0,v=D,T=Wt}return}wt=wt||H,bt=bt||q,Lt=Lt||et,(H!==p||wt!==E)&&(i.blendEquationSeparate(Ht[H],Ht[wt]),p=H,E=wt),(q!==R||et!==C||bt!==z||Lt!==P)&&(i.blendFuncSeparate(jt[q],jt[et],jt[bt],jt[Lt]),R=q,C=et,z=bt,P=Lt),(ne.equals(U)===!1||ce!==O)&&(i.blendColor(ne.r,ne.g,ne.b,ce),U.copy(ne),O=ce),v=D,T=!1}function xe(D,H){D.side===je?dt(i.CULL_FACE):xt(i.CULL_FACE);let q=D.side===Oe;H&&(q=!q),Yt(q),D.blending===Fi&&D.transparent===!1?L(Zn):L(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),o.setFunc(D.depthFunc),o.setTest(D.depthTest),o.setMask(D.depthWrite),r.setMask(D.colorWrite);let et=D.stencilWrite;l.setTest(et),et&&(l.setMask(D.stencilWriteMask),l.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),l.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),re(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?xt(i.SAMPLE_ALPHA_TO_COVERAGE):dt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Yt(D){b!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),b=D)}function Zt(D){D!==th?(xt(i.CULL_FACE),D!==N&&(D===ll?i.cullFace(i.BACK):D===eh?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):dt(i.CULL_FACE),N=D}function Dt(D){D!==Q&&(J&&i.lineWidth(D),Q=D)}function re(D,H,q){D?(xt(i.POLYGON_OFFSET_FILL),(Y!==H||$!==q)&&(i.polygonOffset(H,q),Y=H,$=q)):dt(i.POLYGON_OFFSET_FILL)}function Bt(D){D?xt(i.SCISSOR_TEST):dt(i.SCISSOR_TEST)}function A(D){D===void 0&&(D=i.TEXTURE0+ot-1),gt!==D&&(i.activeTexture(D),gt=D)}function y(D,H,q){q===void 0&&(gt===null?q=i.TEXTURE0+ot-1:q=gt);let et=vt[q];et===void 0&&(et={type:void 0,texture:void 0},vt[q]=et),(et.type!==D||et.texture!==H)&&(gt!==q&&(i.activeTexture(q),gt=q),i.bindTexture(D,H||ft[D]),et.type=D,et.texture=H)}function k(){let D=vt[gt];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function it(){try{i.compressedTexImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function at(){try{i.compressedTexImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function nt(){try{i.texSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ut(){try{i.texSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function j(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function lt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Rt(){try{i.texStorage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function st(){try{i.texStorage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function pt(){try{i.texImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Mt(){try{i.texImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Ct(D){Xt.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),Xt.copy(D))}function Tt(D){tt.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),tt.copy(D))}function Ft(D,H){let q=h.get(H);q===void 0&&(q=new WeakMap,h.set(H,q));let et=q.get(D);et===void 0&&(et=i.getUniformBlockIndex(H,D.name),q.set(D,et))}function Pt(D,H){let et=h.get(H).get(D);c.get(H)!==et&&(i.uniformBlockBinding(H,et,D.__bindingPointIndex),c.set(H,et))}function zt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),u={},gt=null,vt={},f={},d=new WeakMap,g=[],x=null,M=!1,v=null,p=null,R=null,C=null,E=null,z=null,P=null,U=new Qt(0,0,0),O=0,T=!1,b=null,N=null,Q=null,Y=null,$=null,Xt.set(0,0,i.canvas.width,i.canvas.height),tt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),l.reset()}return{buffers:{color:r,depth:o,stencil:l},enable:xt,disable:dt,bindFramebuffer:yt,drawBuffers:Ot,useProgram:qt,setBlending:L,setMaterial:xe,setFlipSided:Yt,setCullFace:Zt,setLineWidth:Dt,setPolygonOffset:re,setScissorTest:Bt,activeTexture:A,bindTexture:y,unbindTexture:k,compressedTexImage2D:it,compressedTexImage3D:at,texImage2D:pt,texImage3D:Mt,updateUBOMapping:Ft,uniformBlockBinding:Pt,texStorage2D:Rt,texStorage3D:st,texSubImage2D:nt,texSubImage3D:Ut,compressedTexSubImage2D:j,compressedTexSubImage3D:lt,scissor:Ct,viewport:Tt,reset:zt}}function oc(i,t,e,n){let s=Zm(n);switch(e){case bc:return i*t;case Ec:return i*t;case Tc:return i*t*2;case Br:return i*t/s.components*s.byteLength;case Ya:return i*t/s.components*s.byteLength;case Ac:return i*t*2/s.components*s.byteLength;case Za:return i*t*2/s.components*s.byteLength;case wc:return i*t*3/s.components*s.byteLength;case Ke:return i*t*4/s.components*s.byteLength;case Ka:return i*t*4/s.components*s.byteLength;case ur:case fr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case dr:case pr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Lo:case Fo:return Math.max(i,16)*Math.max(t,8)/4;case Uo:case Oo:return Math.max(i,8)*Math.max(t,8)/2;case Bo:case zo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Go:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ko:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ho:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Vo:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Wo:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Xo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case qo:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Yo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Zo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Ko:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case $o:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Jo:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Qo:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case jo:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case ta:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case mr:case ea:case na:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Cc:case ia:return Math.ceil(i/4)*Math.ceil(t/4)*8;case sa:case ra:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Zm(i){switch(i){case Dn:case yc:return{byteLength:1,components:1};case xs:case Mc:case xn:return{byteLength:2,components:1};case Xa:case qa:return{byteLength:2,components:4};case hi:case Wa:case Ze:return{byteLength:4,components:1};case Sc:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Km(i,t,e,n,s,r,o){let l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator=="undefined"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new kt,u=new WeakMap,f,d=new WeakMap,g=!1;try{g=typeof OffscreenCanvas!="undefined"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(A,y){return g?new OffscreenCanvas(A,y):xr("canvas")}function M(A,y,k){let it=1,at=Bt(A);if((at.width>k||at.height>k)&&(it=k/Math.max(at.width,at.height)),it<1)if(typeof HTMLImageElement!="undefined"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement!="undefined"&&A instanceof HTMLCanvasElement||typeof ImageBitmap!="undefined"&&A instanceof ImageBitmap||typeof VideoFrame!="undefined"&&A instanceof VideoFrame){let nt=Math.floor(it*at.width),Ut=Math.floor(it*at.height);f===void 0&&(f=x(nt,Ut));let j=y?x(nt,Ut):f;return j.width=nt,j.height=Ut,j.getContext("2d").drawImage(A,0,0,nt,Ut),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+at.width+"x"+at.height+") to ("+nt+"x"+Ut+")."),j}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+at.width+"x"+at.height+")."),A;return A}function v(A){return A.generateMipmaps}function p(A){i.generateMipmap(A)}function R(A){return A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:A.isWebGL3DRenderTarget?i.TEXTURE_3D:A.isWebGLArrayRenderTarget||A.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function C(A,y,k,it,at=!1){if(A!==null){if(i[A]!==void 0)return i[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let nt=y;if(y===i.RED&&(k===i.FLOAT&&(nt=i.R32F),k===i.HALF_FLOAT&&(nt=i.R16F),k===i.UNSIGNED_BYTE&&(nt=i.R8)),y===i.RED_INTEGER&&(k===i.UNSIGNED_BYTE&&(nt=i.R8UI),k===i.UNSIGNED_SHORT&&(nt=i.R16UI),k===i.UNSIGNED_INT&&(nt=i.R32UI),k===i.BYTE&&(nt=i.R8I),k===i.SHORT&&(nt=i.R16I),k===i.INT&&(nt=i.R32I)),y===i.RG&&(k===i.FLOAT&&(nt=i.RG32F),k===i.HALF_FLOAT&&(nt=i.RG16F),k===i.UNSIGNED_BYTE&&(nt=i.RG8)),y===i.RG_INTEGER&&(k===i.UNSIGNED_BYTE&&(nt=i.RG8UI),k===i.UNSIGNED_SHORT&&(nt=i.RG16UI),k===i.UNSIGNED_INT&&(nt=i.RG32UI),k===i.BYTE&&(nt=i.RG8I),k===i.SHORT&&(nt=i.RG16I),k===i.INT&&(nt=i.RG32I)),y===i.RGB_INTEGER&&(k===i.UNSIGNED_BYTE&&(nt=i.RGB8UI),k===i.UNSIGNED_SHORT&&(nt=i.RGB16UI),k===i.UNSIGNED_INT&&(nt=i.RGB32UI),k===i.BYTE&&(nt=i.RGB8I),k===i.SHORT&&(nt=i.RGB16I),k===i.INT&&(nt=i.RGB32I)),y===i.RGBA_INTEGER&&(k===i.UNSIGNED_BYTE&&(nt=i.RGBA8UI),k===i.UNSIGNED_SHORT&&(nt=i.RGBA16UI),k===i.UNSIGNED_INT&&(nt=i.RGBA32UI),k===i.BYTE&&(nt=i.RGBA8I),k===i.SHORT&&(nt=i.RGBA16I),k===i.INT&&(nt=i.RGBA32I)),y===i.RGB&&k===i.UNSIGNED_INT_5_9_9_9_REV&&(nt=i.RGB9_E5),y===i.RGBA){let Ut=at?zr:oe.getTransfer(it);k===i.FLOAT&&(nt=i.RGBA32F),k===i.HALF_FLOAT&&(nt=i.RGBA16F),k===i.UNSIGNED_BYTE&&(nt=Ut===de?i.SRGB8_ALPHA8:i.RGBA8),k===i.UNSIGNED_SHORT_4_4_4_4&&(nt=i.RGBA4),k===i.UNSIGNED_SHORT_5_5_5_1&&(nt=i.RGB5_A1)}return(nt===i.R16F||nt===i.R32F||nt===i.RG16F||nt===i.RG32F||nt===i.RGBA16F||nt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),nt}function E(A,y){let k;return A?y===null||y===hi||y===Wi?k=i.DEPTH24_STENCIL8:y===Ze?k=i.DEPTH32F_STENCIL8:y===xs&&(k=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):y===null||y===hi||y===Wi?k=i.DEPTH_COMPONENT24:y===Ze?k=i.DEPTH_COMPONENT32F:y===xs&&(k=i.DEPTH_COMPONENT16),k}function z(A,y){return v(A)===!0||A.isFramebufferTexture&&A.minFilter!==$e&&A.minFilter!==Ie?Math.log2(Math.max(y.width,y.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?y.mipmaps.length:1}function P(A){let y=A.target;y.removeEventListener("dispose",P),O(y),y.isVideoTexture&&u.delete(y)}function U(A){let y=A.target;y.removeEventListener("dispose",U),b(y)}function O(A){let y=n.get(A);if(y.__webglInit===void 0)return;let k=A.source,it=d.get(k);if(it){let at=it[y.__cacheKey];at.usedTimes--,at.usedTimes===0&&T(A),Object.keys(it).length===0&&d.delete(k)}n.remove(A)}function T(A){let y=n.get(A);i.deleteTexture(y.__webglTexture);let k=A.source,it=d.get(k);delete it[y.__cacheKey],o.memory.textures--}function b(A){let y=n.get(A);if(A.depthTexture&&(A.depthTexture.dispose(),n.remove(A.depthTexture)),A.isWebGLCubeRenderTarget)for(let it=0;it<6;it++){if(Array.isArray(y.__webglFramebuffer[it]))for(let at=0;at<y.__webglFramebuffer[it].length;at++)i.deleteFramebuffer(y.__webglFramebuffer[it][at]);else i.deleteFramebuffer(y.__webglFramebuffer[it]);y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer[it])}else{if(Array.isArray(y.__webglFramebuffer))for(let it=0;it<y.__webglFramebuffer.length;it++)i.deleteFramebuffer(y.__webglFramebuffer[it]);else i.deleteFramebuffer(y.__webglFramebuffer);if(y.__webglDepthbuffer&&i.deleteRenderbuffer(y.__webglDepthbuffer),y.__webglMultisampledFramebuffer&&i.deleteFramebuffer(y.__webglMultisampledFramebuffer),y.__webglColorRenderbuffer)for(let it=0;it<y.__webglColorRenderbuffer.length;it++)y.__webglColorRenderbuffer[it]&&i.deleteRenderbuffer(y.__webglColorRenderbuffer[it]);y.__webglDepthRenderbuffer&&i.deleteRenderbuffer(y.__webglDepthRenderbuffer)}let k=A.textures;for(let it=0,at=k.length;it<at;it++){let nt=n.get(k[it]);nt.__webglTexture&&(i.deleteTexture(nt.__webglTexture),o.memory.textures--),n.remove(k[it])}n.remove(A)}let N=0;function Q(){N=0}function Y(){let A=N;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),N+=1,A}function $(A){let y=[];return y.push(A.wrapS),y.push(A.wrapT),y.push(A.wrapR||0),y.push(A.magFilter),y.push(A.minFilter),y.push(A.anisotropy),y.push(A.internalFormat),y.push(A.format),y.push(A.type),y.push(A.generateMipmaps),y.push(A.premultiplyAlpha),y.push(A.flipY),y.push(A.unpackAlignment),y.push(A.colorSpace),y.join()}function ot(A,y){let k=n.get(A);if(A.isVideoTexture&&Dt(A),A.isRenderTargetTexture===!1&&A.version>0&&k.__version!==A.version){let it=A.image;if(it===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(it.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{tt(k,A,y);return}}e.bindTexture(i.TEXTURE_2D,k.__webglTexture,i.TEXTURE0+y)}function J(A,y){let k=n.get(A);if(A.version>0&&k.__version!==A.version){tt(k,A,y);return}e.bindTexture(i.TEXTURE_2D_ARRAY,k.__webglTexture,i.TEXTURE0+y)}function rt(A,y){let k=n.get(A);if(A.version>0&&k.__version!==A.version){tt(k,A,y);return}e.bindTexture(i.TEXTURE_3D,k.__webglTexture,i.TEXTURE0+y)}function V(A,y){let k=n.get(A);if(A.version>0&&k.__version!==A.version){ht(k,A,y);return}e.bindTexture(i.TEXTURE_CUBE_MAP,k.__webglTexture,i.TEXTURE0+y)}let gt={[No]:i.REPEAT,[Rn]:i.CLAMP_TO_EDGE,[Do]:i.MIRRORED_REPEAT},vt={[$e]:i.NEAREST,[Rh]:i.NEAREST_MIPMAP_NEAREST,[Bs]:i.NEAREST_MIPMAP_LINEAR,[Ie]:i.LINEAR,[Wr]:i.LINEAR_MIPMAP_NEAREST,[Yn]:i.LINEAR_MIPMAP_LINEAR},It={[Dh]:i.NEVER,[zh]:i.ALWAYS,[Uh]:i.LESS,[Ic]:i.LEQUAL,[Lh]:i.EQUAL,[Bh]:i.GEQUAL,[Oh]:i.GREATER,[Fh]:i.NOTEQUAL};function Nt(A,y){if(y.type===Ze&&t.has("OES_texture_float_linear")===!1&&(y.magFilter===Ie||y.magFilter===Wr||y.magFilter===Bs||y.magFilter===Yn||y.minFilter===Ie||y.minFilter===Wr||y.minFilter===Bs||y.minFilter===Yn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,gt[y.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,gt[y.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,gt[y.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,vt[y.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,vt[y.minFilter]),y.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,It[y.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(y.magFilter===$e||y.minFilter!==Bs&&y.minFilter!==Yn||y.type===Ze&&t.has("OES_texture_float_linear")===!1)return;if(y.anisotropy>1||n.get(y).__currentAnisotropy){let k=t.get("EXT_texture_filter_anisotropic");i.texParameterf(A,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(y.anisotropy,s.getMaxAnisotropy())),n.get(y).__currentAnisotropy=y.anisotropy}}}function Xt(A,y){let k=!1;A.__webglInit===void 0&&(A.__webglInit=!0,y.addEventListener("dispose",P));let it=y.source,at=d.get(it);at===void 0&&(at={},d.set(it,at));let nt=$(y);if(nt!==A.__cacheKey){at[nt]===void 0&&(at[nt]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,k=!0),at[nt].usedTimes++;let Ut=at[A.__cacheKey];Ut!==void 0&&(at[A.__cacheKey].usedTimes--,Ut.usedTimes===0&&T(y)),A.__cacheKey=nt,A.__webglTexture=at[nt].texture}return k}function tt(A,y,k){let it=i.TEXTURE_2D;(y.isDataArrayTexture||y.isCompressedArrayTexture)&&(it=i.TEXTURE_2D_ARRAY),y.isData3DTexture&&(it=i.TEXTURE_3D);let at=Xt(A,y),nt=y.source;e.bindTexture(it,A.__webglTexture,i.TEXTURE0+k);let Ut=n.get(nt);if(nt.version!==Ut.__version||at===!0){e.activeTexture(i.TEXTURE0+k);let j=oe.getPrimaries(oe.workingColorSpace),lt=y.colorSpace===Ye?null:oe.getPrimaries(y.colorSpace),Rt=y.colorSpace===Ye||j===lt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Rt);let st=M(y.image,!1,s.maxTextureSize);st=re(y,st);let pt=r.convert(y.format,y.colorSpace),Mt=r.convert(y.type),Ct=C(y.internalFormat,pt,Mt,y.colorSpace,y.isVideoTexture);Nt(it,y);let Tt,Ft=y.mipmaps,Pt=y.isVideoTexture!==!0,zt=Ut.__version===void 0||at===!0,D=nt.dataReady,H=z(y,st);if(y.isDepthTexture)Ct=E(y.format===Xi,y.type),zt&&(Pt?e.texStorage2D(i.TEXTURE_2D,1,Ct,st.width,st.height):e.texImage2D(i.TEXTURE_2D,0,Ct,st.width,st.height,0,pt,Mt,null));else if(y.isDataTexture)if(Ft.length>0){Pt&&zt&&e.texStorage2D(i.TEXTURE_2D,H,Ct,Ft[0].width,Ft[0].height);for(let q=0,et=Ft.length;q<et;q++)Tt=Ft[q],Pt?D&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,Tt.width,Tt.height,pt,Mt,Tt.data):e.texImage2D(i.TEXTURE_2D,q,Ct,Tt.width,Tt.height,0,pt,Mt,Tt.data);y.generateMipmaps=!1}else Pt?(zt&&e.texStorage2D(i.TEXTURE_2D,H,Ct,st.width,st.height),D&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,st.width,st.height,pt,Mt,st.data)):e.texImage2D(i.TEXTURE_2D,0,Ct,st.width,st.height,0,pt,Mt,st.data);else if(y.isCompressedTexture)if(y.isCompressedArrayTexture){Pt&&zt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,H,Ct,Ft[0].width,Ft[0].height,st.depth);for(let q=0,et=Ft.length;q<et;q++)if(Tt=Ft[q],y.format!==Ke)if(pt!==null)if(Pt){if(D)if(y.layerUpdates.size>0){let wt=oc(Tt.width,Tt.height,y.format,y.type);for(let bt of y.layerUpdates){let Lt=Tt.data.subarray(bt*wt/Tt.data.BYTES_PER_ELEMENT,(bt+1)*wt/Tt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,bt,Tt.width,Tt.height,1,pt,Lt)}y.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,Tt.width,Tt.height,st.depth,pt,Tt.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,q,Ct,Tt.width,Tt.height,st.depth,0,Tt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Pt?D&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,Tt.width,Tt.height,st.depth,pt,Mt,Tt.data):e.texImage3D(i.TEXTURE_2D_ARRAY,q,Ct,Tt.width,Tt.height,st.depth,0,pt,Mt,Tt.data)}else{Pt&&zt&&e.texStorage2D(i.TEXTURE_2D,H,Ct,Ft[0].width,Ft[0].height);for(let q=0,et=Ft.length;q<et;q++)Tt=Ft[q],y.format!==Ke?pt!==null?Pt?D&&e.compressedTexSubImage2D(i.TEXTURE_2D,q,0,0,Tt.width,Tt.height,pt,Tt.data):e.compressedTexImage2D(i.TEXTURE_2D,q,Ct,Tt.width,Tt.height,0,Tt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Pt?D&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,Tt.width,Tt.height,pt,Mt,Tt.data):e.texImage2D(i.TEXTURE_2D,q,Ct,Tt.width,Tt.height,0,pt,Mt,Tt.data)}else if(y.isDataArrayTexture)if(Pt){if(zt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,H,Ct,st.width,st.height,st.depth),D)if(y.layerUpdates.size>0){let q=oc(st.width,st.height,y.format,y.type);for(let et of y.layerUpdates){let wt=st.data.subarray(et*q/st.data.BYTES_PER_ELEMENT,(et+1)*q/st.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,et,st.width,st.height,1,pt,Mt,wt)}y.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,st.width,st.height,st.depth,pt,Mt,st.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Ct,st.width,st.height,st.depth,0,pt,Mt,st.data);else if(y.isData3DTexture)Pt?(zt&&e.texStorage3D(i.TEXTURE_3D,H,Ct,st.width,st.height,st.depth),D&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,st.width,st.height,st.depth,pt,Mt,st.data)):e.texImage3D(i.TEXTURE_3D,0,Ct,st.width,st.height,st.depth,0,pt,Mt,st.data);else if(y.isFramebufferTexture){if(zt)if(Pt)e.texStorage2D(i.TEXTURE_2D,H,Ct,st.width,st.height);else{let q=st.width,et=st.height;for(let wt=0;wt<H;wt++)e.texImage2D(i.TEXTURE_2D,wt,Ct,q,et,0,pt,Mt,null),q>>=1,et>>=1}}else if(Ft.length>0){if(Pt&&zt){let q=Bt(Ft[0]);e.texStorage2D(i.TEXTURE_2D,H,Ct,q.width,q.height)}for(let q=0,et=Ft.length;q<et;q++)Tt=Ft[q],Pt?D&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,pt,Mt,Tt):e.texImage2D(i.TEXTURE_2D,q,Ct,pt,Mt,Tt);y.generateMipmaps=!1}else if(Pt){if(zt){let q=Bt(st);e.texStorage2D(i.TEXTURE_2D,H,Ct,q.width,q.height)}D&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,pt,Mt,st)}else e.texImage2D(i.TEXTURE_2D,0,Ct,pt,Mt,st);v(y)&&p(it),Ut.__version=nt.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function ht(A,y,k){if(y.image.length!==6)return;let it=Xt(A,y),at=y.source;e.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+k);let nt=n.get(at);if(at.version!==nt.__version||it===!0){e.activeTexture(i.TEXTURE0+k);let Ut=oe.getPrimaries(oe.workingColorSpace),j=y.colorSpace===Ye?null:oe.getPrimaries(y.colorSpace),lt=y.colorSpace===Ye||Ut===j?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,y.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,y.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,y.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,lt);let Rt=y.isCompressedTexture||y.image[0].isCompressedTexture,st=y.image[0]&&y.image[0].isDataTexture,pt=[];for(let et=0;et<6;et++)!Rt&&!st?pt[et]=M(y.image[et],!0,s.maxCubemapSize):pt[et]=st?y.image[et].image:y.image[et],pt[et]=re(y,pt[et]);let Mt=pt[0],Ct=r.convert(y.format,y.colorSpace),Tt=r.convert(y.type),Ft=C(y.internalFormat,Ct,Tt,y.colorSpace),Pt=y.isVideoTexture!==!0,zt=nt.__version===void 0||it===!0,D=at.dataReady,H=z(y,Mt);Nt(i.TEXTURE_CUBE_MAP,y);let q;if(Rt){Pt&&zt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,H,Ft,Mt.width,Mt.height);for(let et=0;et<6;et++){q=pt[et].mipmaps;for(let wt=0;wt<q.length;wt++){let bt=q[wt];y.format!==Ke?Ct!==null?Pt?D&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,wt,0,0,bt.width,bt.height,Ct,bt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,wt,Ft,bt.width,bt.height,0,bt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Pt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,wt,0,0,bt.width,bt.height,Ct,Tt,bt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,wt,Ft,bt.width,bt.height,0,Ct,Tt,bt.data)}}}else{if(q=y.mipmaps,Pt&&zt){q.length>0&&H++;let et=Bt(pt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,H,Ft,et.width,et.height)}for(let et=0;et<6;et++)if(st){Pt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,pt[et].width,pt[et].height,Ct,Tt,pt[et].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,Ft,pt[et].width,pt[et].height,0,Ct,Tt,pt[et].data);for(let wt=0;wt<q.length;wt++){let Lt=q[wt].image[et].image;Pt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,wt+1,0,0,Lt.width,Lt.height,Ct,Tt,Lt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,wt+1,Ft,Lt.width,Lt.height,0,Ct,Tt,Lt.data)}}else{Pt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,0,0,Ct,Tt,pt[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,Ft,Ct,Tt,pt[et]);for(let wt=0;wt<q.length;wt++){let bt=q[wt];Pt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,wt+1,0,0,Ct,Tt,bt.image[et]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,wt+1,Ft,Ct,Tt,bt.image[et])}}}v(y)&&p(i.TEXTURE_CUBE_MAP),nt.__version=at.version,y.onUpdate&&y.onUpdate(y)}A.__version=y.version}function ft(A,y,k,it,at,nt){let Ut=r.convert(k.format,k.colorSpace),j=r.convert(k.type),lt=C(k.internalFormat,Ut,j,k.colorSpace),Rt=n.get(y),st=n.get(k);if(st.__renderTarget=y,!Rt.__hasExternalTextures){let pt=Math.max(1,y.width>>nt),Mt=Math.max(1,y.height>>nt);at===i.TEXTURE_3D||at===i.TEXTURE_2D_ARRAY?e.texImage3D(at,nt,lt,pt,Mt,y.depth,0,Ut,j,null):e.texImage2D(at,nt,lt,pt,Mt,0,Ut,j,null)}e.bindFramebuffer(i.FRAMEBUFFER,A),Zt(y)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,it,at,st.__webglTexture,0,Yt(y)):(at===i.TEXTURE_2D||at>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&at<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,it,at,st.__webglTexture,nt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function xt(A,y,k){if(i.bindRenderbuffer(i.RENDERBUFFER,A),y.depthBuffer){let it=y.depthTexture,at=it&&it.isDepthTexture?it.type:null,nt=E(y.stencilBuffer,at),Ut=y.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,j=Yt(y);Zt(y)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,j,nt,y.width,y.height):k?i.renderbufferStorageMultisample(i.RENDERBUFFER,j,nt,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,nt,y.width,y.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ut,i.RENDERBUFFER,A)}else{let it=y.textures;for(let at=0;at<it.length;at++){let nt=it[at],Ut=r.convert(nt.format,nt.colorSpace),j=r.convert(nt.type),lt=C(nt.internalFormat,Ut,j,nt.colorSpace),Rt=Yt(y);k&&Zt(y)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Rt,lt,y.width,y.height):Zt(y)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Rt,lt,y.width,y.height):i.renderbufferStorage(i.RENDERBUFFER,lt,y.width,y.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function dt(A,y){if(y&&y.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,A),!(y.depthTexture&&y.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let it=n.get(y.depthTexture);it.__renderTarget=y,(!it.__webglTexture||y.depthTexture.image.width!==y.width||y.depthTexture.image.height!==y.height)&&(y.depthTexture.image.width=y.width,y.depthTexture.image.height=y.height,y.depthTexture.needsUpdate=!0),ot(y.depthTexture,0);let at=it.__webglTexture,nt=Yt(y);if(y.depthTexture.format===Bi)Zt(y)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,at,0,nt):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,at,0);else if(y.depthTexture.format===Xi)Zt(y)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,at,0,nt):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,at,0);else throw new Error("Unknown depthTexture format")}function yt(A){let y=n.get(A),k=A.isWebGLCubeRenderTarget===!0;if(y.__boundDepthTexture!==A.depthTexture){let it=A.depthTexture;if(y.__depthDisposeCallback&&y.__depthDisposeCallback(),it){let at=()=>{delete y.__boundDepthTexture,delete y.__depthDisposeCallback,it.removeEventListener("dispose",at)};it.addEventListener("dispose",at),y.__depthDisposeCallback=at}y.__boundDepthTexture=it}if(A.depthTexture&&!y.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");dt(y.__webglFramebuffer,A)}else if(k){y.__webglDepthbuffer=[];for(let it=0;it<6;it++)if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer[it]),y.__webglDepthbuffer[it]===void 0)y.__webglDepthbuffer[it]=i.createRenderbuffer(),xt(y.__webglDepthbuffer[it],A,!1);else{let at=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,nt=y.__webglDepthbuffer[it];i.bindRenderbuffer(i.RENDERBUFFER,nt),i.framebufferRenderbuffer(i.FRAMEBUFFER,at,i.RENDERBUFFER,nt)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,y.__webglFramebuffer),y.__webglDepthbuffer===void 0)y.__webglDepthbuffer=i.createRenderbuffer(),xt(y.__webglDepthbuffer,A,!1);else{let it=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,at=y.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,at),i.framebufferRenderbuffer(i.FRAMEBUFFER,it,i.RENDERBUFFER,at)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ot(A,y,k){let it=n.get(A);y!==void 0&&ft(it.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),k!==void 0&&yt(A)}function qt(A){let y=A.texture,k=n.get(A),it=n.get(y);A.addEventListener("dispose",U);let at=A.textures,nt=A.isWebGLCubeRenderTarget===!0,Ut=at.length>1;if(Ut||(it.__webglTexture===void 0&&(it.__webglTexture=i.createTexture()),it.__version=y.version,o.memory.textures++),nt){k.__webglFramebuffer=[];for(let j=0;j<6;j++)if(y.mipmaps&&y.mipmaps.length>0){k.__webglFramebuffer[j]=[];for(let lt=0;lt<y.mipmaps.length;lt++)k.__webglFramebuffer[j][lt]=i.createFramebuffer()}else k.__webglFramebuffer[j]=i.createFramebuffer()}else{if(y.mipmaps&&y.mipmaps.length>0){k.__webglFramebuffer=[];for(let j=0;j<y.mipmaps.length;j++)k.__webglFramebuffer[j]=i.createFramebuffer()}else k.__webglFramebuffer=i.createFramebuffer();if(Ut)for(let j=0,lt=at.length;j<lt;j++){let Rt=n.get(at[j]);Rt.__webglTexture===void 0&&(Rt.__webglTexture=i.createTexture(),o.memory.textures++)}if(A.samples>0&&Zt(A)===!1){k.__webglMultisampledFramebuffer=i.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let j=0;j<at.length;j++){let lt=at[j];k.__webglColorRenderbuffer[j]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,k.__webglColorRenderbuffer[j]);let Rt=r.convert(lt.format,lt.colorSpace),st=r.convert(lt.type),pt=C(lt.internalFormat,Rt,st,lt.colorSpace,A.isXRRenderTarget===!0),Mt=Yt(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,Mt,pt,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+j,i.RENDERBUFFER,k.__webglColorRenderbuffer[j])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(k.__webglDepthRenderbuffer=i.createRenderbuffer(),xt(k.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(nt){e.bindTexture(i.TEXTURE_CUBE_MAP,it.__webglTexture),Nt(i.TEXTURE_CUBE_MAP,y);for(let j=0;j<6;j++)if(y.mipmaps&&y.mipmaps.length>0)for(let lt=0;lt<y.mipmaps.length;lt++)ft(k.__webglFramebuffer[j][lt],A,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,lt);else ft(k.__webglFramebuffer[j],A,y,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0);v(y)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ut){for(let j=0,lt=at.length;j<lt;j++){let Rt=at[j],st=n.get(Rt);e.bindTexture(i.TEXTURE_2D,st.__webglTexture),Nt(i.TEXTURE_2D,Rt),ft(k.__webglFramebuffer,A,Rt,i.COLOR_ATTACHMENT0+j,i.TEXTURE_2D,0),v(Rt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let j=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(j=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(j,it.__webglTexture),Nt(j,y),y.mipmaps&&y.mipmaps.length>0)for(let lt=0;lt<y.mipmaps.length;lt++)ft(k.__webglFramebuffer[lt],A,y,i.COLOR_ATTACHMENT0,j,lt);else ft(k.__webglFramebuffer,A,y,i.COLOR_ATTACHMENT0,j,0);v(y)&&p(j),e.unbindTexture()}A.depthBuffer&&yt(A)}function Ht(A){let y=A.textures;for(let k=0,it=y.length;k<it;k++){let at=y[k];if(v(at)){let nt=R(A),Ut=n.get(at).__webglTexture;e.bindTexture(nt,Ut),p(nt),e.unbindTexture()}}}let jt=[],L=[];function xe(A){if(A.samples>0){if(Zt(A)===!1){let y=A.textures,k=A.width,it=A.height,at=i.COLOR_BUFFER_BIT,nt=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ut=n.get(A),j=y.length>1;if(j)for(let lt=0;lt<y.length;lt++)e.bindFramebuffer(i.FRAMEBUFFER,Ut.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Ut.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Ut.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ut.__webglFramebuffer);for(let lt=0;lt<y.length;lt++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(at|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(at|=i.STENCIL_BUFFER_BIT)),j){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ut.__webglColorRenderbuffer[lt]);let Rt=n.get(y[lt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Rt,0)}i.blitFramebuffer(0,0,k,it,0,0,k,it,at,i.NEAREST),c===!0&&(jt.length=0,L.length=0,jt.push(i.COLOR_ATTACHMENT0+lt),A.depthBuffer&&A.resolveDepthBuffer===!1&&(jt.push(nt),L.push(nt),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,L)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,jt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),j)for(let lt=0;lt<y.length;lt++){e.bindFramebuffer(i.FRAMEBUFFER,Ut.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.RENDERBUFFER,Ut.__webglColorRenderbuffer[lt]);let Rt=n.get(y[lt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Ut.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+lt,i.TEXTURE_2D,Rt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ut.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&c){let y=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[y])}}}function Yt(A){return Math.min(s.maxSamples,A.samples)}function Zt(A){let y=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&y.__useRenderToTexture!==!1}function Dt(A){let y=o.render.frame;u.get(A)!==y&&(u.set(A,y),A.update())}function re(A,y){let k=A.colorSpace,it=A.format,at=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||k!==Fn&&k!==Ye&&(oe.getTransfer(k)===de?(it!==Ke||at!==Dn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",k)),y}function Bt(A){return typeof HTMLImageElement!="undefined"&&A instanceof HTMLImageElement?(h.width=A.naturalWidth||A.width,h.height=A.naturalHeight||A.height):typeof VideoFrame!="undefined"&&A instanceof VideoFrame?(h.width=A.displayWidth,h.height=A.displayHeight):(h.width=A.width,h.height=A.height),h}this.allocateTextureUnit=Y,this.resetTextureUnits=Q,this.setTexture2D=ot,this.setTexture2DArray=J,this.setTexture3D=rt,this.setTextureCube=V,this.rebindTextures=Ot,this.setupRenderTarget=qt,this.updateRenderTargetMipmap=Ht,this.updateMultisampleRenderTarget=xe,this.setupDepthRenderbuffer=yt,this.setupFrameBufferTexture=ft,this.useMultisampledRTT=Zt}function $m(i,t){function e(n,s=Ye){let r,o=oe.getTransfer(s);if(n===Dn)return i.UNSIGNED_BYTE;if(n===Xa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===qa)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Sc)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===yc)return i.BYTE;if(n===Mc)return i.SHORT;if(n===xs)return i.UNSIGNED_SHORT;if(n===Wa)return i.INT;if(n===hi)return i.UNSIGNED_INT;if(n===Ze)return i.FLOAT;if(n===xn)return i.HALF_FLOAT;if(n===bc)return i.ALPHA;if(n===wc)return i.RGB;if(n===Ke)return i.RGBA;if(n===Ec)return i.LUMINANCE;if(n===Tc)return i.LUMINANCE_ALPHA;if(n===Bi)return i.DEPTH_COMPONENT;if(n===Xi)return i.DEPTH_STENCIL;if(n===Br)return i.RED;if(n===Ya)return i.RED_INTEGER;if(n===Ac)return i.RG;if(n===Za)return i.RG_INTEGER;if(n===Ka)return i.RGBA_INTEGER;if(n===ur||n===fr||n===dr||n===pr)if(o===de)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ur)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===fr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===dr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===pr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ur)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===fr)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===dr)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===pr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Uo||n===Lo||n===Oo||n===Fo)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Uo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Lo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Oo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Fo)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Bo||n===zo||n===Go)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Bo||n===zo)return o===de?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Go)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ko||n===Ho||n===Vo||n===Wo||n===Xo||n===qo||n===Yo||n===Zo||n===Ko||n===$o||n===Jo||n===Qo||n===jo||n===ta)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ko)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ho)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Vo)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Wo)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Xo)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===qo)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Yo)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Zo)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ko)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===$o)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Jo)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Qo)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===jo)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ta)return o===de?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===mr||n===ea||n===na)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===mr)return o===de?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ea)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===na)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Cc||n===ia||n===sa||n===ra)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===mr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ia)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===sa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ra)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Wi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Ma=class extends Re{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},mn=class extends Se{constructor(){super(),this.isGroup=!0,this.type="Group"}},Jm={type:"move"},vs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new mn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new mn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new F,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new F),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new mn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new F,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new F),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,l=this._targetRay,c=this._grip,h=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(h&&t.hand){o=!0;for(let M of t.hand.values()){let v=e.getJointPose(M,n),p=this._getHandJoint(h,M);v!==null&&(p.matrix.fromArray(v.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=v.radius),p.visible=v!==null}let u=h.joints["index-finger-tip"],f=h.joints["thumb-tip"],d=u.position.distanceTo(f.position),g=.02,x=.005;h.inputState.pinching&&d>g+x?(h.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!h.inputState.pinching&&d<=g-x&&(h.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));l!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,this.dispatchEvent(Jm)))}return l!==null&&(l.visible=s!==null),c!==null&&(c.visible=r!==null),h!==null&&(h.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new mn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Qm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,jm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Sa=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Fe,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new ke({vertexShader:Qm,fragmentShader:jm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ie(new vn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},ba=class extends Jn{constructor(t,e){super();let n=this,s=null,r=1,o=null,l="local-floor",c=1,h=null,u=null,f=null,d=null,g=null,x=null,M=new Sa,v=e.getContextAttributes(),p=null,R=null,C=[],E=[],z=new kt,P=null,U=new Re;U.viewport=new pe;let O=new Re;O.viewport=new pe;let T=[U,O],b=new Ma,N=null,Q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(tt){let ht=C[tt];return ht===void 0&&(ht=new vs,C[tt]=ht),ht.getTargetRaySpace()},this.getControllerGrip=function(tt){let ht=C[tt];return ht===void 0&&(ht=new vs,C[tt]=ht),ht.getGripSpace()},this.getHand=function(tt){let ht=C[tt];return ht===void 0&&(ht=new vs,C[tt]=ht),ht.getHandSpace()};function Y(tt){let ht=E.indexOf(tt.inputSource);if(ht===-1)return;let ft=C[ht];ft!==void 0&&(ft.update(tt.inputSource,tt.frame,h||o),ft.dispatchEvent({type:tt.type,data:tt.inputSource}))}function $(){s.removeEventListener("select",Y),s.removeEventListener("selectstart",Y),s.removeEventListener("selectend",Y),s.removeEventListener("squeeze",Y),s.removeEventListener("squeezestart",Y),s.removeEventListener("squeezeend",Y),s.removeEventListener("end",$),s.removeEventListener("inputsourceschange",ot);for(let tt=0;tt<C.length;tt++){let ht=E[tt];ht!==null&&(E[tt]=null,C[tt].disconnect(ht))}N=null,Q=null,M.reset(),t.setRenderTarget(p),g=null,d=null,f=null,s=null,R=null,Xt.stop(),n.isPresenting=!1,t.setPixelRatio(P),t.setSize(z.width,z.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(tt){r=tt,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(tt){l=tt,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return h||o},this.setReferenceSpace=function(tt){h=tt},this.getBaseLayer=function(){return d!==null?d:g},this.getBinding=function(){return f},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(tt){if(s=tt,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",Y),s.addEventListener("selectstart",Y),s.addEventListener("selectend",Y),s.addEventListener("squeeze",Y),s.addEventListener("squeezestart",Y),s.addEventListener("squeezeend",Y),s.addEventListener("end",$),s.addEventListener("inputsourceschange",ot),v.xrCompatible!==!0&&await e.makeXRCompatible(),P=t.getPixelRatio(),t.getSize(z),s.renderState.layers===void 0){let ht={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};g=new XRWebGLLayer(s,e,ht),s.updateRenderState({baseLayer:g}),t.setPixelRatio(1),t.setSize(g.framebufferWidth,g.framebufferHeight,!1),R=new Un(g.framebufferWidth,g.framebufferHeight,{format:Ke,type:Dn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil})}else{let ht=null,ft=null,xt=null;v.depth&&(xt=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ht=v.stencil?Xi:Bi,ft=v.stencil?Wi:hi);let dt={colorFormat:e.RGBA8,depthFormat:xt,scaleFactor:r};f=new XRWebGLBinding(s,e),d=f.createProjectionLayer(dt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),R=new Un(d.textureWidth,d.textureHeight,{format:Ke,type:Dn,depthTexture:new Ar(d.textureWidth,d.textureHeight,ft,void 0,void 0,void 0,void 0,void 0,void 0,ht),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1})}R.isXRRenderTarget=!0,this.setFoveation(c),h=null,o=await s.requestReferenceSpace(l),Xt.setContext(s),Xt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return M.getDepthTexture()};function ot(tt){for(let ht=0;ht<tt.removed.length;ht++){let ft=tt.removed[ht],xt=E.indexOf(ft);xt>=0&&(E[xt]=null,C[xt].disconnect(ft))}for(let ht=0;ht<tt.added.length;ht++){let ft=tt.added[ht],xt=E.indexOf(ft);if(xt===-1){for(let yt=0;yt<C.length;yt++)if(yt>=E.length){E.push(ft),xt=yt;break}else if(E[yt]===null){E[yt]=ft,xt=yt;break}if(xt===-1)break}let dt=C[xt];dt&&dt.connect(ft)}}let J=new F,rt=new F;function V(tt,ht,ft){J.setFromMatrixPosition(ht.matrixWorld),rt.setFromMatrixPosition(ft.matrixWorld);let xt=J.distanceTo(rt),dt=ht.projectionMatrix.elements,yt=ft.projectionMatrix.elements,Ot=dt[14]/(dt[10]-1),qt=dt[14]/(dt[10]+1),Ht=(dt[9]+1)/dt[5],jt=(dt[9]-1)/dt[5],L=(dt[8]-1)/dt[0],xe=(yt[8]+1)/yt[0],Yt=Ot*L,Zt=Ot*xe,Dt=xt/(-L+xe),re=Dt*-L;if(ht.matrixWorld.decompose(tt.position,tt.quaternion,tt.scale),tt.translateX(re),tt.translateZ(Dt),tt.matrixWorld.compose(tt.position,tt.quaternion,tt.scale),tt.matrixWorldInverse.copy(tt.matrixWorld).invert(),dt[10]===-1)tt.projectionMatrix.copy(ht.projectionMatrix),tt.projectionMatrixInverse.copy(ht.projectionMatrixInverse);else{let Bt=Ot+Dt,A=qt+Dt,y=Yt-re,k=Zt+(xt-re),it=Ht*qt/A*Bt,at=jt*qt/A*Bt;tt.projectionMatrix.makePerspective(y,k,it,at,Bt,A),tt.projectionMatrixInverse.copy(tt.projectionMatrix).invert()}}function gt(tt,ht){ht===null?tt.matrixWorld.copy(tt.matrix):tt.matrixWorld.multiplyMatrices(ht.matrixWorld,tt.matrix),tt.matrixWorldInverse.copy(tt.matrixWorld).invert()}this.updateCamera=function(tt){if(s===null)return;let ht=tt.near,ft=tt.far;M.texture!==null&&(M.depthNear>0&&(ht=M.depthNear),M.depthFar>0&&(ft=M.depthFar)),b.near=O.near=U.near=ht,b.far=O.far=U.far=ft,(N!==b.near||Q!==b.far)&&(s.updateRenderState({depthNear:b.near,depthFar:b.far}),N=b.near,Q=b.far),U.layers.mask=tt.layers.mask|2,O.layers.mask=tt.layers.mask|4,b.layers.mask=U.layers.mask|O.layers.mask;let xt=tt.parent,dt=b.cameras;gt(b,xt);for(let yt=0;yt<dt.length;yt++)gt(dt[yt],xt);dt.length===2?V(b,U,O):b.projectionMatrix.copy(U.projectionMatrix),vt(tt,b,xt)};function vt(tt,ht,ft){ft===null?tt.matrix.copy(ht.matrixWorld):(tt.matrix.copy(ft.matrixWorld),tt.matrix.invert(),tt.matrix.multiply(ht.matrixWorld)),tt.matrix.decompose(tt.position,tt.quaternion,tt.scale),tt.updateMatrixWorld(!0),tt.projectionMatrix.copy(ht.projectionMatrix),tt.projectionMatrixInverse.copy(ht.projectionMatrixInverse),tt.isPerspectiveCamera&&(tt.fov=qi*2*Math.atan(1/tt.projectionMatrix.elements[5]),tt.zoom=1)}this.getCamera=function(){return b},this.getFoveation=function(){if(!(d===null&&g===null))return c},this.setFoveation=function(tt){c=tt,d!==null&&(d.fixedFoveation=tt),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=tt)},this.hasDepthSensing=function(){return M.texture!==null},this.getDepthSensingMesh=function(){return M.getMesh(b)};let It=null;function Nt(tt,ht){if(u=ht.getViewerPose(h||o),x=ht,u!==null){let ft=u.views;g!==null&&(t.setRenderTargetFramebuffer(R,g.framebuffer),t.setRenderTarget(R));let xt=!1;ft.length!==b.cameras.length&&(b.cameras.length=0,xt=!0);for(let yt=0;yt<ft.length;yt++){let Ot=ft[yt],qt=null;if(g!==null)qt=g.getViewport(Ot);else{let jt=f.getViewSubImage(d,Ot);qt=jt.viewport,yt===0&&(t.setRenderTargetTextures(R,jt.colorTexture,d.ignoreDepthValues?void 0:jt.depthStencilTexture),t.setRenderTarget(R))}let Ht=T[yt];Ht===void 0&&(Ht=new Re,Ht.layers.enable(yt),Ht.viewport=new pe,T[yt]=Ht),Ht.matrix.fromArray(Ot.transform.matrix),Ht.matrix.decompose(Ht.position,Ht.quaternion,Ht.scale),Ht.projectionMatrix.fromArray(Ot.projectionMatrix),Ht.projectionMatrixInverse.copy(Ht.projectionMatrix).invert(),Ht.viewport.set(qt.x,qt.y,qt.width,qt.height),yt===0&&(b.matrix.copy(Ht.matrix),b.matrix.decompose(b.position,b.quaternion,b.scale)),xt===!0&&b.cameras.push(Ht)}let dt=s.enabledFeatures;if(dt&&dt.includes("depth-sensing")){let yt=f.getDepthInformation(ft[0]);yt&&yt.isValid&&yt.texture&&M.init(t,yt,s.renderState)}}for(let ft=0;ft<C.length;ft++){let xt=E[ft],dt=C[ft];xt!==null&&dt!==void 0&&dt.update(xt,ht,h||o)}It&&It(tt,ht),ht.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ht}),x=null}let Xt=new Uc;Xt.setAnimationLoop(Nt),this.setAnimationLoop=function(tt){It=tt},this.dispose=function(){}}},oi=new gn,tg=new ve;function eg(i,t){function e(v,p){v.matrixAutoUpdate===!0&&v.updateMatrix(),p.value.copy(v.matrix)}function n(v,p){p.color.getRGB(v.fogColor.value,Dc(i)),p.isFog?(v.fogNear.value=p.near,v.fogFar.value=p.far):p.isFogExp2&&(v.fogDensity.value=p.density)}function s(v,p,R,C,E){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(v,p):p.isMeshToonMaterial?(r(v,p),f(v,p)):p.isMeshPhongMaterial?(r(v,p),u(v,p)):p.isMeshStandardMaterial?(r(v,p),d(v,p),p.isMeshPhysicalMaterial&&g(v,p,E)):p.isMeshMatcapMaterial?(r(v,p),x(v,p)):p.isMeshDepthMaterial?r(v,p):p.isMeshDistanceMaterial?(r(v,p),M(v,p)):p.isMeshNormalMaterial?r(v,p):p.isLineBasicMaterial?(o(v,p),p.isLineDashedMaterial&&l(v,p)):p.isPointsMaterial?c(v,p,R,C):p.isSpriteMaterial?h(v,p):p.isShadowMaterial?(v.color.value.copy(p.color),v.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(v,p){v.opacity.value=p.opacity,p.color&&v.diffuse.value.copy(p.color),p.emissive&&v.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(v.map.value=p.map,e(p.map,v.mapTransform)),p.alphaMap&&(v.alphaMap.value=p.alphaMap,e(p.alphaMap,v.alphaMapTransform)),p.bumpMap&&(v.bumpMap.value=p.bumpMap,e(p.bumpMap,v.bumpMapTransform),v.bumpScale.value=p.bumpScale,p.side===Oe&&(v.bumpScale.value*=-1)),p.normalMap&&(v.normalMap.value=p.normalMap,e(p.normalMap,v.normalMapTransform),v.normalScale.value.copy(p.normalScale),p.side===Oe&&v.normalScale.value.negate()),p.displacementMap&&(v.displacementMap.value=p.displacementMap,e(p.displacementMap,v.displacementMapTransform),v.displacementScale.value=p.displacementScale,v.displacementBias.value=p.displacementBias),p.emissiveMap&&(v.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,v.emissiveMapTransform)),p.specularMap&&(v.specularMap.value=p.specularMap,e(p.specularMap,v.specularMapTransform)),p.alphaTest>0&&(v.alphaTest.value=p.alphaTest);let R=t.get(p),C=R.envMap,E=R.envMapRotation;C&&(v.envMap.value=C,oi.copy(E),oi.x*=-1,oi.y*=-1,oi.z*=-1,C.isCubeTexture&&C.isRenderTargetTexture===!1&&(oi.y*=-1,oi.z*=-1),v.envMapRotation.value.setFromMatrix4(tg.makeRotationFromEuler(oi)),v.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,v.reflectivity.value=p.reflectivity,v.ior.value=p.ior,v.refractionRatio.value=p.refractionRatio),p.lightMap&&(v.lightMap.value=p.lightMap,v.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,v.lightMapTransform)),p.aoMap&&(v.aoMap.value=p.aoMap,v.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,v.aoMapTransform))}function o(v,p){v.diffuse.value.copy(p.color),v.opacity.value=p.opacity,p.map&&(v.map.value=p.map,e(p.map,v.mapTransform))}function l(v,p){v.dashSize.value=p.dashSize,v.totalSize.value=p.dashSize+p.gapSize,v.scale.value=p.scale}function c(v,p,R,C){v.diffuse.value.copy(p.color),v.opacity.value=p.opacity,v.size.value=p.size*R,v.scale.value=C*.5,p.map&&(v.map.value=p.map,e(p.map,v.uvTransform)),p.alphaMap&&(v.alphaMap.value=p.alphaMap,e(p.alphaMap,v.alphaMapTransform)),p.alphaTest>0&&(v.alphaTest.value=p.alphaTest)}function h(v,p){v.diffuse.value.copy(p.color),v.opacity.value=p.opacity,v.rotation.value=p.rotation,p.map&&(v.map.value=p.map,e(p.map,v.mapTransform)),p.alphaMap&&(v.alphaMap.value=p.alphaMap,e(p.alphaMap,v.alphaMapTransform)),p.alphaTest>0&&(v.alphaTest.value=p.alphaTest)}function u(v,p){v.specular.value.copy(p.specular),v.shininess.value=Math.max(p.shininess,1e-4)}function f(v,p){p.gradientMap&&(v.gradientMap.value=p.gradientMap)}function d(v,p){v.metalness.value=p.metalness,p.metalnessMap&&(v.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,v.metalnessMapTransform)),v.roughness.value=p.roughness,p.roughnessMap&&(v.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,v.roughnessMapTransform)),p.envMap&&(v.envMapIntensity.value=p.envMapIntensity)}function g(v,p,R){v.ior.value=p.ior,p.sheen>0&&(v.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),v.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(v.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,v.sheenColorMapTransform)),p.sheenRoughnessMap&&(v.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,v.sheenRoughnessMapTransform))),p.clearcoat>0&&(v.clearcoat.value=p.clearcoat,v.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(v.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,v.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(v.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,v.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(v.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,v.clearcoatNormalMapTransform),v.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Oe&&v.clearcoatNormalScale.value.negate())),p.dispersion>0&&(v.dispersion.value=p.dispersion),p.iridescence>0&&(v.iridescence.value=p.iridescence,v.iridescenceIOR.value=p.iridescenceIOR,v.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],v.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(v.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,v.iridescenceMapTransform)),p.iridescenceThicknessMap&&(v.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,v.iridescenceThicknessMapTransform))),p.transmission>0&&(v.transmission.value=p.transmission,v.transmissionSamplerMap.value=R.texture,v.transmissionSamplerSize.value.set(R.width,R.height),p.transmissionMap&&(v.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,v.transmissionMapTransform)),v.thickness.value=p.thickness,p.thicknessMap&&(v.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,v.thicknessMapTransform)),v.attenuationDistance.value=p.attenuationDistance,v.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(v.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(v.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,v.anisotropyMapTransform))),v.specularIntensity.value=p.specularIntensity,v.specularColor.value.copy(p.specularColor),p.specularColorMap&&(v.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,v.specularColorMapTransform)),p.specularIntensityMap&&(v.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,v.specularIntensityMapTransform))}function x(v,p){p.matcap&&(v.matcap.value=p.matcap)}function M(v,p){let R=t.get(p).light;v.referencePosition.value.setFromMatrixPosition(R.matrixWorld),v.nearDistance.value=R.shadow.camera.near,v.farDistance.value=R.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function ng(i,t,e,n){let s={},r={},o=[],l=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(R,C){let E=C.program;n.uniformBlockBinding(R,E)}function h(R,C){let E=s[R.id];E===void 0&&(x(R),E=u(R),s[R.id]=E,R.addEventListener("dispose",v));let z=C.program;n.updateUBOMapping(R,z);let P=t.render.frame;r[R.id]!==P&&(d(R),r[R.id]=P)}function u(R){let C=f();R.__bindingPointIndex=C;let E=i.createBuffer(),z=R.__size,P=R.usage;return i.bindBuffer(i.UNIFORM_BUFFER,E),i.bufferData(i.UNIFORM_BUFFER,z,P),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,C,E),E}function f(){for(let R=0;R<l;R++)if(o.indexOf(R)===-1)return o.push(R),R;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function d(R){let C=s[R.id],E=R.uniforms,z=R.__cache;i.bindBuffer(i.UNIFORM_BUFFER,C);for(let P=0,U=E.length;P<U;P++){let O=Array.isArray(E[P])?E[P]:[E[P]];for(let T=0,b=O.length;T<b;T++){let N=O[T];if(g(N,P,T,z)===!0){let Q=N.__offset,Y=Array.isArray(N.value)?N.value:[N.value],$=0;for(let ot=0;ot<Y.length;ot++){let J=Y[ot],rt=M(J);typeof J=="number"||typeof J=="boolean"?(N.__data[0]=J,i.bufferSubData(i.UNIFORM_BUFFER,Q+$,N.__data)):J.isMatrix3?(N.__data[0]=J.elements[0],N.__data[1]=J.elements[1],N.__data[2]=J.elements[2],N.__data[3]=0,N.__data[4]=J.elements[3],N.__data[5]=J.elements[4],N.__data[6]=J.elements[5],N.__data[7]=0,N.__data[8]=J.elements[6],N.__data[9]=J.elements[7],N.__data[10]=J.elements[8],N.__data[11]=0):(J.toArray(N.__data,$),$+=rt.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,Q,N.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function g(R,C,E,z){let P=R.value,U=C+"_"+E;if(z[U]===void 0)return typeof P=="number"||typeof P=="boolean"?z[U]=P:z[U]=P.clone(),!0;{let O=z[U];if(typeof P=="number"||typeof P=="boolean"){if(O!==P)return z[U]=P,!0}else if(O.equals(P)===!1)return O.copy(P),!0}return!1}function x(R){let C=R.uniforms,E=0,z=16;for(let U=0,O=C.length;U<O;U++){let T=Array.isArray(C[U])?C[U]:[C[U]];for(let b=0,N=T.length;b<N;b++){let Q=T[b],Y=Array.isArray(Q.value)?Q.value:[Q.value];for(let $=0,ot=Y.length;$<ot;$++){let J=Y[$],rt=M(J),V=E%z,gt=V%rt.boundary,vt=V+gt;E+=gt,vt!==0&&z-vt<rt.storage&&(E+=z-vt),Q.__data=new Float32Array(rt.storage/Float32Array.BYTES_PER_ELEMENT),Q.__offset=E,E+=rt.storage}}}let P=E%z;return P>0&&(E+=z-P),R.__size=E,R.__cache={},this}function M(R){let C={boundary:0,storage:0};return typeof R=="number"||typeof R=="boolean"?(C.boundary=4,C.storage=4):R.isVector2?(C.boundary=8,C.storage=8):R.isVector3||R.isColor?(C.boundary=16,C.storage=12):R.isVector4?(C.boundary=16,C.storage=16):R.isMatrix3?(C.boundary=48,C.storage=48):R.isMatrix4?(C.boundary=64,C.storage=64):R.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",R),C}function v(R){let C=R.target;C.removeEventListener("dispose",v);let E=o.indexOf(C.__bindingPointIndex);o.splice(E,1),i.deleteBuffer(s[C.id]),delete s[C.id],delete r[C.id]}function p(){for(let R in s)i.deleteBuffer(s[R]);o=[],s={},r={}}return{bind:c,update:h,dispose:p}}var Cr=class{constructor(t={}){let{canvas:e=nu(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:l=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:h=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reverseDepthBuffer:d=!1}=t;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext!="undefined"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");g=n.getContextAttributes().alpha}else g=o;let x=new Uint32Array(4),M=new Int32Array(4),v=null,p=null,R=[],C=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Le,this.toneMapping=Kn,this.toneMappingExposure=1;let E=this,z=!1,P=0,U=0,O=null,T=-1,b=null,N=new pe,Q=new pe,Y=null,$=new Qt(0),ot=0,J=e.width,rt=e.height,V=1,gt=null,vt=null,It=new pe(0,0,J,rt),Nt=new pe(0,0,J,rt),Xt=!1,tt=new Ss,ht=!1,ft=!1,xt=new ve,dt=new ve,yt=new F,Ot=new pe,qt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ht=!1;function jt(){return O===null?V:1}let L=n;function xe(a,m){return e.getContext(a,m)}try{let a={alpha:!0,depth:s,stencil:r,antialias:l,premultipliedAlpha:c,preserveDrawingBuffer:h,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Ha}`),e.addEventListener("webglcontextlost",et,!1),e.addEventListener("webglcontextrestored",wt,!1),e.addEventListener("webglcontextcreationerror",bt,!1),L===null){let m="webgl2";if(L=xe(m,a),L===null)throw xe(m)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(a){throw console.error("THREE.WebGLRenderer: "+a.message),a}let Yt,Zt,Dt,re,Bt,A,y,k,it,at,nt,Ut,j,lt,Rt,st,pt,Mt,Ct,Tt,Ft,Pt,zt,D;function H(){Yt=new _p(L),Yt.init(),Pt=new $m(L,Yt),Zt=new fp(L,Yt,t,Pt),Dt=new Ym(L,Yt),Zt.reverseDepthBuffer&&d&&Dt.buffers.depth.setReversed(!0),re=new Mp(L),Bt=new Um,A=new Km(L,Yt,Dt,Bt,Zt,Pt,re),y=new pp(E),k=new vp(E),it=new Au(L),zt=new hp(L,it),at=new xp(L,it,re,zt),nt=new bp(L,at,it,re),Ct=new Sp(L,Zt,A),st=new dp(Bt),Ut=new Dm(E,y,k,Yt,Zt,zt,st),j=new eg(E,Bt),lt=new Om,Rt=new Hm(Yt),Mt=new cp(E,y,k,Dt,nt,g,c),pt=new Xm(E,nt,Zt),D=new ng(L,re,Zt,Dt),Tt=new up(L,Yt,re),Ft=new yp(L,Yt,re),re.programs=Ut.programs,E.capabilities=Zt,E.extensions=Yt,E.properties=Bt,E.renderLists=lt,E.shadowMap=pt,E.state=Dt,E.info=re}H();let q=new ba(E,L);this.xr=q,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let a=Yt.get("WEBGL_lose_context");a&&a.loseContext()},this.forceContextRestore=function(){let a=Yt.get("WEBGL_lose_context");a&&a.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(a){a!==void 0&&(V=a,this.setSize(J,rt,!1))},this.getSize=function(a){return a.set(J,rt)},this.setSize=function(a,m,_=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}J=a,rt=m,e.width=Math.floor(a*V),e.height=Math.floor(m*V),_===!0&&(e.style.width=a+"px",e.style.height=m+"px"),this.setViewport(0,0,a,m)},this.getDrawingBufferSize=function(a){return a.set(J*V,rt*V).floor()},this.setDrawingBufferSize=function(a,m,_){J=a,rt=m,V=_,e.width=Math.floor(a*_),e.height=Math.floor(m*_),this.setViewport(0,0,a,m)},this.getCurrentViewport=function(a){return a.copy(N)},this.getViewport=function(a){return a.copy(It)},this.setViewport=function(a,m,_,S){a.isVector4?It.set(a.x,a.y,a.z,a.w):It.set(a,m,_,S),Dt.viewport(N.copy(It).multiplyScalar(V).round())},this.getScissor=function(a){return a.copy(Nt)},this.setScissor=function(a,m,_,S){a.isVector4?Nt.set(a.x,a.y,a.z,a.w):Nt.set(a,m,_,S),Dt.scissor(Q.copy(Nt).multiplyScalar(V).round())},this.getScissorTest=function(){return Xt},this.setScissorTest=function(a){Dt.setScissorTest(Xt=a)},this.setOpaqueSort=function(a){gt=a},this.setTransparentSort=function(a){vt=a},this.getClearColor=function(a){return a.copy(Mt.getClearColor())},this.setClearColor=function(){Mt.setClearColor.apply(Mt,arguments)},this.getClearAlpha=function(){return Mt.getClearAlpha()},this.setClearAlpha=function(){Mt.setClearAlpha.apply(Mt,arguments)},this.clear=function(a=!0,m=!0,_=!0){let S=0;if(a){let w=!1;if(O!==null){let I=O.texture.format;w=I===Ka||I===Za||I===Ya}if(w){let I=O.texture.type,B=I===Dn||I===hi||I===xs||I===Wi||I===Xa||I===qa,Z=Mt.getClearColor(),G=Mt.getClearAlpha(),W=Z.r,X=Z.g,K=Z.b;B?(x[0]=W,x[1]=X,x[2]=K,x[3]=G,L.clearBufferuiv(L.COLOR,0,x)):(M[0]=W,M[1]=X,M[2]=K,M[3]=G,L.clearBufferiv(L.COLOR,0,M))}else S|=L.COLOR_BUFFER_BIT}m&&(S|=L.DEPTH_BUFFER_BIT),_&&(S|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(S)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",et,!1),e.removeEventListener("webglcontextrestored",wt,!1),e.removeEventListener("webglcontextcreationerror",bt,!1),lt.dispose(),Rt.dispose(),Bt.dispose(),y.dispose(),k.dispose(),nt.dispose(),zt.dispose(),D.dispose(),Ut.dispose(),q.dispose(),q.removeEventListener("sessionstart",sn),q.removeEventListener("sessionend",rn),Ve.stop()};function et(a){a.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),z=!0}function wt(){console.log("THREE.WebGLRenderer: Context Restored."),z=!1;let a=re.autoReset,m=pt.enabled,_=pt.autoUpdate,S=pt.needsUpdate,w=pt.type;H(),re.autoReset=a,pt.enabled=m,pt.autoUpdate=_,pt.needsUpdate=S,pt.type=w}function bt(a){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",a.statusMessage)}function Lt(a){let m=a.target;m.removeEventListener("dispose",Lt),ne(m)}function ne(a){ce(a),Bt.remove(a)}function ce(a){let m=Bt.get(a).programs;m!==void 0&&(m.forEach(function(_){Ut.releaseProgram(_)}),a.isShaderMaterial&&Ut.releaseShaderCache(a))}this.renderBufferDirect=function(a,m,_,S,w,I){m===null&&(m=qt);let B=w.isMesh&&w.matrixWorld.determinant()<0,Z=Vr(a,m,_,S,w);Dt.setMaterial(S,B);let G=_.index,W=1;if(S.wireframe===!0){if(G=at.getWireframeAttribute(_),G===void 0)return;W=2}let X=_.drawRange,K=_.attributes.position,ut=X.start*W,mt=(X.start+X.count)*W;I!==null&&(ut=Math.max(ut,I.start*W),mt=Math.min(mt,(I.start+I.count)*W)),G!==null?(ut=Math.max(ut,0),mt=Math.min(mt,G.count)):K!=null&&(ut=Math.max(ut,0),mt=Math.min(mt,K.count));let Et=mt-ut;if(Et<0||Et===1/0)return;zt.setup(w,S,Z,_,G);let St,_t=Tt;if(G!==null&&(St=it.get(G),_t=Ft,_t.setIndex(St)),w.isMesh)S.wireframe===!0?(Dt.setLineWidth(S.wireframeLinewidth*jt()),_t.setMode(L.LINES)):_t.setMode(L.TRIANGLES);else if(w.isLine){let ct=S.linewidth;ct===void 0&&(ct=1),Dt.setLineWidth(ct*jt()),w.isLineSegments?_t.setMode(L.LINES):w.isLineLoop?_t.setMode(L.LINE_LOOP):_t.setMode(L.LINE_STRIP)}else w.isPoints?_t.setMode(L.POINTS):w.isSprite&&_t.setMode(L.TRIANGLES);if(w.isBatchedMesh)if(w._multiDrawInstances!==null)_t.renderMultiDrawInstances(w._multiDrawStarts,w._multiDrawCounts,w._multiDrawCount,w._multiDrawInstances);else if(Yt.get("WEBGL_multi_draw"))_t.renderMultiDraw(w._multiDrawStarts,w._multiDrawCounts,w._multiDrawCount);else{let ct=w._multiDrawStarts,te=w._multiDrawCounts,Gt=w._multiDrawCount,me=G?it.get(G).bytesPerElement:1,le=Bt.get(S).currentProgram.getUniforms();for(let Vt=0;Vt<Gt;Vt++)le.setValue(L,"_gl_DrawID",Vt),_t.render(ct[Vt]/me,te[Vt])}else if(w.isInstancedMesh)_t.renderInstances(ut,Et,w.count);else if(_.isInstancedBufferGeometry){let ct=_._maxInstanceCount!==void 0?_._maxInstanceCount:1/0,te=Math.min(_.instanceCount,ct);_t.renderInstances(ut,Et,te)}else _t.render(ut,Et)};function Wt(a,m,_){a.transparent===!0&&a.side===je&&a.forceSinglePass===!1?(a.side=Oe,a.needsUpdate=!0,vi(a,m,_),a.side=$n,a.needsUpdate=!0,vi(a,m,_),a.side=je):vi(a,m,_)}this.compile=function(a,m,_=null){_===null&&(_=a),p=Rt.get(_),p.init(m),C.push(p),_.traverseVisible(function(w){w.isLight&&w.layers.test(m.layers)&&(p.pushLight(w),w.castShadow&&p.pushShadow(w))}),a!==_&&a.traverseVisible(function(w){w.isLight&&w.layers.test(m.layers)&&(p.pushLight(w),w.castShadow&&p.pushShadow(w))}),p.setupLights();let S=new Set;return a.traverse(function(w){if(!(w.isMesh||w.isPoints||w.isLine||w.isSprite))return;let I=w.material;if(I)if(Array.isArray(I))for(let B=0;B<I.length;B++){let Z=I[B];Wt(Z,_,w),S.add(Z)}else Wt(I,_,w),S.add(I)}),C.pop(),p=null,S},this.compileAsync=function(a,m,_=null){let S=this.compile(a,m,_);return new Promise(w=>{function I(){if(S.forEach(function(B){Bt.get(B).currentProgram.isReady()&&S.delete(B)}),S.size===0){w(a);return}setTimeout(I,10)}Yt.get("KHR_parallel_shader_compile")!==null?I():setTimeout(I,10)})};let ae=null;function Ee(a){ae&&ae(a)}function sn(){Ve.stop()}function rn(){Ve.start()}let Ve=new Uc;Ve.setAnimationLoop(Ee),typeof self!="undefined"&&Ve.setContext(self),this.setAnimationLoop=function(a){ae=a,q.setAnimationLoop(a),a===null?Ve.stop():Ve.start()},q.addEventListener("sessionstart",sn),q.addEventListener("sessionend",rn),this.render=function(a,m){if(m!==void 0&&m.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(z===!0)return;if(a.matrixWorldAutoUpdate===!0&&a.updateMatrixWorld(),m.parent===null&&m.matrixWorldAutoUpdate===!0&&m.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(m),m=q.getCamera()),a.isScene===!0&&a.onBeforeRender(E,a,m,O),p=Rt.get(a,C.length),p.init(m),C.push(p),dt.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse),tt.setFromProjectionMatrix(dt),ft=this.localClippingEnabled,ht=st.init(this.clippingPlanes,ft),v=lt.get(a,R.length),v.init(),R.push(v),q.enabled===!0&&q.isPresenting===!0){let I=E.xr.getDepthSensingMesh();I!==null&&ti(I,m,-1/0,E.sortObjects)}ti(a,m,0,E.sortObjects),v.finish(),E.sortObjects===!0&&v.sort(gt,vt),Ht=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,Ht&&Mt.addToRenderList(v,a),this.info.render.frame++,ht===!0&&st.beginShadows();let _=p.state.shadowsArray;pt.render(_,a,m),ht===!0&&st.endShadows(),this.info.autoReset===!0&&this.info.reset();let S=v.opaque,w=v.transmissive;if(p.setupLights(),m.isArrayCamera){let I=m.cameras;if(w.length>0)for(let B=0,Z=I.length;B<Z;B++){let G=I[B];Ls(S,w,a,G)}Ht&&Mt.render(a);for(let B=0,Z=I.length;B<Z;B++){let G=I[B];ns(v,a,G,G.viewport)}}else w.length>0&&Ls(S,w,a,m),Ht&&Mt.render(a),ns(v,a,m);O!==null&&(A.updateMultisampleRenderTarget(O),A.updateRenderTargetMipmap(O)),a.isScene===!0&&a.onAfterRender(E,a,m),zt.resetDefaultState(),T=-1,b=null,C.pop(),C.length>0?(p=C[C.length-1],ht===!0&&st.setGlobalState(E.clippingPlanes,p.state.camera)):p=null,R.pop(),R.length>0?v=R[R.length-1]:v=null};function ti(a,m,_,S){if(a.visible===!1)return;if(a.layers.test(m.layers)){if(a.isGroup)_=a.renderOrder;else if(a.isLOD)a.autoUpdate===!0&&a.update(m);else if(a.isLight)p.pushLight(a),a.castShadow&&p.pushShadow(a);else if(a.isSprite){if(!a.frustumCulled||tt.intersectsSprite(a)){S&&Ot.setFromMatrixPosition(a.matrixWorld).applyMatrix4(dt);let B=nt.update(a),Z=a.material;Z.visible&&v.push(a,B,Z,_,Ot.z,null)}}else if((a.isMesh||a.isLine||a.isPoints)&&(!a.frustumCulled||tt.intersectsObject(a))){let B=nt.update(a),Z=a.material;if(S&&(a.boundingSphere!==void 0?(a.boundingSphere===null&&a.computeBoundingSphere(),Ot.copy(a.boundingSphere.center)):(B.boundingSphere===null&&B.computeBoundingSphere(),Ot.copy(B.boundingSphere.center)),Ot.applyMatrix4(a.matrixWorld).applyMatrix4(dt)),Array.isArray(Z)){let G=B.groups;for(let W=0,X=G.length;W<X;W++){let K=G[W],ut=Z[K.materialIndex];ut&&ut.visible&&v.push(a,B,ut,_,Ot.z,K)}}else Z.visible&&v.push(a,B,Z,_,Ot.z,null)}}let I=a.children;for(let B=0,Z=I.length;B<Z;B++)ti(I[B],m,_,S)}function ns(a,m,_,S){let w=a.opaque,I=a.transmissive,B=a.transparent;p.setupLightsView(_),ht===!0&&st.setGlobalState(E.clippingPlanes,_),S&&Dt.viewport(N.copy(S)),w.length>0&&gi(w,m,_),I.length>0&&gi(I,m,_),B.length>0&&gi(B,m,_),Dt.buffers.depth.setTest(!0),Dt.buffers.depth.setMask(!0),Dt.buffers.color.setMask(!0),Dt.setPolygonOffset(!1)}function Ls(a,m,_,S){if((_.isScene===!0?_.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[S.id]===void 0&&(p.state.transmissionRenderTarget[S.id]=new Un(1,1,{generateMipmaps:!0,type:Yt.has("EXT_color_buffer_half_float")||Yt.has("EXT_color_buffer_float")?xn:Dn,minFilter:Yn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:oe.workingColorSpace}));let I=p.state.transmissionRenderTarget[S.id],B=S.viewport||N;I.setSize(B.z,B.w);let Z=E.getRenderTarget();E.setRenderTarget(I),E.getClearColor($),ot=E.getClearAlpha(),ot<1&&E.setClearColor(16777215,.5),E.clear(),Ht&&Mt.render(_);let G=E.toneMapping;E.toneMapping=Kn;let W=S.viewport;if(S.viewport!==void 0&&(S.viewport=void 0),p.setupLightsView(S),ht===!0&&st.setGlobalState(E.clippingPlanes,S),gi(a,_,S),A.updateMultisampleRenderTarget(I),A.updateRenderTargetMipmap(I),Yt.has("WEBGL_multisampled_render_to_texture")===!1){let X=!1;for(let K=0,ut=m.length;K<ut;K++){let mt=m[K],Et=mt.object,St=mt.geometry,_t=mt.material,ct=mt.group;if(_t.side===je&&Et.layers.test(S.layers)){let te=_t.side;_t.side=Oe,_t.needsUpdate=!0,Os(Et,_,S,St,_t,ct),_t.side=te,_t.needsUpdate=!0,X=!0}}X===!0&&(A.updateMultisampleRenderTarget(I),A.updateRenderTargetMipmap(I))}E.setRenderTarget(Z),E.setClearColor($,ot),W!==void 0&&(S.viewport=W),E.toneMapping=G}function gi(a,m,_){let S=m.isScene===!0?m.overrideMaterial:null;for(let w=0,I=a.length;w<I;w++){let B=a[w],Z=B.object,G=B.geometry,W=S===null?B.material:S,X=B.group;Z.layers.test(_.layers)&&Os(Z,m,_,G,W,X)}}function Os(a,m,_,S,w,I){a.onBeforeRender(E,m,_,S,w,I),a.modelViewMatrix.multiplyMatrices(_.matrixWorldInverse,a.matrixWorld),a.normalMatrix.getNormalMatrix(a.modelViewMatrix),w.onBeforeRender(E,m,_,S,a,I),w.transparent===!0&&w.side===je&&w.forceSinglePass===!1?(w.side=Oe,w.needsUpdate=!0,E.renderBufferDirect(_,m,S,w,a,I),w.side=$n,w.needsUpdate=!0,E.renderBufferDirect(_,m,S,w,a,I),w.side=je):E.renderBufferDirect(_,m,S,w,a,I),a.onAfterRender(E,m,_,S,w,I)}function vi(a,m,_){m.isScene!==!0&&(m=qt);let S=Bt.get(a),w=p.state.lights,I=p.state.shadowsArray,B=w.state.version,Z=Ut.getParameters(a,w.state,I,m,_),G=Ut.getProgramCacheKey(Z),W=S.programs;S.environment=a.isMeshStandardMaterial?m.environment:null,S.fog=m.fog,S.envMap=(a.isMeshStandardMaterial?k:y).get(a.envMap||S.environment),S.envMapRotation=S.environment!==null&&a.envMap===null?m.environmentRotation:a.envMapRotation,W===void 0&&(a.addEventListener("dispose",Lt),W=new Map,S.programs=W);let X=W.get(G);if(X!==void 0){if(S.currentProgram===X&&S.lightsStateVersion===B)return ss(a,Z),X}else Z.uniforms=Ut.getUniforms(a),a.onBeforeCompile(Z,E),X=Ut.acquireProgram(Z,G),W.set(G,X),S.uniforms=Z.uniforms;let K=S.uniforms;return(!a.isShaderMaterial&&!a.isRawShaderMaterial||a.clipping===!0)&&(K.clippingPlanes=st.uniform),ss(a,Z),S.needsLights=zn(a),S.lightsStateVersion=B,S.needsLights&&(K.ambientLightColor.value=w.state.ambient,K.lightProbe.value=w.state.probe,K.directionalLights.value=w.state.directional,K.directionalLightShadows.value=w.state.directionalShadow,K.spotLights.value=w.state.spot,K.spotLightShadows.value=w.state.spotShadow,K.rectAreaLights.value=w.state.rectArea,K.ltc_1.value=w.state.rectAreaLTC1,K.ltc_2.value=w.state.rectAreaLTC2,K.pointLights.value=w.state.point,K.pointLightShadows.value=w.state.pointShadow,K.hemisphereLights.value=w.state.hemi,K.directionalShadowMap.value=w.state.directionalShadowMap,K.directionalShadowMatrix.value=w.state.directionalShadowMatrix,K.spotShadowMap.value=w.state.spotShadowMap,K.spotLightMatrix.value=w.state.spotLightMatrix,K.spotLightMap.value=w.state.spotLightMap,K.pointShadowMap.value=w.state.pointShadowMap,K.pointShadowMatrix.value=w.state.pointShadowMatrix),S.currentProgram=X,S.uniformsList=null,X}function is(a){if(a.uniformsList===null){let m=a.currentProgram.getUniforms();a.uniformsList=Gi.seqWithValue(m.seq,a.uniforms)}return a.uniformsList}function ss(a,m){let _=Bt.get(a);_.outputColorSpace=m.outputColorSpace,_.batching=m.batching,_.batchingColor=m.batchingColor,_.instancing=m.instancing,_.instancingColor=m.instancingColor,_.instancingMorph=m.instancingMorph,_.skinning=m.skinning,_.morphTargets=m.morphTargets,_.morphNormals=m.morphNormals,_.morphColors=m.morphColors,_.morphTargetsCount=m.morphTargetsCount,_.numClippingPlanes=m.numClippingPlanes,_.numIntersection=m.numClipIntersection,_.vertexAlphas=m.vertexAlphas,_.vertexTangents=m.vertexTangents,_.toneMapping=m.toneMapping}function Vr(a,m,_,S,w){m.isScene!==!0&&(m=qt),A.resetTextureUnits();let I=m.fog,B=S.isMeshStandardMaterial?m.environment:null,Z=O===null?E.outputColorSpace:O.isXRRenderTarget===!0?O.texture.colorSpace:Fn,G=(S.isMeshStandardMaterial?k:y).get(S.envMap||B),W=S.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,X=!!_.attributes.tangent&&(!!S.normalMap||S.anisotropy>0),K=!!_.morphAttributes.position,ut=!!_.morphAttributes.normal,mt=!!_.morphAttributes.color,Et=Kn;S.toneMapped&&(O===null||O.isXRRenderTarget===!0)&&(Et=E.toneMapping);let St=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,_t=St!==void 0?St.length:0,ct=Bt.get(S),te=p.state.lights;if(ht===!0&&(ft===!0||a!==b)){let Jt=a===b&&S.id===T;st.setState(S,a,Jt)}let Gt=!1;S.version===ct.__version?(ct.needsLights&&ct.lightsStateVersion!==te.state.version||ct.outputColorSpace!==Z||w.isBatchedMesh&&ct.batching===!1||!w.isBatchedMesh&&ct.batching===!0||w.isBatchedMesh&&ct.batchingColor===!0&&w.colorTexture===null||w.isBatchedMesh&&ct.batchingColor===!1&&w.colorTexture!==null||w.isInstancedMesh&&ct.instancing===!1||!w.isInstancedMesh&&ct.instancing===!0||w.isSkinnedMesh&&ct.skinning===!1||!w.isSkinnedMesh&&ct.skinning===!0||w.isInstancedMesh&&ct.instancingColor===!0&&w.instanceColor===null||w.isInstancedMesh&&ct.instancingColor===!1&&w.instanceColor!==null||w.isInstancedMesh&&ct.instancingMorph===!0&&w.morphTexture===null||w.isInstancedMesh&&ct.instancingMorph===!1&&w.morphTexture!==null||ct.envMap!==G||S.fog===!0&&ct.fog!==I||ct.numClippingPlanes!==void 0&&(ct.numClippingPlanes!==st.numPlanes||ct.numIntersection!==st.numIntersection)||ct.vertexAlphas!==W||ct.vertexTangents!==X||ct.morphTargets!==K||ct.morphNormals!==ut||ct.morphColors!==mt||ct.toneMapping!==Et||ct.morphTargetsCount!==_t)&&(Gt=!0):(Gt=!0,ct.__version=S.version);let me=ct.currentProgram;Gt===!0&&(me=vi(S,m,w));let le=!1,Vt=!1,ge=!1,ee=me.getUniforms(),ue=ct.uniforms;if(Dt.useProgram(me.program)&&(le=!0,Vt=!0,ge=!0),S.id!==T&&(T=S.id,Vt=!0),le||b!==a){Dt.buffers.depth.getReversed()?(xt.copy(a.projectionMatrix),su(xt),ru(xt),ee.setValue(L,"projectionMatrix",xt)):ee.setValue(L,"projectionMatrix",a.projectionMatrix),ee.setValue(L,"viewMatrix",a.matrixWorldInverse);let Te=ee.map.cameraPosition;Te!==void 0&&Te.setValue(L,yt.setFromMatrixPosition(a.matrixWorld)),Zt.logarithmicDepthBuffer&&ee.setValue(L,"logDepthBufFC",2/(Math.log(a.far+1)/Math.LN2)),(S.isMeshPhongMaterial||S.isMeshToonMaterial||S.isMeshLambertMaterial||S.isMeshBasicMaterial||S.isMeshStandardMaterial||S.isShaderMaterial)&&ee.setValue(L,"isOrthographic",a.isOrthographicCamera===!0),b!==a&&(b=a,Vt=!0,ge=!0)}if(w.isSkinnedMesh){ee.setOptional(L,w,"bindMatrix"),ee.setOptional(L,w,"bindMatrixInverse");let Jt=w.skeleton;Jt&&(Jt.boneTexture===null&&Jt.computeBoneTexture(),ee.setValue(L,"boneTexture",Jt.boneTexture,A))}w.isBatchedMesh&&(ee.setOptional(L,w,"batchingTexture"),ee.setValue(L,"batchingTexture",w._matricesTexture,A),ee.setOptional(L,w,"batchingIdTexture"),ee.setValue(L,"batchingIdTexture",w._indirectTexture,A),ee.setOptional(L,w,"batchingColorTexture"),w._colorsTexture!==null&&ee.setValue(L,"batchingColorTexture",w._colorsTexture,A));let se=_.morphAttributes;if((se.position!==void 0||se.normal!==void 0||se.color!==void 0)&&Ct.update(w,_,me),(Vt||ct.receiveShadow!==w.receiveShadow)&&(ct.receiveShadow=w.receiveShadow,ee.setValue(L,"receiveShadow",w.receiveShadow)),S.isMeshGouraudMaterial&&S.envMap!==null&&(ue.envMap.value=G,ue.flipEnvMap.value=G.isCubeTexture&&G.isRenderTargetTexture===!1?-1:1),S.isMeshStandardMaterial&&S.envMap===null&&m.environment!==null&&(ue.envMapIntensity.value=m.environmentIntensity),Vt&&(ee.setValue(L,"toneMappingExposure",E.toneMappingExposure),ct.needsLights&&yn(ue,ge),I&&S.fog===!0&&j.refreshFogUniforms(ue,I),j.refreshMaterialUniforms(ue,S,V,rt,p.state.transmissionRenderTarget[a.id]),Gi.upload(L,is(ct),ue,A)),S.isShaderMaterial&&S.uniformsNeedUpdate===!0&&(Gi.upload(L,is(ct),ue,A),S.uniformsNeedUpdate=!1),S.isSpriteMaterial&&ee.setValue(L,"center",w.center),ee.setValue(L,"modelViewMatrix",w.modelViewMatrix),ee.setValue(L,"normalMatrix",w.normalMatrix),ee.setValue(L,"modelMatrix",w.matrixWorld),S.isShaderMaterial||S.isRawShaderMaterial){let Jt=S.uniformsGroups;for(let Te=0,He=Jt.length;Te<He;Te++){let We=Jt[Te];D.update(We,me),D.bind(We,me)}}return me}function yn(a,m){a.ambientLightColor.needsUpdate=m,a.lightProbe.needsUpdate=m,a.directionalLights.needsUpdate=m,a.directionalLightShadows.needsUpdate=m,a.pointLights.needsUpdate=m,a.pointLightShadows.needsUpdate=m,a.spotLights.needsUpdate=m,a.spotLightShadows.needsUpdate=m,a.rectAreaLights.needsUpdate=m,a.hemisphereLights.needsUpdate=m}function zn(a){return a.isMeshLambertMaterial||a.isMeshToonMaterial||a.isMeshPhongMaterial||a.isMeshStandardMaterial||a.isShadowMaterial||a.isShaderMaterial&&a.lights===!0}this.getActiveCubeFace=function(){return P},this.getActiveMipmapLevel=function(){return U},this.getRenderTarget=function(){return O},this.setRenderTargetTextures=function(a,m,_){Bt.get(a.texture).__webglTexture=m,Bt.get(a.depthTexture).__webglTexture=_;let S=Bt.get(a);S.__hasExternalTextures=!0,S.__autoAllocateDepthBuffer=_===void 0,S.__autoAllocateDepthBuffer||Yt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),S.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(a,m){let _=Bt.get(a);_.__webglFramebuffer=m,_.__useDefaultFramebuffer=m===void 0},this.setRenderTarget=function(a,m=0,_=0){O=a,P=m,U=_;let S=!0,w=null,I=!1,B=!1;if(a){let G=Bt.get(a);if(G.__useDefaultFramebuffer!==void 0)Dt.bindFramebuffer(L.FRAMEBUFFER,null),S=!1;else if(G.__webglFramebuffer===void 0)A.setupRenderTarget(a);else if(G.__hasExternalTextures)A.rebindTextures(a,Bt.get(a.texture).__webglTexture,Bt.get(a.depthTexture).__webglTexture);else if(a.depthBuffer){let K=a.depthTexture;if(G.__boundDepthTexture!==K){if(K!==null&&Bt.has(K)&&(a.width!==K.image.width||a.height!==K.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(a)}}let W=a.texture;(W.isData3DTexture||W.isDataArrayTexture||W.isCompressedArrayTexture)&&(B=!0);let X=Bt.get(a).__webglFramebuffer;a.isWebGLCubeRenderTarget?(Array.isArray(X[m])?w=X[m][_]:w=X[m],I=!0):a.samples>0&&A.useMultisampledRTT(a)===!1?w=Bt.get(a).__webglMultisampledFramebuffer:Array.isArray(X)?w=X[_]:w=X,N.copy(a.viewport),Q.copy(a.scissor),Y=a.scissorTest}else N.copy(It).multiplyScalar(V).floor(),Q.copy(Nt).multiplyScalar(V).floor(),Y=Xt;if(Dt.bindFramebuffer(L.FRAMEBUFFER,w)&&S&&Dt.drawBuffers(a,w),Dt.viewport(N),Dt.scissor(Q),Dt.setScissorTest(Y),I){let G=Bt.get(a.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+m,G.__webglTexture,_)}else if(B){let G=Bt.get(a.texture),W=m||0;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,G.__webglTexture,_||0,W)}T=-1},this.readRenderTargetPixels=function(a,m,_,S,w,I,B){if(!(a&&a.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Z=Bt.get(a).__webglFramebuffer;if(a.isWebGLCubeRenderTarget&&B!==void 0&&(Z=Z[B]),Z){Dt.bindFramebuffer(L.FRAMEBUFFER,Z);try{let G=a.texture,W=G.format,X=G.type;if(!Zt.textureFormatReadable(W)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Zt.textureTypeReadable(X)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}m>=0&&m<=a.width-S&&_>=0&&_<=a.height-w&&L.readPixels(m,_,S,w,Pt.convert(W),Pt.convert(X),I)}finally{let G=O!==null?Bt.get(O).__webglFramebuffer:null;Dt.bindFramebuffer(L.FRAMEBUFFER,G)}}},this.readRenderTargetPixelsAsync=async function(a,m,_,S,w,I,B){if(!(a&&a.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Z=Bt.get(a).__webglFramebuffer;if(a.isWebGLCubeRenderTarget&&B!==void 0&&(Z=Z[B]),Z){let G=a.texture,W=G.format,X=G.type;if(!Zt.textureFormatReadable(W))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Zt.textureTypeReadable(X))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(m>=0&&m<=a.width-S&&_>=0&&_<=a.height-w){Dt.bindFramebuffer(L.FRAMEBUFFER,Z);let K=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,K),L.bufferData(L.PIXEL_PACK_BUFFER,I.byteLength,L.STREAM_READ),L.readPixels(m,_,S,w,Pt.convert(W),Pt.convert(X),0);let ut=O!==null?Bt.get(O).__webglFramebuffer:null;Dt.bindFramebuffer(L.FRAMEBUFFER,ut);let mt=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await iu(L,mt,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,K),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,I),L.deleteBuffer(K),L.deleteSync(mt),I}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(a,m=null,_=0){a.isTexture!==!0&&(ds("WebGLRenderer: copyFramebufferToTexture function signature has changed."),m=arguments[0]||null,a=arguments[1]);let S=Math.pow(2,-_),w=Math.floor(a.image.width*S),I=Math.floor(a.image.height*S),B=m!==null?m.x:0,Z=m!==null?m.y:0;A.setTexture2D(a,0),L.copyTexSubImage2D(L.TEXTURE_2D,_,0,0,B,Z,w,I),Dt.unbindTexture()},this.copyTextureToTexture=function(a,m,_=null,S=null,w=0){a.isTexture!==!0&&(ds("WebGLRenderer: copyTextureToTexture function signature has changed."),S=arguments[0]||null,a=arguments[1],m=arguments[2],w=arguments[3]||0,_=null);let I,B,Z,G,W,X,K,ut,mt,Et=a.isCompressedTexture?a.mipmaps[w]:a.image;_!==null?(I=_.max.x-_.min.x,B=_.max.y-_.min.y,Z=_.isBox3?_.max.z-_.min.z:1,G=_.min.x,W=_.min.y,X=_.isBox3?_.min.z:0):(I=Et.width,B=Et.height,Z=Et.depth||1,G=0,W=0,X=0),S!==null?(K=S.x,ut=S.y,mt=S.z):(K=0,ut=0,mt=0);let St=Pt.convert(m.format),_t=Pt.convert(m.type),ct;m.isData3DTexture?(A.setTexture3D(m,0),ct=L.TEXTURE_3D):m.isDataArrayTexture||m.isCompressedArrayTexture?(A.setTexture2DArray(m,0),ct=L.TEXTURE_2D_ARRAY):(A.setTexture2D(m,0),ct=L.TEXTURE_2D),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,m.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,m.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,m.unpackAlignment);let te=L.getParameter(L.UNPACK_ROW_LENGTH),Gt=L.getParameter(L.UNPACK_IMAGE_HEIGHT),me=L.getParameter(L.UNPACK_SKIP_PIXELS),le=L.getParameter(L.UNPACK_SKIP_ROWS),Vt=L.getParameter(L.UNPACK_SKIP_IMAGES);L.pixelStorei(L.UNPACK_ROW_LENGTH,Et.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Et.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,G),L.pixelStorei(L.UNPACK_SKIP_ROWS,W),L.pixelStorei(L.UNPACK_SKIP_IMAGES,X);let ge=a.isDataArrayTexture||a.isData3DTexture,ee=m.isDataArrayTexture||m.isData3DTexture;if(a.isRenderTargetTexture||a.isDepthTexture){let ue=Bt.get(a),se=Bt.get(m),Jt=Bt.get(ue.__renderTarget),Te=Bt.get(se.__renderTarget);Dt.bindFramebuffer(L.READ_FRAMEBUFFER,Jt.__webglFramebuffer),Dt.bindFramebuffer(L.DRAW_FRAMEBUFFER,Te.__webglFramebuffer);for(let He=0;He<Z;He++)ge&&L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Bt.get(a).__webglTexture,w,X+He),a.isDepthTexture?(ee&&L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Bt.get(m).__webglTexture,w,mt+He),L.blitFramebuffer(G,W,I,B,K,ut,I,B,L.DEPTH_BUFFER_BIT,L.NEAREST)):ee?L.copyTexSubImage3D(ct,w,K,ut,mt+He,G,W,I,B):L.copyTexSubImage2D(ct,w,K,ut,mt+He,G,W,I,B);Dt.bindFramebuffer(L.READ_FRAMEBUFFER,null),Dt.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else ee?a.isDataTexture||a.isData3DTexture?L.texSubImage3D(ct,w,K,ut,mt,I,B,Z,St,_t,Et.data):m.isCompressedArrayTexture?L.compressedTexSubImage3D(ct,w,K,ut,mt,I,B,Z,St,Et.data):L.texSubImage3D(ct,w,K,ut,mt,I,B,Z,St,_t,Et):a.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,w,K,ut,I,B,St,_t,Et.data):a.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,w,K,ut,Et.width,Et.height,St,Et.data):L.texSubImage2D(L.TEXTURE_2D,w,K,ut,I,B,St,_t,Et);L.pixelStorei(L.UNPACK_ROW_LENGTH,te),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,Gt),L.pixelStorei(L.UNPACK_SKIP_PIXELS,me),L.pixelStorei(L.UNPACK_SKIP_ROWS,le),L.pixelStorei(L.UNPACK_SKIP_IMAGES,Vt),w===0&&m.generateMipmaps&&L.generateMipmap(ct),Dt.unbindTexture()},this.copyTextureToTexture3D=function(a,m,_=null,S=null,w=0){return a.isTexture!==!0&&(ds("WebGLRenderer: copyTextureToTexture3D function signature has changed."),_=arguments[0]||null,S=arguments[1]||null,a=arguments[2],m=arguments[3],w=arguments[4]||0),ds('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(a,m,_,S,w)},this.initRenderTarget=function(a){Bt.get(a).__webglFramebuffer===void 0&&A.setupRenderTarget(a)},this.initTexture=function(a){a.isCubeTexture?A.setTextureCube(a,0):a.isData3DTexture?A.setTexture3D(a,0):a.isDataArrayTexture||a.isCompressedArrayTexture?A.setTexture2DArray(a,0):A.setTexture2D(a,0),Dt.unbindTexture()},this.resetState=function(){P=0,U=0,O=null,Dt.reset(),zt.reset()},typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return In}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}};var di=class extends Se{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new gn,this.environmentIntensity=1,this.environmentRotation=new gn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},wa=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=aa,this.updateRanges=[],this.version=0,this.uuid=Pn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let s=0,r=this.stride;s<r;s++)this.array[t+s]=e.array[n+s];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Pn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let e=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(e,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=Pn()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},ze=new F,Rr=class i{constructor(t,e,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyMatrix4(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.applyNormalMatrix(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ze.fromBufferAttribute(this,e),ze.transformDirection(t),this.setXYZ(e,ze.x,ze.y,ze.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=hn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=fe(n,this.array)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=fe(e,this.array)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=hn(e,this.array)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=hn(e,this.array)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=hn(e,this.array)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=hn(e,this.array)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=fe(e,this.array),n=fe(n,this.array),s=fe(s,this.array),r=fe(r,this.array)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=s,this.data.array[t+3]=r,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return new Pe(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new i(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},bs=class extends Ln{static get type(){return"SpriteMaterial"}constructor(t){super(),this.isSpriteMaterial=!0,this.color=new Qt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Ni,cs=new F,Di=new F,Ui=new F,Li=new kt,hs=new kt,zc=new ve,rr=new F,us=new F,or=new F,ac=new kt,xo=new kt,lc=new kt,Ir=class extends Se{constructor(t=new bs){if(super(),this.isSprite=!0,this.type="Sprite",Ni===void 0){Ni=new Be;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new wa(e,5);Ni.setIndex([0,1,2,0,2,3]),Ni.setAttribute("position",new Rr(n,3,0,!1)),Ni.setAttribute("uv",new Rr(n,2,3,!1))}this.geometry=Ni,this.material=t,this.center=new kt(.5,.5)}raycast(t,e){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Di.setFromMatrixScale(this.matrixWorld),zc.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Ui.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Di.multiplyScalar(-Ui.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;ar(rr.set(-.5,-.5,0),Ui,o,Di,s,r),ar(us.set(.5,-.5,0),Ui,o,Di,s,r),ar(or.set(.5,.5,0),Ui,o,Di,s,r),ac.set(0,0),xo.set(1,0),lc.set(1,1);let l=t.ray.intersectTriangle(rr,us,or,!1,cs);if(l===null&&(ar(us.set(-.5,.5,0),Ui,o,Di,s,r),xo.set(0,1),l=t.ray.intersectTriangle(rr,or,us,!1,cs),l===null))return;let c=t.ray.origin.distanceTo(cs);c<t.near||c>t.far||e.push({distance:c,point:cs.clone(),uv:qn.getInterpolation(cs,rr,us,or,ac,xo,lc,new kt),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}};function ar(i,t,e,n,s,r){Li.subVectors(i,e).addScalar(.5).multiply(n),s!==void 0?(hs.x=r*Li.x-s*Li.y,hs.y=s*Li.x+r*Li.y):hs.copy(Li),i.copy(t),i.x+=hs.x,i.y+=hs.y,i.applyMatrix4(zc)}var ws=class extends Fe{constructor(t=null,e=1,n=1,s,r,o,l,c,h=$e,u=$e,f,d){super(null,o,l,c,h,u,s,r,f,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ea=class extends Ln{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new Qt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},cc=new ve,Ta=new ys,lr=new jn,cr=new F,Es=class extends Se{constructor(t=new Be,e=new Ea){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),lr.copy(n.boundingSphere),lr.applyMatrix4(s),lr.radius+=r,t.ray.intersectsSphere(lr)===!1)return;cc.copy(s).invert(),Ta.copy(t.ray).applyMatrix4(cc);let l=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=l*l,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),g=Math.min(h.count,o.start+o.count);for(let x=d,M=g;x<M;x++){let v=h.getX(x);cr.fromBufferAttribute(f,v),hc(cr,v,c,s,t,e,this)}}else{let d=Math.max(0,o.start),g=Math.min(f.count,o.start+o.count);for(let x=d,M=g;x<M;x++)cr.fromBufferAttribute(f,x),hc(cr,x,c,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let l=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[l]=r}}}}};function hc(i,t,e,n,s,r,o){let l=Ta.distanceSqToPoint(i);if(l<e){let c=new F;Ta.closestPointToPoint(i,c),c.applyMatrix4(n);let h=s.ray.origin.distanceTo(c);if(h<s.near||h>s.far)return;r.push({distance:h,distanceToRay:Math.sqrt(l),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var _n=class extends Fe{constructor(t,e,n,s,r,o,l,c,h){super(t,e,n,s,r,o,l,c,h),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Pr=class i extends Be{constructor(t=[new kt(0,-.5),new kt(.5,0),new kt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=Ce(s,0,Math.PI*2);let r=[],o=[],l=[],c=[],h=[],u=1/e,f=new F,d=new kt,g=new F,x=new F,M=new F,v=0,p=0;for(let R=0;R<=t.length-1;R++)switch(R){case 0:v=t[R+1].x-t[R].x,p=t[R+1].y-t[R].y,g.x=p*1,g.y=-v,g.z=p*0,M.copy(g),g.normalize(),c.push(g.x,g.y,g.z);break;case t.length-1:c.push(M.x,M.y,M.z);break;default:v=t[R+1].x-t[R].x,p=t[R+1].y-t[R].y,g.x=p*1,g.y=-v,g.z=p*0,x.copy(g),g.x+=M.x,g.y+=M.y,g.z+=M.z,g.normalize(),c.push(g.x,g.y,g.z),M.copy(x)}for(let R=0;R<=e;R++){let C=n+R*u*s,E=Math.sin(C),z=Math.cos(C);for(let P=0;P<=t.length-1;P++){f.x=t[P].x*E,f.y=t[P].y,f.z=t[P].x*z,o.push(f.x,f.y,f.z),d.x=R/e,d.y=P/(t.length-1),l.push(d.x,d.y);let U=c[3*P+0]*E,O=c[3*P+1],T=c[3*P+0]*z;h.push(U,O,T)}}for(let R=0;R<e;R++)for(let C=0;C<t.length-1;C++){let E=C+R*t.length,z=E,P=E+t.length,U=E+t.length+1,O=E+1;r.push(z,P,O),r.push(U,O,P)}this.setIndex(r),this.setAttribute("position",new ye(o,3)),this.setAttribute("uv",new ye(l,2)),this.setAttribute("normal",new ye(h,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var Ts=class i extends Be{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],l=[],c=[],h=new F,u=new kt;o.push(0,0,0),l.push(0,0,1),c.push(.5,.5);for(let f=0,d=3;f<=e;f++,d+=3){let g=n+f/e*s;h.x=t*Math.cos(g),h.y=t*Math.sin(g),o.push(h.x,h.y,h.z),l.push(0,0,1),u.x=(o[d]/t+1)/2,u.y=(o[d+1]/t+1)/2,c.push(u.x,u.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new ye(o,3)),this.setAttribute("normal",new ye(l,3)),this.setAttribute("uv",new ye(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}};var tn=class extends Ln{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Qt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Qt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Rc,this.normalScale=new kt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new gn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Nr=class extends tn{static get type(){return"MeshPhysicalMaterial"}constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new kt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Ce(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Qt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Qt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Qt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}};function hr(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function ig(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Ki=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let l=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===l)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let l=e[1];t<l&&(n=2,r=l);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let l=n+o>>>1;t<e[l]?o=l:n=l+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Aa=class extends Ki{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ul,endingEnd:ul}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,l=s[r],c=s[o];if(l===void 0)switch(this.getSettings_().endingStart){case fl:r=t,l=2*e-n;break;case dl:r=s.length-2,l=e+s[r]-s[r+1];break;default:r=t,l=n}if(c===void 0)switch(this.getSettings_().endingEnd){case fl:o=t,c=2*n-e;break;case dl:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let h=(n-e)*.5,u=this.valueSize;this._weightPrev=h/(e-l),this._weightNext=h/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,l=this.valueSize,c=t*l,h=c-l,u=this._offsetPrev,f=this._offsetNext,d=this._weightPrev,g=this._weightNext,x=(n-e)/(s-e),M=x*x,v=M*x,p=-d*v+2*d*M-d*x,R=(1+d)*v+(-1.5-2*d)*M+(-.5+d)*x+1,C=(-1-g)*v+(1.5+g)*M+.5*x,E=g*v-g*M;for(let z=0;z!==l;++z)r[z]=p*o[u+z]+R*o[h+z]+C*o[c+z]+E*o[f+z];return r}},Ca=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,l=this.valueSize,c=t*l,h=c-l,u=(n-e)/(s-e),f=1-u;for(let d=0;d!==l;++d)r[d]=o[h+d]*f+o[c+d]*u;return r}},Ra=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},un=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=hr(e,this.TimeBufferType),this.values=hr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:hr(t.times,Array),values:hr(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ra(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ca(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Aa(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case vr:e=this.InterpolantFactoryMethodDiscrete;break;case oa:e=this.InterpolantFactoryMethodLinear;break;case Xr:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return vr;case this.InterpolantFactoryMethodLinear:return oa;case this.InterpolantFactoryMethodSmooth:return Xr}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let l=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*l,o*l)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let l=0;l!==r;l++){let c=n[l];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,l,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,l,c,o),t=!1;break}o=c}if(s!==void 0&&ig(s))for(let l=0,c=s.length;l!==c;++l){let h=s[l];if(isNaN(h)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,l,h),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Xr,r=t.length-1,o=1;for(let l=1;l<r;++l){let c=!1,h=t[l],u=t[l+1];if(h!==u&&(l!==1||h!==t[0]))if(s)c=!0;else{let f=l*n,d=f-n,g=f+n;for(let x=0;x!==n;++x){let M=e[f+x];if(M!==e[d+x]||M!==e[g+x]){c=!0;break}}}if(c){if(l!==o){t[o]=t[l];let f=l*n,d=o*n;for(let g=0;g!==n;++g)e[d+g]=e[f+g]}++o}}if(r>0){t[o]=t[r];for(let l=r*n,c=o*n,h=0;h!==n;++h)e[c+h]=e[l+h];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};un.prototype.TimeBufferType=Float32Array;un.prototype.ValueBufferType=Float32Array;un.prototype.DefaultInterpolation=oa;var pi=class extends un{constructor(t,e,n){super(t,e,n)}};pi.prototype.ValueTypeName="bool";pi.prototype.ValueBufferType=Array;pi.prototype.DefaultInterpolation=vr;pi.prototype.InterpolantFactoryMethodLinear=void 0;pi.prototype.InterpolantFactoryMethodSmooth=void 0;var Ia=class extends un{};Ia.prototype.ValueTypeName="color";var Pa=class extends un{};Pa.prototype.ValueTypeName="number";var Na=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,l=this.valueSize,c=(n-e)/(s-e),h=t*l;for(let u=h+l;h!==u;h+=4)Qn.slerpFlat(r,0,o,h-l,o,h,c);return r}},Dr=class extends un{InterpolantFactoryMethodLinear(t){return new Na(this.times,this.values,this.getValueSize(),t)}};Dr.prototype.ValueTypeName="quaternion";Dr.prototype.InterpolantFactoryMethodSmooth=void 0;var mi=class extends un{constructor(t,e,n){super(t,e,n)}};mi.prototype.ValueTypeName="string";mi.prototype.ValueBufferType=Array;mi.prototype.DefaultInterpolation=vr;mi.prototype.InterpolantFactoryMethodLinear=void 0;mi.prototype.InterpolantFactoryMethodSmooth=void 0;var Da=class extends un{};Da.prototype.ValueTypeName="vector";var uc={enabled:!1,files:{},add:function(i,t){this.enabled!==!1&&(this.files[i]=t)},get:function(i){if(this.enabled!==!1)return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}},Ua=class{constructor(t,e,n){let s=this,r=!1,o=0,l=0,c,h=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(u){l++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,l),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,l),o===l&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,f){return h.push(u,f),this},this.removeHandler=function(u){let f=h.indexOf(u);return f!==-1&&h.splice(f,2),this},this.getHandler=function(u){for(let f=0,d=h.length;f<d;f+=2){let g=h[f],x=h[f+1];if(g.global&&(g.lastIndex=0),g.test(u))return x}return null}}},sg=new Ua,As=class{constructor(t){this.manager=t!==void 0?t:sg,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};As.DEFAULT_MATERIAL_NAME="__DEFAULT";var Tn={},La=class extends Error{constructor(t,e){super(t),this.response=e}},Oa=class extends As{constructor(t){super(t)}load(t,e,n,s){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=uc.get(t);if(r!==void 0)return this.manager.itemStart(t),setTimeout(()=>{e&&e(r),this.manager.itemEnd(t)},0),r;if(Tn[t]!==void 0){Tn[t].push({onLoad:e,onProgress:n,onError:s});return}Tn[t]=[],Tn[t].push({onLoad:e,onProgress:n,onError:s});let o=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin"}),l=this.mimeType,c=this.responseType;fetch(o).then(h=>{if(h.status===200||h.status===0){if(h.status===0&&console.warn("THREE.FileLoader: HTTP Status 0 received."),typeof ReadableStream=="undefined"||h.body===void 0||h.body.getReader===void 0)return h;let u=Tn[t],f=h.body.getReader(),d=h.headers.get("X-File-Size")||h.headers.get("Content-Length"),g=d?parseInt(d):0,x=g!==0,M=0,v=new ReadableStream({start(p){R();function R(){f.read().then(({done:C,value:E})=>{if(C)p.close();else{M+=E.byteLength;let z=new ProgressEvent("progress",{lengthComputable:x,loaded:M,total:g});for(let P=0,U=u.length;P<U;P++){let O=u[P];O.onProgress&&O.onProgress(z)}p.enqueue(E),R()}},C=>{p.error(C)})}}});return new Response(v)}else throw new La(`fetch for "${h.url}" responded with ${h.status}: ${h.statusText}`,h)}).then(h=>{switch(c){case"arraybuffer":return h.arrayBuffer();case"blob":return h.blob();case"document":return h.text().then(u=>new DOMParser().parseFromString(u,l));case"json":return h.json();default:if(l===void 0)return h.text();{let f=/charset="?([^;"\s]*)"?/i.exec(l),d=f&&f[1]?f[1].toLowerCase():void 0,g=new TextDecoder(d);return h.arrayBuffer().then(x=>g.decode(x))}}}).then(h=>{uc.add(t,h);let u=Tn[t];delete Tn[t];for(let f=0,d=u.length;f<d;f++){let g=u[f];g.onLoad&&g.onLoad(h)}}).catch(h=>{let u=Tn[t];if(u===void 0)throw this.manager.itemError(t),h;delete Tn[t];for(let f=0,d=u.length;f<d;f++){let g=u[f];g.onError&&g.onError(h)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}};var Ur=class extends As{constructor(t){super(t)}load(t,e,n,s){let r=this,o=new ws,l=new Oa(this.manager);return l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setPath(this.path),l.setWithCredentials(r.withCredentials),l.load(t,function(c){let h;try{h=r.parse(c)}catch(u){if(s!==void 0)s(u);else{console.error(u);return}}h.image!==void 0?o.image=h.image:h.data!==void 0&&(o.image.width=h.width,o.image.height=h.height,o.image.data=h.data),o.wrapS=h.wrapS!==void 0?h.wrapS:Rn,o.wrapT=h.wrapT!==void 0?h.wrapT:Rn,o.magFilter=h.magFilter!==void 0?h.magFilter:Ie,o.minFilter=h.minFilter!==void 0?h.minFilter:Ie,o.anisotropy=h.anisotropy!==void 0?h.anisotropy:1,h.colorSpace!==void 0&&(o.colorSpace=h.colorSpace),h.flipY!==void 0&&(o.flipY=h.flipY),h.format!==void 0&&(o.format=h.format),h.type!==void 0&&(o.type=h.type),h.mipmaps!==void 0&&(o.mipmaps=h.mipmaps,o.minFilter=Yn),h.mipmapCount===1&&(o.minFilter=Ie),h.generateMipmaps!==void 0&&(o.generateMipmaps=h.generateMipmaps),o.needsUpdate=!0,e&&e(o,h)},n,s),o}};var $i=class extends Se{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Qt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Cs=class extends $i{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Se.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Qt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},yo=new ve,fc=new F,dc=new F,Rs=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new kt(512,512),this.map=null,this.mapPass=null,this.matrix=new ve,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ss,this._frameExtents=new kt(1,1),this._viewportCount=1,this._viewports=[new pe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;fc.setFromMatrixPosition(t.matrixWorld),e.position.copy(fc),dc.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(dc),e.updateMatrixWorld(),yo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(yo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(yo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Fa=class extends Rs{constructor(){super(new Re(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(t){let e=this.camera,n=qi*2*t.angle*this.focus,s=this.mapSize.width/this.mapSize.height,r=t.distance||e.far;(n!==e.fov||s!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=s,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this}},Lr=class extends $i{constructor(t,e,n=0,s=Math.PI/3,r=0,o=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Se.DEFAULT_UP),this.updateMatrix(),this.target=new Se,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new Fa}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}},pc=new ve,fs=new F,Mo=new F,Ba=class extends Rs{constructor(){super(new Re(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new kt(4,2),this._viewportCount=6,this._viewports=[new pe(2,1,1,1),new pe(0,1,1,1),new pe(3,1,1,1),new pe(1,1,1,1),new pe(3,0,1,1),new pe(1,0,1,1)],this._cubeDirections=[new F(1,0,0),new F(-1,0,0),new F(0,0,1),new F(0,0,-1),new F(0,1,0),new F(0,-1,0)],this._cubeUps=[new F(0,1,0),new F(0,1,0),new F(0,1,0),new F(0,1,0),new F(0,0,1),new F(0,0,-1)]}updateMatrices(t,e=0){let n=this.camera,s=this.matrix,r=t.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),fs.setFromMatrixPosition(t.matrixWorld),n.position.copy(fs),Mo.copy(n.position),Mo.add(this._cubeDirections[e]),n.up.copy(this._cubeUps[e]),n.lookAt(Mo),n.updateMatrixWorld(),s.makeTranslation(-fs.x,-fs.y,-fs.z),pc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(pc)}},Or=class extends $i{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new Ba}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}},za=class extends Rs{constructor(){super(new Tr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Ji=class extends $i{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Se.DEFAULT_UP),this.updateMatrix(),this.target=new Se,this.shadow=new za}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var ja="\\[\\]\\.:\\/",rg=new RegExp("["+ja+"]","g"),tl="[^"+ja+"]",og="[^"+ja.replace("\\.","")+"]",ag=/((?:WC+[\/:])*)/.source.replace("WC",tl),lg=/(WCOD+)?/.source.replace("WCOD",og),cg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",tl),hg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",tl),ug=new RegExp("^"+ag+lg+cg+hg+"$"),fg=["material","materials","bones","map"],Ga=class{constructor(t,e,n){let s=n||_e.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},_e=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(rg,"")}static parseTrackName(t){let e=ug.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);fg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let l=r[o];if(l.name===e||l.uuid===e)return l;let c=n(l.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let h=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===h){h=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(h!==void 0){if(t[h]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[h]}}let o=t[s];if(o===void 0){let h=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+h+"."+s+" but it wasn't found.",t);return}let l=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?l=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(l=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][l]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};_e.Composite=Ga;_e.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};_e.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};_e.prototype.GetterByBindingType=[_e.prototype._getValue_direct,_e.prototype._getValue_array,_e.prototype._getValue_arrayElement,_e.prototype._getValue_toArray];_e.prototype.SetterByBindingTypeAndVersioning=[[_e.prototype._setValue_direct,_e.prototype._setValue_direct_setNeedsUpdate,_e.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_array,_e.prototype._setValue_array_setNeedsUpdate,_e.prototype._setValue_array_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_arrayElement,_e.prototype._setValue_arrayElement_setNeedsUpdate,_e.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[_e.prototype._setValue_fromArray,_e.prototype._setValue_fromArray_setNeedsUpdate,_e.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Lg=new Float32Array(1);var mc=new ve,Is=class{constructor(t,e,n=0,s=1/0){this.ray=new ys(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Ms,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return mc.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(mc),this}intersectObject(t,e=!0,n=[]){return ka(t,this,n,e),n.sort(gc),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)ka(t[s],this,n,e);return n.sort(gc),n}};function gc(i,t){return i.distance-t.distance}function ka(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,l=r.length;o<l;o++)ka(r[o],t,e,!0)}}typeof __THREE_DEVTOOLS__!="undefined"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Ha}}));typeof window!="undefined"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Ha);var en=Uint8Array,ji=Uint16Array,pg=Int32Array,Gc=new en([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),kc=new en([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),mg=new en([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Hc=function(i,t){for(var e=new ji(31),n=0;n<31;++n)e[n]=t+=1<<i[n-1];for(var s=new pg(e[30]),n=1;n<30;++n)for(var r=e[n];r<e[n+1];++r)s[r]=r-e[n]<<5|n;return{b:e,r:s}},Vc=Hc(Gc,2),Wc=Vc.b,gg=Vc.r;Wc[28]=258,gg[258]=28;var Xc=Hc(kc,0),vg=Xc.b,Og=Xc.r,il=new ji(32768);for(he=0;he<32768;++he)Bn=(he&43690)>>1|(he&21845)<<1,Bn=(Bn&52428)>>2|(Bn&13107)<<2,Bn=(Bn&61680)>>4|(Bn&3855)<<4,il[he]=((Bn&65280)>>8|(Bn&255)<<8)>>1;var Bn,he,Ns=function(i,t,e){for(var n=i.length,s=0,r=new ji(t);s<n;++s)i[s]&&++r[i[s]-1];var o=new ji(t);for(s=1;s<t;++s)o[s]=o[s-1]+r[s-1]<<1;var l;if(e){l=new ji(1<<t);var c=15-t;for(s=0;s<n;++s)if(i[s])for(var h=s<<4|i[s],u=t-i[s],f=o[i[s]-1]++<<u,d=f|(1<<u)-1;f<=d;++f)l[il[f]>>c]=h}else for(l=new ji(n),s=0;s<n;++s)i[s]&&(l[s]=il[o[i[s]-1]++]>>15-i[s]);return l},Ds=new en(288);for(he=0;he<144;++he)Ds[he]=8;var he;for(he=144;he<256;++he)Ds[he]=9;var he;for(he=256;he<280;++he)Ds[he]=7;var he;for(he=280;he<288;++he)Ds[he]=8;var he,qc=new en(32);for(he=0;he<32;++he)qc[he]=5;var he;var _g=Ns(Ds,9,1);var xg=Ns(qc,5,1),el=function(i){for(var t=i[0],e=1;e<i.length;++e)i[e]>t&&(t=i[e]);return t},fn=function(i,t,e){var n=t/8|0;return(i[n]|i[n+1]<<8)>>(t&7)&e},nl=function(i,t){var e=t/8|0;return(i[e]|i[e+1]<<8|i[e+2]<<16)>>(t&7)},yg=function(i){return(i+7)/8|0},Mg=function(i,t,e){return(t==null||t<0)&&(t=0),(e==null||e>i.length)&&(e=i.length),new en(i.subarray(t,e))};var Sg=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","extra field too long","date not in range 1980-2099","filename too long","stream finishing","invalid zip data"],dn=function(i,t,e){var n=new Error(t||Sg[i]);if(n.code=i,Error.captureStackTrace&&Error.captureStackTrace(n,dn),!e)throw n;return n},bg=function(i,t,e,n){var s=i.length,r=n?n.length:0;if(!s||t.f&&!t.l)return e||new en(0);var o=!e,l=o||t.i!=2,c=t.i;o&&(e=new en(s*3));var h=function(qt){var Ht=e.length;if(qt>Ht){var jt=new en(Math.max(Ht*2,qt));jt.set(e),e=jt}},u=t.f||0,f=t.p||0,d=t.b||0,g=t.l,x=t.d,M=t.m,v=t.n,p=s*8;do{if(!g){u=fn(i,f,1);var R=fn(i,f+1,3);if(f+=3,R)if(R==1)g=_g,x=xg,M=9,v=5;else if(R==2){var P=fn(i,f,31)+257,U=fn(i,f+10,15)+4,O=P+fn(i,f+5,31)+1;f+=14;for(var T=new en(O),b=new en(19),N=0;N<U;++N)b[mg[N]]=fn(i,f+N*3,7);f+=U*3;for(var Q=el(b),Y=(1<<Q)-1,$=Ns(b,Q,1),N=0;N<O;){var ot=$[fn(i,f,Y)];f+=ot&15;var C=ot>>4;if(C<16)T[N++]=C;else{var J=0,rt=0;for(C==16?(rt=3+fn(i,f,3),f+=2,J=T[N-1]):C==17?(rt=3+fn(i,f,7),f+=3):C==18&&(rt=11+fn(i,f,127),f+=7);rt--;)T[N++]=J}}var V=T.subarray(0,P),gt=T.subarray(P);M=el(V),v=el(gt),g=Ns(V,M,1),x=Ns(gt,v,1)}else dn(1);else{var C=yg(f)+4,E=i[C-4]|i[C-3]<<8,z=C+E;if(z>s){c&&dn(0);break}l&&h(d+E),e.set(i.subarray(C,z),d),t.b=d+=E,t.p=f=z*8,t.f=u;continue}if(f>p){c&&dn(0);break}}l&&h(d+131072);for(var vt=(1<<M)-1,It=(1<<v)-1,Nt=f;;Nt=f){var J=g[nl(i,f)&vt],Xt=J>>4;if(f+=J&15,f>p){c&&dn(0);break}if(J||dn(2),Xt<256)e[d++]=Xt;else if(Xt==256){Nt=f,g=null;break}else{var tt=Xt-254;if(Xt>264){var N=Xt-257,ht=Gc[N];tt=fn(i,f,(1<<ht)-1)+Wc[N],f+=ht}var ft=x[nl(i,f)&It],xt=ft>>4;ft||dn(3),f+=ft&15;var gt=vg[xt];if(xt>3){var ht=kc[xt];gt+=nl(i,f)&(1<<ht)-1,f+=ht}if(f>p){c&&dn(0);break}l&&h(d+131072);var dt=d+tt;if(d<gt){var yt=r-gt,Ot=Math.min(gt,dt);for(yt+d<0&&dn(3);d<Ot;++d)e[d]=n[yt+d]}for(;d<dt;++d)e[d]=e[d-gt]}}t.l=g,t.p=Nt,t.b=d,t.f=u,g&&(u=1,t.m=M,t.d=x,t.n=v)}while(!u);return d!=e.length&&o?Mg(e,0,d):e.subarray(0,d)};var wg=new en(0);var Eg=function(i,t){return((i[0]&15)!=8||i[0]>>4>7||(i[0]<<8|i[1])%31)&&dn(6,"invalid zlib data"),(i[1]>>5&1)==+!t&&dn(6,"invalid zlib data: "+(i[1]&32?"need":"unexpected")+" dictionary"),(i[1]>>3&4)+2};function Us(i,t){return bg(i.subarray(Eg(i,t&&t.dictionary),-4),{i:2},t&&t.out,t&&t.dictionary)}var Tg=typeof TextDecoder!="undefined"&&new TextDecoder,Ag=0;try{Tg.decode(wg,{stream:!0}),Ag=1}catch{}var kr=class extends Ur{constructor(t){super(t),this.type=xn}parse(t){let T=Math.pow(2.7182818,2.2);function b(a,m){let _=0;for(let w=0;w<65536;++w)(w==0||a[w>>3]&1<<(w&7))&&(m[_++]=w);let S=_-1;for(;_<65536;)m[_++]=0;return S}function N(a){for(let m=0;m<16384;m++)a[m]={},a[m].len=0,a[m].lit=0,a[m].p=null}let Q={l:0,c:0,lc:0};function Y(a,m,_,S,w){for(;_<a;)m=m<<8|Tt(S,w),_+=8;_-=a,Q.l=m>>_&(1<<a)-1,Q.c=m,Q.lc=_}let $=new Array(59);function ot(a){for(let _=0;_<=58;++_)$[_]=0;for(let _=0;_<65537;++_)$[a[_]]+=1;let m=0;for(let _=58;_>0;--_){let S=m+$[_]>>1;$[_]=m,m=S}for(let _=0;_<65537;++_){let S=a[_];S>0&&(a[_]=S|$[S]++<<6)}}function J(a,m,_,S,w,I){let B=m,Z=0,G=0;for(;S<=w;S++){if(B.value-m.value>_)return!1;Y(6,Z,G,a,B);let W=Q.l;if(Z=Q.c,G=Q.lc,I[S]=W,W==63){if(B.value-m.value>_)throw new Error("Something wrong with hufUnpackEncTable");Y(8,Z,G,a,B);let X=Q.l+6;if(Z=Q.c,G=Q.lc,S+X>w+1)throw new Error("Something wrong with hufUnpackEncTable");for(;X--;)I[S++]=0;S--}else if(W>=59){let X=W-59+2;if(S+X>w+1)throw new Error("Something wrong with hufUnpackEncTable");for(;X--;)I[S++]=0;S--}}ot(I)}function rt(a){return a&63}function V(a){return a>>6}function gt(a,m,_,S){for(;m<=_;m++){let w=V(a[m]),I=rt(a[m]);if(w>>I)throw new Error("Invalid table entry");if(I>14){let B=S[w>>I-14];if(B.len)throw new Error("Invalid table entry");if(B.lit++,B.p){let Z=B.p;B.p=new Array(B.lit);for(let G=0;G<B.lit-1;++G)B.p[G]=Z[G]}else B.p=new Array(1);B.p[B.lit-1]=m}else if(I){let B=0;for(let Z=1<<14-I;Z>0;Z--){let G=S[(w<<14-I)+B];if(G.len||G.p)throw new Error("Invalid table entry");G.len=I,G.lit=m,B++}}}return!0}let vt={c:0,lc:0};function It(a,m,_,S){a=a<<8|Tt(_,S),m+=8,vt.c=a,vt.lc=m}let Nt={c:0,lc:0};function Xt(a,m,_,S,w,I,B,Z,G){if(a==m){S<8&&(It(_,S,w,I),_=vt.c,S=vt.lc),S-=8;let W=_>>S;if(W=new Uint8Array([W])[0],Z.value+W>G)return!1;let X=B[Z.value-1];for(;W-- >0;)B[Z.value++]=X}else if(Z.value<G)B[Z.value++]=a;else return!1;Nt.c=_,Nt.lc=S}function tt(a){return a&65535}function ht(a){let m=tt(a);return m>32767?m-65536:m}let ft={a:0,b:0};function xt(a,m){let _=ht(a),w=ht(m),I=_+(w&1)+(w>>1),B=I,Z=I-w;ft.a=B,ft.b=Z}function dt(a,m){let _=tt(a),S=tt(m),w=_-(S>>1)&65535,I=S+w-32768&65535;ft.a=I,ft.b=w}function yt(a,m,_,S,w,I,B){let Z=B<16384,G=_>w?w:_,W=1,X,K;for(;W<=G;)W<<=1;for(W>>=1,X=W,W>>=1;W>=1;){K=0;let ut=K+I*(w-X),mt=I*W,Et=I*X,St=S*W,_t=S*X,ct,te,Gt,me;for(;K<=ut;K+=Et){let le=K,Vt=K+S*(_-X);for(;le<=Vt;le+=_t){let ge=le+St,ee=le+mt,ue=ee+St;Z?(xt(a[le+m],a[ee+m]),ct=ft.a,Gt=ft.b,xt(a[ge+m],a[ue+m]),te=ft.a,me=ft.b,xt(ct,te),a[le+m]=ft.a,a[ge+m]=ft.b,xt(Gt,me),a[ee+m]=ft.a,a[ue+m]=ft.b):(dt(a[le+m],a[ee+m]),ct=ft.a,Gt=ft.b,dt(a[ge+m],a[ue+m]),te=ft.a,me=ft.b,dt(ct,te),a[le+m]=ft.a,a[ge+m]=ft.b,dt(Gt,me),a[ee+m]=ft.a,a[ue+m]=ft.b)}if(_&W){let ge=le+mt;Z?xt(a[le+m],a[ge+m]):dt(a[le+m],a[ge+m]),ct=ft.a,a[ge+m]=ft.b,a[le+m]=ct}}if(w&W){let le=K,Vt=K+S*(_-X);for(;le<=Vt;le+=_t){let ge=le+St;Z?xt(a[le+m],a[ge+m]):dt(a[le+m],a[ge+m]),ct=ft.a,a[ge+m]=ft.b,a[le+m]=ct}}X=W,W>>=1}return K}function Ot(a,m,_,S,w,I,B,Z,G){let W=0,X=0,K=B,ut=Math.trunc(S.value+(w+7)/8);for(;S.value<ut;)for(It(W,X,_,S),W=vt.c,X=vt.lc;X>=14;){let Et=W>>X-14&16383,St=m[Et];if(St.len)X-=St.len,Xt(St.lit,I,W,X,_,S,Z,G,K),W=Nt.c,X=Nt.lc;else{if(!St.p)throw new Error("hufDecode issues");let _t;for(_t=0;_t<St.lit;_t++){let ct=rt(a[St.p[_t]]);for(;X<ct&&S.value<ut;)It(W,X,_,S),W=vt.c,X=vt.lc;if(X>=ct&&V(a[St.p[_t]])==(W>>X-ct&(1<<ct)-1)){X-=ct,Xt(St.p[_t],I,W,X,_,S,Z,G,K),W=Nt.c,X=Nt.lc;break}}if(_t==St.lit)throw new Error("hufDecode issues")}}let mt=8-w&7;for(W>>=mt,X-=mt;X>0;){let Et=m[W<<14-X&16383];if(Et.len)X-=Et.len,Xt(Et.lit,I,W,X,_,S,Z,G,K),W=Nt.c,X=Nt.lc;else throw new Error("hufDecode issues")}return!0}function qt(a,m,_,S,w,I){let B={value:0},Z=_.value,G=Ct(m,_),W=Ct(m,_);_.value+=4;let X=Ct(m,_);if(_.value+=4,G<0||G>=65537||W<0||W>=65537)throw new Error("Something wrong with HUF_ENCSIZE");let K=new Array(65537),ut=new Array(16384);N(ut);let mt=S-(_.value-Z);if(J(a,_,mt,G,W,K),X>8*(S-(_.value-Z)))throw new Error("Something wrong with hufUncompress");gt(K,G,W,ut),Ot(K,ut,a,_,X,W,I,w,B)}function Ht(a,m,_){for(let S=0;S<_;++S)m[S]=a[m[S]]}function jt(a){for(let m=1;m<a.length;m++){let _=a[m-1]+a[m]-128;a[m]=_}}function L(a,m){let _=0,S=Math.floor((a.length+1)/2),w=0,I=a.length-1;for(;!(w>I||(m[w++]=a[_++],w>I));)m[w++]=a[S++]}function xe(a){let m=a.byteLength,_=new Array,S=0,w=new DataView(a);for(;m>0;){let I=w.getInt8(S++);if(I<0){let B=-I;m-=B+1;for(let Z=0;Z<B;Z++)_.push(w.getUint8(S++))}else{let B=I;m-=2;let Z=w.getUint8(S++);for(let G=0;G<B+1;G++)_.push(Z)}}return _}function Yt(a,m,_,S,w,I){let B=new DataView(I.buffer),Z=_[a.idx[0]].width,G=_[a.idx[0]].height,W=3,X=Math.floor(Z/8),K=Math.ceil(Z/8),ut=Math.ceil(G/8),mt=Z-(K-1)*8,Et=G-(ut-1)*8,St={value:0},_t=new Array(W),ct=new Array(W),te=new Array(W),Gt=new Array(W),me=new Array(W);for(let Vt=0;Vt<W;++Vt)me[Vt]=m[a.idx[Vt]],_t[Vt]=Vt<1?0:_t[Vt-1]+K*ut,ct[Vt]=new Float32Array(64),te[Vt]=new Uint16Array(64),Gt[Vt]=new Uint16Array(K*64);for(let Vt=0;Vt<ut;++Vt){let ge=8;Vt==ut-1&&(ge=Et);let ee=8;for(let se=0;se<K;++se){se==K-1&&(ee=mt);for(let Jt=0;Jt<W;++Jt)te[Jt].fill(0),te[Jt][0]=w[_t[Jt]++],Zt(St,S,te[Jt]),Dt(te[Jt],ct[Jt]),re(ct[Jt]);W==3&&Bt(ct);for(let Jt=0;Jt<W;++Jt)A(ct[Jt],Gt[Jt],se*64)}let ue=0;for(let se=0;se<W;++se){let Jt=_[a.idx[se]].type;for(let Te=8*Vt;Te<8*Vt+ge;++Te){ue=me[se][Te];for(let He=0;He<X;++He){let We=He*64+(Te&7)*8;B.setUint16(ue+0*2*Jt,Gt[se][We+0],!0),B.setUint16(ue+1*2*Jt,Gt[se][We+1],!0),B.setUint16(ue+2*2*Jt,Gt[se][We+2],!0),B.setUint16(ue+3*2*Jt,Gt[se][We+3],!0),B.setUint16(ue+4*2*Jt,Gt[se][We+4],!0),B.setUint16(ue+5*2*Jt,Gt[se][We+5],!0),B.setUint16(ue+6*2*Jt,Gt[se][We+6],!0),B.setUint16(ue+7*2*Jt,Gt[se][We+7],!0),ue+=8*2*Jt}}if(X!=K)for(let Te=8*Vt;Te<8*Vt+ge;++Te){let He=me[se][Te]+8*X*2*Jt,We=X*64+(Te&7)*8;for(let Fs=0;Fs<ee;++Fs)B.setUint16(He+Fs*2*Jt,Gt[se][We+Fs],!0)}}}let le=new Uint16Array(Z);B=new DataView(I.buffer);for(let Vt=0;Vt<W;++Vt){_[a.idx[Vt]].decoded=!0;let ge=_[a.idx[Vt]].type;if(_[Vt].type==2)for(let ee=0;ee<G;++ee){let ue=me[Vt][ee];for(let se=0;se<Z;++se)le[se]=B.getUint16(ue+se*2*ge,!0);for(let se=0;se<Z;++se)B.setFloat32(ue+se*2*ge,H(le[se]),!0)}}}function Zt(a,m,_){let S,w=1;for(;w<64;)S=m[a.value],S==65280?w=64:S>>8==255?w+=S&255:(_[w]=S,w++),a.value++}function Dt(a,m){m[0]=H(a[0]),m[1]=H(a[1]),m[2]=H(a[5]),m[3]=H(a[6]),m[4]=H(a[14]),m[5]=H(a[15]),m[6]=H(a[27]),m[7]=H(a[28]),m[8]=H(a[2]),m[9]=H(a[4]),m[10]=H(a[7]),m[11]=H(a[13]),m[12]=H(a[16]),m[13]=H(a[26]),m[14]=H(a[29]),m[15]=H(a[42]),m[16]=H(a[3]),m[17]=H(a[8]),m[18]=H(a[12]),m[19]=H(a[17]),m[20]=H(a[25]),m[21]=H(a[30]),m[22]=H(a[41]),m[23]=H(a[43]),m[24]=H(a[9]),m[25]=H(a[11]),m[26]=H(a[18]),m[27]=H(a[24]),m[28]=H(a[31]),m[29]=H(a[40]),m[30]=H(a[44]),m[31]=H(a[53]),m[32]=H(a[10]),m[33]=H(a[19]),m[34]=H(a[23]),m[35]=H(a[32]),m[36]=H(a[39]),m[37]=H(a[45]),m[38]=H(a[52]),m[39]=H(a[54]),m[40]=H(a[20]),m[41]=H(a[22]),m[42]=H(a[33]),m[43]=H(a[38]),m[44]=H(a[46]),m[45]=H(a[51]),m[46]=H(a[55]),m[47]=H(a[60]),m[48]=H(a[21]),m[49]=H(a[34]),m[50]=H(a[37]),m[51]=H(a[47]),m[52]=H(a[50]),m[53]=H(a[56]),m[54]=H(a[59]),m[55]=H(a[61]),m[56]=H(a[35]),m[57]=H(a[36]),m[58]=H(a[48]),m[59]=H(a[49]),m[60]=H(a[57]),m[61]=H(a[58]),m[62]=H(a[62]),m[63]=H(a[63])}function re(a){let m=.5*Math.cos(.7853975),_=.5*Math.cos(3.14159/16),S=.5*Math.cos(3.14159/8),w=.5*Math.cos(3*3.14159/16),I=.5*Math.cos(5*3.14159/16),B=.5*Math.cos(3*3.14159/8),Z=.5*Math.cos(7*3.14159/16),G=new Array(4),W=new Array(4),X=new Array(4),K=new Array(4);for(let ut=0;ut<8;++ut){let mt=ut*8;G[0]=S*a[mt+2],G[1]=B*a[mt+2],G[2]=S*a[mt+6],G[3]=B*a[mt+6],W[0]=_*a[mt+1]+w*a[mt+3]+I*a[mt+5]+Z*a[mt+7],W[1]=w*a[mt+1]-Z*a[mt+3]-_*a[mt+5]-I*a[mt+7],W[2]=I*a[mt+1]-_*a[mt+3]+Z*a[mt+5]+w*a[mt+7],W[3]=Z*a[mt+1]-I*a[mt+3]+w*a[mt+5]-_*a[mt+7],X[0]=m*(a[mt+0]+a[mt+4]),X[3]=m*(a[mt+0]-a[mt+4]),X[1]=G[0]+G[3],X[2]=G[1]-G[2],K[0]=X[0]+X[1],K[1]=X[3]+X[2],K[2]=X[3]-X[2],K[3]=X[0]-X[1],a[mt+0]=K[0]+W[0],a[mt+1]=K[1]+W[1],a[mt+2]=K[2]+W[2],a[mt+3]=K[3]+W[3],a[mt+4]=K[3]-W[3],a[mt+5]=K[2]-W[2],a[mt+6]=K[1]-W[1],a[mt+7]=K[0]-W[0]}for(let ut=0;ut<8;++ut)G[0]=S*a[16+ut],G[1]=B*a[16+ut],G[2]=S*a[48+ut],G[3]=B*a[48+ut],W[0]=_*a[8+ut]+w*a[24+ut]+I*a[40+ut]+Z*a[56+ut],W[1]=w*a[8+ut]-Z*a[24+ut]-_*a[40+ut]-I*a[56+ut],W[2]=I*a[8+ut]-_*a[24+ut]+Z*a[40+ut]+w*a[56+ut],W[3]=Z*a[8+ut]-I*a[24+ut]+w*a[40+ut]-_*a[56+ut],X[0]=m*(a[ut]+a[32+ut]),X[3]=m*(a[ut]-a[32+ut]),X[1]=G[0]+G[3],X[2]=G[1]-G[2],K[0]=X[0]+X[1],K[1]=X[3]+X[2],K[2]=X[3]-X[2],K[3]=X[0]-X[1],a[0+ut]=K[0]+W[0],a[8+ut]=K[1]+W[1],a[16+ut]=K[2]+W[2],a[24+ut]=K[3]+W[3],a[32+ut]=K[3]-W[3],a[40+ut]=K[2]-W[2],a[48+ut]=K[1]-W[1],a[56+ut]=K[0]-W[0]}function Bt(a){for(let m=0;m<64;++m){let _=a[0][m],S=a[1][m],w=a[2][m];a[0][m]=_+1.5747*w,a[1][m]=_-.1873*S-.4682*w,a[2][m]=_+1.8556*S}}function A(a,m,_){for(let S=0;S<64;++S)m[_+S]=Ja.toHalfFloat(y(a[S]))}function y(a){return a<=1?Math.sign(a)*Math.pow(Math.abs(a),2.2):Math.sign(a)*Math.pow(T,Math.abs(a)-1)}function k(a){return new DataView(a.array.buffer,a.offset.value,a.size)}function it(a){let m=a.viewer.buffer.slice(a.offset.value,a.offset.value+a.size),_=new Uint8Array(xe(m)),S=new Uint8Array(_.length);return jt(_),L(_,S),new DataView(S.buffer)}function at(a){let m=a.array.slice(a.offset.value,a.offset.value+a.size),_=Us(m),S=new Uint8Array(_.length);return jt(_),L(_,S),new DataView(S.buffer)}function nt(a){let m=a.viewer,_={value:a.offset.value},S=new Uint16Array(a.columns*a.lines*(a.inputChannels.length*a.type)),w=new Uint8Array(8192),I=0,B=new Array(a.inputChannels.length);for(let Et=0,St=a.inputChannels.length;Et<St;Et++)B[Et]={},B[Et].start=I,B[Et].end=B[Et].start,B[Et].nx=a.columns,B[Et].ny=a.lines,B[Et].size=a.type,I+=B[Et].nx*B[Et].ny*B[Et].size;let Z=q(m,_),G=q(m,_);if(G>=8192)throw new Error("Something is wrong with PIZ_COMPRESSION BITMAP_SIZE");if(Z<=G)for(let Et=0;Et<G-Z+1;Et++)w[Et+Z]=Ft(m,_);let W=new Uint16Array(65536),X=b(w,W),K=Ct(m,_);qt(a.array,m,_,K,S,I);for(let Et=0;Et<a.inputChannels.length;++Et){let St=B[Et];for(let _t=0;_t<B[Et].size;++_t)yt(S,St.start+_t,St.nx,St.size,St.ny,St.nx*St.size,X)}Ht(W,S,I);let ut=0,mt=new Uint8Array(S.buffer.byteLength);for(let Et=0;Et<a.lines;Et++)for(let St=0;St<a.inputChannels.length;St++){let _t=B[St],ct=_t.nx*_t.size,te=new Uint8Array(S.buffer,_t.end*2,ct*2);mt.set(te,ut),ut+=ct*2,_t.end+=ct}return new DataView(mt.buffer)}function Ut(a){let m=a.array.slice(a.offset.value,a.offset.value+a.size),_=Us(m),S=a.inputChannels.length*a.lines*a.columns*a.totalBytes,w=new ArrayBuffer(S),I=new DataView(w),B=0,Z=0,G=new Array(4);for(let W=0;W<a.lines;W++)for(let X=0;X<a.inputChannels.length;X++){let K=0;switch(a.inputChannels[X].pixelType){case 1:G[0]=B,G[1]=G[0]+a.columns,B=G[1]+a.columns;for(let mt=0;mt<a.columns;++mt){let Et=_[G[0]++]<<8|_[G[1]++];K+=Et,I.setUint16(Z,K,!0),Z+=2}break;case 2:G[0]=B,G[1]=G[0]+a.columns,G[2]=G[1]+a.columns,B=G[2]+a.columns;for(let mt=0;mt<a.columns;++mt){let Et=_[G[0]++]<<24|_[G[1]++]<<16|_[G[2]++]<<8;K+=Et,I.setUint32(Z,K,!0),Z+=4}break}}return I}function j(a){let m=a.viewer,_={value:a.offset.value},S=new Uint8Array(a.columns*a.lines*(a.inputChannels.length*a.type*2)),w={version:Pt(m,_),unknownUncompressedSize:Pt(m,_),unknownCompressedSize:Pt(m,_),acCompressedSize:Pt(m,_),dcCompressedSize:Pt(m,_),rleCompressedSize:Pt(m,_),rleUncompressedSize:Pt(m,_),rleRawSize:Pt(m,_),totalAcUncompressedCount:Pt(m,_),totalDcUncompressedCount:Pt(m,_),acCompression:Pt(m,_)};if(w.version<2)throw new Error("EXRLoader.parse: "+yn.compression+" version "+w.version+" is unsupported");let I=new Array,B=q(m,_)-2;for(;B>0;){let St=lt(m.buffer,_),_t=Ft(m,_),ct=_t>>2&3,te=(_t>>4)-1,Gt=new Int8Array([te])[0],me=Ft(m,_);I.push({name:St,index:Gt,type:me,compression:ct}),B-=St.length+3}let Z=yn.channels,G=new Array(a.inputChannels.length);for(let St=0;St<a.inputChannels.length;++St){let _t=G[St]={},ct=Z[St];_t.name=ct.name,_t.compression=0,_t.decoded=!1,_t.type=ct.pixelType,_t.pLinear=ct.pLinear,_t.width=a.columns,_t.height=a.lines}let W={idx:new Array(3)};for(let St=0;St<a.inputChannels.length;++St){let _t=G[St];for(let ct=0;ct<I.length;++ct){let te=I[ct];_t.name==te.name&&(_t.compression=te.compression,te.index>=0&&(W.idx[te.index]=St),_t.offset=St)}}let X,K,ut;if(w.acCompressedSize>0)switch(w.acCompression){case 0:X=new Uint16Array(w.totalAcUncompressedCount),qt(a.array,m,_,w.acCompressedSize,X,w.totalAcUncompressedCount);break;case 1:let St=a.array.slice(_.value,_.value+w.totalAcUncompressedCount),_t=Us(St);X=new Uint16Array(_t.buffer),_.value+=w.totalAcUncompressedCount;break}if(w.dcCompressedSize>0){let St={array:a.array,offset:_,size:w.dcCompressedSize};K=new Uint16Array(at(St).buffer),_.value+=w.dcCompressedSize}if(w.rleRawSize>0){let St=a.array.slice(_.value,_.value+w.rleCompressedSize),_t=Us(St);ut=xe(_t.buffer),_.value+=w.rleCompressedSize}let mt=0,Et=new Array(G.length);for(let St=0;St<Et.length;++St)Et[St]=new Array;for(let St=0;St<a.lines;++St)for(let _t=0;_t<G.length;++_t)Et[_t].push(mt),mt+=G[_t].width*a.type*2;Yt(W,Et,G,X,K,S);for(let St=0;St<G.length;++St){let _t=G[St];if(!_t.decoded)switch(_t.compression){case 2:let ct=0,te=0;for(let Gt=0;Gt<a.lines;++Gt){let me=Et[St][ct];for(let le=0;le<_t.width;++le){for(let Vt=0;Vt<2*_t.type;++Vt)S[me++]=ut[te+Vt*_t.width*_t.height];te++}ct++}break;case 1:default:throw new Error("EXRLoader.parse: unsupported channel compression")}}return new DataView(S.buffer)}function lt(a,m){let _=new Uint8Array(a),S=0;for(;_[m.value+S]!=0;)S+=1;let w=new TextDecoder().decode(_.slice(m.value,m.value+S));return m.value=m.value+S+1,w}function Rt(a,m,_){let S=new TextDecoder().decode(new Uint8Array(a).slice(m.value,m.value+_));return m.value=m.value+_,S}function st(a,m){let _=Mt(a,m),S=Ct(a,m);return[_,S]}function pt(a,m){let _=Ct(a,m),S=Ct(a,m);return[_,S]}function Mt(a,m){let _=a.getInt32(m.value,!0);return m.value=m.value+4,_}function Ct(a,m){let _=a.getUint32(m.value,!0);return m.value=m.value+4,_}function Tt(a,m){let _=a[m.value];return m.value=m.value+1,_}function Ft(a,m){let _=a.getUint8(m.value);return m.value=m.value+1,_}let Pt=function(a,m){let _;return"getBigInt64"in DataView.prototype?_=Number(a.getBigInt64(m.value,!0)):_=a.getUint32(m.value+4,!0)+Number(a.getUint32(m.value,!0)<<32),m.value+=8,_};function zt(a,m){let _=a.getFloat32(m.value,!0);return m.value+=4,_}function D(a,m){return Ja.toHalfFloat(zt(a,m))}function H(a){let m=(a&31744)>>10,_=a&1023;return(a>>15?-1:1)*(m?m===31?_?NaN:1/0:Math.pow(2,m-15)*(1+_/1024):6103515625e-14*(_/1024))}function q(a,m){let _=a.getUint16(m.value,!0);return m.value+=2,_}function et(a,m){return H(q(a,m))}function wt(a,m,_,S){let w=_.value,I=[];for(;_.value<w+S-1;){let B=lt(m,_),Z=Mt(a,_),G=Ft(a,_);_.value+=3;let W=Mt(a,_),X=Mt(a,_);I.push({name:B,pixelType:Z,pLinear:G,xSampling:W,ySampling:X})}return _.value+=1,I}function bt(a,m){let _=zt(a,m),S=zt(a,m),w=zt(a,m),I=zt(a,m),B=zt(a,m),Z=zt(a,m),G=zt(a,m),W=zt(a,m);return{redX:_,redY:S,greenX:w,greenY:I,blueX:B,blueY:Z,whiteX:G,whiteY:W}}function Lt(a,m){let _=["NO_COMPRESSION","RLE_COMPRESSION","ZIPS_COMPRESSION","ZIP_COMPRESSION","PIZ_COMPRESSION","PXR24_COMPRESSION","B44_COMPRESSION","B44A_COMPRESSION","DWAA_COMPRESSION","DWAB_COMPRESSION"],S=Ft(a,m);return _[S]}function ne(a,m){let _=Mt(a,m),S=Mt(a,m),w=Mt(a,m),I=Mt(a,m);return{xMin:_,yMin:S,xMax:w,yMax:I}}function ce(a,m){let _=["INCREASING_Y","DECREASING_Y","RANDOM_Y"],S=Ft(a,m);return _[S]}function Wt(a,m){let _=["ENVMAP_LATLONG","ENVMAP_CUBE"],S=Ft(a,m);return _[S]}function ae(a,m){let _=["ONE_LEVEL","MIPMAP_LEVELS","RIPMAP_LEVELS"],S=["ROUND_DOWN","ROUND_UP"],w=Ct(a,m),I=Ct(a,m),B=Ft(a,m);return{xSize:w,ySize:I,levelMode:_[B&15],roundingMode:S[B>>4]}}function Ee(a,m){let _=zt(a,m),S=zt(a,m);return[_,S]}function sn(a,m){let _=zt(a,m),S=zt(a,m),w=zt(a,m);return[_,S,w]}function rn(a,m,_,S,w){if(S==="string"||S==="stringvector"||S==="iccProfile")return Rt(m,_,w);if(S==="chlist")return wt(a,m,_,w);if(S==="chromaticities")return bt(a,_);if(S==="compression")return Lt(a,_);if(S==="box2i")return ne(a,_);if(S==="envmap")return Wt(a,_);if(S==="tiledesc")return ae(a,_);if(S==="lineOrder")return ce(a,_);if(S==="float")return zt(a,_);if(S==="v2f")return Ee(a,_);if(S==="v3f")return sn(a,_);if(S==="int")return Mt(a,_);if(S==="rational")return st(a,_);if(S==="timecode")return pt(a,_);if(S==="preview")return _.value+=w,"skipped";_.value+=w}function Ve(a,m){let _=Math.log2(a);return m=="ROUND_DOWN"?Math.floor(_):Math.ceil(_)}function ti(a,m,_){let S=0;switch(a.levelMode){case"ONE_LEVEL":S=1;break;case"MIPMAP_LEVELS":S=Ve(Math.max(m,_),a.roundingMode)+1;break;case"RIPMAP_LEVELS":throw new Error("THREE.EXRLoader: RIPMAP_LEVELS tiles currently unsupported.")}return S}function ns(a,m,_,S){let w=new Array(a);for(let I=0;I<a;I++){let B=1<<I,Z=m/B|0;S=="ROUND_UP"&&Z*B<m&&(Z+=1);let G=Math.max(Z,1);w[I]=(G+_-1)/_|0}return w}function Ls(){let a=this,m=a.offset,_={value:0};for(let S=0;S<a.tileCount;S++){let w=Mt(a.viewer,m),I=Mt(a.viewer,m);m.value+=8,a.size=Ct(a.viewer,m);let B=w*a.blockWidth,Z=I*a.blockHeight;a.columns=B+a.blockWidth>a.width?a.width-B:a.blockWidth,a.lines=Z+a.blockHeight>a.height?a.height-Z:a.blockHeight;let G=a.columns*a.totalBytes,X=a.size<a.lines*G?a.uncompress(a):k(a);m.value+=a.size;for(let K=0;K<a.lines;K++){let ut=K*a.columns*a.totalBytes;for(let mt=0;mt<a.inputChannels.length;mt++){let Et=yn.channels[mt].name,St=a.channelByteOffsets[Et]*a.columns,_t=a.decodeChannels[Et];if(_t===void 0)continue;_.value=ut+St;let ct=(a.height-(1+Z+K))*a.outLineWidth;for(let te=0;te<a.columns;te++){let Gt=ct+(te+B)*a.outputChannels+_t;a.byteArray[Gt]=a.getter(X,_)}}}}}function gi(){let a=this,m=a.offset,_={value:0};for(let S=0;S<a.height/a.blockHeight;S++){let w=Mt(a.viewer,m)-yn.dataWindow.yMin;a.size=Ct(a.viewer,m),a.lines=w+a.blockHeight>a.height?a.height-w:a.blockHeight;let I=a.columns*a.totalBytes,Z=a.size<a.lines*I?a.uncompress(a):k(a);m.value+=a.size;for(let G=0;G<a.blockHeight;G++){let W=S*a.blockHeight,X=G+a.scanOrder(W);if(X>=a.height)continue;let K=G*I,ut=(a.height-1-X)*a.outLineWidth;for(let mt=0;mt<a.inputChannels.length;mt++){let Et=yn.channels[mt].name,St=a.channelByteOffsets[Et]*a.columns,_t=a.decodeChannels[Et];if(_t!==void 0){_.value=K+St;for(let ct=0;ct<a.columns;ct++){let te=ut+ct*a.outputChannels+_t;a.byteArray[te]=a.getter(Z,_)}}}}}}function Os(a,m,_){let S={};if(a.getUint32(0,!0)!=20000630)throw new Error("THREE.EXRLoader: Provided file doesn't appear to be in OpenEXR format.");S.version=a.getUint8(4);let w=a.getUint8(5);S.spec={singleTile:!!(w&2),longName:!!(w&4),deepFormat:!!(w&8),multiPart:!!(w&16)},_.value=8;let I=!0;for(;I;){let B=lt(m,_);if(B==0)I=!1;else{let Z=lt(m,_),G=Ct(a,_),W=rn(a,m,_,Z,G);W===void 0?console.warn(`THREE.EXRLoader: Skipped unknown header attribute type '${Z}'.`):S[B]=W}}if(w&-7)throw console.error("THREE.EXRHeader:",S),new Error("THREE.EXRLoader: Provided file is currently unsupported.");return S}function vi(a,m,_,S,w){let I={size:0,viewer:m,array:_,offset:S,width:a.dataWindow.xMax-a.dataWindow.xMin+1,height:a.dataWindow.yMax-a.dataWindow.yMin+1,inputChannels:a.channels,channelByteOffsets:{},scanOrder:null,totalBytes:null,columns:null,lines:null,type:null,uncompress:null,getter:null,format:null,colorSpace:Fn};switch(a.compression){case"NO_COMPRESSION":I.blockHeight=1,I.uncompress=k;break;case"RLE_COMPRESSION":I.blockHeight=1,I.uncompress=it;break;case"ZIPS_COMPRESSION":I.blockHeight=1,I.uncompress=at;break;case"ZIP_COMPRESSION":I.blockHeight=16,I.uncompress=at;break;case"PIZ_COMPRESSION":I.blockHeight=32,I.uncompress=nt;break;case"PXR24_COMPRESSION":I.blockHeight=16,I.uncompress=Ut;break;case"DWAA_COMPRESSION":I.blockHeight=32,I.uncompress=j;break;case"DWAB_COMPRESSION":I.blockHeight=256,I.uncompress=j;break;default:throw new Error("EXRLoader.parse: "+a.compression+" is unsupported")}let B={};for(let X of a.channels)switch(X.name){case"Y":case"R":case"G":case"B":case"A":B[X.name]=!0,I.type=X.pixelType}let Z=!1;if(B.R&&B.G&&B.B)Z=!B.A,I.outputChannels=4,I.decodeChannels={R:0,G:1,B:2,A:3};else if(B.Y)I.outputChannels=1,I.decodeChannels={Y:0};else throw new Error("EXRLoader.parse: file contains unsupported data channels.");if(I.type==1)switch(w){case Ze:I.getter=et;break;case xn:I.getter=q;break}else if(I.type==2)switch(w){case Ze:I.getter=zt;break;case xn:I.getter=D}else throw new Error("EXRLoader.parse: unsupported pixelType "+I.type+" for "+a.compression+".");I.columns=I.width;let G=I.width*I.height*I.outputChannels;switch(w){case Ze:I.byteArray=new Float32Array(G),Z&&I.byteArray.fill(1,0,G);break;case xn:I.byteArray=new Uint16Array(G),Z&&I.byteArray.fill(15360,0,G);break;default:console.error("THREE.EXRLoader: unsupported type: ",w);break}let W=0;for(let X of a.channels)I.decodeChannels[X.name]!==void 0&&(I.channelByteOffsets[X.name]=W),W+=X.pixelType*2;if(I.totalBytes=W,I.outLineWidth=I.width*I.outputChannels,a.lineOrder==="INCREASING_Y"?I.scanOrder=X=>X:I.scanOrder=X=>I.height-1-X,I.outputChannels==4?(I.format=Ke,I.colorSpace=Fn):(I.format=Br,I.colorSpace=Ye),a.spec.singleTile){I.blockHeight=a.tiles.ySize,I.blockWidth=a.tiles.xSize;let X=ti(a.tiles,I.width,I.height),K=ns(X,I.width,a.tiles.xSize,a.tiles.roundingMode),ut=ns(X,I.height,a.tiles.ySize,a.tiles.roundingMode);I.tileCount=K[0]*ut[0];for(let mt=0;mt<X;mt++)for(let Et=0;Et<ut[mt];Et++)for(let St=0;St<K[mt];St++)Pt(m,S);I.decode=Ls.bind(I)}else{I.blockWidth=I.width;let X=Math.ceil(I.height/I.blockHeight);for(let K=0;K<X;K++)Pt(m,S);I.decode=gi.bind(I)}return I}let is={value:0},ss=new DataView(t),Vr=new Uint8Array(t),yn=Os(ss,t,is),zn=vi(yn,ss,Vr,is,this.type);return zn.decode(),{header:yn,width:zn.width,height:zn.height,data:zn.byteArray,format:zn.format,colorSpace:zn.colorSpace,type:this.type}}setDataType(t){return this.type=t,this}load(t,e,n,s){function r(o,l){o.colorSpace=l.colorSpace,o.minFilter=Ie,o.magFilter=Ie,o.generateMipmaps=!1,o.flipY=!1,e&&e(o,l)}return super.load(t,r,n,s)}};var Hr=class extends di{constructor(){super();let t=new fi;t.deleteAttribute("uv");let e=new tn({side:Oe}),n=new tn,s=new Or(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new ie(t,e);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new ie(t,n);o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),this.add(o);let l=new ie(t,n);l.position.set(-5.607,-.754,-.758),l.rotation.set(0,.994,0),l.scale.set(1.97,1.534,3.955),this.add(l);let c=new ie(t,n);c.position.set(6.167,.857,7.803),c.rotation.set(0,.561,0),c.scale.set(3.927,6.285,3.687),this.add(c);let h=new ie(t,n);h.position.set(-2.017,.018,6.124),h.rotation.set(0,.333,0),h.scale.set(2.002,4.566,2.064),this.add(h);let u=new ie(t,n);u.position.set(2.291,-.756,-2.621),u.rotation.set(0,-.286,0),u.scale.set(1.546,1.552,1.496),this.add(u);let f=new ie(t,n);f.position.set(-2.193,-.369,-5.547),f.rotation.set(0,.516,0),f.scale.set(3.875,3.487,2.986),this.add(f);let d=new ie(t,ts(50));d.position.set(-16.116,14.37,8.208),d.scale.set(.1,2.428,2.739),this.add(d);let g=new ie(t,ts(50));g.position.set(-16.109,18.021,-8.207),g.scale.set(.1,2.425,2.751),this.add(g);let x=new ie(t,ts(17));x.position.set(14.904,12.198,-1.832),x.scale.set(.15,4.265,6.331),this.add(x);let M=new ie(t,ts(43));M.position.set(-.462,8.89,14.52),M.scale.set(4.38,5.441,.088),this.add(M);let v=new ie(t,ts(20));v.position.set(3.235,11.486,-12.541),v.scale.set(2.5,2,.1),this.add(v);let p=new ie(t,ts(100));p.position.set(0,20,0),p.scale.set(1,.1,1),this.add(p)}dispose(){let t=new Set;this.traverse(e=>{e.isMesh&&(t.add(e.geometry),t.add(e.material))});for(let e of t)e.dispose()}};function ts(i){let t=new On;return t.color.setScalar(i),t}var sl="data:application/octet-stream;base64,di8xAQIAAABjaGFubmVscwBjaGxpc3QANwAAAEIAAQAAAAAAAAABAAAAAQAAAEcAAQAAAAAAAAABAAAAAQAAAFIAAQAAAAAAAAABAAAAAQAAAABjb21wcmVzc2lvbgBjb21wcmVzc2lvbgABAAAACWRhdGFXaW5kb3cAYm94MmkAEAAAAAAAAAAAAAAA/wEAAP8AAABkaXNwbGF5V2luZG93AGJveDJpABAAAAAAAAAAAAAAAP8BAAD/AAAAbGluZU9yZGVyAGxpbmVPcmRlcgABAAAAAHBpeGVsQXNwZWN0UmF0aW8AZmxvYXQABAAAAAAAgD9zY3JlZW5XaW5kb3dDZW50ZXIAdjJmAAgAAAAAAAAAAAAAAHNjcmVlbldpbmRvd1dpZHRoAGZsb2F0AAQAAAAAAIA/AEEBAAAAAAAAAAAAAEavAQACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAArkQEAAAAAALUdAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZAICAAAAAAAAGAAAAAAAAAAAAAAAAAAADgBSABQBRwAkAUIANAEAAAAAKf8AAKgPAAB3CwwAAAAAABP///////////////////////////////////64T////////qG////Qz///9BP/kn/5G/+Tv/kX95K/eR/3k795H/eS/3kj95P/eRPzkv85J/OUfzkf85M/OSvzk/85G/OTPzkr85R/OSfzkz85K/OUPzkb8ZN/GSvxk/8ZJ/GTPxkv85I/GTfxkr8ZR/GSvxk38ZL/GUfxkf8ZO/GS/xlH8ZJ/GTvxkz8ZR/GSPxlD8ZL/OSvxk78ZL/OSPwk78JL/GSvwk78JM/GSfwk/8JM/GS/wk/8JM/GSPwk/8JM/CUfwkv8JO/CTPwk/8JK/CTvwkz8JR/CS/wlD8JN/GSfwk78JM/GS/wk78JM/GSvwlD8JM/GTPwk/8JN/GSfwk78JN/GS/wk/8JN/GSvwk/8JN/GTPwk/8JN/GSfwE78BN/CTPwFD8BN/CSvwE/8BN/CTPwE/8BO/CSvwFH8BO/CTPwE/8BO/CS/wFD8BN/CTPwFH8BO/CSvwFH8BO/CTPwE/8BN/CS/wFH8BN/AUfwE38BP/ATvwkr8BP/ATvwkz8BQ/ATvwkz8BQ/ATfwk38BQ/ATvwkr8BR/ATfwFH8BN/AT/wE78JL/AUPwE78BQ/ATfwE/8BQ/CS/wFD8BO/CTfwE/8BO/CTPwFH8BN/CTfwFH8BQ/CS/wk78JN/CUPwkz8BR/ATfwk78BR/ATvwkz8BQ/ATvwk78BR/AUPwkz8BP/ATvwk78JQ/CS/EfDvwE78BO/ATPEfDvwE3xHw/8BM8R8O/ATfEPDvwE38BP/AT/D/D/wEzxHw/8BO8R8P/ATPwE/8BP8Q8Q/ATPEfDvwE78JN8R8P/ATvEfEPEfDPEfD/EfD/wFD8BN8R/BTvwFH8BM/AUPwE3xHw/8BN8R8R/ATvEfD/wE38BP/ATvEfEfwE38BP/AUPEfEfwEzxHw/8BP/CTvwFD8BO/CTPEfEfwE/8BQ/ATfwE78BO/AUfwE3w/xD8BO/AUfwE/xHxD8BP/AUPwE3xHw/8BQ/AUPwE3xHxD8BP/AUfwE78BQ/AT/wk/xH8FP8R8Q/ATfwE/8BP/AUPwE7xHxH8BQ8R8P/ATvEfD/wE/xHxD8BP/AT/wE/xH8FN/AT/wE/xHxH8BO8R8Q/AUfwk78BR/AUPwFH8BO/AUfwE/8BP/ATQDwEfEQEfj/EPEfEfDvEfD/wE/w/w8BH44BABHw/xDw8BH5ABEA/w0BEBHw4BABHw8BEBHxHxHw7xDxEBEBHw/xHxD8BOAQAP8P/AUPEfwFHw7xHxD8BP8Q8R8R8OARAR8PARAR8R8Q/AUfDvEfD/EPD/EfD/EfD/D/D/wFDxDxHxHw7xDw8BEBDw/8BQAR+O/AUPwFDxD8BR8OARAQ+Q+O8R8O/ATvwFABH5EBABDxH8BO/AUQEQEPEfEPEfwFDxDxD8BP/AUPEfDvwFH8BP8Q8P+RAP8Q+R+Q/CTvwE/8BP/AT/wFD8BR8R8Q/CTvEfD/EfEAEQEfEfwFD8BR/AUfEfEPEPDvEPD/wFDxH8BR8R8R8RAR+R8R8P8R8P/AUfwlHxDxDxHxD8BP8R+R+P/AUfwFEBEBH8FR+RAR/AUPwk8BABHxH8BQ/CUfwE/8BR8Q8RAR/B0fwFDxH8BR8Q/AUPwk/xHxDxABFFDxHxD8BRAR+QAQAR8Q/ATwEfkAEAEfEPwNH8DRARAR8Q8QAR8RAP8Q8R/AUfEfD/EfD/xE/8FQ8Q/AUQEfkfEUe0QEfkfEfkfj/EfwFEBABH5HxEBEBEBABD5DxHxABH5D8BQ/A0QEfEPwVHxABEA8BEBEBEBDxH8BQ8R8R/EUfwFBH1EBH8FRAR+R/FUfwE/5H8BR/Az/wFEBEBH8vR/H0fwVHxDxD8FP/AUPwlH8JR+R/BUfwdH8JR/AUPwk8BH5H8JR/C0fkQEQEPwVD8BR/BUfEfxVHxH8BRAR/B0fwFH8RQ8R/CUfwVEBH8fR/AUfwVH8BR/CUPEfwFHtD1H8BR/AUfwFDtFFH8IQ8R/AUfwdH8AR7R/AUUUfkfwFH8ER9R/BEfwZHxH8BR/Ake0fwFH8BR7R7R/A0PUe0e0e0fwNH8ZRRRR7R+R8R7R/AEfwFEBH8NR/EUfwtEBH8IR/GkUe0QEfkUfwBDxHxHxH8NRAR+R/AUfwFEBH1H1H8DR/A0fwZH8ERAR/BEfwZEBH1FH5H8RR/GUfzFH8DRR/FkfxlH8JR/EUfwhEBH8QR/AUQEfwVEBD8DR+R/CUfEPEfwZH8kR/AUfx9H8UR7R/DUfwJH8AQ8RAR/C0UfwVH8BR/EkfxNFH1EBH8RQ/B0UfwxH8BR/AEfEfkPxBH8HR/A0fzFH8ZR/TUfxlH8tR/CUfkfzVH8UR/DUfUf0FH8CR7RAR/G0UfyJH9YR/CEf1RH8CR/LkfyRH8HR/1Uf5lH8ZR/JUf9VH/QR////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////5YT////////qG////Q3///9BP/kn/5G/+Tf/kX95K/eR/3k795H/eSv3kj95O/eRPzkv85J/OT/zkf85M/OSfzk785G/OTPzkr85R/OSPzkz85K/OUfzkb8ZM/GSvxlH8ZJ/GTfxkr8ZR/GR/xk78ZK/GUfxkr8ZN/GS/zkf8ZN/GS/xlH8ZJ/GTfxkv85J/GTvxkv85K/GTvxkv85I/CTfwkz8JR/CSvwk78JM/GSfwk78JM/CUfwkv8JO/CTPwlH8JI/CTvwkz8ZK/CT/wkz8ZK/CTvwkz8ZL/CTvwkz8ZI/CTvwkz8ZL/CT/wkz8ZK/CT/wk38ZL/CTvwk38ZJ/CTvwk38ZL/CUfwk38ZL/CT/wk38ZL/CT/wk78ZJ/AUPwE38BR/AS/wE/8BN/CSvwE/8BN/CTPwFH8BN/CSvwE/8BN/CTPwFD8BO/AUfwEv8BP/ATvwk38BP/ATvwkr8BR/ATvwkz8BO/ATvwkv8BQ/ATfwkz8BP/ATfwkr8BP/ATfwkz8BP/ATvwkv8BP/ATfwkz8BP/ATfwkv8BP/ATfwkz8BQ/ATvwkv8BP/ATvwk38BR/ATvwkv8BP/ATvwk38BP/ATfwkv8BP/ATfwk38BP/ATvwkv8JO/CTfwFH8BP/CTPwFD8BO/CTvwk78JM/AT/wE/8JN/AT/wE78JM/AT/wE78JN/AT/wE78JL8R8O/ATfD/DvwEzw/w78BN8Q8P/AS/EfDvwE3w/w78BM/AT/wE38BP/ATPEfDvwE3xHw78BM8Q8P/ATvEPDvwEzxDw78BN8R8P/ATfwE78BN8P8Q/ATPEfDvwE78BP/ATfD/D/wE7w/w78BM8R8P/ATvwE/8BN8R8O/ATvEfEPwEzxHxH8BO8R8Q/ATvEPD/wE78BP8R8N8R8P/ATvEPEPEfDvEPEPwE7xH8FM/AT/EfDvwFHxHw3xHw/8BO/AUPwE3xHw/8BO/AT/wE3xHw78BO8R8Q/ATfwE/xHxDxHw/8BO8R8R/ATvEfD/wE3w/xH8BO8R8P/ATvwFD8BR8R8Q/ATfwE78BQ/CTvwFH8BO/AT/wE3xHxD8BP8R8Q/ATvwE/8BP8Q8R/ATfwFD8BP8R8Q/ATvEPD/wFD8BQ/ATfwE/8BO/CTvwFH8BP8R8R/ATfwE8BH47w/xDxHw38BPARAR8O+RAPARAQ8N8P8P8P8Q/AUfEQEQDvEPEAEAEPEAEAEfDgEPjgEPkPwE7xHw/8BOARAP8Q8R8P8P8QAQ+N8Q8PARAQ8P+RAPAR+Q/AUPkQD/EfD/EPDgEQEfDwEQEPEPwE/8BP/AUQEQEfD/wE/xDw4BABDxEBEBHw8A/5ABH5H8BP/AT/wVHw/8BRAR+QARAP8P/ATQEPkAEAEQEQD/EfwU7xEBEBDxHxEBEBH5EBDw/xDxEBH5EBH5EBEBHw7xHw8BEBHw/xHxH8BPAR+QAR+Q/AT/wFH8BP8RARAQ8R8Q8R8P/AUPwE7xHxHxHw78BR/AT/wFH8BP8R/A0QEfwFD8BR8P8Q8R8PAR+R8R8P/AUQEPkPEfEfwE/8BR8R8P/AUfwE/8DR+P8R8PAR+R8R/BTwEQEPwU/w/8FR/BUfD/wNH5D8BR/AUPw1HxABH4/8BR/AUAEfkfwE/xHxHxDw/xH8BR/AT/EAD/kQEfkPwE8BD8BRAQ8QAR+RAQ8RAR8R7RR/AT/EQEQEfD/DwD/kfkQEAEQEPEfwFDxFHtDxHw/8BQ/AUAEPkPEPEAEAEfkQEPDwEfwlABEBEA/xHxD8BRAQ+R/AUPkQD/kQEAEQEQEQEfkfEQEPEe0fUAEQEfEPwVFHtD8BQ8RAQAQAR/AUfEfkPEPwBHtHxD5HxABEBHw/8BPAR+R/A0QEfEQEQEfwFHxHxHxEBEBH8DR/E0fwhFDxHw78ARRAR+RAR+R8R8R/AUfkQEfwFH8BPARAR8R/AUfwVHxH8DRARARAQ/CUfwFH8BRARAR/BUfwFH8BQ8Q+RAQ/B0QEfEfEfwFEBEBHxHxHxHxH8BRARAR8R8R+R/AUfwFH5EBH8BR8R/C0PwVH8DR/D0fwVEBH8DR/BUfkQEfwNH8HR/B0fwVH5HxEBD8DQ/BUQEfwND8FRAR7RRR8RRR/AEe0fwBH1H8AR/AkUfEfEfEUfEfwFBEBDxH5H5HtH8FR7RAQR7R8QR8RAR/AEfEfUfwFH8AR+R8R8R8PRQR/CEfwdH8BR+R/A0QEfwFH8MR8R/AUfwBH8FR8R/CUfkQEfwlEBH8ER+R/AkfwpH1HtH8ER/AEUfEfEfwVHxH8FRR/BEQEfxVH5D5H8HR+RAR8RR/BEfwlDtFD8GR/AEe0fUfwtH5H8JR/BUfxVD8RQ/BEfwFH1H8JRARR/G0e0fwVD8NR/EUPwFH8WR7R/GUfw1H8NR/JUe0fyVH8AR8RR+R9R/LEUfw1H8FR/F0fwlH5H8LR8RARAR/B0fwJH1DtHxH8BR7RAR/bUfxRH8BR/A0QEfw1H8AR/BUfwZH8CR/H0fyZH8KR/AkfxFH9zR/DUfUfyJH8bR/NEf2ZH9eR/IEf0dH8HR///x1H9WR/m0f//8tR/OUfx1H////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////2QUAUYccggggkkkos0ww0ww0000049E9E9FDtEBEBFELU947nUBEmmObt1245GkvT05CV9S1DZ7YG8m17td8vf3Tcef1QnoSmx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";var Je=(i,t,e)=>Math.min(e,Math.max(t,i)),Ne=(i,t,e)=>i+(t-i)*e,nn=(i,t,e)=>{let n=Je((e-i)/(t-i),0,1);return n*n*(3-2*n)},al=()=>matchMedia("(pointer: coarse)").matches||innerWidth<760;function Zc(i,t){let e=new Cr({canvas:i,antialias:!0,alpha:t,powerPreference:"high-performance"});return e.setPixelRatio(Math.min(devicePixelRatio||1,al()?1.5:1.75)),e.toneMapping=Va,e.toneMappingExposure=1,e.outputColorSpace=Le,t&&e.setClearColor(0,0),e}function Kc(i,t){let e=new Zi(i);t.environment=e.fromScene(new Hr,.04).texture;try{let n=atob(sl.slice(sl.indexOf(",")+1)),s=new Uint8Array(n.length);for(let l=0;l<n.length;l++)s[l]=n.charCodeAt(l);let r=new kr().parse(s.buffer),o=new ws(r.data,r.width,r.height,r.format,r.type);o.colorSpace=r.colorSpace,o.flipY=!1,o.minFilter=o.magFilter=Ie,o.generateMipmaps=!1,o.mapping=_s,o.needsUpdate=!0,t.environment=e.fromEquirectangular(o).texture,o.dispose()}catch(n){console.warn("HDRI",n)}e.dispose()}function rl(i,t=!0){let e=new Fe(i);return e.colorSpace=t?Le:Ye,e.anisotropy=4,e.needsUpdate=!0,e}function $c(i,t){let e=document.createElement("canvas");e.width=e.height=t;let n=e.getContext("2d",{willReadFrequently:!0});return n.drawImage(i,0,0,t,t),n.getImageData(0,0,t,t).data}function Jc(i,t,e,n){let s=new Float32Array(i.length);for(let r=0;r<n;r++){for(let o=0;o<t;o++)for(let l=0;l<t;l++){let c=0,h=0;for(let u=-e;u<=e;u++){let f=l+u;f>=0&&f<t&&(c+=i[o*t+f],h++)}s[o*t+l]=c/h}for(let o=0;o<t;o++)for(let l=0;l<t;l++){let c=0,h=0;for(let u=-e;u<=e;u++){let f=o+u;f>=0&&f<t&&(c+=s[f*t+l],h++)}i[o*t+l]=c/h}}}function Qc(i,t,e){let n=new Uint8ClampedArray(t*t*4);for(let s=0;s<t;s++)for(let r=0;r<t;r++){let o=i[s*t+Math.max(0,r-1)],l=i[s*t+Math.min(t-1,r+1)],c=i[Math.max(0,s-1)*t+r],h=i[Math.min(t-1,s+1)*t+r],u=-(l-o)*.5*e,f=(h-c)*.5*e,d=1,g=Math.hypot(u,f,d);u/=g,f/=g,d/=g;let x=(s*t+r)*4;n[x]=(u*.5+.5)*255,n[x+1]=(f*.5+.5)*255,n[x+2]=(d*.5+.5)*255,n[x+3]=255}return n}function ol(i,t){let e=document.createElement("canvas");e.width=e.height=t,e.getContext("2d").putImageData(new ImageData(i,t,t),0,0);let n=new _n(e);return n.colorSpace=Ye,n.anisotropy=4,n}function Ig(i){let e=$c(i,512),n=new Float32Array(512*512),s=new Uint8ClampedArray(512*512*4);for(let r=0;r<512*512;r++){let o=e[r*4]/255,l=e[r*4+1]/255,c=e[r*4+2]/255,h=Math.max(o,l,c),u=Math.min(o,l,c),f=h,d=h?(h-u)/h:0,g=0;h!==u&&(h===o?g=(l-c)/(h-u)%6:h===l?g=(c-o)/(h-u)+2:g=(o-l)/(h-u)+4,g*=60,g<0&&(g+=360));let x=.18,M=.55,v=0;g>28&&g<62&&d>.42&&f>.42?(x=.82+f*.1,M=.26,v=1):d<.24&&f>.72?(x=1,M=.32):(g<16||g>338)&&d>.45&&f>.22?(x=.5+f*.06,M=.3):f<.2&&(x=.12,M=.62),n[r]=x,s[r*4]=255,s[r*4+1]=M*255,s[r*4+2]=v*255,s[r*4+3]=255}return Jc(n,512,2,2),{normal:ol(Qc(n,512,9),512),mr:ol(s,512)}}function jc(){let i=document.createElement("canvas");i.width=i.height=64;let t=i.getContext("2d"),e=t.createRadialGradient(32,32,0,32,32,32);return e.addColorStop(0,"rgba(255,255,255,1)"),e.addColorStop(.45,"rgba(255,255,255,.55)"),e.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=e,t.fillRect(0,0,64,64),new _n(i)}function Pg(i,t){let e=Zc(i,!0),n=new di,s=new Re(24,1,1,60);s.position.set(0,0,18),Kc(e,n);let r=new mn;n.add(r);let o=new mn;r.add(o);let l=rl(t.img),{normal:c,mr:h}=Ig(t.img),u=new ie(new Ts(1,160),new Nr({map:l,normalMap:c,normalScale:new kt(1,1),roughnessMap:h,metalnessMap:h,roughness:1,metalness:1,clearcoat:.6,clearcoatRoughness:.16,envMapIntensity:1.05}));u.position.z=.055,o.add(u);let f=[[.965,-.055],[1,-.06],[1.03,-.05],[1.045,-.025],[1.049,0],[1.045,.028],[1.03,.055],[1.005,.069],[.978,.068],[.962,.059]].map(([dt,yt])=>new kt(dt,yt)),d=new Pr(f,180);d.rotateX(Math.PI/2);let g=new ie(d,new tn({color:13146949,metalness:1,roughness:.3,envMapIntensity:1.2}));o.add(g);let x=new ie(new Ts(1,96),new tn({color:1905680,roughness:.5,metalness:.2}));x.rotation.y=Math.PI,x.position.z=-.055,o.add(x);let M=new Ji(16773596,1.6);M.position.set(-6,5,7),n.add(M);let v=new Ji(16743214,.8);v.position.set(7,-4,5),n.add(v),n.add(new Cs(16774890,2759186,.35));let p=al()?420:900,R=new Float32Array(p*3),C=new Float32Array(p*4);for(let dt=0;dt<p;dt++)R[dt*3]=(Math.random()*2-1)*3.4,R[dt*3+1]=(Math.random()*2-1)*2.2,R[dt*3+2]=(Math.random()*2-1)*1.6,C[dt*4]=Math.random(),C[dt*4+1]=Math.random(),C[dt*4+2]=Math.random(),C[dt*4+3]=Math.random();let E=new Be;E.setAttribute("position",new Pe(R,3)),E.setAttribute("aR",new Pe(C,4));let z={uT:{value:0},uBurst:{value:9},uPx:{value:1},uPtr:{value:new kt(99,99)},uPtrOn:{value:0},uMap:{value:jc()},uOp:{value:0}},P=new Es(E,new ke({uniforms:z,transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec4 aR; uniform float uT, uBurst, uPx, uPtrOn; uniform vec2 uPtr; varying float vA; varying float vTom;
      void main(){
        vec3 p = position;
        p.y = mod(p.y + 2.2 + uT * (.03 + aR.y * .06), 4.4) - 2.2;          // sobe devagar e volta por baixo
        p.x += sin(uT * (.15 + aR.x * .2) + aR.w * 6.28) * .22;
        p.z += cos(uT * (.12 + aR.z * .15) + aR.x * 6.28) * .15;
        vec2 dir = normalize(p.xy + vec2(.001));
        float b = uBurst; float puf = b * exp(-b * 2.1) * 2.6;               // sopro quando a medalha pousa
        p.xy += dir * puf * (.4 + aR.z * 1.3) * (1. - smoothstep(.8, 3., length(p.xy)) * .5);
        p.z += puf * (aR.w - .3) * .9;
        vec2 dd = p.xy - uPtr; float L = length(dd);
        p.xy += normalize(dd + .0001) * uPtrOn * smoothstep(.9, 0., L) * .45;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        float perto = smoothstep(.2, 1.6, p.z);                               // perto da c\xE2mera = desfocado
        gl_PointSize = uPx * (.022 + aR.z * .03) * (1. + perto * 2.2) / -mv.z;
        vA = (.55 + aR.w * .4) * (1. - perto * .65) * (1. - smoothstep(1.9, 2.2, abs(p.y)));
        vTom = aR.x;
      }`,fragmentShader:`
      uniform sampler2D uMap; uniform float uOp; varying float vA; varying float vTom;
      void main(){
        float a = texture2D(uMap, gl_PointCoord).a * vA * uOp;
        if (a < .01) discard;
        gl_FragColor = vec4(mix(vec3(.84,.75,.6), vec3(.97,.92,.84), vTom), a);
      }`}));r.add(P);let U=1,O=1,T=0,b=!0,N=performance.now(),Q=N,Y=-1,$=!1,ot=!1,J=!1,rt={x:0,y:0,alvoX:0,alvoY:0,mexeu:0},V={x:0,y:0,vx:0,vy:0},gt=0,vt=0,It=.5,Nt=!!t.reduzido,Xt=new Is,tt=new kt;function ht(){let dt=i.getBoundingClientRect();U=Math.max(1,dt.width),O=Math.max(1,dt.height),e.setSize(U,O,!1),s.aspect=U/O,s.updateProjectionMatrix();let yt=t.alvo(),Ot=2*s.position.z*Math.tan(Ps.degToRad(s.fov/2))/O;r.position.set((yt.x-U/2)*Ot,-(yt.y-O/2)*Ot,0),r.scale.setScalar(yt.d/2*Ot),z.uPx.value=O*e.getPixelRatio()/(2*Math.tan(Ps.degToRad(s.fov/2)))*r.scale.x}function ft(dt){T=0;let yt=Je((dt-Q)/1e3,0,.05);Q=dt;let Ot=(dt-N)/1e3;z.uT.value=Ot,ot&&J&&(ot=!1,Y=dt,t.aoComecar&&t.aoComecar());let qt=0,Ht=0,jt=0,L=1;if(Y>=0){let Dt=(dt-Y)/1e3;if(Nt||t.semQueda)L=Je(Dt/.5,0,1),$||($=!0,t.aoPousar&&t.aoPousar());else{let re=Je(Dt/.95,0,1),Bt=1-Math.pow(1-re,3);if(qt=(1-Bt)*3.2,Ht=(1-Bt)*1.35,jt=Math.pow(1-re,2)*Math.PI*2,re>=1){$||($=!0,z.uBurst.value=0,t.aoPousar&&t.aoPousar());let A=Dt-.95;Ht+=.2*Math.exp(-A*4.2)*Math.sin(A*15),jt+=.1*Math.exp(-A*3.5)*Math.sin(A*11+1)}L=Je(Dt/.25,0,1)}}else L=0;($||Nt)&&(z.uBurst.value+=yt),rt.x=Ne(rt.x,rt.alvoX,1-Math.exp(-yt*8)),rt.y=Ne(rt.y,rt.alvoY,1-Math.exp(-yt*8));let xe=Nt?0:-rt.y*.26,Yt=Nt?0:rt.x*.34;if(V.vx+=(xe-V.x)*60*yt,V.vy+=(Yt-V.y)*60*yt,V.vx*=Math.exp(-yt*9),V.vy*=Math.exp(-yt*9),V.x+=V.vx*yt,V.y+=V.vy*yt,gt+=vt*yt,vt*=Math.exp(-yt*2.4),Math.abs(vt)<2){let Dt=Math.round(gt/(Math.PI*2))*Math.PI*2;vt+=(Dt-gt)*30*yt,vt*=Math.exp(-yt*6)}let Zt=Nt?0:Math.sin(Ot*1.1)*.03;o.position.y=qt+Zt,o.rotation.set(Ht+V.x+(Nt?0:Math.sin(Ot*.7)*.03),jt+V.y+gt+(Nt?0:Math.sin(Ot*.5)*.05),0),u.material.opacity=L,[u,g,x].forEach(Dt=>{Dt.material.transparent=L<1,Dt.material.opacity=L}),z.uOp.value=L,M.intensity=Ne(2.2,.7,It),v.intensity=Ne(.35,2.4,It),rt.mexeu=Math.max(0,rt.mexeu-yt),z.uPtrOn.value=Ne(z.uPtrOn.value,rt.mexeu>0?1:0,1-Math.exp(-yt*5)),e.render(n,s),J=!0,b&&(T=requestAnimationFrame(ft))}ht(),e.compile(n,s);let xt={intro(){ot=!0},ativo(dt){b=dt,dt&&!T&&(Q=performance.now(),T=requestAnimationFrame(ft))},layout:ht,emenda(dt){It=dt},ponteiro(dt,yt,Ot){let qt=i.getBoundingClientRect(),Ht=t.alvo();if(rt.alvoX=Je((dt-qt.left-Ht.x)/(qt.width/2),-1,1),rt.alvoY=Je((yt-qt.top-Ht.y)/(qt.height/2),-1,1),Ot){let jt=2*s.position.z*Math.tan(Ps.degToRad(s.fov/2))/O,L=(dt-qt.left-U/2)*jt,xe=-(yt-qt.top-O/2)*jt;z.uPtr.value.set((L-r.position.x)/r.scale.x,(xe-r.position.y)/r.scale.y),rt.mexeu=1.2}},acerta(dt,yt){let Ot=i.getBoundingClientRect();return tt.set((dt-Ot.left)/Ot.width*2-1,-((yt-Ot.top)/Ot.height)*2+1),Xt.setFromCamera(tt,s),Xt.intersectObjects([u,g],!1).length>0},girar(){Nt||(vt+=Math.PI*2*2.3,z.uBurst.value=0)},destruir(){b=!1,cancelAnimationFrame(T),e.dispose()}};return T=requestAnimationFrame(ft),xt}var es={cx:946/2400,cy:830/1600,lado:702.5/2400,prop:1600/2400},Yc=`
  float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
  float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a * vn(p); p = p * 2.03 + 17.1; a *= .5; } return v; }
`;function Ng(){let t=document.createElement("canvas");t.width=t.height=512;let e=t.getContext("2d"),n=7,s=()=>(n=n*16807%2147483647)/2147483647,r=[0,1,2,3,4].map(l=>({a:l*1.26+s()*.7,r:512*(.24+s()*.08)}));for(let l=0;l<640;l++){let c=s()*Math.PI*2,h=Math.sqrt(s())*512*.35,u=512/2+Math.cos(c)*h,f=512/2+Math.sin(c)*h;if(l%3===0){let M=r[l%5];c=s()*Math.PI*2,h=Math.sqrt(s())*512*.13,u=512/2+Math.cos(M.a)*M.r+Math.cos(c)*h,f=512/2+Math.sin(M.a)*M.r+Math.sin(c)*h}let d=22+s()*60,g=e.createRadialGradient(u,f,0,u,f,d),x=236+Math.floor(s()*19);g.addColorStop(0,`rgba(${x},${x-3},${x-9},.13)`),g.addColorStop(1,`rgba(${x},${x-3},${x-9},0)`),e.fillStyle=g,e.fillRect(u-d,f-d,d*2,d*2)}for(let l=0;l<3e4;l++){let c=s()*Math.PI*2,h=Math.pow(s(),.62)*512*.47,u=512/2+Math.cos(c)*h,f=512/2+Math.sin(c)*h,d=190+Math.floor(s()*65),g=.6+s()*1.4;e.fillStyle=`rgba(${d},${d-4},${d-10},${(.12+s()*.55).toFixed(2)})`,e.fillRect(u,f,g,g)}let o=new _n(t);return o.colorSpace=Le,o}function Dg(){let i=document.createElement("canvas");i.width=i.height=128;let t=i.getContext("2d"),e=t.createRadialGradient(64,64,0,64,64,64);return e.addColorStop(0,"rgba(0,0,0,.85)"),e.addColorStop(.55,"rgba(0,0,0,.35)"),e.addColorStop(1,"rgba(0,0,0,0)"),t.fillStyle=e,t.fillRect(0,0,128,128),new _n(i)}function Ug(i,t){let e=Zc(i,!1);e.setClearColor(722951,1);let n=new di,s=new Re(30,1,.05,80);Kc(e,n);let r=al(),o=3,l=3*es.prop,c=new kt((es.cx-.5)*o,(.5-es.cy)*l),h=es.lado*o,u={uLuz:{value:1},uNoite:{value:0},uC:{value:c},uR:{value:h}},f=new ie(new vn(24,18),new ke({uniforms:u,vertexShader:"varying vec2 vW; void main(){ vW = (modelMatrix * vec4(position, 1.)).xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:Yc+`
      uniform float uLuz, uNoite, uR; uniform vec2 uC; varying vec2 vW;
      void main(){
        vec2 p = vW;
        float n = fbm(p * 1.3);
        vec3 cor = mix(vec3(.06, .055, .052), vec3(.13, .122, .115), n);
        float mancha = smoothstep(.56, .86, fbm(p * 2.2 + 7.3));
        float grao = step(.988, h1(floor(p * 260.))) * fbm(p * 3.1);
        cor += vec3(.62, .6, .56) * (mancha * .16 + grao * .5);
        float d = length(p - uC);
        cor *= uLuz * mix(1., smoothstep(uR * 6., uR * .8, d), .3 + uNoite * .65);
        cor += vec3(.3, .12, .03) * uNoite * smoothstep(uR * 3.2, 0., d) * .45;
        gl_FragColor = vec4(cor, 1.);
      }`}));f.position.z=-.002,n.add(f);let d=document.createElement("canvas");d.width=256,d.height=171;{let j=d.getContext("2d"),lt=j.createImageData(256,171),Rt=es.cx*256,st=es.cy*171;for(let pt=0;pt<171;pt++)for(let Mt=0;Mt<256;Mt++){let Ct=1-nn(70,150,Math.hypot(Mt-Rt,pt-st)),Tt=nn(0,34,Math.min(Mt,255-Mt)),Ft=nn(0,26,Math.min(pt,170-pt)),Pt=Math.round(Ct*Tt*Ft*255),zt=(pt*256+Mt)*4;lt.data[zt]=lt.data[zt+1]=lt.data[zt+2]=Pt,lt.data[zt+3]=255}j.putImageData(lt,0,0)}let g=new tn({map:rl(t.mesa),alphaMap:new _n(d),transparent:!0,depthWrite:!1,roughness:.88,envMapIntensity:.2}),x=new ie(new vn(o,l),g);x.position.z=.001,n.add(x);let M=rl(t.pizza),v=$c(t.altura,256),p=(j,lt)=>{let Rt=Je(Math.round(j*255),0,255),st=Je(Math.round((1-lt)*255),0,255);return v[(st*256+Rt)*4]/255},R=new Float32Array(256*256);for(let j=0;j<R.length;j++)R[j]=v[j*4]/255;Jc(R,256,1,1);let C=ol(Qc(R,256,7),256),E=.022,z=.05,P=new tn({map:M,normalMap:C,normalScale:new kt(.9,.9),roughness:.5,metalness:0,alphaTest:.5,envMapIntensity:.45,side:je}),U=new tn({map:M,vertexColors:!0,roughness:.8,alphaTest:.5,side:je}),O=document.createElement("canvas");O.width=O.height=256;{let j=O.getContext("2d");j.filter="blur(6px) brightness(0)",j.drawImage(t.pizza,6,6,244,244)}let T=new ie(new vn(2*h,2*h),new On({map:new _n(O),transparent:!0,depthWrite:!1,opacity:.95}));T.position.set(c.x,c.y,.0025),n.add(T);let b=Dg(),N=8,Q=.35,Y=[];for(let j=0;j<N;j++){let lt=Q+j*Math.PI*2/N,Rt=lt+Math.PI*2/N,st=(lt+Rt)/2,pt=26,Mt=12,Ct=[],Tt=[],Ft=[];for(let Lt=0;Lt<=pt;Lt++)for(let ne=0;ne<=Mt;ne++){let ce=h*Lt/pt,Wt=Ne(lt,Rt,ne/Mt),ae=ce*Math.cos(Wt),Ee=ce*Math.sin(Wt),sn=.5+ae/(2*h),rn=.5+Ee/(2*h);Ct.push(ae,Ee,E+p(sn,rn)*z),Tt.push(sn,rn)}for(let Lt=0;Lt<pt;Lt++)for(let ne=0;ne<Mt;ne++){let ce=Lt*(Mt+1)+ne,Wt=ce+Mt+1;Ft.push(ce,Wt,ce+1,ce+1,Wt,Wt+1)}let Pt=new Be;Pt.setAttribute("position",new ye(Ct,3)),Pt.setAttribute("uv",new ye(Tt,2)),Pt.setIndex(Ft),Pt.computeVertexNormals();let zt=[],D=[],H=[],q=[];[lt,Rt].forEach((Lt,ne)=>{let ce=zt.length/3;for(let Wt=0;Wt<=pt;Wt++){let ae=h*Wt/pt,Ee=ae*Math.cos(Lt),sn=ae*Math.sin(Lt),rn=.5+Ee/(2*h),Ve=.5+sn/(2*h),ti=E+p(rn,Ve)*z;zt.push(Ee,sn,ti,Ee,sn,0),D.push(rn,Ve,rn,Ve),H.push(.95,.9,.82,.72,.55,.34)}for(let Wt=0;Wt<pt;Wt++){let ae=ce+Wt*2;ne===0?q.push(ae,ae+1,ae+2,ae+2,ae+1,ae+3):q.push(ae,ae+2,ae+1,ae+2,ae+3,ae+1)}});let et=new Be;et.setAttribute("position",new ye(zt,3)),et.setAttribute("uv",new ye(D,2)),et.setAttribute("color",new ye(H,3)),et.setIndex(q),et.computeVertexNormals();let wt=new mn;wt.add(new ie(Pt,P),new ie(et,U));let bt=new ie(new vn(h*1.05,h*.62),new On({map:b,transparent:!0,opacity:0,depthWrite:!1}));bt.rotation.z=st,n.add(bt),wt.position.set(c.x,c.y,.004),n.add(wt),Y.push({g:wt,s:bt,bis:st})}let $={uD:{value:0},uLuz:{value:1},uMapa:{value:Ng()}},ot=new ie(new vn(h*2.9,h*2.9),new ke({uniforms:$,transparent:!0,depthWrite:!1,vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",fragmentShader:Yc+`
      uniform float uD, uLuz; uniform sampler2D uMapa; varying vec2 vUv;
      void main(){
        vec4 f = texture2D(uMapa, vUv);
        float rr = length(vUv - .5) * 2.;
        float n = fbm(vUv * 7.);
        float frente = uD * 1.5 - .3 + (n - .5) * .55;              // o sopro abre do centro pra fora
        float limpo = smoothstep(-.035, .035, frente - rr);
        float a = min(1., f.a * 1.25) * (1. - limpo);
        if (a < .01) discard;
        gl_FragColor = vec4(f.rgb * uLuz, a);
      }`}));ot.position.set(c.x,c.y,E+z+.012),n.add(ot);let J=r?15e3:3e4,rt=new Float32Array(J*3),V=new Float32Array(J*4);for(let j=0;j<J;j++){let Rt=Math.random()<.8?Math.pow(Math.random(),.6)*1.1:1.1+Math.pow(Math.random(),1.6)*1.4;V[j*4]=Math.random()*Math.PI*2,V[j*4+1]=Rt,V[j*4+2]=Math.random(),V[j*4+3]=Math.random()}let gt=new Be;gt.setAttribute("position",new Pe(rt,3)),gt.setAttribute("aA",new Pe(V,4)),gt.boundingSphere=new jn(new F(c.x,c.y,0),6);let vt={uBlow:{value:0},uT:{value:0},uPx:{value:1},uR:{value:h*.97},uC:{value:c},uLuz:{value:1},uPtr:{value:new kt(99,99)},uPtrOn:{value:0},uTam:{value:r?.026:.02},uMap:{value:jc()}},It=new Es(gt,new ke({uniforms:vt,transparent:!0,depthWrite:!1,vertexShader:`
      attribute vec4 aA; uniform float uBlow, uT, uPx, uR, uPtrOn, uTam; uniform vec2 uC, uPtr; varying float vA; varying float vTom;
      void main(){
        float ang = aA.x, r0 = aA.y, k = aA.z, k2 = aA.w;
        float s = clamp((uBlow * 1.65 - r0 * .55 - k2 * .22) / .5, 0., 1.);
        float e = 1. - pow(1. - s, 3.);
        float rT = r0 < 1.05 ? (1.1 + k * 1.1) : (r0 + .08 + k * .32);
        float r = mix(r0, rT, e) * uR;
        float a = ang + (k2 - .5) * .7 * e;
        vec3 p = vec3(uC + vec2(cos(a), sin(a)) * r, .08 - r0 * .035);
        p.z = max(.004, p.z * (1. - e)) + sin(3.14159 * s) * (.03 + k * k * .3) * uR;
        float poeira = step(.9, k2);                                    // uns 10% viram p\xF3 no ar
        p.z += poeira * e * (.25 + k * .8) * uR + poeira * e * sin(uT * .8 + k * 6.) * .03;
        p.xy += poeira * e * vec2(sin(uT * .3 + k2 * 9.), cos(uT * .25 + k * 7.)) * .06;
        vec2 dd = p.xy - uPtr; float L = length(dd);
        float f = uPtrOn * smoothstep(.34 * uR, 0., L);
        p.xy += normalize(dd + .00001) * f * .24 * uR; p.z += f * .01;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = uPx * uTam * (.5 + k * .9) / -mv.z;
        float fora = step(1.05, rT) * e;
        vA = (.85 - fora * .5 - poeira * e * .75) * (r0 > 1.05 ? .35 : 1.);
        vTom = k2;
      }`,fragmentShader:`
      uniform sampler2D uMap; uniform float uLuz; varying float vA; varying float vTom;
      void main(){
        float a = texture2D(uMap, gl_PointCoord).a * vA; if (a < .01) discard;
        gl_FragColor = vec4(mix(vec3(.84,.81,.76), vec3(1.,.98,.95), vTom) * uLuz, a);
      }`}));n.add(It);let Nt=document.createElement("canvas");Nt.width=Nt.height=128;{let j=Nt.getContext("2d");for(let lt=0;lt<9;lt++){let Rt=40+Math.random()*48,st=40+Math.random()*48,pt=18+Math.random()*26,Mt=j.createRadialGradient(Rt,st,0,Rt,st,pt);Mt.addColorStop(0,"rgba(255,255,255,.35)"),Mt.addColorStop(1,"rgba(255,255,255,0)"),j.fillStyle=Mt,j.fillRect(0,0,128,128)}}let Xt=new _n(Nt),tt=[];for(let j=0;j<7;j++){let lt=new Ir(new bs({map:Xt,transparent:!0,opacity:0,depthWrite:!1,blending:gr,color:16769732})),Rt=Math.random()*Math.PI*2,st=Math.random()*h*.55;lt.userData={x:c.x+Math.cos(Rt)*st,y:c.y+Math.sin(Rt)*st,fase:j/7,vel:.22+Math.random()*.12},n.add(lt),tt.push(lt)}let ht=new Cs(16775406,1708556,1.1);n.add(ht);let ft=new Ji(16774374,1.6);n.add(ft),n.add(ft.target);let xt=new Lr(16751178,0,12,.62,.65,1.1);n.add(xt),n.add(xt.target),ft.target.position.set(c.x,c.y,0),xt.target.position.set(c.x,c.y,0);let dt=1,yt=1,Ot=0,qt=0,Ht=0,jt=!1,L=performance.now(),xe=L,Yt={x:.5,y:.5},Zt={mexeu:0},Dt=new Is,re=new kt,Bt=new cn(new F(0,0,1),0),A=new F,y=4;function k(){let j=i.getBoundingClientRect();dt=Math.max(1,j.width),yt=Math.max(1,j.height),e.setSize(dt,yt,!1),s.aspect=dt/yt;let lt=t.centro?t.centro():{x:.5,y:.5,frac:.62};Yt.x=lt.x,Yt.y=lt.y;let Rt=Ps.degToRad(s.fov),st=2*Math.atan(Math.tan(Rt/2)*s.aspect),pt=Math.min(Rt,st);y=2*h/(lt.frac||.62)/(2*Math.tan(pt/2)),s.setViewOffset(dt,yt,(.5-Yt.x)*dt,(.5-Yt.y)*yt,dt,yt),s.updateProjectionMatrix(),vt.uPx.value=yt*e.getPixelRatio()/(2*Math.tan(Rt/2))}let it=new F,at=new F;function nt(j){let lt=nn(.1,.5,j),Rt=nn(.5,.8,j),st=nn(.82,1,j),pt=Rt*(r?.78:.9)-st*.08,Mt=y*(1.02+lt*.1-Rt*.12-st*.06),Ct=-.2*lt+Rt*.28;it.set(Math.sin(Ct)*Math.sin(pt),-Math.cos(Ct)*Math.sin(pt),Math.cos(pt)).multiplyScalar(Mt),s.position.set(c.x+it.x,c.y+it.y,it.z),s.up.set(Math.sin(-Ct*.6),Math.cos(-Ct*.6),0),s.lookAt(c.x,c.y+Rt*.05,0)}function Ut(j){Ht=0;let lt=Je((j-L)/1e3,0,.05),Rt=Je((j-L)/1e3,0,.25);L=j;let st=(j-xe)/1e3;qt=t.reduzido?Ot:Ne(qt,Ot,1-Math.exp(-Rt*7));let pt=qt;nt(pt);let Mt=nn(.12,.52,pt),Ct=nn(.5,.78,pt),Tt=nn(.82,1,pt),Ft=nn(.3,.85,pt);vt.uBlow.value=Mt,vt.uT.value=st,$.uD.value=nn(.1,.44,pt),ot.visible=$.uD.value<.99,vt.uLuz.value=Ne(1,.6,Ft),$.uLuz.value=Ne(1,.8,Ft),u.uLuz.value=Ne(1,.55,Ft),u.uNoite.value=Ft,ht.intensity=Ne(1.05,.16,Ft),ht.color.setRGB(1,Ne(.97,.82,Ft),Ne(.93,.66,Ft)),ft.intensity=Ne(1.6,.12,Ft),ft.position.set(c.x-1.5,c.y+2.5,4),xt.intensity=Ne(0,34,Ft);let Pt=Ne(-.6,.7,Ft)+Math.sin(st*.4)*.08;xt.position.set(c.x+Math.cos(Pt)*2.2,c.y-Math.sin(Pt)*1.3-1,1.5+(1-Ct)*.6),g.color.setScalar(Ne(.72,.3,Ft));let zt=6;Y.forEach((D,H)=>{let q=Ct*(1-Tt*.55),et=Math.cos(D.bis),wt=Math.sin(D.bis),bt=q*h*.085,Lt=q*.03,ne=q*.05;H===zt&&(bt+=Tt*h*.42,Lt+=Tt*.16,ne+=Tt*.32),D.g.position.set(c.x+et*bt,c.y+wt*bt,.004+Lt),D.g.rotation.set(0,0,0),D.g.rotateOnAxis(at.set(-wt,et,0).normalize(),-ne);let ce=h*.52+bt;D.s.position.set(c.x+et*ce+Lt*.5,c.y+wt*ce-Lt*.7,.003),D.s.scale.setScalar(1+Lt*3),D.s.material.opacity=Je(Lt*9,0,.75)*(1-Lt*1.6)}),tt.forEach(D=>{let H=D.userData,q=(st*H.vel+H.fase)%1;D.position.set(H.x+Math.sin(st*.7+H.fase*9)*.04,H.y+q*.05,.06+q*h*1.3),D.scale.setScalar(h*(.35+q*.9)),D.material.opacity=Math.sin(q*Math.PI)*.22*nn(.42,.7,pt)*(t.reduzido?0:1)}),Zt.mexeu=Math.max(0,Zt.mexeu-lt),vt.uPtrOn.value=Ne(vt.uPtrOn.value,Zt.mexeu>0?1:0,1-Math.exp(-lt*6)),e.render(n,s),jt&&(Ht=requestAnimationFrame(Ut))}return k(),{set(j){Ot=Je(j,0,1)},ativo(j){jt=j,j&&!Ht&&(L=performance.now(),Ht=requestAnimationFrame(Ut))},layout:k,ponteiro(j,lt){let Rt=i.getBoundingClientRect();re.set((j-Rt.left)/Rt.width*2-1,-((lt-Rt.top)/Rt.height)*2+1),Dt.setFromCamera(re,s),Dt.ray.intersectPlane(Bt,A)&&(vt.uPtr.value.set(A.x,A.y),Zt.mexeu=1)},quadroUnico(){L=performance.now(),Ut(L)},destruir(){jt=!1,cancelAnimationFrame(Ht),e.dispose()}}}window.Oliveira3D={selo:Pg,forno:Ug,ok:!0};})();
