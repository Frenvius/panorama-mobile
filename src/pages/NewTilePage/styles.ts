import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  content: {
    gap: 16,
    padding: 16
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.dim,
    textTransform: 'uppercase'
  },
  chips: {
    gap: 8,
    flexWrap: 'wrap',
    flexDirection: 'row'
  },
  input: {
    fontSize: 14,
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
    color: COLORS.strong,
    fontFamily: MONO_FONT,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  submit: {
    marginTop: 8,
    alignItems: 'center'
  }
});
