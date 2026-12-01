import { Dimensions, StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

const MAX_SHEET_HEIGHT = Math.round(Dimensions.get('window').height * 0.72);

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
    paddingTop: 16,
    maxHeight: MAX_SHEET_HEIGHT,
    paddingHorizontal: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: COLORS.raised
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 16,
    backgroundColor: COLORS.faint
  },
  header: {
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  headerButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center'
  },
  headerSpacer: {
    width: 32
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.strong
  },
  list: {
    flexGrow: 0
  },
  listContent: {
    gap: 8,
    paddingBottom: 8
  },
  row: {
    gap: 16,
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  rowPressed: {
    opacity: 0.7
  },
  rowTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.strong
  },
  rowTime: {
    fontSize: 12,
    color: COLORS.dim
  },
  spinner: {
    paddingVertical: 32
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 32,
    color: COLORS.dim
  },
  errorText: {
    fontSize: 13,
    paddingVertical: 16,
    textAlign: 'center',
    color: COLORS.error
  }
});
