import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  screen: {
    backgroundColor: COLORS.window,
    flex: 1
  },
  scroll: {
    flex: 1
  },
  content: {
    gap: 12,
    paddingBottom: 32,
    paddingHorizontal: 16,
    paddingTop: 24
  },
  card: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 20,
    borderWidth: 1,
    gap: 12,
    padding: 14
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10
  },
  agentSwatch: {
    alignItems: 'center',
    backgroundColor: COLORS.line,
    borderRadius: 8,
    flexShrink: 0,
    height: 28,
    justifyContent: 'center',
    width: 28
  },
  cardMeta: {
    flex: 1,
    minWidth: 0
  },
  cardTitle: {
    color: COLORS.strong,
    fontFamily: FONTS.uiSemibold,
    fontSize: 14,
    fontWeight: '600'
  },
  cardSubtitle: {
    fontSize: 12
  },
  waitSubtitle: {
    color: COLORS.warn
  },
  doneSubtitle: {
    color: COLORS.ok
  },
  commandBlock: {
    backgroundColor: COLORS.window,
    borderColor: COLORS.line,
    borderRadius: 12,
    borderWidth: 1,
    fontFamily: FONTS.mono,
    fontSize: 13,
    lineHeight: 18,
    padding: 10,
    color: COLORS.text
  },
  actions: {
    flexDirection: 'row',
    gap: 8
  },
  denyBtn: {
    alignItems: 'center',
    borderColor: COLORS.ghostBorder,
    borderRadius: 22,
    borderWidth: 1,
    flex: 1,
    height: 44,
    justifyContent: 'center'
  },
  denyLabel: {
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium,
    fontSize: 14,
    fontWeight: '500'
  },
  allowBtn: {
    alignItems: 'center',
    backgroundColor: COLORS.accent,
    borderRadius: 22,
    flex: 1,
    height: 44,
    justifyContent: 'center'
  },
  allowLabel: {
    color: COLORS.window,
    fontFamily: FONTS.uiSemibold,
    fontSize: 14,
    fontWeight: '600'
  },
  openBtn: {
    alignItems: 'center',
    backgroundColor: COLORS.line,
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 14
  },
  openLabel: {
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium,
    fontSize: 13,
    fontWeight: '500'
  },
  liveRow: {
    alignItems: 'center',
    backgroundColor: COLORS.raised,
    borderBottomColor: COLORS.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    paddingHorizontal: 14
  },
  liveRowLast: {
    borderBottomWidth: 0
  },
  liveLabel: {
    color: COLORS.text,
    flex: 1,
    fontFamily: FONTS.mono,
    fontSize: 13
  },
  liveStatus: {
    color: COLORS.dim,
    fontSize: 12
  },
  liveGroup: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden'
  },
  emptyText: {
    color: COLORS.dim,
    fontSize: 14,
    paddingHorizontal: 4,
    paddingVertical: 8,
    textAlign: 'center'
  }
});
