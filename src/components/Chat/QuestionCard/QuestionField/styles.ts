import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  field: {
    gap: 8
  },
  header: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.dim,
    textTransform: 'uppercase'
  },
  question: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.strong
  },
  hint: {
    fontSize: 12,
    color: COLORS.dim
  },
  option: {
    gap: 2,
    padding: 8,
    borderWidth: 1,
    borderRadius: 6,
    borderColor: COLORS.border,
    backgroundColor: COLORS.raised
  },
  picked: {
    borderColor: COLORS.accent
  },
  label: {
    fontSize: 14,
    color: COLORS.text
  },
  description: {
    fontSize: 12,
    color: COLORS.dim
  }
});
