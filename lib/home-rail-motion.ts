const wheelProfile = {
  preciseMs: 9,
  flowMs: 36,
  inputWindowMs: 65,
  flowPixelsPerMs: 2,
  gain: 1.18,
  leadCards: .37,
  leadViewport: .12,
  cardsPerSecond: 8,
  stopDistance: .35,
  releaseMs: 48,
  glideMs: 310,
  glideCards: 1.55,
  glideViewport: .5,
  glideMinSpeed: .65,
  handoffSpeed: .032,
};

export const railIdlePixelsPerMs = .022;
export const railIdleDelay = 500;
export const railIdleFadeMs = 280;
const limit = (value: number, maximum: number) => Math.max(-maximum, Math.min(maximum, value));

export type WheelMotion = {
  position: number;
  target: number;
  velocity: number;
  inputVelocity: number;
  direction: number;
  lastInput: number;
  lastFrame: number;
  glideDecay: number;
};

export type RailMetrics = { stride: number; viewport: number };

export function startWheelMotion(position: number, now: number): WheelMotion {
  return { position, target: position, velocity: 0, inputVelocity: 0, direction: 0,
    lastInput: now, lastFrame: now, glideDecay: 0 };
}

export function pushWheelMotion(motion: WheelMotion, delta: number, now: number, rail: RailMetrics) {
  const lead = Math.min(rail.stride * wheelProfile.leadCards, rail.viewport * wheelProfile.leadViewport);
  const input = limit(delta * wheelProfile.gain, lead);
  const direction = Math.sign(input);
  const reversing = motion.direction !== direction;
  const decaying = Math.exp(-(now - motion.lastInput) / wheelProfile.inputWindowMs);
  if (reversing || motion.glideDecay) motion.target = motion.position;
  if (reversing) motion.velocity = 0;
  else if (motion.glideDecay) motion.velocity = direction * Math.min(Math.abs(motion.velocity), Math.abs(input) / wheelProfile.flowMs);
  motion.glideDecay = 0;
  motion.inputVelocity = (reversing ? 0 : motion.inputVelocity * decaying) + Math.abs(input) / wheelProfile.inputWindowMs;
  motion.target = motion.position + limit(motion.target - motion.position + input, lead);
  motion.direction = direction;
  motion.lastInput = now;
}

export function stepWheelMotion(motion: WheelMotion, now: number, rail: RailMetrics) {
  const elapsed = Math.min(40, Math.max(0, now - motion.lastFrame));
  const quiet = Math.max(0, now - motion.lastInput);
  motion.lastFrame = now;

  if (!motion.glideDecay && quiet >= wheelProfile.releaseMs &&
    motion.velocity * motion.direction >= wheelProfile.glideMinSpeed) {
    const travel = Math.min(rail.stride * wheelProfile.glideCards, rail.viewport * wheelProfile.glideViewport);
    motion.glideDecay = Math.min(wheelProfile.glideMs, travel / Math.abs(motion.velocity));
  }
  if (motion.glideDecay) {
    const excess = Math.abs(motion.velocity) - railIdlePixelsPerMs;
    const progress = -Math.expm1(-elapsed / motion.glideDecay);
    const distance = railIdlePixelsPerMs * elapsed + excess * motion.glideDecay * progress;
    motion.velocity = motion.direction * (railIdlePixelsPerMs + excess * (1 - progress));
    return { distance: motion.direction * distance, settled: Math.abs(motion.velocity) <= wheelProfile.handoffSpeed, glide: true };
  }

  const inputVelocity = motion.inputVelocity * Math.exp(-quiet / wheelProfile.inputWindowMs);
  const flow = inputVelocity / (inputVelocity + wheelProfile.flowPixelsPerMs);
  const response = wheelProfile.preciseMs + (wheelProfile.flowMs - wheelProfile.preciseMs) * flow;
  const remaining = motion.target - motion.position;
  const rate = 1 / response;
  const decay = Math.exp(-rate * elapsed);
  const residualVelocity = motion.velocity - rate * remaining;
  const distance = remaining * -Math.expm1(-rate * elapsed) + residualVelocity * elapsed * decay;
  const maxVelocity = rail.stride * wheelProfile.cardsPerSecond / 1000;
  motion.velocity = limit((motion.velocity - rate * residualVelocity * elapsed) * decay, maxVelocity);
  const settled = Math.abs(remaining) <= wheelProfile.stopDistance && Math.abs(motion.velocity) < .025;
  return { distance: settled ? remaining : limit(distance, maxVelocity * elapsed), settled, glide: false };
}

export function wrapRailPosition(position: number, origin: number, period: number) {
  const distance = position - origin;
  return period > 0 && Math.abs(distance) > period * .75
    ? position - Math.round(distance / period) * period
    : position;
}
