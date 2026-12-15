import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  screen: {
    backgroundColor: COLORS.window,
    flex: 1
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12
  },
  bigTitle: {
    flex: 1,
    paddingLeft: 4,
    fontSize: 26,
    fontWeight: '500',
    lineHeight: 32,
    color: COLORS.strong,
    fontFamily: FONTS.title
  },
  listContent: {
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24
  },
  pairButton: {
    height: 56,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: COLORS.ghostBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  pairLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
    fontFamily: FONTS.uiMedium
  },
  hint: {
    fontSize: 12,
    color: COLORS.dim,
    textAlign: 'center',
    fontFamily: FONTS.ui,
    paddingHorizontal: 16
  },
  emptyCenter: {
    flex: 1,
    gap: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.strong,
    fontFamily: FONTS.uiSemibold
  },
  emptyBody: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.dim,
    textAlign: 'center',
    fontFamily: FONTS.ui
  },
  emptyPairBtn: {
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.strong,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  emptyPairLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.window,
    fontFamily: FONTS.uiSemibold
  },
  sheetNameInput: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: COLORS.line,
    color: COLORS.strong,
    fontFamily: FONTS.ui,
    fontSize: 15,
    backgroundColor: COLORS.raised
  },
  sheetDestructive: {
    color: COLORS.error,
    fontFamily: FONTS.uiSemibold,
    fontWeight: '600'
  }
});
