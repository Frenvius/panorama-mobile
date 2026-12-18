import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export const PREVIEW_SIZE = 200;

export default StyleSheet.create({
  row: {
    gap: 8
  },
  chip: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.raised,
    borderColor: COLORS.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    maxWidth: '100%',
    paddingHorizontal: 16,
    paddingVertical: 8
  },
  chipError: {
    borderColor: COLORS.error
  },
  name: {
    color: COLORS.strong,
    flexShrink: 1,
    fontFamily: FONTS.mono
  },
  failed: {
    color: COLORS.error,
    fontFamily: FONTS.mono
  },
  preview: {
    alignSelf: 'flex-start',
    borderRadius: 16,
    height: PREVIEW_SIZE,
    overflow: 'hidden',
    width: PREVIEW_SIZE
  }
});
