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
  titleGroup: {
    flex: 1,
    flexDirection: 'column',
    gap: 2,
    paddingLeft: 4
  },
  bigTitle: {
    fontSize: 26,
    fontWeight: '500',
    lineHeight: 32,
    color: COLORS.strong,
    fontFamily: FONTS.title
  },
  hostChipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    padding: 0
  },
  hostDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0
  },
  hostChipText: {
    fontSize: 13,
    color: COLORS.dim,
    fontFamily: FONTS.ui
  },
  controls: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 8
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  toolbarSpaces: {
    flex: 1
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    paddingTop: 4
  },
  nested: {
    marginHorizontal: 8
  },
  headerRight: {
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center'
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  bannerDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    flexShrink: 0
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    fontFamily: FONTS.ui
  }
});
