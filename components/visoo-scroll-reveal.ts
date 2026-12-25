'use client';

import { useLayoutEffect } from 'react';

export function useCaseReveal(project: string | undefined, language: string) {
  useLayoutEffect(() => {
    if (!project) return;
    const stage=document.querySelector<HTMLElement>('.reference-stage[data-case-theme]');
    if(!stage)return;
    const content=stage.querySelector<HTMLElement>('main');
    const vv=window.visualViewport;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let last=scrollY,then=performance.now(),fastUntil=then+140,frame=0;
    const seen=new WeakSet<Element>();
    const effects=new Set<Animation>();
    function clear(){
      effects.forEach(a=>a.cancel());effects.clear();
    }
    // One gradient over the whole story; its end follows Safari's visible viewport.
    function fade() {
      if (!content) return;
      const mobile=innerWidth<=760;
      const height=vv?.height || innerHeight;
      const t=Math.max(0,Math.min(1,scrollY/(mobile?104:112)));
      const strength=.94*(1-t*t*(3-2*t));
      if (strength<=0 || motion.matches || height<460 || (vv?.scale ?? 1)>1.01) {
        content.style.removeProperty('--opening-mask');
        return;
      }
      const end=(vv?.offsetTop || 0)+height-content.getBoundingClientRect().top;
      const size=height*(mobile ? .23 : .13)*Math.min(1,height/690);
      const stops=[[0,0],[.25,.11],[.55,.47],[.8,.81],[1,1]];
      const mask=stops.map(([position,alpha])=>
        'rgba(0,0,0,'+(1-alpha*strength)+') '+(end-(1-position)*size)+'px'
      ).join(',');
      content.style.setProperty('--opening-mask','linear-gradient(to bottom,'+mask+')');
    }
    function scroll(){
      frame=0;
      const now=performance.now(), delta=Math.abs(scrollY-last);
      if(delta>Math.min(180,innerHeight*.25)||delta/Math.max(12,now-then)>2.2){
        fastUntil=now+140;clear();
      }
      last=scrollY;then=now;
      fade();
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(scroll)}
    function changed(){clear();scroll()}
    scroll();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    window.addEventListener('pageshow',schedule);
    vv?.addEventListener('scroll',schedule,{passive:true});
    vv?.addEventListener('resize',schedule);
    motion.addEventListener('change',changed);
    const observer=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
      for(const e of entries){
        if(!e.isIntersecting)continue;
        const n=e.target;
        observer?.unobserve(n);
        seen.add(n);
        if(motion.matches || performance.now()<fastUntil || e.boundingClientRect.top<innerHeight*.35 || !n.animate)continue;
        const a=n.animate([{opacity:.55,translate:innerWidth<=760?'0 8px':'0 12px'},{opacity:1,translate:'0 0'}],
          {duration:450,easing:'cubic-bezier(.22,.61,.36,1)'});
        effects.add(a); a.onfinish=a.oncancel=()=>effects.delete(a);
      }
    });
    function watch(){
      const root=stage!.querySelector('main');
      if(!root)return;
      root.querySelectorAll('img').forEach(n=>{
        if(seen.has(n)||n.closest('.case-opening,button,.project-case-video,.editorial-video-frame') || n.getBoundingClientRect().top<innerHeight)return;
        observer?.observe(n);
      });
    }
    watch();
    const resize=matchMedia('(max-width: 760px)');
    resize.addEventListener('change',watch);
    return ()=>{
      clear();observer?.disconnect();cancelAnimationFrame(frame);
      window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);
      motion.removeEventListener('change',changed);resize.removeEventListener('change',watch);
      window.removeEventListener('pageshow',schedule);
      vv?.removeEventListener('scroll',schedule);
      vv?.removeEventListener('resize',schedule);
      content?.style.removeProperty('--opening-mask');
    }
  },[project,language]);
}
