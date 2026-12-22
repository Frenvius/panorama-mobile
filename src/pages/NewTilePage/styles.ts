import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.window
  },
  content: {
    gap: 12,
    padding: 16
  },
  kinds: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  spaces: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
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
  empty: {
    color: COLORS.dim,
    fontSize: 13,
    lineHeight: 20
  },
  footer: {
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 12
  },
  error: {
    color: COLORS.error,
    fontSize: 13
  },
  more: {
    alignSelf: 'flex-start',
    paddingVertical: 4
  },
  moreLabel: {
    color: COLORS.accent,
    fontSize: 13
  }
});
