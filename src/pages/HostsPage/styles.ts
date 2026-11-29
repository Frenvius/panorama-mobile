import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  overlay: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: 'rgba(0, 0, 0, 0.6)' },
  dialog: { gap: 24, padding: 24, borderRadius: 8, backgroundColor: COLORS.surface },
  input: { padding: 8, borderWidth: 1, borderRadius: 8, borderColor: COLORS.border, color: COLORS.strong },
  destructive: { color: COLORS.error, fontSize: 15, fontWeight: '600' }
});
