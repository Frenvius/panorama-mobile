import { StyleSheet } from 'react-native';
import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0, 0, 0, 0.6)' },
  sheet: { maxHeight: '85%', padding: 16, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: COLORS.raised },
  handle: { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 16, backgroundColor: COLORS.faint },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  spacer: { width: 40 },
  title: { color: COLORS.strong, fontSize: 16, fontWeight: '600' },
  list: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  rowText: { flex: 1, paddingVertical: 8 },
  label: { color: COLORS.strong, fontSize: 15 },
  dim: { color: COLORS.dim, fontSize: 13 },
  action: { color: COLORS.accent, fontSize: 15, fontWeight: '600', paddingVertical: 8 },
  input: { color: COLORS.strong, backgroundColor: COLORS.surface, borderColor: COLORS.border, borderWidth: 1, borderRadius: 8, padding: 8, fontSize: 16 },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  headerActions: { alignItems: 'flex-end', marginBottom: 8 }
});
