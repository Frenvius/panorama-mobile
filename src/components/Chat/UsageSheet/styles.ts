import { StyleSheet } from 'react-native';

import { COLORS, FONTS } from '~/usecase/util/constants';

export default StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'flex-end'
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.6)'
  },
  fill: {
    flex: 1
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopColor: COLORS.line,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingTop: 10
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: COLORS.faint,
    borderRadius: 2,
    height: 4,
    marginBottom: 12,
    width: 40
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 4
  },
  headerRight: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4
  },
  headerButton: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    width: 36
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8
  },
  title: {
    color: COLORS.strong,
    fontFamily: FONTS.title,
    fontSize: 20,
    fontWeight: '500'
  },
  scroll: {
    flex: 1
  },
  sectionLabel: {
    color: COLORS.dim,
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.4,
    marginBottom: 8,
    marginTop: 16,
    paddingHorizontal: 4,
    textTransform: 'uppercase'
  },
  contextCard: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 20,
    borderWidth: 1,
    gap: 8,
    padding: 14
  },
  contextCardRow: {
    alignItems: 'baseline',
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  cardLabel: {
    color: COLORS.strong,
    fontWeight: '500'
  },
  cardPercent: {
    color: COLORS.strong,
    fontFamily: FONTS.mono,
    fontSize: 13
  },
  cardPercentWarn: {
    color: COLORS.waitText
  },
  barTrack: {
    backgroundColor: COLORS.window,
    borderRadius: 4,
    height: 8,
    overflow: 'hidden'
  },
  barFill: {
    backgroundColor: COLORS.accent,
    borderRadius: 4,
    height: 8
  },
  barTrackSmall: {
    backgroundColor: COLORS.window,
    borderRadius: 3,
    height: 6,
    overflow: 'hidden'
  },
  barFillSmall: {
    backgroundColor: COLORS.faint,
    borderRadius: 3,
    height: 6
  },
  barFillWarn: {
    backgroundColor: COLORS.warn
  },
  cardSub: {
    color: COLORS.dim,
    fontFamily: FONTS.mono,
    fontSize: 12
  },
  listGroup: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden'
  },
  listRow: {
    alignItems: 'center',
    borderBottomColor: COLORS.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  listRowLast: {
    borderBottomWidth: 0
  },
  listRowPressed: {
    opacity: 0.6
  },
  listRowContent: {
    flex: 1,
    gap: 6
  },
  listRowTop: {
    alignItems: 'baseline',
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  listRowLabel: {
    color: COLORS.strong,
    fontSize: 14
  },
  listRowPercent: {
    color: COLORS.text,
    fontFamily: FONTS.mono,
    fontSize: 13
  },
  listRowPercentWarn: {
    color: COLORS.waitText
  },
  listRowSub: {
    color: COLORS.dim,
    fontSize: 12
  },
  accountSwatch: {
    borderRadius: 8,
    flexShrink: 0,
    height: 28,
    width: 28
  },
  accountInfo: {
    flex: 1,
    minWidth: 0
  },
  accountLabel: {
    color: COLORS.strong,
    fontSize: 14
  },
  accountEmail: {
    color: COLORS.dim,
    fontSize: 12,
    marginTop: 2
  },
  accountRight: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8
  },
  pencilButton: {
    padding: 4
  },
  renameInput: {
    color: COLORS.text,
    fontSize: 14,
    paddingHorizontal: 0,
    paddingVertical: 0
  },
  agentNote: {
    color: COLORS.dim,
    fontSize: 13,
    marginBottom: 8,
    paddingHorizontal: 4
  },
  errorText: {
    color: COLORS.dim,
    fontSize: 14,
    paddingVertical: 24,
    textAlign: 'center'
  },
  spinner: {
    paddingVertical: 24
  }
});
