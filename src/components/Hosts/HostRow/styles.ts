import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    gap: 16,
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  pressed: {
    backgroundColor: COLORS.raised
  },
  text: {
    flex: 1,
    gap: 4
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.strong
  },
  summary: {
    fontSize: 13,
    color: COLORS.text
  },
  address: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: MONO_FONT
  }
});
