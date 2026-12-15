import { StyleSheet } from 'react-native';

import { COLORS, FONTS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  screen: {
    backgroundColor: COLORS.window,
    flex: 1
  },
  content: {
    gap: 4,
    padding: 16
  },
  statusCard: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  dot: {
    borderRadius: 4,
    flexShrink: 0,
    height: 8,
    width: 8
  },
  statusText: {
    color: COLORS.strong,
    flex: 1,
    fontFamily: FONTS.uiMedium,
    fontSize: 14,
    fontWeight: '500'
  },
  timelineEntry: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 10
  },
  dotCol: {
    alignItems: 'center',
    paddingTop: 6
  },
  entryContent: {
    flex: 1,
    gap: 2,
    minWidth: 0
  },
  entryMessage: {
    color: COLORS.strong,
    fontFamily: FONTS.uiMedium,
    fontSize: 14,
    fontWeight: '500'
  },
  entryMeta: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 11
  },
  emptyText: {
    color: COLORS.dim,
    fontSize: 14,
    paddingTop: 8,
    textAlign: 'center'
  }
});
