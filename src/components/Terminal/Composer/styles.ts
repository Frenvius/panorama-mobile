import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  composer: {
    gap: 8,
    paddingBottom: 8,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'flex-end'
  },
  attach: {
    flexDirection: 'row'
  },
  input: {
    flex: 1,
    maxHeight: 120,
    fontSize: 15,
    paddingVertical: 8,
    paddingHorizontal: 16,
    color: COLORS.strong,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  send: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accent
  },
  stop: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: COLORS.error,
    backgroundColor: COLORS.surface
  },
  stopLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.error
  },
  disabled: {
    opacity: 0.5
  },
  sendLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.window
  }
});
