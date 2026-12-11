import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 0
  },
  content: {
    gap: 2,
    paddingTop: 8,
    paddingHorizontal: 16
  },
  chip: {
    gap: 6,
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: COLORS.surface
  },
  chipSelected: {
    backgroundColor: COLORS.raised
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.dim
  },
  labelSelected: {
    color: COLORS.strong
  },
  count: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.faint,
    fontVariant: ['tabular-nums']
  },
  countSelected: {
    color: COLORS.dim
  }
});
