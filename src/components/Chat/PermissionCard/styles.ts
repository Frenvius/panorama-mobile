import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  card: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.warnBorder,
    borderRadius: 20,
    borderWidth: 1,
    gap: 12,
    padding: 14
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8
  },
  titleDot: {
    backgroundColor: COLORS.warn,
    borderRadius: 4,
    flexShrink: 0,
    height: 8,
    width: 8
  },
  title: {
    color: COLORS.strong,
    flex: 1,
    fontFamily: FONTS.uiSemibold,
    fontSize: 14,
    fontWeight: '600'
  },
  summaryBox: {
    backgroundColor: COLORS.window,
    borderColor: COLORS.line,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10
  },
  summary: {
    color: COLORS.text,
    fontFamily: FONTS.mono,
    fontSize: 13,
    lineHeight: 18
  },
  actions: {
    flexDirection: 'row',
    gap: 8
  },
  button: {
    alignItems: 'center',
    borderColor: COLORS.ghostBorder,
    borderRadius: 22,
    borderWidth: 1,
    flex: 1,
    height: 44,
    justifyContent: 'center'
  },
  allow: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent
  },
  always: {
    paddingHorizontal: 4,
    paddingVertical: 2
  },
  alwaysText: {
    color: COLORS.busyText,
    fontSize: 13
  },
  rule: {
    color: COLORS.busyText,
    fontFamily: FONTS.mono,
    fontSize: 12
  },
  error: {
    color: COLORS.error,
    fontSize: 13
  },
  disabled: {
    opacity: 0.4
  },
  label: {
    color: COLORS.text,
    fontFamily: FONTS.uiMedium,
    fontSize: 14,
    fontWeight: '500'
  },
  allowLabel: {
    color: COLORS.window,
    fontFamily: FONTS.uiSemibold,
    fontSize: 14,
    fontWeight: '600'
  }
});
