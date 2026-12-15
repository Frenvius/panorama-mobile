import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  line: {
    flexDirection: 'row',
    minHeight: 20
  },
  number: {
    color: '#4f586b',
    fontFamily: MONO_FONT,
    fontSize: 12,
    lineHeight: 20,
    paddingRight: 8,
    textAlign: 'right'
  },
  text: {
    color: COLORS.text,
    flex: 1,
    fontFamily: MONO_FONT,
    fontSize: 12,
    lineHeight: 20
  }
});
