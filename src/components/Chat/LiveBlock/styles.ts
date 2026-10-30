import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  block: {
    gap: 8
  },
  header: {
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  label: {
    fontSize: 13,
    color: COLORS.dim
  },
  thought: {
    fontSize: 13,
    lineHeight: 19,
    fontStyle: 'italic',
    color: COLORS.dim
  }
});
