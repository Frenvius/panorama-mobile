import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  line: {
    gap: 8,
    paddingHorizontal: 8,
    flexDirection: 'row'
  },
  number: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'right',
    color: COLORS.dim,
    fontFamily: MONO_FONT
  },
  text: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.text,
    fontFamily: MONO_FONT
  }
});
