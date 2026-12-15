import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 8
  },
  titleGroup: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
    minWidth: 0
  },
  title: {
    color: COLORS.strong,
    fontFamily: FONTS.title,
    fontSize: 17,
    fontWeight: '500'
  },
  subtitle: {
    color: COLORS.dim,
    fontFamily: FONTS.mono,
    fontSize: 12
  },
  slot: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8
  },
  placeholder: {
    height: 44,
    width: 44
  }
});
