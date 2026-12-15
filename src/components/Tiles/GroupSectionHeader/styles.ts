import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    paddingTop: 8,
    paddingHorizontal: 0,
    backgroundColor: COLORS.surface
  },
  spaceName: {
    fontSize: 14,
    paddingTop: 8,
    paddingBottom: 4,
    fontWeight: '600',
    color: COLORS.text
  },
  row: {
    gap: 8,
    minHeight: 32,
    alignItems: 'center',
    flexDirection: 'row'
  },
  title: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    color: COLORS.dim,
    textTransform: 'uppercase'
  },
  count: {
    fontSize: 12,
    color: COLORS.faint,
    fontVariant: ['tabular-nums']
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3
  }
});
