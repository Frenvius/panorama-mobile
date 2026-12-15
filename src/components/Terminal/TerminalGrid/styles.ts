import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export const GRID_PADDING = 8;

export default StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 0
  },
  grid: {
    padding: GRID_PADDING,
    backgroundColor: COLORS.window
  },
  row: {
    color: COLORS.text,
    includeFontPadding: false
  },
  probe: {
    opacity: 0,
    position: 'absolute'
  }
});
