import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  pressed: {
    backgroundColor: COLORS.raised
  },
  name: {
    color: COLORS.strong,
    flex: 1,
    fontSize: 14
  },
  meta: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 11
  }
});
