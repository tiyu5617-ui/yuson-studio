import {makeEarth} from './earth.mjs';
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>clamp(x)**2*(3-2*clamp(x));
export function pose(gap,seconds,reduce=false){
 const p=smooth((gap-8)/82);
 return {y:gap*.49,diameter:Math.min(gap*.73,34+p*20),alpha:p,deg:reduce?112:121-53*smooth(gap/145)-30*seconds};
}
export const resistance=dy=>155*(1-Math.exp(-Math.max(0,dy)/178));
export const spring=u=>(1+8*u)*Math.exp(-8*u)*(1-u**4);
export const backgrounds={white:'#fafafa',black:'#101113',gradient:'linear-gradient(180deg,#cfd3d2 0%,#dee4e4 55%,#e8eced 100%)'};
export const shadows={white:'0 3px 4px rgba(30,36,42,.12)',black:'0 0 6px rgba(185,199,220,.14)',gradient:'1px 4px 5px rgba(38,78,88,.22)'};
// One canvas per mobile surface. No frames or texture allocation before a visible pull.
export function globeLayer(gap, initialTheme) {
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let theme, canvas, paint, start, raf = 0, distance = 0;
  function schedule() {
    if (!raf && distance > 8 && !document.hidden) raf = requestAnimationFrame(render);
  }
  function render(now) {
    raf = 0;
    if (distance <= 8 || document.hidden) return;
    const p = pose(distance, (now - start) / 1000, media.matches);
    canvas.style.transform = 'translate(-50%, -50%) translateY(clamp(' + p.y + 'px, calc(env(safe-area-inset-top, 0px) + 29px), ' + (distance - p.diameter / 2) + 'px)) scale(' + p.diameter / 54 + ')';
    canvas.style.opacity = String(p.alpha);
    paint(p.deg, theme);
    if (!media.matches) schedule();
  }
  function setTheme(value) {
    theme = value;
    gap.style.background = backgrounds[theme];
    if (canvas) canvas.style.filter = 'drop-shadow(' + shadows[theme] + ')';
    schedule();
  }
  function setPull(px) {
    distance = px;
    gap.style.height = px + 'px';
    gap.hidden = !px;
    if (px <= 8) {
      cancelAnimationFrame(raf);
      raf = 0;
      if (!px) start = undefined;
      if (canvas) canvas.style.opacity = '0';
      return;
    }
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = canvas.height = 144;
      canvas.style.cssText = 'position:absolute;left:50%;top:0;width:54px;height:54px;opacity:0';
      gap.append(canvas);
      paint = makeEarth(canvas);
      setTheme(theme);
    }
    start ??= performance.now();
    schedule();
  }
  setPull(0);
  setTheme(initialTheme);
  media.addEventListener('change', schedule);
  return { setPull, setTheme, destroy() {
    setPull(0);
    media.removeEventListener('change', schedule);
    canvas?.remove();
  }};
}
