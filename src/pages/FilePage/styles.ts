import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  headerRight: { flexDirection: 'row', gap: 8 },
  toggle: { flexDirection: 'row', gap: 16, paddingHorizontal: 16, paddingVertical: 8 },
  option: { color: COLORS.dim },
  active: { color: COLORS.accent },
  preview: { paddingHorizontal: 16 },
  content: {
    paddingBottom: 8
  },
  note: {
    fontSize: 13,
    padding: 16,
    color: COLORS.dim
  }
});
