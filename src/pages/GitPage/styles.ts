import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  header: {
    gap: 4,
    padding: 16,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderColor: COLORS.border
  },
  branch: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.strong
  },
  track: {
    fontSize: 13,
    color: COLORS.text
  },
  count: {
    fontSize: 13,
    color: COLORS.dim
  }
});
