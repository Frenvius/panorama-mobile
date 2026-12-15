import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  content: {
    gap: 24,
    padding: 16
  },
  kinds: {
    gap: 4,
    padding: 4,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: 'row',
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  section: {
    gap: 8
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.dim,
    textTransform: 'uppercase'
  },
  search: {
    gap: 8,
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    flexDirection: 'row',
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.strong,
    fontFamily: MONO_FONT
  },
  empty: {
    fontSize: 13,
    lineHeight: 20,
    color: COLORS.dim
  },
  footer: {
    gap: 8,
    paddingTop: 16,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.window
  },
  error: {
    fontSize: 13,
    color: COLORS.error
  },
  submit: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center'
  },
  secondary: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  secondaryLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text
  },
  disabled: {
    opacity: 0.5
  },
  toggle: {
    paddingVertical: 8,
    alignItems: 'center'
  },
  toggleLabel: {
    fontSize: 13,
    color: COLORS.dim
  }
});
