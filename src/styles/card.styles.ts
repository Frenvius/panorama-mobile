import { StyleSheet } from 'react-native';

import { COLORS, FONTS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  card: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.accentBorder,
    borderRadius: 20,
    borderWidth: 1,
    gap: 12,
    padding: 14
  },
  title: {
    color: COLORS.strong,
    fontFamily: FONTS.uiSemibold,
    fontSize: 14,
    fontWeight: '600'
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8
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
    justifyContent: 'center',
    paddingHorizontal: 10
  },
  primary: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent
  },
  label: {
    color: COLORS.text,
    fontFamily: FONTS.uiMedium,
    fontSize: 13,
    fontWeight: '500'
  },
  primaryLabel: {
    color: COLORS.window,
    fontFamily: FONTS.uiSemibold,
    fontSize: 14,
    fontWeight: '600'
  },
  input: {
    backgroundColor: COLORS.window,
    borderColor: COLORS.line,
    borderRadius: 22,
    borderWidth: 1,
    color: COLORS.text,
    fontSize: 14,
    maxHeight: 120,
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10
  },
  mono: {
    backgroundColor: COLORS.window,
    borderColor: COLORS.line,
    borderRadius: 12,
    borderWidth: 1,
    color: COLORS.text,
    fontFamily: MONO_FONT,
    fontSize: 12,
    lineHeight: 19,
    padding: 12
  },
  error: {
    color: COLORS.error,
    fontSize: 13
  },
  disabled: {
    opacity: 0.4
  }
});
