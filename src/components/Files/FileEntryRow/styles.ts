import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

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
  name: {
    flex: 1,
    fontSize: 14,
    color: COLORS.strong
  },
  size: {
    fontSize: 12,
    color: COLORS.dim
  }
});
