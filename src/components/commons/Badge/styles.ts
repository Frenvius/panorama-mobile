import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  base: {
    alignItems: 'center',
    borderRadius: 10,
    flexDirection: 'row',
    flexShrink: 0,
    height: 20,
    paddingHorizontal: 8
  },
  wait: {
    backgroundColor: COLORS.waitBg
  },
  busy: {
    backgroundColor: COLORS.busyBg
  },
  muted: {
    backgroundColor: COLORS.line
  },
  label: {
    fontFamily: FONTS.uiSemibold,
    fontSize: 11,
    fontWeight: '600'
  },
  waitLabel: {
    color: COLORS.waitText
  },
  busyLabel: {
    color: COLORS.busyText
  },
  mutedLabel: {
    color: COLORS.dim
  }
});
