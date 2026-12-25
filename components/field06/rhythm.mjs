export function startMobileRhythm(root, {skip=false}={}) {
  const words = [...root.querySelectorAll('.home-stack-intro-line > span')];
  const item = root.querySelector('[data-y-product]');
  const label = root.querySelector('[data-work-copy]');
  const video = item.querySelector('video');
  const original = label.textContent;
  const letters = Array.from(original);
  const gap = item.matches(':lang(en)') ? 84 : 71;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, last=-1, start, done=false;
  function render(ms, film=ms) {
    for (let i=0; i<words.length; i++) {
      const t=Math.max(0,Math.min(1,(ms-i*gap)/218));
      words[i].style.opacity=String(t*t*(3-2*t));
      words[i].style.transform=t===1?'none':'translateY('+14*(1-t)**3+'px)';
    }
    item.style.opacity=film<1440?'0':'1';
    const count = Math.floor(Math.min(1,Math.max(0,(film-3420)/830))*letters.length);
    if(count!==last) {label.textContent=letters.slice(0,count).join('');last=count;}
    label.toggleAttribute('data-typing',film>=3420 && film<4410);
  }
  function detach() {
    cancelAnimationFrame(frame);
    media.removeEventListener('change',finish);
    window.removeEventListener('scroll',scroll);
    document.removeEventListener('visibilitychange',hidden);
    window.removeEventListener('pagehide',finish);
  }
  function finish() {
    if(done)return;
    done=true;
    detach();
    render(4500);
  }
  function scroll(){if(window.scrollY>24)finish()}
  function hidden(){if(document.hidden)finish()}
  function tick(now) {
    if(done)return;
    start ??= now;
    // The greeting starts immediately. Match the reveal and typing to decoded
    // playback even when the CDN takes longer than the first 1.44 seconds.
    const elapsed = now-start;
    const held = item.getAttribute('aria-pressed') === 'true';
    const film = held ? elapsed : Math.min(elapsed,video.currentTime*1000);
    if(film>=4410 || elapsed>10000) return finish();
    render(elapsed,film);
    frame=requestAnimationFrame(tick);
  }
  if(skip || media.matches || window.scrollY>24 || document.hidden) finish();
  else {
    media.addEventListener('change',finish);
    window.addEventListener('scroll',scroll,{passive:true});
    document.addEventListener('visibilitychange',hidden);
    window.addEventListener('pagehide',finish);
    render(0);
    frame=requestAnimationFrame(tick);
  }
  return () => {
    done=true;
    detach();
    for(const word of words){word.style.removeProperty('opacity');word.style.removeProperty('transform')}
    item.style.removeProperty('opacity');
    label.removeAttribute('data-typing');
    label.textContent=original;
  };
}
