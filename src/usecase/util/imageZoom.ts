export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface ZoomTransform extends Point {
  scale: number;
}

export interface TouchSpread {
  count: number;
  focal: Point;
  distance: number;
}

export const IDENTITY: ZoomTransform = { x: 0, y: 0, scale: 1 };

const MAX_SCALE = 6;
const DOUBLE_TAP_SCALE = 2.5;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const containedSize = (image: Size | null, viewport: Size): Size => {
  if (!image || image.width <= 0 || image.height <= 0) return viewport;
  const ratio = Math.min(viewport.width / image.width, viewport.height / image.height);
  return { width: image.width * ratio, height: image.height * ratio };
};

// Focal points are relative to the viewport center, which is also the scale origin.
export const toTouchSpread = (touches: { pageX: number; pageY: number }[], viewport: Size): TouchSpread => {
  const [first, second = first] = touches;
  return {
    count: Math.min(touches.length, 2),
    focal: {
      x: (first.pageX + second.pageX - viewport.width) / 2,
      y: (first.pageY + second.pageY - viewport.height) / 2
    },
    distance: Math.hypot(first.pageX - second.pageX, first.pageY - second.pageY)
  };
};

export const clampToViewport = (transform: ZoomTransform, content: Size, viewport: Size): ZoomTransform => {
  const limitX = Math.max(0, (content.width * transform.scale - viewport.width) / 2);
  const limitY = Math.max(0, (content.height * transform.scale - viewport.height) / 2);
  return { scale: transform.scale, x: clamp(transform.x, -limitX, limitX), y: clamp(transform.y, -limitY, limitY) };
};

export const applyTouches = (start: ZoomTransform, from: TouchSpread, to: TouchSpread): ZoomTransform => {
  const ratio = from.distance > 0 ? to.distance / from.distance : 1;
  const scale = clamp(start.scale * ratio, 1, MAX_SCALE);
  const applied = scale / start.scale;
  return {
    scale,
    x: to.focal.x - applied * (from.focal.x - start.x),
    y: to.focal.y - applied * (from.focal.y - start.y)
  };
};

export const toggleZoom = (current: ZoomTransform, focal: Point): ZoomTransform => {
  if (current.scale > 1) return IDENTITY;
  return { scale: DOUBLE_TAP_SCALE, x: focal.x * (1 - DOUBLE_TAP_SCALE), y: focal.y * (1 - DOUBLE_TAP_SCALE) };
};
