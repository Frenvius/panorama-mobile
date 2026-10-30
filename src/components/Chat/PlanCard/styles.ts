import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  plan: {
    gap: 8,
    padding: 8,
    borderWidth: 1,
    borderRadius: 6,
    borderColor: COLORS.border,
    backgroundColor: COLORS.window
  },
  toggle: {
    fontSize: 12,
    color: COLORS.accent
  }
});
