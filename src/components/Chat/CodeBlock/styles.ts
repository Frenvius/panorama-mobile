import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  block: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  header: {
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.raised
  },
  toggle: {
    flex: 1,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  lang: {
    flex: 1,
    fontSize: 12,
    color: COLORS.text,
    fontFamily: MONO_FONT
  },
  meta: {
    fontSize: 12,
    color: COLORS.dim
  },
  code: {
    padding: 8,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.text,
    fontFamily: MONO_FONT
  }
});
