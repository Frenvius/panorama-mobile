import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    gap: 16,
    padding: 16,
    alignItems: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 8,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  pressed: {
    backgroundColor: COLORS.raised
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4
  },
  text: {
    flex: 1,
    gap: 4
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.strong
  },
  meta: {
    fontSize: 13,
    color: COLORS.text
  },
  cwd: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: MONO_FONT
  },
  snippet: {
    gap: 2,
    marginTop: 4,
    paddingTop: 8,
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
