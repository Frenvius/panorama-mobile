import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  card: {
    gap: 8,
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: COLORS.warn,
    backgroundColor: COLORS.surface
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.warn
  },
  summary: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.text,
    fontFamily: MONO_FONT
  },
  actions: {
    gap: 8,
    marginTop: 8,
    flexDirection: 'row'
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 6,
    borderColor: COLORS.border,
    backgroundColor: COLORS.raised
  },
  allow: {
    borderColor: COLORS.ok,
    backgroundColor: COLORS.ok
  },
  always: {
    gap: 4,
    padding: 8,
    borderWidth: 1,
    borderRadius: 6,
    borderColor: COLORS.border,
    backgroundColor: COLORS.raised
  },
  rule: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: MONO_FONT
  },
  error: {
    fontSize: 13,
    color: COLORS.error
  },
  disabled: {
    opacity: 0.4
  },
  label: {
    fontSize: 14,
    color: COLORS.text
  },
  allowLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.window
  }
});
