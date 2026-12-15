import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    gap: 8,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 14,
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderWidth: 1
  },
  input: {
    flex: 1,
    padding: 0,
    fontSize: 15,
    color: COLORS.strong,
    fontFamily: FONTS.ui
  }
});
