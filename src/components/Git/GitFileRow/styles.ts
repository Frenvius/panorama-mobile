import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    gap: 16,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    flexDirection: 'row'
  },
  pressed: {
    backgroundColor: COLORS.raised
  },
  status: {
    width: 16,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    fontFamily: MONO_FONT
  },
  text: {
    flex: 1,
    gap: 2
  },
  name: {
    fontSize: 14,
    color: COLORS.strong
  },
  dir: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: MONO_FONT
  }
});
