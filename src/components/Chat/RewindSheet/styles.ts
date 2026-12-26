import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  option: {
    gap: 4,
    flex: 1
  },
  hint: {
    fontSize: 13,
    color: COLORS.dim,
    fontFamily: FONTS.ui
  }
});
