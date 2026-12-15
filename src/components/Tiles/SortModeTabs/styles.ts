import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: COLORS.window,
    borderColor: COLORS.line,
    borderWidth: 1,
    borderRadius: 14,
    padding: 3
  },
  tab: {
    flex: 1,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent'
  },
  tabSelected: {
    backgroundColor: COLORS.line
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.dim,
    fontFamily: FONTS.uiMedium
  },
  labelSelected: {
    color: COLORS.strong
  }
});
