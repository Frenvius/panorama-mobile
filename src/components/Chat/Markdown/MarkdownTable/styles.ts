import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  scroll: {
    flexGrow: 0,
    flexShrink: 0
  },
  table: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    borderColor: COLORS.border
  },
  row: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: COLORS.border
  },
  headerRow: {
    borderTopWidth: 0,
    backgroundColor: COLORS.raised
  },
  cell: {
    padding: 8,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.text
  },
  headerCell: {
    fontWeight: '700',
    color: COLORS.strong
  }
});
