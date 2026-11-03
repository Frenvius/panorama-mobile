import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    gap: 8,
    paddingTop: 8,
    paddingHorizontal: 16
  },
  search: {
    gap: 8,
    height: 40,
    borderRadius: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: COLORS.surface
  },
  input: {
    flex: 1,
    padding: 0,
    fontSize: 14,
    color: COLORS.text
  },
  pills: {
    gap: 8
  },
  pill: {
    gap: 6,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 12,
    alignItems: 'center',
    flexDirection: 'row',
    borderColor: COLORS.border
  },
  pillSelected: {
    borderColor: COLORS.dim,
    backgroundColor: COLORS.raised
  },
  pillLabel: {
    fontSize: 12,
    color: COLORS.dim
  },
  pillLabelSelected: {
    color: COLORS.strong
  },
  pillCount: {
    fontSize: 11,
    color: COLORS.dim,
    opacity: 0.7
  }
});
