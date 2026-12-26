import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export const MENU_HEIGHT = 48;

export default StyleSheet.create({
  menu: {
    right: 16,
    elevation: 8,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    position: 'absolute',
    height: MENU_HEIGHT,
    flexDirection: 'row',
    borderColor: COLORS.ghostBorder,
    backgroundColor: COLORS.raised
  },
  item: {
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16
  },
  divided: {
    borderLeftWidth: 1,
    borderLeftColor: COLORS.ghostBorder
  },
  pressed: {
    backgroundColor: COLORS.ghostBorder
  },
  label: {
    fontSize: 14,
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium
  }
});
