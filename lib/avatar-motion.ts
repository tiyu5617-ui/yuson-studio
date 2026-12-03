// A clock, not React state. No frame work survives hidden/offscreen avatars.
export function createAvatarMotion(reduced = false) {
    let lastTime: number | undefined;
    let resumeAt = 0;
    let speed = 0;
    let dragging = false;
    let suspended = false;
    let paused = false;
    return {
        begin() { dragging = true; speed = 0; },
        end(now: number) { dragging = false; resumeAt = now + 2400; },
        hold(now: number) { speed = 0; resumeAt = now + 3000; },
        togglePause() { paused = !paused; speed = 0; },
        reduce(value: boolean) { reduced = value; speed = 0; lastTime = undefined; },
        suspend(value: boolean) { suspended = value; lastTime = undefined; speed = 0; },
        tick(now: number) {
            const delta = lastTime === undefined ? 1 / 60 : Math.max(0, Math.min((now - lastTime) / 1000, 0.05));
            lastTime = now;
            const target = !reduced && !suspended && !paused && !dragging && now >= resumeAt ? 0.33 : 0;
            speed += (target - speed) * (1 - Math.exp(-delta / 0.8));
            if (speed < 0.0001) speed = 0;
            return {
                delta,
                damping: 1 - Math.pow(1 - 0.065, delta * 60),
                autoRotate: speed > 0 && !reduced && !suspended && !dragging && !paused,
                speed,
                keepAlive: !reduced && !suspended && !paused,
                mode: reduced ? 'reduced' : dragging ? 'dragging' : paused ? 'paused' : now < resumeAt ? 'resting' : 'auto',
            };
        },
    };
}
