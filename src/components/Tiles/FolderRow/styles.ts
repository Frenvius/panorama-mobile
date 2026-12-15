import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: 'transparent',
    borderBottomColor: COLORS.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  rowLast: {
    borderBottomWidth: 0
  },
  pressed: {
    backgroundColor: COLORS.surface
  },
  text: {
    flex: 1,
    gap: 2
  },
  name: {
    color: COLORS.strong,
    fontSize: 14,
    fontWeight: '500'
  },
  parent: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 11
  }
});
