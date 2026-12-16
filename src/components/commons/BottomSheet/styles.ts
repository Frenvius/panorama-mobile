import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  overlay: {
    backgroundColor: 'rgba(5,7,10,0.62)',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopColor: COLORS.line,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    bottom: 0,
    gap: 12,
    left: 0,
    maxHeight: '90%',
    paddingBottom: 32,
    paddingHorizontal: 16,
    paddingTop: 10,
    position: 'absolute',
    right: 0
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: COLORS.faint,
    borderRadius: 2,
    height: 4,
    width: 40
  },
  title: {
    color: COLORS.strong,
    fontFamily: FONTS.title,
    fontSize: 16,
    fontWeight: '500',
    paddingHorizontal: 4,
    textAlign: 'center'
  }
});
