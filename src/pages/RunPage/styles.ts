import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  content: {
    gap: 24,
    padding: 16
  },
  cwd: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: MONO_FONT
  }
});
