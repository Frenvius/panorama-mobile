import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  group: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden'
  },
  row: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderBottomColor: COLORS.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  rowLast: {
    borderBottomWidth: 0
  },
  rowLabel: {
    color: COLORS.text,
    fontFamily: FONTS.ui,
    fontSize: 14
  }
});
