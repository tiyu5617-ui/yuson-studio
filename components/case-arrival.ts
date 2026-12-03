/** The outer translucent panel owns its fabric handoff and reduced-motion rules. */
export function playCaseArrival(panel: HTMLElement | null, signal: AbortSignal) {
 if(!panel||signal.aborted||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 panel.dispatchEvent(new CustomEvent('yuson:case-arrival'));
}
