import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    gap: 4,
    padding: 16,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  pressed: {
    backgroundColor: COLORS.raised
  },
  header: {
    gap: 8,
    alignItems: 'center',
    flexDirection: 'row'
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  title: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.strong
  },
  badge: {
    fontSize: 11,
    borderWidth: 1,
    borderRadius: 8,
    fontWeight: '600',
    paddingVertical: 2,
    paddingHorizontal: 8
  },
  meta: {
    fontSize: 13,
    paddingLeft: 16,
    color: COLORS.text
  },
  activity: {
    fontSize: 12,
    paddingLeft: 16,
    color: COLORS.text,
    fontFamily: MONO_FONT
  },
  location: {
    fontSize: 11,
    paddingLeft: 16,
    color: COLORS.dim,
    fontFamily: MONO_FONT
  },
  snippet: {
    gap: 2,
    marginTop: 4,
    paddingTop: 8,
    marginLeft: 16,
    borderTopWidth: 1,
    borderColor: COLORS.border
  },
  command: {
    fontSize: 12,
    color: COLORS.text,
    fontFamily: MONO_FONT
  },
  snippetText: {
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.dim
  }
});
