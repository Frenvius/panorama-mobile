import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  section: {
    gap: 8
  },
  title: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.dim,
    textTransform: 'uppercase'
  },
  card: {
    gap: 8,
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  statusRow: {
    gap: 8,
    alignItems: 'center',
    flexDirection: 'row'
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  summary: {
    flex: 1,
    fontSize: 14,
    color: COLORS.strong
  },
  lastLine: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: MONO_FONT
  },
  actions: {
    gap: 24,
    flexDirection: 'row',
    justifyContent: 'flex-end'
  },
  action: {
    paddingVertical: 4
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.accent
  },
  stopLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.error
  },
  command: {
    gap: 16,
    padding: 16,
    alignItems: 'center',
    flexDirection: 'row',
    borderRadius: 8,
    backgroundColor: COLORS.surface
  },
  pressed: {
    backgroundColor: COLORS.raised
  },
  disabled: {
    opacity: 0.4
  },
  play: {
    fontSize: 12,
    color: COLORS.ok
  },
  commandLabel: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    fontFamily: MONO_FONT
  },
  empty: {
    fontSize: 13,
    color: COLORS.dim
  }
});
