import {createPanelCloth} from '@/lib/panel-cloth';

/** Lighting from a constrained cloth mesh; never samples project media. */
export function createFabricFolds(panel:HTMLElement){
 const canvas=document.createElement('canvas');canvas.className='panel-fabric-folds';canvas.setAttribute('aria-hidden','true');canvas.hidden=true;
 const context=canvas.getContext('2d');panel.appendChild(canvas);
 let pixels:ImageData|undefined,width=0,height=0,previous=0,active=false,cloth:ReturnType<typeof createPanelCloth>|undefined;
 let aspect=0;
 return {
  canvas,
  paint(w:number,h:number,x:number,y:number,angle:number,energy:number,_phase:number,now:number){
   if(!context)return false;if(now-previous<30)return active;
   const elapsed=previous?(now-previous)/1000:1/60;previous=now;
   if(!cloth||Math.abs(aspect-w/h)>.01){aspect=w/h;cloth=createPanelCloth(aspect);}
   active=cloth.update(elapsed,{x,y,dx:Math.cos(angle),dy:Math.sin(angle),strength:energy});
   const rw=180,rh=Math.max(50,Math.round(rw*(h+28)/(w+28)));
   if(width!==rw||height!==rh){width=rw;height=rh;canvas.width=rw;canvas.height=rh;pixels=context.createImageData(rw,rh);}
   if(!pixels)return active;
   const {columns,rows,normals}=cloth;
   for(let iy=0;iy<rh;iy++)for(let ix=0;ix<rw;ix++){
    const gx=Math.max(0,Math.min(columns-1,((ix+.5)/rw*(w+28)-14)/w*(columns-1)));
    const gy=Math.max(0,Math.min(rows-1,((iy+.5)/rh*(h+28)-14)/h*(rows-1)));
    const x0=Math.floor(gx),y0=Math.floor(gy),x1=Math.min(columns-1,x0+1),y1=Math.min(rows-1,y0+1),fx=gx-x0,fy=gy-y0;
    const upper=normals[y0*columns+x0]*(1-fx)+normals[y0*columns+x1]*fx;
    const lower=normals[y1*columns+x0]*(1-fx)+normals[y1*columns+x1]*fx;
    const shade=upper*(1-fy)+lower*fy;
    const color=shade>=0?255:0,index=(iy*rw+ix)*4;
    pixels.data[index]=color;pixels.data[index+1]=color;pixels.data[index+2]=color;pixels.data[index+3]=Math.round(Math.abs(shade)*255);
   }
   context.putImageData(pixels,0,0);canvas.hidden=false;return active;
  },
  hide(){canvas.hidden=true;previous=0;active=false;cloth?.reset();},
  dispose(){canvas.remove();},
 };
}
