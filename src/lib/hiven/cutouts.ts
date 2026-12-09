import {ASSETS,CROPS} from './assets';
export type CutoutKind=keyof typeof CROPS;
export async function processCutout(kind:CutoutKind):Promise<string>{
 const crop=CROPS[kind],img=new Image();img.crossOrigin='anonymous';img.src=ASSETS[kind];await img.decode();
 const canvas=document.createElement('canvas');canvas.width=crop.w;canvas.height=crop.h;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)throw new Error('Canvas unavailable');
 const sx=img.naturalWidth/crop.sourceW,sy=img.naturalHeight/crop.sourceH;
 ctx.drawImage(img,crop.x*sx,crop.y*sy,crop.w*sx,crop.h*sy,0,0,crop.w,crop.h);
 const {w,h}=crop,data=ctx.getImageData(0,0,w,h),a=new Uint8ClampedArray(w*h);for(let i=0;i<a.length;i++)a[i]=data.data[i*4+3];
 function pass(alpha:Uint8ClampedArray,feather:boolean){const out=new Uint8ClampedArray(alpha.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,v=alpha[i],n=[x>0?alpha[i-1]:0,x<w-1?alpha[i+1]:0,y>0?alpha[i-w]:0,y<h-1?alpha[i+w]:0];out[i]=feather?(4*v+n.reduce((a,b)=>a+b,0))/8:Math.min(v,...n);}return out;}
 const clean=pass(pass(pass(a,false),false),true);for(let i=0;i<clean.length;i++)data.data[i*4+3]=clean[i];ctx.putImageData(data,0,0);
 const blob=await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b&&b.type==='image/webp'?resolve(b):reject(new Error('WebP export unavailable')),'image/webp',.92));return URL.createObjectURL(blob);
}
