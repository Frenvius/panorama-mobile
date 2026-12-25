import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  content: {
    gap: 16,
    paddingBottom: 8
  },
  section: {
    gap: 8
  },
  efforts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8
  },
  modelLabel: {
    flex: 1
  },
  hint: {
    color: COLORS.dim,
    fontSize: 13,
    lineHeight: 20
  },
  error: {
    color: COLORS.error,
    fontSize: 13
  }
});
