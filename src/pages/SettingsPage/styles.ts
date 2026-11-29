import { StyleSheet } from 'react-native';
import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.window },
  content: { padding: 16, gap: 16 },
  heading: { color: COLORS.strong, fontSize: 18, fontWeight: '600', marginTop: 8 },
  setting: { gap: 8, padding: 16, backgroundColor: COLORS.surface, borderRadius: 8 },
  label: { color: COLORS.strong, fontSize: 15 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  value: { color: COLORS.strong, fontSize: 15, minWidth: 24, textAlign: 'center' },
  preview: { color: COLORS.text },
  action: { color: COLORS.accent, fontSize: 15, fontWeight: '600', paddingVertical: 8 }
});
