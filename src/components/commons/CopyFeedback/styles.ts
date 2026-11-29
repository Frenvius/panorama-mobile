import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  label: {
    alignSelf: 'center',
    padding: 8,
    color: COLORS.strong,
    backgroundColor: COLORS.raised,
    borderRadius: 8,
    overflow: 'hidden'
  }
});
