import atlas from '@/lib/visoo-phone-assembly.json';
import { drawAssemblyFrame, loadAtlas } from '@/lib/home-entrance';
import { afterIris } from '@/lib/iris-intro';
import { W,H,X,Y,prepare,type Art,type Source } from './artwork';
import { renderer,ease } from './composite';

const intro=4400, hold=2400, step=3000;

export function play(item:HTMLElement, canvas:HTMLCanvasElement, sources:Source[], skip:boolean, fail:()=>void) {
  const ctx=canvas.getContext('2d');
  if (!ctx || !sources.length) { fail();return; }
  const render=renderer(ctx);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const abort=new AbortController();
  const {signal}=abort;
  const frames=new Map<number,Art>();
  const pending=new Set<number>();
  const period=sources.length*step;
  let repeating=skip, waiting=true;
  let held=motion.matches, visible=true, raf=0, last=0, paintTime=-1;
  let ms=held?4320:skip?5000:0;
  let atlases:CanvasImageSource[]|undefined;
  const assembly=sources[0].id==='visoo' && !skip && !held;
  function error() { if (!signal.aborted) fail(); }
  function load(index:number) {
    if(frames.has(index)||pending.has(index)||signal.aborted)return;
    pending.add(index);
    prepare(sources[index]).then(art=>{
      if(signal.aborted)return;
      frames.set(index,art);
      pending.delete(index);
      if(held) draw();
    }).catch(error);
  }
  function draw() {
    const current=Math.max(0,Math.floor((ms-intro)/step))%sources.length;
    const elapsed=(ms-intro)%step;
    const next=(current+1)%sources.length;
    const a=frames.get(current);
    if(!a)return;
    if(ms>=intro) {
      atlases=undefined;
      const b=frames.get(next);
      render(a,b??a,ms+(repeating?period:0),period,b?Math.max(0,(elapsed-hold)/(step-hold)):0,
        item.dataset.ink==='light'?'#fff':'#111');
    } else {
      ctx!.clearRect(0,0,W,H);
      const p=(ms-1440)/2778;
      if(p<0)return;
      if(assembly && atlases && p<1) {
        const index=22+Math.round(p*(atlas.frames.length-23));
        const blend=ease((p-.72)/.28);
        ctx!.save();
        ctx!.translate(X,Y);
        const scale=704/632;
        ctx!.scale(scale,scale);
        ctx!.globalAlpha=Math.min(1,p*22)*(1-blend);
        drawAssemblyFrame(ctx!,atlases,index,0,0);
        ctx!.restore();
        ctx!.globalAlpha=blend;
      }
      ctx!.drawImage(a.canvas,0,0);
      ctx!.globalAlpha=1;
    }
    if(item.dataset.frame!==String(current)) item.dataset.frame=String(current);
    if(!repeating && ms<5000)item.dataset.elapsed=String(ms);
  }
  function tick(now:number) {
    raf=0;
    if (held || !visible || document.hidden || signal.aborted)return;
    if (last && now-last < 15) {
      raf=requestAnimationFrame(tick);
      return;
    }
    const delta=last?Math.min(80,now-last):0;
    last=now;
    const current=Math.floor(Math.max(0,ms-intro)/step)%sources.length;
    const next=(current+1)%sources.length;
    if(ms>1500)load(next);
    // Hold the live frame if the network is slow. Never jump over an entrance or dissolve.
    if(ms<1440 && (!frames.has(0)||(assembly&&!atlases))) ms=Math.min(1439,ms+delta);
    else if(ms>=intro && !frames.has(next)) ms=Math.min(ms+delta,intro+current*step+hold);
    else ms+=delta;
    if(ms>=intro+period) {
      ms-=period;
      repeating=true;
    }
    if(ms!==paintTime) {
      draw();
      paintTime=ms;
    }
    raf=requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf);
    last=0;
    if(waiting)return;
    item.setAttribute('aria-pressed',String(held));
    if(!held && visible && !document.hidden) raf=requestAnimationFrame(tick);
    else if(held)draw();
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()});
  observer.observe(item);
  item.addEventListener('click',()=>{
    if(!held && ms<1440)return;
    held=!held;
    sync();
  },{signal});
  motion.addEventListener('change',()=>{
    held=motion.matches;
    if(held){ms=4320;load(0)}
    sync();
  },{signal});
  document.addEventListener('visibilitychange',sync,{signal});
  window.addEventListener('pageshow',sync,{signal});
  const colors=new MutationObserver(()=>draw());
  colors.observe(item,{attributes:true,attributeFilter:['data-ink']});
  load(0);
  if(assembly) {
    Promise.all(atlas.atlases.map(url=>loadAtlas(url,signal))).then(images=>{
      if(signal.aborted)return;
      atlases=images;
      if(waiting) {
        // Prime the canvas textures without advancing the assembly clock.
        for(const image of images)ctx.drawImage(image,0,0,1,1,0,0,1,1);
        ctx.clearRect(0,0,1,1);
        document.dispatchEvent(new Event('iris:primed'));
      }
    }).catch(error);
  }
  const timeout=window.setTimeout(()=>{
    if(!frames.has(0) || (assembly && ms<1440 && !atlases))error();
  },10000);
  afterIris(fromFilm=>{
    waiting=false;
    // The film takes the place of the 1.44s text-only lead-in. The atlas
    // still starts on frame 22 and retains its original timing and blend.
    if(fromFilm && assembly && !held)ms=1439;
    sync();
  },signal);
  return ()=>{
    abort.abort();
    clearTimeout(timeout);
    observer.disconnect();
    colors.disconnect();
    cancelAnimationFrame(raf);
    atlases=undefined;
    frames.clear();
  };
}
