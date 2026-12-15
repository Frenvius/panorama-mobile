import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    alignItems: 'center',
    borderBottomColor: COLORS.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    minHeight: 48,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: 6
  },
  rowLast: {
    borderBottomWidth: 0
  },
  status: {
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '600',
    marginRight: 10,
    textAlign: 'center',
    width: 14
  },
  body: {
    flex: 1,
    gap: 2,
    minWidth: 0
  },
  name: {
    color: COLORS.strong,
    fontSize: 14
  },
  dir: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 11
  }
});
