"use client";

import { useEffect, useRef } from 'react';

const modulo = (value: number, count: number) => ((value % count) + count) % count;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const smoothstep = (value: number) => {
    const x = clamp(value, 0, 1);
    return x * x * (3 - 2 * x);
};

type Controller = {
    step: (amount: number) => void;
    select: (index: number) => void;
    sync: (index: number) => void;
};

/** Continuous position stays outside React; React owns only the selected project. */
export function useProjectCarousel(count: number, activeIndex: number, onSelect: (index: number) => void) {
    const carouselRef = useRef<HTMLElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const initialIndex = useRef(activeIndex);
    const onSelectRef = useRef(onSelect);
    const controller = useRef<Controller | null>(null);

    useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

    useEffect(() => {
        const carousel = carouselRef.current;
        const stage = stageRef.current;
        if (!carousel || !stage || count < 2) return;

        const cards = [...stage.querySelectorAll<HTMLElement>('[data-project-id]')];
        const compact = window.matchMedia('(max-width:760px)');
        const reduced = window.matchMedia('(prefers-reduced-motion:reduce)');
        const variables = ['y', 'scale', 'tilt', 'opacity', 'layer', 'media', 'label', 'fold', 'shade-direction'];
        let position = initialIndex.current;
        let target = position;
        let velocity = 0;
        let reportedIndex = modulo(Math.round(position), count);
        const measureTravel = () => Math.max(1, Math.min(window.innerHeight * (compact.matches ? .375 : .4), (cards[0]?.offsetHeight || Infinity) * 1.12));
        let travel = measureTravel();
        let frame = 0;
        let lastFrame = 0;
        let wheelTimer: number | undefined;
        let reducedWheel = 0;
        let wheelAt = -Infinity;
        let wheelAnchor = position;
        let wheelDirection = 0;
        let wheelDistance = 0;
        let suppressClickUntil = 0;
        let locked = false;
        let pointer: { id: number; x: number; y: number; start: number; last: number; time: number; speed: number; moved: boolean; axis: 'x' | 'y' | null } | null = null;

        const report = () => {
            const index = modulo(Math.round(position), count);
            if (index === reportedIndex) return;
            reportedIndex = index;
            onSelectRef.current(index);
        };
        const paint = () => {
            cards.forEach((card, index) => {
                let slot = modulo(index - position + count / 2, count) - count / 2;
                if (Math.abs(slot) < .00001) slot = 0;
                const distance = Math.abs(slot);
                const fold = smoothstep(distance);
                const y = Math.sign(slot) * (Math.min(distance, 1) * travel + Math.max(0, distance - 1) * 32);
                const opacity = distance <= 1 ? 1 - .35 * fold
                    : distance <= 2 ? .65 - .45 * smoothstep(distance - 1)
                    : (.2 - .16 * smoothstep(distance - 2)) * (1 - smoothstep((distance - 3.8) / .5));
                // Keep the photographed face readable while it folds away.
                // Only the last part of the fold becomes the distant paper face.
                const media = 1 - smoothstep((distance - .42) / .58);
                card.style.setProperty('--motion-y', `${y.toFixed(3)}px`);
                card.style.setProperty('--motion-scale', String(1 - .2 * fold));
                card.style.setProperty('--motion-tilt', `${Math.sign(slot) * 75 * fold}deg`);
                card.style.setProperty('--motion-opacity', String(opacity));
                card.style.setProperty('--motion-layer', String(Math.round((count - distance) * 100)));
                card.style.setProperty('--motion-media', String(media));
                card.style.setProperty('--motion-label', String(1 - smoothstep((distance - .08) / .68)));
                card.style.setProperty('--motion-fold', String(1 - media));
                card.style.setProperty('--motion-shade-direction',slot<0?'0deg':'180deg');
            });
        };
        const stopFrame = () => { cancelAnimationFrame(frame); frame = 0; lastFrame = 0; };
        const tick = (time: number) => {
            frame = 0;
            // The analytic solution remains stable across delayed browser frames.
            const dt = Math.min((time - (lastFrame || time - 16.67)) / 1000, 1);
            lastFrame = time;
            // An underdamped spring deliberately passes the landing position
            // once, then returns softly. Keep the live velocity on retarget.
            const omega = 14.5, damping = .62;
            const delta = position - target;
            const attenuation = omega * damping;
            const frequency = omega * Math.sqrt(1 - damping * damping);
            const decay = Math.exp(-attenuation * dt);
            const cosine = Math.cos(frequency * dt), sine = Math.sin(frequency * dt);
            if (pointer?.moved) {
                position += (target - position) * -Math.expm1(-50 * dt);
                velocity = 0;
            } else {
                position = target + decay * (delta * cosine + (velocity + attenuation * delta) / frequency * sine);
                velocity = decay * (velocity * cosine - (attenuation * velocity + omega * omega * delta) / frequency * sine);
            }
            if (Math.abs(target - position) < .0002 && Math.abs(velocity) < .003) {
                position = target;
                velocity = 0;
                lastFrame = 0;
                if (Number.isInteger(target)) carousel.dataset.motion = 'idle';
            } else frame = requestAnimationFrame(tick);
            paint();
            report();
        };
        const animate = () => {
            if (reduced.matches) {
                stopFrame();
                position = target;
                velocity = 0;
                paint();
                report();
                carousel.dataset.motion = 'idle';
                return;
            }
            carousel.dataset.motion = pointer?.moved ? 'dragging' : 'moving';
            if (!frame) { lastFrame = performance.now(); frame = requestAnimationFrame(tick); }
        };
        const nearestTarget = (index: number) => {
            const base = Math.round(target);
            return base + modulo(index - modulo(base, count) + count / 2, count) - count / 2;
        };
        const select = (index: number) => {
            window.clearTimeout(wheelTimer);
            target = nearestTarget(index);
            animate();
        };
        const step = (amount: number) => {
            window.clearTimeout(wheelTimer);
            target = Math.round(target) + amount;
            animate();
        };
        controller.current = {
            step,
            select,
            sync(index) {
                // Both sizes use the same continuous controller. A delayed
                // React render must not retarget a gesture in progress.
                if (index === reportedIndex) return;
                select(index);
            },
        };

        const wheel = (event: WheelEvent) => {
            if (locked) return;
            if (event.defaultPrevented || event.ctrlKey || pointer?.moved) return;
            if ((event.target as Element)?.closest('dialog')) return;
            const raw = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
            if (!raw) return;
            event.preventDefault();
            const delta = raw * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? travel : 1);
            window.clearTimeout(wheelTimer);
            if (reduced.matches) {
                reducedWheel += delta;
                if (Math.abs(reducedWheel) >= 45) { step(Math.sign(reducedWheel)); reducedWheel = 0; }
                wheelTimer = window.setTimeout(() => { reducedWheel = 0; }, 180);
                return;
            }
            const now = performance.now(), direction = Math.sign(delta);
            if (now - wheelAt > 180 || direction !== wheelDirection) {
                wheelAnchor = Math.round(now - wheelAt > 180 ? target : position);
                wheelDistance = 0;
            }
            wheelAt = now;
            wheelDirection = direction;
            wheelDistance += delta;
            // Ignore trackpad noise, then commit to one adjacent project.
            // Fractional targets followed by a quiet-time round used to pull
            // short wheel gestures backwards, producing a visible rebound.
            if (Math.abs(wheelDistance) < 24) return;
            target = wheelAnchor + direction;
            if (velocity * (target - position) < 0) velocity = 0;
            animate();
        };
        const down = (event: PointerEvent) => {
            if (locked) return;
            if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('button')) return;
            window.clearTimeout(wheelTimer);
            pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, start: position, last: position, time: performance.now(), speed: 0, moved: false, axis: null };
        };
        const move = (event: PointerEvent) => {
            if (!pointer || pointer.id !== event.pointerId) return;
            const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
            if (!pointer.moved && Math.max(Math.abs(dx), Math.abs(dy)) < 6) return;
            if (!pointer.moved) {
                pointer.moved = true;
                pointer.start = pointer.last = position;
                pointer.axis = Math.abs(dy) >= Math.abs(dx) ? 'y' : 'x';
                carousel.setPointerCapture(event.pointerId);
                stopFrame();
                velocity = 0;
                carousel.dataset.dragging = 'true';
                carousel.dataset.motion = 'dragging';
            }
            event.preventDefault();
            const next = pointer.start - (pointer.axis === 'y' ? dy : dx) / travel;
            const now = performance.now();
            const sample = (next - pointer.last) / Math.max((now - pointer.time) / 1000, .008);
            pointer.speed = clamp(pointer.speed * .35 + sample * .65, -5, 5);
            pointer.last = next;
            pointer.time = now;
            if (!reduced.matches) { target = next; animate(); }
        };
        const release = (event: PointerEvent) => {
            if (!pointer || event.pointerId !== pointer.id) return;
            const current = pointer;
            pointer = null;
            carousel.dataset.dragging = 'false';
            if (!current.moved) return;
            suppressClickUntil = performance.now() + 350;
            const speed = performance.now() - current.time > 100 ? 0 : current.speed;
            const end = reduced.matches ? current.last : position;
            // A phone's shorter travel needs less release projection; otherwise
            // one ordinary swipe can unexpectedly skip two projects.
            target = event.type === 'pointercancel' ? Math.round(position) : Math.round(end + speed * (compact.matches ? .1 : .14));
            velocity = reduced.matches ? 0 : speed;
            if (carousel.hasPointerCapture(event.pointerId)) carousel.releasePointerCapture(event.pointerId);
            animate();
        };
        const cancelCapture = (event: PointerEvent) => {
            if (pointer?.id === event.pointerId) {
                pointer = null;
                carousel.dataset.dragging = 'false';
                target = Math.round(position);
                animate();
            }
        };
        const click = (event: MouseEvent) => {
            if (performance.now() >= suppressClickUntil) return;
            event.preventDefault();
            event.stopImmediatePropagation();
        };
        const key = (event: KeyboardEvent) => {
            if (locked) return;
            if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing || (event.target as Element).closest('input,textarea,[contenteditable=true]')) return;
            if ((event.target as Element).closest('a,button') && !carousel.contains(event.target as Node)) return;
            if (['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft', 'Home', 'End'].includes(event.key)) {
                event.preventDefault();
                if (event.key === 'Home') select(0);
                else if (event.key === 'End') select(count - 1);
                else step(event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1);
            }
        };
        const resize = () => { travel = measureTravel(); paint(); };
        const mode = () => {
            stopFrame();
            window.clearTimeout(wheelTimer);
            pointer = null;
            carousel.dataset.dragging = 'false';
            position = target = reportedIndex;
            velocity = 0;
            cards.forEach(card => variables.forEach(name => card.style.removeProperty(`--motion-${name}`)));
            resize();
            carousel.dataset.motion = 'idle';
        };
        const visibility = () => {
            if (document.hidden) { stopFrame(); target = position = Math.round(target); velocity = 0; carousel.dataset.motion = 'idle'; paint(); report(); }
        };
        const observer = new ResizeObserver(resize);
        const routeLock = (event: Event) => {
            locked = Boolean((event as CustomEvent<boolean>).detail);
            if (locked) {
                stopFrame(); window.clearTimeout(wheelTimer);
                const captured = pointer?.id; pointer=null;
                if (captured !== undefined && carousel.hasPointerCapture(captured)) carousel.releasePointerCapture(captured);
                carousel.dataset.dragging='false';
            } else { target=Math.round(position); animate(); }
        };
        window.addEventListener('yuson:route-lock',routeLock);
        observer.observe(stage);
        window.addEventListener('wheel', wheel, { passive: false });
        carousel.addEventListener('pointerdown', down);
        carousel.addEventListener('pointermove', move, { passive: false });
        carousel.addEventListener('pointerup', release);
        carousel.addEventListener('pointercancel', release);
        carousel.addEventListener('lostpointercapture', cancelCapture);
        carousel.addEventListener('click', click, true);
        window.addEventListener('keydown', key);
        compact.addEventListener('change', resize);
        reduced.addEventListener('change', mode);
        window.addEventListener('resize', resize);
        document.addEventListener('visibilitychange', visibility);
        carousel.dataset.motion = 'idle';
        paint();

        return () => {
            window.removeEventListener('yuson:route-lock',routeLock);
            stopFrame();
            window.clearTimeout(wheelTimer);
            observer.disconnect();
            window.removeEventListener('wheel', wheel);
            carousel.removeEventListener('pointerdown', down);
            carousel.removeEventListener('pointermove', move);
            carousel.removeEventListener('pointerup', release);
            carousel.removeEventListener('pointercancel', release);
            carousel.removeEventListener('lostpointercapture', cancelCapture);
            carousel.removeEventListener('click', click, true);
            window.removeEventListener('keydown', key);
            compact.removeEventListener('change', resize);
            reduced.removeEventListener('change', mode);
            window.removeEventListener('resize', resize);
            document.removeEventListener('visibilitychange', visibility);
            controller.current = null;
        };
    }, [count]);

    useEffect(() => { controller.current?.sync(activeIndex); }, [activeIndex]);

    return {
        carouselRef,
        stageRef,
        step: (amount: number) => controller.current?.step(amount),
        select: (index: number) => controller.current?.select(index),
    };
}
