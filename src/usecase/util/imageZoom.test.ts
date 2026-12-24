import { IDENTITY, toggleZoom, applyTouches, containedSize, toTouchSpread, clampToViewport } from './imageZoom';

const expectEqual = (actual: unknown, expected: unknown) => {
  const [a, e] = [JSON.stringify(actual), JSON.stringify(expected)];
  if (a !== e) throw new Error(`Expected ${e} but got ${a}`);
};

const viewport = { width: 400, height: 800 };
const content = containedSize({ width: 1000, height: 1000 }, viewport);
expectEqual(content, { width: 400, height: 400 });
expectEqual(containedSize(null, viewport), viewport);

const pinchFrom = toTouchSpread([{ pageX: 250, pageY: 400 }, { pageX: 350, pageY: 400 }], viewport);
const pinchTo = toTouchSpread([{ pageX: 200, pageY: 400 }, { pageX: 400, pageY: 400 }], viewport);
expectEqual(pinchFrom, { count: 2, focal: { x: 100, y: 0 }, distance: 100 });
expectEqual(applyTouches(IDENTITY, pinchFrom, pinchTo), { scale: 2, x: -100, y: 0 });
expectEqual(applyTouches(IDENTITY, pinchTo, pinchFrom).scale, 1);

const dragFrom = toTouchSpread([{ pageX: 200, pageY: 400 }], viewport);
const dragTo = toTouchSpread([{ pageX: 230, pageY: 420 }], viewport);
expectEqual(applyTouches({ scale: 2, x: 10, y: 0 }, dragFrom, dragTo), { scale: 2, x: 40, y: 20 });

expectEqual(clampToViewport({ scale: 1, x: 50, y: 50 }, content, viewport), { scale: 1, x: 0, y: 0 });
expectEqual(clampToViewport({ scale: 3, x: 999, y: -999 }, content, viewport), { scale: 3, x: 400, y: -200 });

const zoomed = toggleZoom(IDENTITY, { x: 100, y: 0 });
expectEqual(zoomed.x + zoomed.scale * 100, 100);
expectEqual(toggleZoom(zoomed, { x: 0, y: 0 }), IDENTITY);
