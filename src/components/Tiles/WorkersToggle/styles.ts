import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    paddingTop: 16,
    paddingBottom: 4,
    paddingHorizontal: 16,
    backgroundColor: COLORS.window
  },
  row: {
    gap: 8,
    alignItems: 'center',
    flexDirection: 'row'
  },
  title: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
    color: COLORS.dim,
    textTransform: 'uppercase'
  },
  count: {
    fontSize: 12,
    color: COLORS.dim
  },
  showFinishedRow: {
    paddingTop: 8
  },
  showFinishedText: {
    fontSize: 12,
    color: COLORS.dim
  },
  showFinishedActive: {
    color: COLORS.accent
  }
});
