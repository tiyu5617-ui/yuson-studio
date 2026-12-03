/** Fixed media layer: the two real page layouts never animate dimensions. */
export function captureSharedMedia(source: HTMLElement | null) {
    if (!source) return null;
    const rect = source.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1 || rect.top < -8 || rect.bottom > innerHeight + 8) return null;
    const original = source.querySelector('img');
    if (!original?.complete || !original.naturalWidth) return null;
    let src = original.currentSrc || original.src;
    let nw = original.naturalWidth, nh = original.naturalHeight;
    let capturedVideo = false;
    const video = source.querySelector('video');
    if (video && video.readyState >= 2 && video.closest('[data-video-ready=true]')) {
        try {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d')?.drawImage(video, 0, 0);
            src = canvas.toDataURL('image/jpeg', .92);
            capturedVideo = true;
            nw = canvas.width; nh = canvas.height;
        } catch { /* Keep the loaded poster when a video frame is unavailable. */ }
    }
    const renderedMedia = capturedVideo && video ? video : original;
    const style = getComputedStyle(renderedMedia);
    const radius = parseFloat(getComputedStyle(source).borderTopLeftRadius) || 0;
    const percent = (s: string | undefined) => s?.endsWith('%') ? parseFloat(s) / 100 : .5;
    const position = style.objectPosition.split(' ');
    const fit = (w: number, h: number, contain: boolean, x = .5, y = .5) => {
        const scale = (contain ? Math.min : Math.max)(w / nw, h / nh);
        return { w: nw * scale, h: nh * scale, x: (w - nw * scale) * x, y: (h - nh * scale) * y };
    };
    const mediaRect = renderedMedia.getBoundingClientRect();
    const from = fit(mediaRect.width, mediaRect.height, style.objectFit === 'contain', percent(position[0]), percent(position[1]));
    from.x += mediaRect.left - rect.left;
    from.y += mediaRect.top - rect.top;
    const overlay = document.createElement('div');
    overlay.className = 'shared-media-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    Object.assign(overlay.style, {
        width: `${rect.width}px`, height: `${rect.height}px`, borderRadius: `${radius}px`,
        background: getComputedStyle(source).backgroundColor,
        transform: `translate3d(${rect.left}px,${rect.top}px,0)`
    });
    const image = new Image();
    image.src = src;
    Object.assign(image.style, { width: `${from.w}px`, height: `${from.h}px`, transform: `translate(${from.x}px,${from.y}px)` });
    overlay.style.visibility='hidden';
    overlay.appendChild(image); document.body.appendChild(overlay);
    const ready=image.decode().catch(()=>{});
    let live: HTMLVideoElement | undefined;
    let targetFrame: HTMLElement | undefined;
    if(capturedVideo && video){
        // The reference's film keeps playing while its card expands. The
        // captured image is only the bridge until this video has a real frame.
        live=document.createElement('video');
        live.muted=true;live.loop=true;live.playsInline=true;live.preload='auto';
        live.src=video.currentSrc||video.src;
        const sourceTime=video.currentTime;
        Object.assign(live.style,{width:`${from.w}px`,height:`${from.h}px`,transform:`translate(${from.x}px,${from.y}px)`,opacity:'0'});
        live.addEventListener('loadedmetadata',()=>{if(live)live.currentTime=sourceTime;},{once:true});
        live.addEventListener('playing',()=>{
            const show=()=>{if(live?.isConnected){live.style.opacity='1';overlay.dataset.videoReady='true';}};
            if(live?.requestVideoFrameCallback)live.requestVideoFrameCallback(show);else show();
        },{once:true});
        overlay.appendChild(live);live.play().catch(()=>{});
    }
    const label = source.closest('.project-slide-link')?.querySelector<HTMLElement>('.slide-title');
    let caption: HTMLElement | undefined, shade: HTMLElement | undefined;
    if (label && parseFloat(getComputedStyle(label).opacity) > .1) {
        const labelBox = label.getBoundingClientRect(), labelStyle = getComputedStyle(label);
        shade = document.createElement('span'); shade.className = 'shared-media-shade';
        caption = document.createElement('span'); caption.className = 'shared-media-caption';
        caption.textContent = label.textContent;
        Object.assign(caption.style, {left:`${labelBox.left-rect.left}px`,top:`${labelBox.top-rect.top}px`,bottom:'auto',fontSize:labelStyle.fontSize,fontWeight:labelStyle.fontWeight});
        overlay.appendChild(shade); overlay.appendChild(caption);
    }
    let frame = 0;
    let finishFrame: (() => void) | undefined;
    return {
        ready,
        reveal() { overlay.style.visibility = 'visible'; },
        dispose() { cancelAnimationFrame(frame); finishFrame?.(); if(live){live.pause();live.removeAttribute('src');live.load();} overlay.remove(); },
        async move(target: HTMLElement, signal: AbortSignal, settle: () => void) {
            targetFrame=target;
            const targetImage = target.querySelector('img');
            if (targetImage && !targetImage.complete) {
                await new Promise<void>(resolve => {
                    const finish = () => { clearTimeout(timeout); signal.removeEventListener('abort', finish); resolve(); };
                    const timeout = setTimeout(finish, 1200);
                    signal.addEventListener('abort', finish, {once:true});
                    targetImage.decode().then(finish, finish);
                });
            }
            if (signal.aborted) return;
            const end = target.getBoundingClientRect();
            const sameImage = !capturedVideo && targetImage && (targetImage.currentSrc || targetImage.src) === (original.currentSrc || original.src);
            // Different media first completes its spatial motion as a full-bleed
            // cover, then hands over to the loaded hero at the identical bounds.
            const contain = sameImage ? getComputedStyle(targetImage).objectFit !== 'cover' : style.objectFit === 'contain';
            const targetStyle = targetImage ? getComputedStyle(targetImage) : null;
            const targetPosition = targetStyle?.objectPosition.split(' ');
            const to = fit(end.width, end.height, contain, sameImage ? percent(targetPosition?.[0]) : .5, sameImage ? percent(targetPosition?.[1]) : .5);
            const endRadius = parseFloat(getComputedStyle(target).borderTopLeftRadius) || 0;
            const mix = (a: number, b: number, t: number) => a + (b - a) * t;
            // The reference begins expanding immediately, then eases into
            // the hero. A symmetric ease-in curve looked stationary first.
            const ease = (x: number) => {
                let low = 0, high = 1;
                for (let i = 0; i < 14; i++) {
                    const t = (low + high) / 2, u = 1 - t;
                    if (3*u*u*t*.22 + 3*u*t*t*.25 + t*t*t < x) low = t; else high = t;
                }
                const t = (low + high) / 2;
                const u = 1 - t;
                return 3*u*u*t*.8 + 3*u*t*t + t*t*t;
            };
            await new Promise<void>(resolve => {
                const start = performance.now();
                let revealed = false;
                const finish = () => { signal.removeEventListener('abort', finish); cancelAnimationFrame(frame); resolve(); };
                finishFrame = finish;
                signal.addEventListener('abort', finish, { once: true });
                const tick = (now: number) => {
                    if (signal.aborted) { finish(); return; }
                    const progress = Math.min(1, (now - start) / 820), t = ease(progress);
                    const sx = mix(rect.width, end.width, t) / rect.width;
                    const sy = mix(rect.height, end.height, t) / rect.height;
                    overlay.style.transform = `translate3d(${mix(rect.left,end.left,t)}px,${mix(rect.top,end.top,t)}px,0) scale(${sx},${sy})`;
                    const r = mix(radius, endRadius, t);
                    overlay.style.borderRadius = `${r/sx}px / ${r/sy}px`;
                    // Counter-scale to preserve the actual product ratio at every frame.
                    image.style.transform = `translate(${mix(from.x,to.x,t)/sx}px,${mix(from.y,to.y,t)/sy}px) scale(${mix(from.w,to.w,t)/from.w/sx},${mix(from.h,to.h,t)/from.h/sy})`;
                    if(live)live.style.transform=image.style.transform;
                    const labelProgress = Math.min(1,progress/.24);
                    const labelOpacity = 1-labelProgress*labelProgress*(3-2*labelProgress);
                    if (caption) caption.style.opacity=String(labelOpacity);
                    if (shade) shade.style.opacity=String(labelOpacity);
                    if (progress >= .48 && !revealed) { revealed = true; settle(); }
                    if (progress < 1) frame = requestAnimationFrame(tick); else finish();
                };
                frame = requestAnimationFrame(tick);
            });
        },
        async handoff() {
            const destination=targetFrame?.querySelector('video');
            const sameFilm=!!(live&&destination&&(destination.currentSrc||destination.src)===(live.currentSrc||live.src));
            if(live&&destination&&live.readyState>=2&&sameFilm){
                // Match the actual playback frame instead of fading to a film
                // that restarted when React mounted the new page.
                await new Promise<void>(resolve=>{
                    const finish=()=>{clearTimeout(timeout);destination.removeEventListener('seeked',finish);resolve();};
                    const timeout=setTimeout(finish,160);
                    destination.addEventListener('seeked',finish,{once:true});
                    destination.currentTime=live!.currentTime;
                });
            }
            const nextImage=targetFrame?.querySelector('img');
            const changedMedia=!sameFilm&&(capturedVideo||!!nextImage&&(nextImage.currentSrc||nextImage.src)!==(original.currentSrc||original.src));
            try { await overlay.animate([{opacity:1},{opacity:0}], {duration:changedMedia?240:120,easing:'ease-out',fill:'forwards'}).finished; }
            catch { /* Superseded navigation owns cleanup. */ }
        }
    };
}

