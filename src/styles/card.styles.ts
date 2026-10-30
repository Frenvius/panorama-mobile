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
  actions: {
    gap: 8,
    marginTop: 8,
    flexWrap: 'wrap',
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
  primary: {
    borderColor: COLORS.ok,
    backgroundColor: COLORS.ok
  },
  label: {
    fontSize: 14,
    color: COLORS.text
  },
  primaryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.window
  },
  input: {
    minHeight: 40,
    maxHeight: 120,
    fontSize: 14,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 6,
    color: COLORS.text,
    borderColor: COLORS.border,
    backgroundColor: COLORS.window
  },
  mono: {
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.text,
    fontFamily: MONO_FONT
  },
  error: {
    fontSize: 13,
    color: COLORS.error
  },
  disabled: {
    opacity: 0.4
  }
});
