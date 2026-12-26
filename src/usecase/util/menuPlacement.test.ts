import { menuTop } from './menuPlacement';

const expectEqual = (actual: number, expected: number) => {
  if (actual !== expected) throw new Error(`Expected ${expected} but got ${actual}`);
};

const container = { top: 100, height: 600 };
const place = (top: number, height: number) => menuTop({ container, menuHeight: 48, message: { top, height } });

expectEqual(place(200, 40), 148);
expectEqual(place(640, 40), 428);
expectEqual(place(50, 900), 544);
expectEqual(place(20, 40), 8);
