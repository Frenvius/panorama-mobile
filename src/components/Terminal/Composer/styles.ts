import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  wrapper: {
    flexShrink: 0,
    backgroundColor: COLORS.raised,
    borderColor: COLORS.border,
    borderRadius: 28,
    borderWidth: 1,
    marginBottom: 8,
    marginHorizontal: 12,
    overflow: 'hidden'
  },
  row: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 8,
    padding: 6
  },
  prefix: {
    color: COLORS.ok,
    fontFamily: FONTS.mono,
    fontSize: 14,
    lineHeight: 36,
    paddingHorizontal: 8
  },
  input: {
    color: COLORS.strong,
    flex: 1,
    fontSize: 15,
    maxHeight: 128,
    minHeight: 36,
    paddingHorizontal: 4,
    paddingVertical: 6
  },
  inputMono: {
    fontFamily: FONTS.mono,
    fontSize: 14
  },
  circle: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36
  },
  circleAdd: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.border,
    borderWidth: 1
  },
  send: {
    backgroundColor: COLORS.strong
  },
  stop: {
    backgroundColor: COLORS.delBg
  },
  primary: {
    height: 36,
    width: 36
  },
  layer: {
    ...StyleSheet.absoluteFill
  }
});
