import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: 'flex-start',
    flexDirection: 'row'
  },
  rowCardFirst: {
    backgroundColor: COLORS.raised,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.line
  },
  rowCardMiddle: {
    backgroundColor: COLORS.raised,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.line
  },
  rowCardLast: {
    backgroundColor: COLORS.raised,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.line
  },
  rowCardAlone: {
    backgroundColor: COLORS.raised,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.line
  },
  pressed: {
    opacity: 0.75
  },
  ringSlot: {
    height: 20,
    flexShrink: 0,
    justifyContent: 'center'
  },
  ring: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2.5
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: 3
  },
  header: {
    gap: 8,
    minHeight: 20,
    alignItems: 'center',
    flexDirection: 'row'
  },
  title: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    color: COLORS.strong,
    fontFamily: FONTS.uiSemibold
  },
  titleDim: {
    color: COLORS.dim
  },
  titleUnread: {
    color: COLORS.strong
  },
  exited: {
    color: COLORS.dim,
    fontWeight: '400'
  },
  badge: {
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 8,
    fontSize: 11,
    fontWeight: '600',
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center'
  },
  age: {
    fontSize: 12,
    color: COLORS.dim,
    flexShrink: 0
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
    flexShrink: 0
  },
  subtitleRow: {
    gap: 6,
    alignItems: 'center',
    flexDirection: 'row'
  },
  subtitle: {
    flex: 1,
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: FONTS.mono
  },
  detail: {
    fontSize: 13,
    color: COLORS.text
  },
  context: {
    fontSize: 11,
    color: COLORS.faint
  },
  rowDimmed: {
    opacity: 0.5
  },
  canvasIcon: {
    marginRight: 2,
    marginTop: 2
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
