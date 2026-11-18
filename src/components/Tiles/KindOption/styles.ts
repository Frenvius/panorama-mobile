import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  option: {
    flex: 1,
    gap: 8,
    height: 32,
    borderRadius: 6,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center'
  },
  selected: {
    backgroundColor: COLORS.raised
  },
  pressed: {
    opacity: 0.7
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.dim
  },
  selectedLabel: {
    color: COLORS.strong
  }
});
