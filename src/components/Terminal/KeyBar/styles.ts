import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  scroller: {
    flexGrow: 0
  },
  bar: {
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 12
  },
  key: {
    minWidth: 48,
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 6,
    borderColor: COLORS.border,
    backgroundColor: COLORS.raised
  },
  pressed: {
    backgroundColor: COLORS.border
  },
  active: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.border
  },
  label: {
    fontSize: 13,
    color: COLORS.text,
    fontFamily: MONO_FONT
  }
});
