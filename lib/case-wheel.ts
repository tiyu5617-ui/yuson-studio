type WheelInput = {
  deltaX: number; deltaY: number; deltaMode: number; height: number;
  now: number; index: number; count: number;
};

/** One deliberate wheel step; absorb momentum, release the page at gallery ends. */
export function createCaseWheelGesture() {
  let lastTime = -Infinity, lastStep = -Infinity, direction = 0, accumulated = 0;
  return ({deltaX,deltaY,deltaMode,height,now,index,count}: WheelInput) => {
    const raw = Math.abs(deltaX) > Math.abs(deltaY) ? deltaX : deltaY;
    const delta = raw * (deltaMode === 1 ? 16 : deltaMode === 2 ? height : 1);
    if (count < 2 || Math.abs(delta) < .5) return {handled:false,step:0};
    const sign = Math.sign(delta), quiet = now-lastTime > 180, reversed = sign !== direction;
    const blocked = sign < 0 ? index === 0 : index === count-1;
    lastTime = now;
    if (quiet || reversed) accumulated = 0;
    if (blocked) {
      // An outgoing momentum tail must not suddenly throw the page downward.
      return {handled:!quiet && !reversed && now-lastStep < 650,step:0};
    }
    if (!reversed && now-lastStep < 600) return {handled:true,step:0};
    direction = sign;
    accumulated += delta;
    if (Math.abs(accumulated) < 60) return {handled:true,step:0};
    accumulated = 0; lastStep = now;
    return {handled:true,step:sign};
  };
}
