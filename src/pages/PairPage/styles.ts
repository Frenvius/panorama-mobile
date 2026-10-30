import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  content: {
    flex: 1,
    gap: 16,
    paddingVertical: 16
  },
  camera: {
    flex: 1,
    marginHorizontal: 16,
    overflow: 'hidden',
    borderRadius: 8,
    backgroundColor: COLORS.surface
  },
  label: {
    fontSize: 13,
    color: COLORS.dim,
    paddingHorizontal: 16
  },
  linkRow: {
    gap: 8,
    flexDirection: 'row',
    paddingHorizontal: 16
  },
  input: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
    paddingHorizontal: 16,
    color: COLORS.strong,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  }
});
