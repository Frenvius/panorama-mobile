import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  tool: {
    gap: 6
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
  name: {
    color: COLORS.strong,
    fontFamily: FONTS.monoMedium,
    fontWeight: '500'
  },
  arg: {
    color: COLORS.dim,
    flex: 1,
    fontFamily: FONTS.mono
  },
  counts: {
    flexDirection: 'row',
    gap: 4
  },
  add: {
    color: COLORS.ok,
    fontFamily: FONTS.mono,
    fontSize: 11
  },
  del: {
    color: COLORS.error,
    fontFamily: FONTS.mono,
    fontSize: 11
  },
  chevron: {
    color: COLORS.dim,
    fontFamily: FONTS.mono,
    fontSize: 14,
    lineHeight: 17
  },
  text: {
    flex: 1,
    fontFamily: FONTS.mono,
    fontSize: 12,
    lineHeight: 17
  },
  output: {
    backgroundColor: COLORS.raised,
    borderRadius: 6,
    color: COLORS.text,
    fontFamily: FONTS.mono,
    fontSize: 11,
    lineHeight: 15,
    marginLeft: 14,
    padding: 8
  },
  outputError: {
    color: COLORS.error
  },
  images: {
    gap: 4,
    marginLeft: 14
  }
});
