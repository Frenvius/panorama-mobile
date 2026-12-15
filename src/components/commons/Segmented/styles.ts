import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    backgroundColor: COLORS.window,
    borderColor: COLORS.line,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    padding: 3
  },
  option: {
    alignItems: 'center',
    borderRadius: 11,
    flex: 1,
    height: 34,
    justifyContent: 'center'
  },
  optionActive: {
    backgroundColor: COLORS.line
  },
  label: {
    color: COLORS.dim,
    fontFamily: FONTS.uiMedium,
    fontSize: 13,
    fontWeight: '500'
  },
  labelActive: {
    color: COLORS.strong
  }
});
