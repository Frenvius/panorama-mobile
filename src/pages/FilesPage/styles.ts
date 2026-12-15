import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  content: {
    gap: 12,
    padding: 16,
    paddingBottom: 24
  },
  searchPill: {
    alignItems: 'center',
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 44,
    paddingHorizontal: 14
  },
  searchInput: {
    color: COLORS.strong,
    flex: 1,
    fontSize: 15
  },
  breadcrumb: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    paddingHorizontal: 4
  },
  crumbLink: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 12
  },
  crumbSep: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 12
  },
  crumbCurrent: {
    color: COLORS.strong,
    fontFamily: MONO_FONT,
    fontSize: 12
  },
  fileGroup: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden'
  },
  note: {
    color: COLORS.dim,
    fontSize: 13,
    paddingHorizontal: 4
  },
  resultGroup: {
    backgroundColor: COLORS.raised,
    borderColor: COLORS.line,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden'
  },
  resultRow: {
    alignItems: 'center',
    borderBottomColor: COLORS.line,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 12
  },
  resultRowLast: {
    borderBottomWidth: 0
  },
  resultPath: {
    color: COLORS.strong,
    flex: 1,
    fontSize: 14
  }
});
