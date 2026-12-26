import { H, W, X, Y, surface, type Art } from './artwork';

const mix=(a:number,b:number,p:number)=>a+(b-a)*p;
export function ease(v:number) {
  const p=Math.min(1,Math.max(0,v));
  return p*p*(3-2*p);
}
type Context=CanvasRenderingContext2D;
type Point={x:number;y:number};

function connect(ctx:Context,a:Point,b:Point,opacity:number) {
  ctx.globalAlpha=opacity;
  ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
}

// A broad travelling soft edge with a narrow, locally displaced reflection.
// The silhouettes themselves never stretch or change aspect ratio.
function sweep(layer:Context,ctx:Context,art:Art,p:number,incoming:boolean) {
  const edge=-220+(W+440)*p;
  layer.clearRect(0,0,W,H);
  layer.drawImage(art.canvas,0,0);
  const mask=layer.createLinearGradient(edge-160,Y-42,edge+160,Y+42);
  mask.addColorStop(0,'black');mask.addColorStop(.38,'#000c');
  mask.addColorStop(.68,'#0003');mask.addColorStop(1,'transparent');
  layer.globalCompositeOperation=incoming?'destination-in':'destination-out';
  layer.fillStyle=mask;layer.fillRect(0,0,W,H);
  layer.globalCompositeOperation='source-atop';
  const strength=Math.sin(p*Math.PI);
  for (let i=0;i<5;i++) {
    const x=edge+36*Math.sin(i*2.7+p*4);
    const y=Y+152*Math.cos(i*2.3+p*3);
    layer.save();
    layer.beginPath();
    layer.ellipse(x,y,46+9*i,26+10*i,.65*i+p,0,Math.PI*2);
    layer.clip();
    layer.globalAlpha=.52*strength;
    layer.drawImage(art.canvas,22*strength*Math.cos(i*2),12*strength*Math.sin(i*2));
    layer.restore();
  }
  layer.globalCompositeOperation='source-over';
  ctx.globalAlpha=incoming?ease(p*2):ease((1-p)*2);
  ctx.drawImage(layer.canvas,0,0);
}

export function renderer(ctx:Context) {
  const layer=surface();
  return (art:Art,next:Art,ms:number,period:number,progress:number,ink:string)=>{
    ctx.clearRect(0,0,W,H);
    const p=ease(progress);
    const alpha=ease((ms-4400)/450);
    // Integer frequencies make the network continuous at the last-to-first seam.
    const phase=(ms-4400)*2*Math.PI/period;
    const n=Math.round(period/3000);
    const nodes=Array.from({length:8},(_,i)=>{
      const ax=phase*(n+(i%3)-1)+i*2.46;
      const ay=phase*(n-2+i%4)+i*3.97;
      return {x:X+284*Math.sin(ax)+43*Math.sin(phase*2+i),
        y:Y+244*Math.cos(ay)+50*Math.sin(ax-1.7)};
    });
    ctx.fillStyle=ctx.strokeStyle=ink;
    ctx.lineWidth=1.22;
    ctx.font='10px monospace';
    ctx.textAlign='left';
    nodes.forEach((a,i)=>{
      connect(ctx,a,nodes[(i+1)%nodes.length],alpha*(.29+.16*Math.cos(phase*n+i)));
      if(i%2===0)connect(ctx,a,nodes[(i+3)%nodes.length],alpha*.19);
      ctx.globalAlpha=.76*alpha;
      ctx.fillRect(a.x-1.6,a.y-1.6,3.2,3.2);
      ctx.globalAlpha=.57*alpha;
      ctx.fillText((a.x/W).toFixed(6),a.x+4,a.y-4);
    });
    if (p>0) {
      sweep(layer,ctx,art,p,false);
      sweep(layer,ctx,next,p,true);
    } else {
      ctx.globalAlpha=1;
      ctx.drawImage(art.canvas,0,0);
    }
    ctx.lineWidth=1.3;
    art.marks.forEach((a,i)=>{
      const b=next.marks[i];
      const wave=Math.sin(phase*n+i*1.8);
      const x=mix(a.x,b.x,p)+6*wave,y=mix(a.y,b.y,p)+8*Math.cos(phase*n+i);
      const w=mix(a.w,b.w,p)*(1+.15*wave),h=mix(a.h,b.h,p)*(1-.14*wave);
      const l=x-w/2,t=y-h/2;
      const show=alpha*(.60+.28*Math.cos(phase*n+i*1.43));
      if(i%2===0)connect(ctx,nodes[i],{x:l,y:t},.3*show);
      ctx.globalAlpha=show;
      ctx.strokeRect(l,t,w,h);
      ctx.fillRect(l-1.5,t-1.5,3,3);
    });
    ctx.font='17px monospace';
    ctx.textAlign='center';
    ctx.globalAlpha=.85*alpha*Math.abs(2*p-1);
    ctx.fillText(p<.5?art.title:next.title,X,734);
    ctx.globalAlpha=1;
  };
}
