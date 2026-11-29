import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  header: {
    gap: 4,
    padding: 16,
    marginBottom: 8,
    borderBottomWidth: 1,
    borderColor: COLORS.border
  },
  branch: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.strong
  },
  track: {
    fontSize: 13,
    color: COLORS.text
  },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8
  },
  sectionTitle: {
    color: COLORS.strong,
    fontSize: 16,
    fontWeight: '600'
  },
  file: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 16
  },
  fileBody: {
    flex: 1
  },
  commitBar: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    gap: 8
  },
  commitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    padding: 8,
    color: COLORS.strong,
    backgroundColor: COLORS.raised,
    borderRadius: 8
  },
  disabled: {
    opacity: 0.4
  },
  success: {
    color: COLORS.ok
  },
  count: {
    fontSize: 13,
    color: COLORS.dim
  }
});
