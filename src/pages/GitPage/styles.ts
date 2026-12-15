import { StyleSheet } from 'react-native';

import { COLORS, FONTS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  content: {
    gap: 16,
    padding: 16,
    paddingBottom: 24
  },
  branchCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    padding: 14
  },
  branchIcon: {
    alignItems: 'center',
    backgroundColor: COLORS.line,
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40
  },
  branchInfo: {
    flex: 1,
    gap: 2,
    minWidth: 0
  },
  branchName: {
    color: COLORS.strong,
    fontFamily: MONO_FONT,
    fontSize: 14,
    fontWeight: '600'
  },
  branchTrack: {
    color: COLORS.dim,
    fontSize: 12
  },
  branchAhead: {
    color: COLORS.busyText,
    fontSize: 12
  },
  pushPill: {
    alignItems: 'center',
    backgroundColor: COLORS.strong,
    borderColor: COLORS.strong,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 4,
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 14
  },
  pushLabel: {
    color: COLORS.window,
    fontFamily: FONTS.uiSemibold,
    fontSize: 13,
    fontWeight: '600'
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingVertical: 2
  },
  sectionLabel: {
    color: COLORS.dim,
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.4,
    textTransform: 'uppercase'
  },
  sectionLink: {
    color: COLORS.busyText,
    fontSize: 13
  },
  sectionLinkDisabled: {
    opacity: 0.4
  },
  fileGroup: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden'
  },
  commitArea: {
    borderTopColor: COLORS.line,
    borderTopWidth: 1,
    gap: 8,
    padding: 16
  },
  inputCard: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 72,
    padding: 12,
    paddingTop: 12
  },
  textInput: {
    color: COLORS.strong,
    flex: 1,
    fontFamily: FONTS.ui,
    fontSize: 15,
    minHeight: 48
  },
  success: {
    color: COLORS.ok,
    fontSize: 13,
    textAlign: 'center'
  },
  disabled: {
    opacity: 0.4
  }
});
