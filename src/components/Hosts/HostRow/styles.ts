import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  card: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 20,
    borderWidth: 1,
    gap: 14,
    padding: 16
  },
  dimmed: {
    opacity: 0.75
  },
  pressed: {
    opacity: 0.75
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.line,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  iconDim: {
    backgroundColor: COLORS.line
  },
  info: {
    flex: 1,
    minWidth: 0,
    gap: 2
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.strong,
    fontFamily: FONTS.uiSemibold
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0
  },
  address: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: FONTS.mono,
    marginTop: 2
  },
  chip: {
    height: 28,
    borderRadius: 14,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  chipConnected: {
    backgroundColor: '#12261a',
    borderColor: '#1d3a24',
    borderWidth: 1
  },
  chipConnectedLabel: {
    fontSize: 12,
    color: COLORS.ok,
    fontFamily: FONTS.uiMedium,
    fontWeight: '500'
  },
  connectingLabel: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: FONTS.ui,
    flexShrink: 0
  },
  stats: {
    flexDirection: 'row',
    gap: 8
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 10,
    paddingHorizontal: 12
  },
  statNum: {
    fontSize: 20,
    fontWeight: '600',
    color: COLORS.strong,
    fontFamily: FONTS.title
  },
  statWarn: {
    color: COLORS.waitText
  },
  statBusy: {
    color: COLORS.busyText
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: FONTS.ui
  }
});
