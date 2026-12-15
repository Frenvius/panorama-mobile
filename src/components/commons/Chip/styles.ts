import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  base: {
    alignItems: 'center',
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    flexShrink: 0,
    gap: 6,
    height: 32,
    paddingHorizontal: 12
  },
  selected: {
    backgroundColor: COLORS.strong,
    borderColor: COLORS.strong
  },
  label: {
    color: COLORS.text,
    fontFamily: FONTS.uiMedium,
    fontSize: 13,
    fontWeight: '500'
  },
  selectedLabel: {
    color: COLORS.window
  }
});
