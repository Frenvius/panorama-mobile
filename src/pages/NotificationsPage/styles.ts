import { StyleSheet } from 'react-native';

import { COLORS, FONTS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  screen: {
    backgroundColor: COLORS.window,
    flex: 1
  },
  content: {
    gap: 12,
    padding: 16
  },
  unavailableCard: {
    padding: 16
  },
  unavailableText: {
    color: COLORS.warn,
    fontFamily: FONTS.ui,
    fontSize: 14
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    paddingHorizontal: 4
  },
  alertText: {
    flex: 1,
    gap: 2
  },
  alertTitle: {
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium,
    fontSize: 14,
    fontWeight: '500'
  },
  alertDescription: {
    color: COLORS.dim,
    fontSize: 12
  },
  tileText: {
    flex: 1,
    gap: 2,
    minWidth: 0
  },
  tileName: {
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium,
    fontSize: 14,
    fontWeight: '500'
  },
  tileSub: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 11
  },
  emptyText: {
    color: COLORS.dim,
    flex: 1,
    fontSize: 14
  }
});
