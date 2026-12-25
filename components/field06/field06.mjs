// Only mount on the actual mobile home route. Gate the entire layout as well as the video.
export const FIELD_06_ENABLED = true;
export function shouldShowField06({mobile, home, enabled=FIELD_06_ENABLED, search=''}) {
  return !!(mobile && home && enabled && new URLSearchParams(search).get('hero')!=='legacy');
}

// The parent is a keyboard-accessible control with a localized accessible name. Keep it in the document.
// The label and navigation are part of the host site, not pixels in the movie.
export function bindField06(button, video, {src,poster,skipIntro=false,onFailure=()=>{}}) {
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let held=reduced.matches, visible=true, alive=true, broken=false, serial=0, ready=false;
  const cleanups=[];
  const listen=(node,type,cb)=>{
    node.addEventListener(type,cb);
    cleanups.push(()=>node.removeEventListener(type,cb));
  };
  video.controls=false; video.loop=false; video.muted=true; video.defaultMuted=true;
  video.playsInline=true; video.disablePictureInPicture=true;
  video.setAttribute('playsinline',''); video.setAttribute('muted','');
  video.poster=poster; video.preload='auto';
  const mark=()=>button.setAttribute('aria-pressed',String(held));
  const seek=seconds=>{ if(ready && video.readyState>=1) video.currentTime=seconds; };
  function failure(){
    if(!alive || broken)return;
    broken=true; serial++; video.pause(); onFailure();
  }
  function sync(){
    if(!alive || broken)return;
    const snap=++serial;
    mark();
    if(held || !visible || document.hidden) {video.pause();return;}
    function denied(error) {
      if(!alive || snap!==serial || broken)return;
      if(error.name==='NotAllowedError'||error.name==='AbortError'){
        held=true; mark(); video.pause(); seek(4.32);
      }else failure();
    }
    try { video.play()?.catch(denied); } catch(error) {denied(error);}
  }
  listen(video,'loadedmetadata',()=>{
    ready=true;
    if (held)seek(4.32);
    else if (skipIntro)seek(5);
  });
  listen(video,'error',failure);
  listen(video,'ended',()=>{seek(5);sync();});
  listen(button,'click',()=>{held=!held;sync();});
  listen(reduced,'change',()=>{held=reduced.matches;if(held)seek(4.32);sync();});
  listen(document,'visibilitychange',sync);
  listen(window,'pageshow',sync);
  if('IntersectionObserver' in window){
    const observer=new window.IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;sync();
    });
    observer.observe(button);cleanups.push(()=>observer.disconnect());
  }
  video.src=src;sync();
  return ()=>{
    alive=false;serial++;
    for(const cleanup of cleanups)cleanup();
    video.pause();video.removeAttribute('src');video.load();
  };
}
