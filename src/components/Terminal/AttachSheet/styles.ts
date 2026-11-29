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
    marginBottom: 24,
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
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.strong
  },
  tiles: {
    gap: 8,
    flexDirection: 'row'
  },
  tileSlot: {
    flex: 1
  },
  tile: {
    gap: 8,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface
  },
  tileLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.text
  },
  modelRow: {
    gap: 16,
    padding: 16,
    marginTop: 16,
    borderRadius: 16,
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: COLORS.surface
  },
  modelIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.raised
  },
  modelText: {
    gap: 2
  },
  modelName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.strong
  },
  modelEffort: {
    fontSize: 13,
    color: COLORS.dim
  }
});
