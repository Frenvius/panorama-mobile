import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  link: {
    color: COLORS.accent,
    textDecorationLine: 'underline'
  },
  failed: {
    color: COLORS.error
  }
});
