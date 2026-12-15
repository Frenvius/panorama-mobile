import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    padding: 16,
    paddingBottom: 12
  },
  kindBadge: {
    borderRadius: 10,
    height: 20,
    justifyContent: 'center',
    paddingHorizontal: 8
  },
  kindLabel: {
    fontSize: 11,
    fontWeight: '600'
  },
  stat: {
    fontFamily: MONO_FONT,
    fontSize: 12
  },
  addStat: {
    color: COLORS.ok
  },
  delStat: {
    color: COLORS.error
  },
  content: {
    paddingBottom: 8
  },
  note: {
    color: COLORS.dim,
    fontSize: 13,
    padding: 16
  }
});
