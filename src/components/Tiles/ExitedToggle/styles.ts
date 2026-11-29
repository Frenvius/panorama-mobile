import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  button: {
    minHeight: 40,
    marginTop: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  pressed: {
    backgroundColor: COLORS.raised
  },
  label: {
    fontSize: 13,
    color: COLORS.dim
  }
});
