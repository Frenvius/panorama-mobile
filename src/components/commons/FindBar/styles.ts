import { StyleSheet } from 'react-native';
import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 8, backgroundColor: COLORS.surface },
  input: { flex: 1, color: COLORS.text, paddingVertical: 8 },
  count: { color: COLORS.dim },
  placeholder: { color: COLORS.dim }
});
