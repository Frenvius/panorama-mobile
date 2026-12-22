import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  headerButton: {
    alignItems: 'center',
    height: 32,
    justifyContent: 'center',
    width: 32
  },
  headerSpacer: {
    width: 32
  },
  title: {
    color: COLORS.strong,
    fontSize: 16,
    fontWeight: '600'
  },
  list: {
    flexGrow: 0,
    flexShrink: 1
  },
  listContent: {
    gap: 8,
    paddingBottom: 8
  },
  row: {
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 16
  },
  search: {
    backgroundColor: COLORS.surface,
    paddingBottom: 8
  },
  rowPressed: {
    opacity: 0.7
  },
  rowTitle: {
    color: COLORS.strong,
    flex: 1,
    fontSize: 14,
    fontWeight: '500'
  },
  rowTime: {
    color: COLORS.dim,
    fontSize: 12
  },
  spinner: {
    paddingVertical: 32
  },
  emptyText: {
    color: COLORS.dim,
    fontSize: 14,
    paddingVertical: 32,
    textAlign: 'center'
  },
  errorText: {
    color: COLORS.error,
    fontSize: 13,
    paddingVertical: 16,
    textAlign: 'center'
  }
});
