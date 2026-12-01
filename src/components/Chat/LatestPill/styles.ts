import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  pill: {
    position: 'absolute',
    bottom: 16,
    alignSelf: 'center',
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 24,
    borderColor: COLORS.border,
    backgroundColor: COLORS.raised,
    elevation: 4
  },
  waiting: {
    borderColor: COLORS.warn
  },
  pressed: {
    opacity: 0.7
  },
  label: {
    fontSize: 13,
    color: COLORS.strong
  },
  waitingLabel: {
    color: COLORS.warn
  }
});
