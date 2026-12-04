import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  chip: {
    height: 24,
    paddingHorizontal: 8,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.raised
  },
  chipPressed: {
    opacity: 0.7
  },
  chipLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.dim
  },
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
    paddingHorizontal: 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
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
  agentNote: {
    fontSize: 13,
    color: COLORS.dim,
    marginBottom: 16,
    paddingHorizontal: 4
  },
  spinner: {
    paddingVertical: 24
  },
  errorText: {
    paddingVertical: 16,
    textAlign: 'center',
    fontSize: 14,
    color: COLORS.dim
  },
  list: {
    maxHeight: 320
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border
  },
  rowPressed: {
    opacity: 0.6
  },
  rowLabel: {
    fontSize: 15,
    color: COLORS.text
  },
  rowEmail: {
    fontSize: 13,
    color: COLORS.dim,
    marginTop: 2
  },
  rowContent: {
    flex: 1,
    marginRight: 8
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  pencilButton: {
    padding: 4
  },
  renameInput: {
    fontSize: 15,
    color: COLORS.text,
    paddingVertical: 0,
    paddingHorizontal: 0
  }
});
