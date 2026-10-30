import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  line: {
    fontSize: 12,
    lineHeight: 18,
    paddingHorizontal: 8,
    fontFamily: MONO_FONT
  },
  context: {
    color: COLORS.text
  },
  add: {
    color: COLORS.ok,
    backgroundColor: COLORS.addBg
  },
  del: {
    color: COLORS.error,
    backgroundColor: COLORS.delBg
  },
  hunk: {
    marginTop: 8,
    color: COLORS.accent,
    backgroundColor: COLORS.surface
  },
  meta: {
    color: COLORS.dim
  }
});
