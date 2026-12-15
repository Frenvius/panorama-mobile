import { StyleSheet } from 'react-native';

import { COLORS, FONTS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  screen: {
    backgroundColor: COLORS.window,
    flex: 1
  },
  content: {
    gap: 12,
    padding: 16
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4
  },
  addLink: {
    color: COLORS.busyText,
    fontFamily: FONTS.ui,
    fontSize: 13
  },
  stepper: {
    alignItems: 'center',
    backgroundColor: COLORS.window,
    borderRadius: 18,
    flexDirection: 'row',
    gap: 4,
    padding: 2
  },
  stepperBtn: {
    alignItems: 'center',
    height: 32,
    justifyContent: 'center',
    width: 32
  },
  stepperValue: {
    color: COLORS.strong,
    fontFamily: MONO_FONT,
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    width: 24
  },
  previewText: {
    color: COLORS.dim,
    flex: 1,
    fontFamily: MONO_FONT
  },
  rowLabel: {
    color: COLORS.strong,
    flex: 1,
    fontFamily: FONTS.uiMedium,
    fontSize: 14,
    fontWeight: '500'
  },
  commandText: {
    flex: 1,
    gap: 2,
    minWidth: 0
  },
  commandLabel: {
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium,
    fontSize: 14,
    fontWeight: '500'
  },
  commandMono: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 11
  },
  versionMono: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 12
  },
  resetRow: {
    paddingHorizontal: 4
  },
  resetLink: {
    color: COLORS.dim,
    fontSize: 13
  },
  emptyText: {
    color: COLORS.dim,
    flex: 1,
    fontSize: 14
  }
});
