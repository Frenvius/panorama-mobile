import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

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
    gap: 8,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center'
  },
  closeSpacer: {
    width: 32
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    color: COLORS.strong
  },
  input: { padding: 8, borderWidth: 1, borderRadius: 8, borderColor: COLORS.border, color: COLORS.strong },
  actions: {
    gap: 8
  },
  actionRow: {
    gap: 16,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    flexDirection: 'row',
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  actionPressed: {
    backgroundColor: COLORS.window
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    paddingBottom: 8,
    textAlign: 'center',
    color: COLORS.text
  },
  dangerRow: {
    borderColor: COLORS.delBg,
    backgroundColor: COLORS.delBg
  },
  dangerPressed: {
    opacity: 0.8
  },
  dangerLabel: {
    color: COLORS.error
  },
  actionLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.strong
  }
});
