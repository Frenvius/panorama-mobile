import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    gap: 16,
    minHeight: 56,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    flexDirection: 'row',
    borderColor: 'transparent'
  },
  selected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.raised
  },
  pressed: {
    backgroundColor: COLORS.raised
  },
  text: {
    flex: 1,
    gap: 2
  },
  name: {
    fontSize: 16,
    fontWeight: '500',
    color: COLORS.strong
  },
  parent: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: MONO_FONT
  }
});
