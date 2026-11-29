import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    gap: 2,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 8
  },
  pressed: {
    backgroundColor: COLORS.raised
  },
  header: {
    gap: 8,
    alignItems: 'center',
    flexDirection: 'row'
  },
  ring: {
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '400',
    letterSpacing: 0.1,
    color: COLORS.text
  },
  titleUnread: {
    fontWeight: '600',
    color: COLORS.strong
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accent
  },
  exited: {
    color: COLORS.dim
  },
  status: {
    fontSize: 12,
    fontWeight: '400'
  },
  age: {
    fontSize: 12,
    color: COLORS.dim
  },
  subtitleRow: {
    gap: 6,
    paddingLeft: 16,
    alignItems: 'center',
    flexDirection: 'row'
  },
  subtitle: {
    flex: 1,
    fontSize: 13,
    color: COLORS.dim
  },
  detail: {
    fontSize: 12,
    opacity: 0.7,
    paddingLeft: 16,
    color: COLORS.dim
  },
  context: {
    fontSize: 11,
    paddingLeft: 16,
    color: COLORS.faint
  },
  rowDimmed: {
    opacity: 0.5
  },
  canvasIcon: {
    marginRight: 2
  },
  driftedChip: {
    fontSize: 10,
    paddingVertical: 1,
    paddingHorizontal: 4,
    borderRadius: 3,
    color: COLORS.dim,
    backgroundColor: COLORS.raised
  }
});