/** Carry the identity and distant cards through the same media timeline. */
export const sharedTitleSelector = 'main .designer-heading, main [data-case-title-group], main #case-title';

function titleRows(title: HTMLElement) {
    const rows = [...title.children].filter((child): child is HTMLElement => child instanceof HTMLElement);
    return rows.length ? rows : [title];
}

export function captureSharedChrome() {
    const previous = document.querySelector<HTMLElement>('.shared-identity-overlay');
    const source = previous && previous.getBoundingClientRect().width ? previous : document.querySelector<HTMLElement>(sharedTitleSelector);
    const sourceRect = source?.getBoundingClientRect();
    const sourceStyle = source ? getComputedStyle(source) : null;
    const floating = source?.cloneNode(true) as HTMLElement | undefined;
    const animations: Animation[] = [];
    let neighbors: HTMLElement | undefined;
    let targetContainer: HTMLElement | null = null;
    const clearIds = (element: HTMLElement) => {
        element.removeAttribute('id');
        element.querySelectorAll('[id]').forEach(item => item.removeAttribute('id'));
        element.setAttribute('aria-hidden', 'true'); element.inert = true;
    };
    const matchText = (node: HTMLElement, original: Element) => {
        const style = getComputedStyle(original);
        Object.assign(node.style, {fontFamily:style.fontFamily,fontSize:style.fontSize,lineHeight:style.lineHeight,
            color:style.color,fontWeight:style.fontWeight,letterSpacing:style.letterSpacing,textAlign:style.textAlign});
    };
    if (floating && sourceRect && sourceStyle && source) {
        clearIds(floating);
        floating.classList.add('shared-identity-overlay');
        Object.assign(floating.style, {position:'fixed',right:'auto',bottom:'auto',padding:'0',margin:'0',
            left:sourceRect.left+'px',top:sourceRect.top+'px',width:sourceRect.width+'px',
            maxWidth:'none',minWidth:0,opacity:sourceStyle.opacity,visibility:'hidden'});
        matchText(floating, source);
        titleRows(floating).forEach((child,index) => {
            const original = titleRows(source)[index];
            if (!original) return;
            matchText(child, original);
            if (child !== floating && child.firstElementChild instanceof HTMLElement && original.firstElementChild)
                matchText(child.firstElementChild, original.firstElementChild);
        });
        document.body.appendChild(floating);
    }
    const stage=document.querySelector<HTMLElement>('main .carousel-stage');
    if(stage){
        const box=stage.getBoundingClientRect();
        neighbors=stage.cloneNode(true) as HTMLElement; clearIds(neighbors);
        neighbors.className='shared-neighbors-overlay';
        // The distant folded cards have no live playback; cloning videos would
        // start another set of media downloads during the first animation frame.
        neighbors.querySelectorAll('video').forEach(video => video.remove());
        Object.assign(neighbors.style,{left:box.left+'px',top:box.top+'px',width:box.width+'px',
            height:box.height+'px',perspective:getComputedStyle(stage).perspective,visibility:'hidden'});
        neighbors.style.setProperty('--selector-card',(stage.querySelector<HTMLElement>('.project-slide')?.offsetWidth??335)+'px');
        document.body.appendChild(neighbors);
    }
    return {
        move(target: HTMLElement | null, signal: AbortSignal) {
            if(signal.aborted)return;
            const watch=(animation:Animation)=>{animations.push(animation);animation.finished.catch(()=>{});};
            if(floating){
                floating.style.visibility='visible';
                const rows = titleRows(floating);
                rows.forEach((row,index)=>watch(row.animate([
                    {clipPath:'inset(0)',transform:'translateY(0)'},
                    {clipPath:'inset(100% 0 0)',transform:'translateY(-.32em)'},
                ],{duration:215,delay:index*32,easing:'cubic-bezier(.55,.04,.82,.55)',fill:'both'})));
            }
            if(neighbors){
                neighbors.style.visibility='visible';
                watch(neighbors.animate([{opacity:1},{opacity:0}],{duration:270,easing:'ease-out',fill:'forwards'}));
            }
            if(target){
                targetContainer=target.closest<HTMLElement>('.case-identity,.home-identity');
                if(targetContainer)targetContainer.dataset.sharedIdentity='true';
                titleRows(target).forEach((row,index)=>watch(row.animate([
                    {clipPath:'inset(100% 0 0)',transform:'translateY(.32em)'},
                    {clipPath:'inset(0)',transform:'translateY(0)'},
                ],{duration:390,delay:245+index*40,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'})));
                const actions = targetContainer ? [...targetContainer.children].filter(element=>element!==target) : [];
                actions.forEach((element,index)=>watch(element.animate([
                    {opacity:0,transform:'translateY(16px)'},
                    {opacity:1,transform:'translateY(0)'},
                ],{duration:430,delay:330+index*32,easing:'cubic-bezier(.22,1,.36,1)',fill:'both'})));
            }
        },
        dispose(){
            animations.forEach(animation=>animation.cancel());
            floating?.remove(); neighbors?.remove();
            if(targetContainer)delete targetContainer.dataset.sharedIdentity;
        },
    };
}
