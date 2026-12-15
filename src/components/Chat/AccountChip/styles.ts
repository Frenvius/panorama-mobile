import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  chip: {
    alignItems: 'center',
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    flexShrink: 0,
    gap: 6,
    height: 32,
    maxWidth: 120,
    paddingHorizontal: 10
  },
  chipPressed: {
    opacity: 0.7
  },
  swatch: {
    borderRadius: 4,
    flexShrink: 0,
    height: 14,
    width: 14
  },
  chipLabel: {
    color: COLORS.text,
    fontFamily: FONTS.uiMedium,
    fontSize: 13,
    fontWeight: '500'
  }
});
