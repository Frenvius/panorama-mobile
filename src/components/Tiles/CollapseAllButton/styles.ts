import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  button: {
    gap: 6,
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
    flexDirection: 'row'
  },
  pressed: {
    backgroundColor: COLORS.raised
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.dim
  }
});
