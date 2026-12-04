import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  tool: {
    gap: 8
  },
  line: {
    gap: 8,
    flexDirection: 'row',
    alignItems: 'flex-start'
  },
  dot: {
    marginTop: 6,
    width: 6,
    height: 6,
    borderRadius: 3
  },
  text: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.dim,
    fontFamily: MONO_FONT
  },
  name: {
    fontWeight: '700',
    color: COLORS.text
  },
  chevron: {
    fontSize: 14,
    lineHeight: 17,
    color: COLORS.dim,
    fontFamily: MONO_FONT
  },
  output: {
    padding: 8,
    fontSize: 11,
    marginLeft: 16,
    lineHeight: 15,
    borderRadius: 6,
    color: COLORS.text,
    fontFamily: MONO_FONT,
    backgroundColor: COLORS.raised
  },
  outputError: {
    color: COLORS.error
  },
  images: {
    gap: 4,
    marginLeft: 16
  }
});
