import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  wrapper: {
    borderWidth: 1,
    marginBottom: 8,
    borderRadius: 22,
    overflow: 'hidden',
    marginHorizontal: 16,
    borderColor: COLORS.border,
    backgroundColor: COLORS.raised
  },
  row: {
    gap: 8,
    padding: 4,
    flexDirection: 'row',
    alignItems: 'flex-end'
  },
  input: {
    flex: 1,
    fontSize: 15,
    minHeight: 36,
    maxHeight: 128,
    paddingVertical: 6,
    paddingHorizontal: 4,
    color: COLORS.strong
  },
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface
  },
  send: {
    backgroundColor: COLORS.accent
  },
  primary: {
    width: 36,
    height: 36
  },
  layer: {
    ...StyleSheet.absoluteFill
  }
});
