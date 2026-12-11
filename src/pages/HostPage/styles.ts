import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  headerRight: {
    gap: 16,
    flexDirection: 'row',
    alignItems: 'center'
  },
  list: {
    paddingVertical: 8,
    paddingHorizontal: 8
  },
  toolbar: {
    paddingRight: 4,
    alignItems: 'flex-end',
    flexDirection: 'row'
  },
  toolbarSpaces: {
    flex: 1
  },
  nested: {
    marginLeft: 14,
    paddingLeft: 6,
    borderLeftWidth: 1,
    borderLeftColor: COLORS.border
  }
});
