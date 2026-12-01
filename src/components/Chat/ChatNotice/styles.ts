import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    gap: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  rule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: COLORS.border
  },
  label: {
    fontSize: 12,
    color: COLORS.dim
  }
});
