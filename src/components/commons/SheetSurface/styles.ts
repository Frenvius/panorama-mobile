import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopColor: COLORS.line,
    borderTopWidth: 1,
    flex: 1,
    minHeight: 0,
    overflow: 'hidden'
  }
});
