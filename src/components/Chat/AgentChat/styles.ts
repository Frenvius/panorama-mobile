import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  chat: {
    flex: 1
  },
  list: {
    gap: 16,
    padding: 16
  },
  activity: {
    gap: 8
  },
  working: {
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  stop: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 6,
    borderColor: COLORS.error,
    backgroundColor: COLORS.surface
  },
  stopLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.error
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
