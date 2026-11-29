import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  input: { margin: 16, paddingHorizontal: 16, minHeight: 48, borderRadius: 8, backgroundColor: COLORS.surface, color: COLORS.text },
  result: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 16, paddingVertical: 12 },
  resultPath: { flex: 1, color: COLORS.strong, fontSize: 14 },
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
