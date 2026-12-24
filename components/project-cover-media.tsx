"use client";

import { useEffect, useRef } from 'react';

type ProjectCoverMediaProps = {
    id: string;
    cover: string;
    video?: string;
    active: boolean;
    autoplay?: boolean;
    near: boolean;
    position: string;
    fit?: 'contain' | 'cover';
    rail?: boolean;
    featured?: boolean;
    cropZoom?: number;
    alt?: string;
};

/** Homepage-only media. Case-study media and carousel geometry stay unchanged. */
export function ProjectCoverMedia({ id, cover, video: source, active, autoplay = true, near, position, fit = 'cover',
    rail = false, featured = false, cropZoom, alt = '' }: ProjectCoverMediaProps) {
    const container = useRef<HTMLSpanElement>(null);
    const video = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const player = video.current;
        const frame = container.current;
        if (!player || !frame || !source) return;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        let disposed = false;
        const watchViewport = rail || featured;
        let inView = !watchViewport;
        const showPoster = () => { if (!disposed) frame.dataset.videoReady = 'false'; };
        const canPlay = () => autoplay && active && inView && !reducedMotion.matches && !document.hidden;
        const showVideo = () => {
            if (!disposed && canPlay()) frame.dataset.videoReady = 'true';
        };
        const update = () => {
            if (!canPlay()) {
                player.pause();
                showPoster();
                return;
            }
            // Unvisited projects do not download a video. Keep their cover visible.
            if (player.getAttribute('src') !== source) {
                player.src = source;
                player.load();
            }
            player.play().catch(showPoster);
        };
        player.addEventListener('playing', showVideo);
        player.addEventListener('error', showPoster);
        const threshold = featured ? .45 : .15;
        const observer = watchViewport && 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
            const visible = entry.intersectionRatio >= threshold;
            if (visible === inView) return;
            inView = visible;
            update();
        }, { root: rail ? frame.closest('.home-project-viewport') : null, threshold }) : undefined;
        observer?.observe(frame);
        reducedMotion.addEventListener('change', update);
        document.addEventListener('visibilitychange', update);
        update();
        return () => {
            disposed = true;
            observer?.disconnect();
            player.pause();
            frame.dataset.videoReady = 'false';
            player.removeEventListener('playing', showVideo);
            player.removeEventListener('error', showPoster);
            reducedMotion.removeEventListener('change', update);
            document.removeEventListener('visibilitychange', update);
        };
    }, [active, autoplay, source, rail, featured]);

    const crop = { objectPosition: position, objectFit: fit, scale: cropZoom };
    const media = <>
            <img src={cover} alt={alt} draggable={false} loading={near ? 'eager' : 'lazy'} decoding="async"
                fetchPriority={!featured && (rail ? near : active) ? 'high' : 'auto'} style={rail ? undefined : crop}/>
            {source && <video ref={video} poster={cover} className="slide-video" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
                style={featured ? crop : undefined} disablePictureInPicture/>}
    </>;
    return <span ref={container} className={rail ? 'home-image-frame' : featured ? 'home-mobile-feature-media' : 'slide-image'}
        data-shared={id} data-video-ready="false">
        {rail || featured ? media : <span className="slide-media">{media}</span>}
    </span>;
}
