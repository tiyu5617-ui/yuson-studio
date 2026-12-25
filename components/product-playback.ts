// Keep the still visible until a frame has actually reached the compositor.
export function playProduct(video: HTMLVideoElement, src: string, excerpt?: readonly [number, number]) {
  let disposed = false, frame = 0, fallback = 0;
  const hide = () => { delete video.dataset.live; };
  const show = () => {
    if (!disposed && !video.paused && !video.seeking && video.readyState >= 2 &&
        (!excerpt || (video.currentTime >= excerpt[0] && video.currentTime < excerpt[1]))) {
      video.dataset.live = 'true';
    }
  };
  const reveal = () => {
    if (video.requestVideoFrameCallback) {
      if (frame) video.cancelVideoFrameCallback(frame);
      frame = video.requestVideoFrameCallback(() => { frame = 0; show(); });
    } else {
      cancelAnimationFrame(fallback);
      fallback = requestAnimationFrame(() => { fallback = requestAnimationFrame(show); });
    }
  };
  function seekExcerpt() {
    if (excerpt && (video.currentTime < excerpt[0] || video.currentTime >= excerpt[1])) {
      hide();
      video.currentTime = excerpt[0];
    }
  }
  video.muted = video.defaultMuted = true;
  video.playsInline = true;
  video.loop = true;
  video.addEventListener('playing', reveal);
  video.addEventListener('seeked', reveal);
  video.addEventListener('error', hide);
  video.addEventListener('emptied', hide);
  if (excerpt) {
    video.addEventListener('loadedmetadata', seekExcerpt);
    video.addEventListener('timeupdate', seekExcerpt);
  }
  if (video.getAttribute('src') !== src) video.src = src;
  if (video.readyState >= 1) seekExcerpt();
  void video.play().catch(() => { if (!disposed) hide(); });
  return () => {
    disposed = true;
    video.removeEventListener('playing', reveal);
    video.removeEventListener('seeked', reveal);
    video.removeEventListener('error', hide);
    video.removeEventListener('emptied', hide);
    video.removeEventListener('loadedmetadata', seekExcerpt);
    video.removeEventListener('timeupdate', seekExcerpt);
    if (frame) video.cancelVideoFrameCallback(frame);
    cancelAnimationFrame(fallback);
    video.pause();
    hide();
  };
}
