import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  label: {
    color: COLORS.dim,
    fontFamily: FONTS.uiMedium,
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.4,
    paddingHorizontal: 4,
    paddingTop: 4,
    textTransform: 'uppercase'
  }
});
