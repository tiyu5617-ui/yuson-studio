export type Point = { x: number; y: number };
export type Size = { width: number; height: number };
export type Rect = Point & Size;
export type View = Point & { zoom: number };

export function boundsOf(rectangles: readonly Rect[]): Rect {
  const x = Math.min(...rectangles.map(rectangle => rectangle.x));
  const y = Math.min(...rectangles.map(rectangle => rectangle.y));
  return {
    x, y,
    width: Math.max(...rectangles.map(rectangle => rectangle.x + rectangle.width)) - x,
    height: Math.max(...rectangles.map(rectangle => rectangle.y + rectangle.height)) - y,
  };
}

export const centerOf = ({ x, y, width, height }: Rect): Point => ({ x: x + width / 2, y: y + height / 2 });
export const screenToWorld = (point: Point, { x, y, zoom }: View): Point => ({ x: (point.x - x) / zoom, y: (point.y - y) / zoom });
export const visibleWorld = (view: View, size: Size): Rect => ({
  ...screenToWorld({ x: 0, y: 0 }, view), width: size.width / view.zoom, height: size.height / view.zoom,
});

export function centerCamera(world: Point, screen: Point, zoom: number): View {
  return { x: screen.x - world.x * zoom, y: screen.y - world.y * zoom, zoom };
}

export function cameraForBounds(bounds: Rect, region: Rect, maxZoom: number): View {
  const zoom = Math.min(maxZoom, region.width / Math.max(1, bounds.width), region.height / Math.max(1, bounds.height));
  return centerCamera(centerOf(bounds), centerOf(region), zoom);
}

export function desktopCamera({ width, height }: Size, artworkWidth: number, offset: boolean): View {
  const zoom = Math.max(.72, Math.min(1, width / 1240));
  const halfArtwork = artworkWidth * zoom / 2;
  return {
    zoom,
    x: offset ? width * .34 - halfArtwork : Math.max(22, width / 2 - halfArtwork),
    y: Math.max(22, Math.min(46, height * .048)),
  };
}

export function mapProjection(bounds: Rect, { width, height }: Size): View {
  const padding = 9;
  return cameraForBounds(bounds, { x: padding, y: padding, width: width - 2 * padding, height: height - 2 * padding }, Infinity);
}

export function workCameraEase(progress: number) {
  if (progress <= 0 || progress >= 1) return progress;
  // Invert the x component of cubic-bezier(.22, 1, .36, 1).
  let lower = 0, upper = 1;
  for (let step = 0; step < 14; step++) {
    const t = (lower + upper) / 2;
    const s = 1 - t;
    const x = 3 * s * s * t * .22 + 3 * s * t * t * .36 + t ** 3;
    if (x < progress) lower = t;
    else upper = t;
  }
  return 1 - (1 - (lower + upper) / 2) ** 3;
}
