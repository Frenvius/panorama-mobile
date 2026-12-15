import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  base: {
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 16
  },
  primary: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent
  },
  white: {
    backgroundColor: COLORS.strong,
    borderColor: COLORS.strong
  },
  ghost: {
    backgroundColor: 'transparent',
    borderColor: COLORS.ghostBorder
  },
  danger: {
    backgroundColor: 'transparent',
    borderColor: COLORS.ghostBorder
  },
  primaryLabel: {
    color: COLORS.window,
    fontFamily: FONTS.uiSemibold,
    fontSize: 14,
    fontWeight: '600'
  },
  whiteLabel: {
    color: COLORS.window,
    fontFamily: FONTS.uiSemibold,
    fontSize: 14,
    fontWeight: '600'
  },
  ghostLabel: {
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium,
    fontSize: 14,
    fontWeight: '500'
  },
  dangerLabel: {
    color: COLORS.error,
    fontFamily: FONTS.uiMedium,
    fontSize: 14,
    fontWeight: '500'
  },
  disabled: {
    opacity: 0.4
  }
});
