import { StyleSheet } from 'react-native';
import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  match: { backgroundColor: COLORS.warn, color: COLORS.window },
  current: { backgroundColor: COLORS.accent, color: COLORS.window }
});
