import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    borderRadius: 20,
    borderColor: COLORS.line,
    borderWidth: 1,
    backgroundColor: COLORS.raised,
    overflow: 'hidden'
  },
  row: {
    gap: 10,
    height: 48,
    alignItems: 'center',
    flexDirection: 'row',
    paddingHorizontal: 14
  },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    fontFamily: FONTS.uiMedium
  },
  count: {
    fontSize: 13,
    color: COLORS.dim,
    fontFamily: FONTS.ui
  },
  showFinishedRow: {
    paddingHorizontal: 14,
    paddingBottom: 12
  },
  showFinishedText: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: FONTS.ui
  },
  showFinishedActive: {
    color: COLORS.accent
  }
});
