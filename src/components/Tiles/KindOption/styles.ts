import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  option: {
    alignItems: 'center',
    backgroundColor: COLORS.raised,
    borderColor: COLORS.border,
    borderRadius: 20,
    borderWidth: 1,
    flexBasis: '22%',
    flexDirection: 'column',
    flexGrow: 1,
    gap: 8,
    height: 92,
    justifyContent: 'center',
    paddingHorizontal: 8
  },
  selected: {
    backgroundColor: COLORS.busyBg,
    borderColor: COLORS.accent
  },
  pressed: {
    opacity: 0.7
  },
  swatch: {
    alignItems: 'center',
    backgroundColor: COLORS.addBg,
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    width: 32
  },
  swatchText: {
    color: COLORS.ok,
    fontFamily: MONO_FONT,
    fontSize: 14
  },
  label: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 16,
    textAlign: 'center'
  },
  selectedLabel: {
    color: COLORS.strong
  }
});
