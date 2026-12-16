import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  search: {
    alignItems: 'center',
    backgroundColor: COLORS.raised,
    borderColor: COLORS.border,
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 44,
    paddingHorizontal: 14
  },
  input: {
    color: COLORS.strong,
    flex: 1,
    fontFamily: MONO_FONT,
    fontSize: 14
  },
  list: {
    flexGrow: 0,
    flexShrink: 1
  },
  typedRow: {
    alignItems: 'center',
    borderBottomColor: COLORS.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  pressed: {
    backgroundColor: COLORS.surface
  },
  typedText: {
    flex: 1,
    gap: 2
  },
  typedTitle: {
    color: COLORS.accent,
    fontSize: 14,
    fontWeight: '500'
  },
  typedPath: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 11
  }
});
