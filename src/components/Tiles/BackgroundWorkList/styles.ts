import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  list: {
    gap: 2
  },
  listDetailed: {
    gap: 16
  },
  item: {
    gap: 8,
    alignItems: 'flex-start',
    flexDirection: 'row'
  },
  icon: {
    marginTop: 3
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: 2
  },
  label: {
    fontSize: 12,
    color: COLORS.dim
  },
  labelDetailed: {
    fontSize: 14,
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium
  },
  detail: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: FONTS.mono
  },
  age: {
    fontSize: 12,
    color: COLORS.dim,
    flexShrink: 0
  },
  more: {
    fontSize: 12,
    color: COLORS.dim,
    paddingLeft: 19
  }
});
