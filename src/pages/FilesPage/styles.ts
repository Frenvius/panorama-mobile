import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  header: {
    gap: 4,
    padding: 16,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderColor: COLORS.border
  },
  path: {
    fontSize: 13,
    color: COLORS.text,
    fontFamily: MONO_FONT
  },
  note: {
    fontSize: 13,
    paddingHorizontal: 16,
    color: COLORS.dim
  }
});
