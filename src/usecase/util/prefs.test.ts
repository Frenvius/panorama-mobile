import { clampFontSize } from './prefs';

if (clampFontSize(3) !== 8 || clampFontSize(14.6) !== 15 || clampFontSize(50) !== 24) {
  throw new Error('Font size bounds or rounding failed');
}
