import {useLayoutEffect, useRef, type RefObject} from 'react';

// Tangent and curvature match the radius-20 cap at x=11, then reach zero at x=24.
function corner(offset:number) {
  const v=Math.sqrt(319),a=20-v,b=-117/v,c=33800/v**3;
  const d=-10*a-6*b-3*c,e=15*a+8*b+3*c,f=-6*a-3*b-c;
  const points:number[][]=[];
  for(let i=0;i<=18;i++){
    const angle=i*Math.acos(.45)/18;
    points.push([(20+offset)*(1-Math.cos(angle)),20+offset-(20+offset)*Math.sin(angle)]);
  }
  for(let i=1;i<=14;i++){
    const t=i/14,y=a+t*(b+t*(c+t*(d+t*(e+t*f))));
    const slope=(b+t*(2*c+t*(3*d+t*(4*e+t*5*f))))/13;
    const normal=offset/Math.hypot(1,slope);
    points.push([11+13*t+offset+slope*normal,y+offset-normal]);
  }
  return points;
}
const caps=[corner(0),corner(6),corner(-6)];
function outline(c:number[][],width:number,height:number){
  const reverse=c.slice().reverse();
  return 'polygon('+[...c,...reverse.map(([x,y])=>[width-x,y]),...c.map(([x,y])=>[width-x,height-y]),...reverse.map(([x,y])=>[x,height-y])].map(([x,y])=>x.toFixed(2)+'px '+y.toFixed(2)+'px').join(',')+')';
}

export function useCaseMenu(nav:RefObject<HTMLElement|null>,open:boolean,close:(open:boolean)=>void,casePage:boolean){
  const width=useRef(88);
  useLayoutEffect(()=>{
    const n=nav.current;
    if(!casePage || !n)return;
    const desk=matchMedia('(min-width:761px) and (pointer:fine), (min-width:981px), (min-width:761px) and (min-height:481px)');
    const bar=n.querySelector<HTMLElement>('.home-v5-capsule')!;
    const menu=n.querySelector<HTMLElement>('.home-v5-menu')!;
    const prefs=bar.querySelector<HTMLElement>('.home-v5-preferences')!;
    const toggle=bar.querySelector<HTMLElement>('button')!;
    let frame=0;
    const update=()=>{
      cancelAnimationFrame(frame);
      prefs.inert=!open&&desk.matches;
      if(!desk.matches){
        n.style.removeProperty('--case-width');
        for(const el of [bar,menu,toggle])el.style.clipPath='';
        return;
      }
      const start=performance.now(),from=width.current,target=open?270:88;
      const duration=matchMedia('(prefers-reduced-motion: reduce)').matches||from===target?0:open?480:300;
      const h=menu.offsetHeight;
      const tick=(time:number)=>{
        const t=duration?Math.max(0,Math.min(1,(time-start)/duration)):1;
        const u=open?Math.max(0,(t-.09)/.91):t;
        const progress=open?1+(u-1)**3*2.65+(u-1)**2*1.65:1-(1-u)**3;
        const w=width.current=from+(target-from)*progress-(open&&t<.09?2*Math.sin(t*Math.PI/.09):0);
        n.style.setProperty('--case-width',w+'px');
        bar.style.clipPath=outline(caps[0],w,40);
        menu.style.clipPath=outline(caps[1],w+12,h);
        toggle.style.clipPath=outline(caps[2],76,28);
        if(t<1)frame=requestAnimationFrame(tick);
      };
      tick(start);
    };
    const hide=()=>{if(desk.matches&&open)close(false)};
    update();desk.addEventListener('change',update);
    window.addEventListener('resize',update);
    window.addEventListener('scroll',hide,{passive:true});
    return ()=>{window.removeEventListener("resize",update);cancelAnimationFrame(frame);desk.removeEventListener('change',update);window.removeEventListener('scroll',hide);prefs.inert=false;
      n.style.removeProperty('--case-width');
      for(const el of [bar,menu,toggle])el.style.clipPath="";
    };
  },[nav,open,close,casePage]);
}
