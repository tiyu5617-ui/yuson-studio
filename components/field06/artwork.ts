import type { Item } from '@/lib/home-layout';
import { stackArt } from '../home-project-stack';
import { stackNumber, stackTitle } from '../home-stack-editorial';

export const W = 780, H = 854, X = W / 2, Y = 362;
export function surface(width=W,height=H) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Canvas not supported');
  return ctx;
}

export function source(card: Item, i: number) {
  return { id:card.projectId, urls:stackArt(card), title:stackNumber(i+1)+'   /   '+stackTitle(card,'en') };
}
export type Source = ReturnType<typeof source>;

export async function decode(url:string) {
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
  await image.decode();
  return image;
}

// Inspect only a small alpha map. The full resolution image is used for rendering.
function bounds(image: HTMLImageElement) {
  const unit = Math.max(image.width,image.height)/240;
  const w = Math.ceil(image.width/unit), h = Math.ceil(image.height/unit);
  const probe = surface(w,h);
  probe.drawImage(image,0,0,w,h);
  const pixels = probe.getImageData(0,0,w,h).data;
  let l=w, r=0, t=h, b=0;
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    if (pixels[(y*w+x)*4+3]<32) continue;
    l=Math.min(l,x); r=Math.max(r,x+1); t=Math.min(t,y); b=Math.max(b,y+1);
  }
  if (l>=r || t>=b) throw Error('Empty home artwork');
  const sx=image.width/w, sy=image.height/h;
  return {w:(r-l)*sx, h:(b-t)*sy, cx:(l+r)*sx/2, cy:(t+b)*sy/2};
}

export async function prepare(art:Source) {
  const ctx=surface();
  if (!art.urls.length) throw Error('Missing home artwork');
  const images=await Promise.all(art.urls.map(decode));
  const boxes=images.map(bounds);
  const gap=32;
  const width=boxes.reduce((sum,b)=>sum+b.w/b.h,0);
  const height=Math.min(546,(704-gap*(boxes.length-1))/width);
  const span=width*height+gap*(boxes.length-1);
  let left=X-span/2;
  ctx.imageSmoothingQuality='high';
  for (const [i,image] of images.entries()) {
    const b=boxes[i], scale=height/b.h;
    const dx=left+(b.w/2-b.cx)*scale, dy=Y-b.cy*scale;
    const w=image.width*scale, h=image.height*scale;
    ctx.drawImage(image,dx,dy,w,h);
    // Apply the same non-destructive edge masks as .home-stack-cutout.
    const mask = art.id==='qinliy' ? new URL('../qinliy-outline.svg',import.meta.url)
      : art.id==='origo' ? new URL('../origo-outline.svg',import.meta.url) : null;
    if (mask) {
      ctx.globalCompositeOperation='destination-in';
      ctx.drawImage(await decode(mask.href),dx,dy,w,h);
    }
    if (art.id==='navos-fx20') {
      ctx.globalCompositeOperation='destination-in';
      for(const horizontal of [true,false]) {
        const g=ctx.createLinearGradient(dx,dy,horizontal?dx+w:dx,horizontal?dy:dy+h);
        if(horizontal) {g.addColorStop(0,'transparent');g.addColorStop(.08,'black')}
        g.addColorStop(horizontal ? .96 : .935,'black');g.addColorStop(1,'transparent');
        ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
      }
    }
    ctx.globalCompositeOperation='source-over';
    left+=b.w*scale+gap;
  }
  // Snap the five tracking windows to the nearest solid pixels, not the file edges.
  const sample=surface(W/2,H/2);
  sample.drawImage(ctx.canvas,0,0,W/2,H/2);
  const pixels=sample.getImageData(0,0,W/2,H/2).data;
  const targets=height>span
    ? [[.10,.32,50,66],[.29,.19,74,49],[.36,.79,56,86],[.57,.54,46,40],[.91,.42,46,86]]
    : [[.06,.66,44,94],[.20,.71,56,38],[.39,.82,86,70],[.51,.57,38,30],[.94,.41,40,146]];
  const marks=targets.map(([u,v,w,h])=>{
    const x0=X+(u-.5)*span,y0=Y+(v-.5)*height;
    let best=Infinity, x=x0,y=y0;
    for(let j=20;j<680;j+=4)for(let i=8;i<W;i+=4){
      const dist=(i-x0)**2+(j-y0)**2;
      if(dist<best && pixels[j*W+2*i+3]>180){best=dist;x=i;y=j}
    }
    return {x,y,w:Math.min(span*.22,w),h:Math.min(height*.36,h)};
  });
  return {canvas:ctx.canvas,marks,title:art.title};
}
export type Art=Awaited<ReturnType<typeof prepare>>;
