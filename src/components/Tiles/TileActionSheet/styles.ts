import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end'
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(5,7,10,0.62)'
  },
  fill: {
    flex: 1
  },
  sheet: {
    paddingTop: 10,
    paddingHorizontal: 16,
    paddingBottom: 32,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    backgroundColor: COLORS.surface,
    gap: 12
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    backgroundColor: COLORS.faint
  },
  tileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 4,
    paddingTop: 4
  },
  ring: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2.5,
    flexShrink: 0
  },
  tileInfo: {
    flex: 1,
    minWidth: 0
  },
  tileTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.strong,
    fontFamily: FONTS.uiSemibold
  },
  tileSubtitle: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: FONTS.mono
  },
  grid: {
    flexDirection: 'row',
    gap: 8
  },
  gridButton: {
    flex: 1,
    height: 76,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.raised,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  gridLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium
  },
  input: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: COLORS.line,
    color: COLORS.strong,
    fontFamily: FONTS.ui,
    fontSize: 15,
    backgroundColor: COLORS.raised
  },
  closeCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3a1c20',
    backgroundColor: '#1a1215',
    padding: 14,
    gap: 12
  },
  closeRow: {
    height: 52,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3a1c20',
    backgroundColor: '#1a1215',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  closeRowLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.error,
    fontFamily: FONTS.uiSemibold
  },
  closeCardTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium
  },
  closeCardBody: {
    fontSize: 13,
    color: COLORS.dim,
    fontFamily: FONTS.ui
  },
  closeCardActions: {
    flexDirection: 'row',
    gap: 8
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.ghostBorder,
    alignItems: 'center',
    justifyContent: 'center'
  },
  cancelLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium
  },
  closeBtn: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center'
  },
  closeLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.window,
    fontFamily: FONTS.uiSemibold
  }
});
