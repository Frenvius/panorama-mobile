import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  message: {
    gap: 8
  },
  user: {
    maxWidth: '88%',
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'flex-end',
    borderRadius: 16,
    borderBottomRightRadius: 4,
    backgroundColor: COLORS.raised
  },
  assistant: {
    alignSelf: 'stretch'
  },
  prose: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.strong
  },
  code: {
    padding: 8,
    fontSize: 12,
    lineHeight: 17,
    borderRadius: 8,
    color: COLORS.text,
    fontFamily: MONO_FONT,
    backgroundColor: COLORS.surface
  }
});
