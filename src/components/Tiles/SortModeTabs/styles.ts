import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    gap: 2,
    flexDirection: 'row',
    paddingTop: 8,
    paddingHorizontal: 16
  },
  tab: {
    flex: 1,
    paddingVertical: 6,
    alignItems: 'center',
    borderRadius: 6,
    backgroundColor: COLORS.surface
  },
  tabSelected: {
    backgroundColor: COLORS.raised
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.dim
  },
  labelSelected: {
    color: COLORS.strong
  }
});
