import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  chip: {
    maxWidth: '100%',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 16,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  selected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.raised
  },
  label: {
    fontSize: 13,
    color: COLORS.text,
    fontFamily: MONO_FONT
  },
  selectedLabel: {
    color: COLORS.strong
  }
});
