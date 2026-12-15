import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  planText: {
    color: COLORS.text,
    fontFamily: FONTS.mono,
    fontSize: 12,
    lineHeight: 19
  },
  toggle: {
    color: COLORS.accent,
    fontSize: 12,
    marginTop: 4
  },
  feedbackRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8
  },
  feedbackInput: {
    flex: 1,
    minHeight: 44
  },
  keepBtn: {
    flex: 0,
    flexShrink: 0,
    paddingHorizontal: 12
  },
  keepLabel: {
    color: COLORS.dim
  }
});
