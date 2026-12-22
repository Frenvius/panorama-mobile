import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  group: {
    gap: 16
  },
  line: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8
  },
  dot: {
    borderRadius: 3,
    flexShrink: 0,
    height: 6,
    width: 6
  },
  summary: {
    color: COLORS.dim,
    flex: 1,
    fontFamily: FONTS.mono
  },
  failed: {
    color: COLORS.error
  },
  chevron: {
    color: COLORS.dim,
    fontFamily: FONTS.mono,
    fontSize: 14,
    lineHeight: 17
  },
  tools: {
    borderLeftColor: COLORS.line,
    borderLeftWidth: 1,
    gap: 16,
    marginLeft: 2,
    paddingLeft: 12
  }
});
