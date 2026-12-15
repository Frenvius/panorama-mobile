import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  controls: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 4
  },
  segmentedWrap: {
    flex: 1
  },
  note: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 11,
    paddingBottom: 8,
    paddingHorizontal: 20
  },
  preview: {
    paddingBottom: 24,
    paddingHorizontal: 16
  },
  content: {
    paddingBottom: 8
  }
});
