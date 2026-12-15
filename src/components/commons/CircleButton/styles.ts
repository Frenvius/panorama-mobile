import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  base: {
    alignItems: 'center',
    borderRadius: 22,
    justifyContent: 'center'
  },
  default: {
    backgroundColor: COLORS.raised
  },
  white: {
    backgroundColor: COLORS.strong
  },
  transparent: {
    backgroundColor: 'transparent'
  },
  badge: {
    borderRadius: 5,
    borderWidth: 2,
    height: 10,
    position: 'absolute',
    right: 10,
    top: 10,
    width: 10
  }
});
