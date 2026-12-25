import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  tiles: {
    flexDirection: 'row',
    gap: 8
  },
  tileSlot: {
    flex: 1
  },
  tile: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
    justifyContent: 'center',
    paddingVertical: 24
  },
  tileLabel: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '500'
  },
  modelRow: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
    padding: 16
  },
  modelIcon: {
    alignItems: 'center',
    backgroundColor: COLORS.raised,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40
  },
  modelText: {
    flex: 1,
    gap: 2
  },
  modelName: {
    color: COLORS.strong,
    fontSize: 15,
    fontWeight: '600'
  },
  modelEffort: {
    color: COLORS.dim,
    fontSize: 13
  }
});
