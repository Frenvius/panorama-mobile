import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    paddingTop: 16,
    paddingBottom: 4,
    paddingHorizontal: 16,
    backgroundColor: COLORS.window
  },
  workspace: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    paddingBottom: 4
  },
  row: {
    gap: 6,
    alignItems: 'center',
    flexDirection: 'row'
  },
  title: {
    flex: 1,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.5,
    color: COLORS.dim,
    textTransform: 'uppercase'
  },
  count: {
    fontSize: 11,
    color: COLORS.faint
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3
  }
});
