import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  option: {
    gap: 12,
    minHeight: 52,
    borderRadius: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    flexDirection: 'row'
  },
  optionSelected: {
    backgroundColor: COLORS.raised
  },
  pressed: {
    opacity: 0.7
  },
  label: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text
  },
  labelSelected: {
    color: COLORS.strong
  },
  count: {
    fontSize: 13,
    color: COLORS.dim,
    fontVariant: ['tabular-nums']
  }
});
