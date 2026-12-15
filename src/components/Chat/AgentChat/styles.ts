import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  chat: {
    flex: 1,
    minHeight: 0
  },
  list: {
    gap: 16,
    padding: 16
  },
  footer: {
    gap: 16
  },
  working: {
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  workingLabel: {
    fontSize: 13,
    color: COLORS.dim
  },
  waiting: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: COLORS.warn,
    backgroundColor: COLORS.surface
  },
  waitingLabel: {
    fontSize: 14,
    color: COLORS.warn
  }
});
