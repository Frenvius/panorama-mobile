import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  strip: {
    gap: 8,
    paddingTop: 8,
    paddingHorizontal: 8
  },
  item: {
    width: 64,
    height: 64
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  remove: {
    top: 4,
    right: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.window
  }
});
