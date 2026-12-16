import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  option: {
    alignItems: 'center',
    backgroundColor: COLORS.raised,
    borderColor: COLORS.border,
    borderRadius: 20,
    borderWidth: 1,
    flex: 1,
    flexDirection: 'column',
    gap: 10,
    height: 92,
    justifyContent: 'center'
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
    fontSize: 14,
    fontWeight: '500'
  },
  selectedLabel: {
    color: COLORS.strong
  }
});
