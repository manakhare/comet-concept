// Flat, unlit pictures of a model from behind, in front and at the tongue, for placing logos.
// Also writes <out>-side.jpg: both sides at 1200x677, the frame used by PHOTOS in restore-fabric.mjs.
// Usage: node scripts/view-model.mjs <model.glb> <out.jpg>
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import sharp from 'sharp'
const d=await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(process.argv[2]),r=d.getRoot(),p=r.listMeshes()[0].listPrimitives()[0]
const P=p.getAttribute('POSITION').getArray(),T=p.getAttribute('TEXCOORD_0').getArray(),N=p.getAttribute('NORMAL').getArray(),I=p.getIndices().getArray()
const {data:C,info}=await sharp(r.listMaterials()[0].getBaseColorTexture().getImage()).removeAlpha().raw().toBuffer({resolveWithObject:true})
// orthographic view: right vector R, up U, toward-camera F; px = scale
const view=async(R,U,F,name,W=700,H=700,s=700,c=[0,0])=>{const z=new Float32Array(W*H).fill(-9),o=Buffer.alloc(W*H*3,240);const dot=(a,i)=>a[0]*P[i*3]+a[1]*P[i*3+1]+a[2]*P[i*3+2]
for(let t=0;t<I.length;t+=3){const v=[I[t],I[t+1],I[t+2]];const X=v.map(i=>W/2+(dot(R,i)-c[0])*s),Y=v.map(i=>H/2-(dot(U,i)-c[1])*s),D=v.map(i=>dot(F,i));const A=(X[1]-X[0])*(Y[2]-Y[0])-(X[2]-X[0])*(Y[1]-Y[0]);if(Math.abs(A)<1e-9)continue
for(let y=Math.max(0,Math.floor(Math.min(...Y)));y<=Math.min(H-1,Math.ceil(Math.max(...Y)));y++)for(let x=Math.max(0,Math.floor(Math.min(...X)));x<=Math.min(W-1,Math.ceil(Math.max(...X)));x++){const a=((X[1]-x)*(Y[2]-y)-(X[2]-x)*(Y[1]-y))/A,b=((X[2]-x)*(Y[0]-y)-(X[0]-x)*(Y[2]-y))/A,g=1-a-b;if(a<0||b<0||g<0)continue;const q=y*W+x,dd=D[0]*a+D[1]*b+D[2]*g;if(dd<=z[q])continue;z[q]=dd;const u=Math.min(info.width-1,Math.floor((T[v[0]*2]*a+T[v[1]*2]*b+T[v[2]*2]*g)*info.width)),w=Math.min(info.height-1,Math.floor((T[v[0]*2+1]*a+T[v[1]*2+1]*b+T[v[2]*2+1]*g)*info.height));C.copy(o,q*3,(w*info.width+u)*info.channels,(w*info.width+u)*info.channels+3)}}
return sharp(o,{raw:{width:W,height:H,channels:3}}).png().toBuffer()}
const a=await view([-1,0,0],[0,1,0],[0,0,-1]),b=await view([1,0,0],[0,1,0],[0,0,1]),k=Math.SQRT1_2,t1=await view([1,0,0],[0,k,-k],[0,k,k])
await sharp({create:{width:2100,height:700,channels:3,background:'#fff'}}).composite([{input:a,left:0,top:0},{input:b,left:700,top:0},{input:t1,left:1400,top:0}]).jpeg({quality:92}).toFile(process.argv[3])
const sides = [await view([0,0,1],[0,1,0],[-1,0,0],'',1445,1140), await view([0,0,-1],[0,1,0],[1,0,0],'',1445,1140)]
const small = await Promise.all(sides.map((v) => sharp(v).resize(1200, 677, { fit: 'fill' }).png().toBuffer()))
await sharp({create:{width:2400,height:677,channels:3,background:'#fff'}}).composite(small.map((input, i) => ({input, left: i * 1200, top: 0}))).jpeg({quality:92}).toFile(process.argv[3].replace(/\.jpg$/, '-side.jpg'))
