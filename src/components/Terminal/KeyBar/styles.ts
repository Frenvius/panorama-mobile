import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  scroller: {
    flexGrow: 0
  },
  bar: {
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8
  },
  key: {
    alignItems: 'center',
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 16,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: 12
  },
  pressed: {
    backgroundColor: COLORS.border
  },
  active: {
    backgroundColor: '#1f3354',
    borderColor: '#2c4a7a'
  },
  label: {
    color: COLORS.text,
    fontFamily: FONTS.mono,
    fontSize: 12
  },
  activeLabel: {
    color: COLORS.strong,
    fontFamily: FONTS.mono,
    fontSize: 12
  }
});
