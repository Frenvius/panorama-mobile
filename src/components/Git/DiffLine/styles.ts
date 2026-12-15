import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  row: {
    flexDirection: 'row',
    minHeight: 20
  },
  gutterNum: {
    color: '#4f586b',
    fontFamily: MONO_FONT,
    fontSize: 12,
    lineHeight: 20,
    paddingRight: 8,
    textAlign: 'right',
    width: 34
  },
  sign: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    lineHeight: 20,
    width: 14
  },
  content: {
    flex: 1,
    fontFamily: MONO_FONT,
    fontSize: 12,
    lineHeight: 20
  },
  contextBg: {
    backgroundColor: 'transparent'
  },
  contextText: {
    color: COLORS.text
  },
  addBg: {
    backgroundColor: COLORS.addBg
  },
  addText: {
    color: '#9fe0a8'
  },
  delBg: {
    backgroundColor: COLORS.delBg
  },
  delText: {
    color: '#ff9b9b'
  },
  hunkBg: {
    backgroundColor: '#16213a'
  },
  hunkText: {
    color: '#8ab8ff'
  },
  metaBg: {
    backgroundColor: 'transparent'
  },
  metaText: {
    color: COLORS.dim
  }
});
