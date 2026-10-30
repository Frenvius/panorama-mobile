import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center'
  },
  active: {
    backgroundColor: COLORS.raised
  },
  pressed: {
    backgroundColor: COLORS.border
  }
});
