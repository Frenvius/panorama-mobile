import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  screen: {
    backgroundColor: COLORS.window,
    flex: 1
  },
  scroll: {
    flex: 1,
    minHeight: 0
  },
  sheet: {
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 24,
    gap: 20
  },
  cameraBox: {
    height: 300,
    borderRadius: 24,
    backgroundColor: '#06080c',
    borderColor: COLORS.line,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center'
  },
  cornerTL: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 40,
    height: 40,
    borderLeftWidth: 3,
    borderTopWidth: 3,
    borderColor: COLORS.strong,
    borderTopLeftRadius: 14
  },
  cornerTR: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 40,
    height: 40,
    borderRightWidth: 3,
    borderTopWidth: 3,
    borderColor: COLORS.strong,
    borderTopRightRadius: 14
  },
  cornerBL: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 40,
    height: 40,
    borderLeftWidth: 3,
    borderBottomWidth: 3,
    borderColor: COLORS.strong,
    borderBottomLeftRadius: 14
  },
  cornerBR: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    borderRightWidth: 3,
    borderBottomWidth: 3,
    borderColor: COLORS.strong,
    borderBottomRightRadius: 14
  },
  scanLine: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 2,
    backgroundColor: COLORS.accent
  },
  noCameraText: {
    fontSize: 14,
    color: COLORS.dim,
    textAlign: 'center',
    fontFamily: FONTS.ui,
    paddingHorizontal: 24
  },
  allowBtn: {
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.strong,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8
  },
  allowLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.window,
    fontFamily: FONTS.uiSemibold
  },
  steps: {
    gap: 10,
    paddingHorizontal: 0
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  stepNum: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.line,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  stepNumText: {
    fontSize: 12,
    color: COLORS.strong,
    fontFamily: FONTS.mono
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    fontFamily: FONTS.ui
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.line
  },
  dividerText: {
    fontSize: 12,
    color: COLORS.dim,
    fontFamily: FONTS.ui,
    flexShrink: 0
  },
  linkRow: {
    flexDirection: 'row',
    gap: 8
  },
  linkInput: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderWidth: 1,
    paddingHorizontal: 14,
    color: COLORS.strong,
    fontFamily: FONTS.mono,
    fontSize: 13
  },
  pairBtn: {
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.strong,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center'
  },
  pairLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.window,
    fontFamily: FONTS.uiSemibold
  },
  errorText: {
    fontSize: 13,
    color: COLORS.error,
    fontFamily: FONTS.ui
  },
  pairingCenter: {
    flex: 1,
    gap: 16,
    alignItems: 'center',
    justifyContent: 'center'
  },
  pairingText: {
    fontSize: 14,
    color: COLORS.dim,
    fontFamily: FONTS.ui
  }
});
