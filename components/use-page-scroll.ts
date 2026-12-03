"use client";

import { useEffect } from 'react';

/** A short, interruptible wheel tail. Touch, keyboard and scrollbars stay native. */
export function usePageScroll(route: string) {
    useEffect(() => {
        if (route === '/') return;
        const desktop = window.matchMedia('(min-width:761px) and (pointer:fine)');
        const reduced = window.matchMedia('(prefers-reduced-motion:reduce)');
        let position = window.scrollY, target = position, written = position;
        let frame = 0, previous = 0, lastWheel = 0, locked = false, response = 22;
        const limit = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const stop = () => {
            cancelAnimationFrame(frame); frame = 0; previous = 0; lastWheel = 0;
            position = target = written = window.scrollY;
        };
        const tick = (now: number) => {
            frame = 0;
            if (locked || reduced.matches || !desktop.matches || document.querySelector('dialog[open]')) { stop(); return; }
            // Anchor jumps, keyboard paging and scrollbar movement take priority.
            if (Math.abs(window.scrollY - written) > 2) { stop(); return; }
            const dt = Math.min((now - (previous || now - 16.67)) / 1000, .064);
            previous = now;
            target = Math.max(0, Math.min(limit(), target));
            position += (target - position) * -Math.expm1(-response * dt);
            if (Math.abs(target - position) < .25) position = target;
            window.scrollTo({top:position, behavior:'instant'});
            written = window.scrollY;
            if (Math.abs(target - position) >= .25) frame = requestAnimationFrame(tick);
            else { previous = 0; position = target = written; }
        };
        const start = () => { if (!frame) { previous = performance.now(); frame = requestAnimationFrame(tick); } };
        const wheel = (event: WheelEvent) => {
            if (event.ctrlKey || event.defaultPrevented || locked || !desktop.matches || reduced.matches || document.fullscreenElement || document.querySelector('dialog[open]')) return;
            const node = event.target instanceof Element ? event.target : null;
            if (node?.closest('dialog,input,textarea,select,[contenteditable=true]')) return;
            const gallery = node?.closest<HTMLElement>('.immersive-opening[data-scroll-driven]');
            const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
            if (horizontal ? !gallery : !event.deltaY) return;
            const reader = node?.closest<HTMLElement>('[data-native-scroll]');
            if (reader && (!gallery || (!horizontal &&
                (event.deltaY > 0 ? reader.scrollTop + reader.clientHeight < reader.scrollHeight - 2 : reader.scrollTop > 1)))) return;
            if (!limit()) return;
            if (!frame) position = target = written = window.scrollY;
            const axis = horizontal ? event.deltaX * Number(gallery?.dataset.scrollDriven) : event.deltaY;
            const delta = axis * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1) * (gallery ? .9 : 1);
            response = gallery ? 5.33 : 22;
            event.preventDefault();
            if (lastWheel && Math.sign(lastWheel) !== Math.sign(delta)) target = position;
            lastWheel = delta;
            target = Math.max(0, Math.min(limit(), target + delta));
            // A rapid wheel burst cannot leave seconds of queued movement.
            target = Math.max(position - window.innerHeight * 1.5, Math.min(position + window.innerHeight * 1.5, target));
            start();
        };
        const anchor = (event: MouseEvent) => {
            if (event.defaultPrevented || event.detail === 0 || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reduced.matches || !desktop.matches || locked) return;
            const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>(':is(.case-nav,.project-case-actions) a[href^="#"]') : null;
            const section = link?.hash && document.getElementById(link.hash.slice(1));
            if (!link || !section) return;
            event.preventDefault(); stop();
            response = 22;
            if (window.location.hash !== link.hash) {
                window.history.replaceState({...window.history.state, yusonScrollY:position}, '', window.location.href);
                window.history.pushState({}, '', link.hash);
            }
            const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
            const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
            target = Math.max(0, Math.min(limit(), section.getBoundingClientRect().top + position - offset - margin));
            start();
        };
        const key = (event: KeyboardEvent) => { if (['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' ','Escape'].includes(event.key)) stop(); };
        const lock = (event: Event) => { locked = Boolean((event as CustomEvent<boolean>).detail); stop(); };
        const hidden = () => { if (document.hidden) stop(); };
        window.addEventListener('wheel', wheel, {passive:false});
        window.addEventListener('keydown', key);
        window.addEventListener('pointerdown', stop, {passive:true});
        window.addEventListener('resize', stop);
        window.addEventListener('popstate', stop);
        window.addEventListener('yuson:route-lock', lock);
        document.addEventListener('click', anchor);
        document.addEventListener('visibilitychange', hidden);
        desktop.addEventListener('change', stop);
        reduced.addEventListener('change', stop);
        return () => {
            stop();
            window.removeEventListener('wheel', wheel);
            window.removeEventListener('keydown', key);
            window.removeEventListener('pointerdown', stop);
            window.removeEventListener('resize', stop);
            window.removeEventListener('popstate', stop);
            window.removeEventListener('yuson:route-lock', lock);
            document.removeEventListener('click', anchor);
            document.removeEventListener('visibilitychange', hidden);
            desktop.removeEventListener('change', stop);
            reduced.removeEventListener('change', stop);
        };
    }, [route]);
}
