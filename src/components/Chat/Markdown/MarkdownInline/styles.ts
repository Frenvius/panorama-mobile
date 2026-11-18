import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  em: {
    fontStyle: 'italic'
  },
  strong: {
    fontWeight: '700',
    color: COLORS.strong
  },
  del: {
    textDecorationLine: 'line-through'
  },
  link: {
    color: COLORS.accent,
    textDecorationLine: 'underline'
  },
  codespan: {
    fontSize: 13,
    color: COLORS.text,
    fontFamily: MONO_FONT,
    backgroundColor: COLORS.raised
  }
});
