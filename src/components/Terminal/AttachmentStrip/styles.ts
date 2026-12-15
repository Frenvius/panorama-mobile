import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 0
  },
  strip: {
    gap: 8,
    paddingTop: 8,
    paddingHorizontal: 8,
    alignItems: 'center'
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
  },
  fileChip: {
    gap: 6,
    maxWidth: 160,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  fileName: {
    flex: 1,
    fontSize: 12,
    color: COLORS.text
  },
  fileRemove: {
    marginLeft: 2
  }
});
