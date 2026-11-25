import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    paddingTop: 16,
    paddingBottom: 4,
    paddingHorizontal: 16,
    backgroundColor: COLORS.window
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    color: COLORS.dim,
    textTransform: 'uppercase'
  }
});
