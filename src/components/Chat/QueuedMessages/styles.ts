import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  queue: {
    gap: 8,
    alignItems: 'flex-end'
  },
  label: {
    fontSize: 12,
    color: COLORS.dim
  },
  bubble: {
    maxWidth: '85%',
    borderWidth: 1,
    borderRadius: 8,
    borderStyle: 'dashed',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderColor: COLORS.faint
  },
  text: {
    fontSize: 14,
    color: COLORS.dim
  }
});
