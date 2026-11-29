import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  entry: { gap: 8, padding: 16, borderRadius: 8, backgroundColor: COLORS.surface },
  meta: { fontSize: 12, color: COLORS.dim },
  message: { fontSize: 14, color: COLORS.strong }
});
