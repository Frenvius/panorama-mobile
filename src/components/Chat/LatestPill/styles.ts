import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  pill: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 24,
    borderWidth: 1,
    bottom: 16,
    elevation: 6,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6
  },
  waiting: {
    borderColor: COLORS.warn
  },
  pressed: {
    opacity: 0.7
  },
  label: {
    color: COLORS.strong,
    fontSize: 13
  },
  waitingLabel: {
    color: COLORS.warn
  }
});
