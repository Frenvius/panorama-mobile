import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  screen: {
    backgroundColor: COLORS.window,
    flex: 1
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 8
  },
  hostChip: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.line,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    flexShrink: 1,
    minWidth: 0,
    gap: 8,
    height: 40,
    paddingHorizontal: 14,
    paddingLeft: 12
  },
  hostChipText: {
    color: COLORS.strong,
    flexShrink: 1,
    fontFamily: FONTS.uiMedium,
    fontSize: 14,
    fontWeight: '500'
  },
  statusDot: {
    borderRadius: 4,
    flexShrink: 0,
    height: 8,
    width: 8
  },
  scroll: {
    flex: 1,
    minHeight: 0
  },
  sheetContent: {
    flexGrow: 1
  },
  center: {
    alignItems: 'center',
    flexGrow: 1,
    gap: 24,
    justifyContent: 'center',
    padding: 24
  },
  textGroup: {
    alignItems: 'center',
    gap: 8,
    textAlign: 'center'
  },
  title: {
    color: COLORS.strong,
    fontFamily: FONTS.title,
    fontSize: 28,
    fontWeight: '500',
    letterSpacing: -0.4,
    lineHeight: 34,
    textAlign: 'center'
  },
  subtitle: {
    color: COLORS.dim,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center'
  },
  composer: {
    gap: 8,
    paddingBottom: 8
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16
  },
  chip: {
    alignItems: 'center',
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 32,
    paddingHorizontal: 16
  },
  agentChip: {
    flexShrink: 0
  },
  folderChip: {
    flexShrink: 1,
    minWidth: 0
  },
  agentSwatch: {
    borderRadius: 5,
    flexShrink: 0,
    height: 16,
    width: 16
  },
  agentLabel: {
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium,
    fontSize: 13,
    fontWeight: '500'
  },
  folderLabel: {
    color: COLORS.text,
    flexShrink: 1,
    fontFamily: FONTS.mono,
    fontSize: 12
  },
  error: {
    color: COLORS.error,
    fontFamily: FONTS.ui,
    paddingHorizontal: 16
  },
  emptyCenter: {
    alignItems: 'center',
    flexGrow: 1,
    gap: 16,
    justifyContent: 'center',
    padding: 24
  },
  emptyTitle: {
    color: COLORS.strong,
    fontFamily: FONTS.title,
    fontSize: 24,
    fontWeight: '500',
    textAlign: 'center'
  },
  pairButton: {
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 24
  },
  pairLabel: {
    color: COLORS.window,
    fontFamily: FONTS.uiSemibold,
    fontSize: 14,
    fontWeight: '600'
  }
});
