import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.window
  },
  list: {
    gap: 8,
    padding: 16
  },
  centered: {
    flex: 1,
    gap: 16,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  heading: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.strong
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.dim,
    textAlign: 'center'
  },
  banner: {
    fontSize: 13,
    paddingVertical: 8,
    paddingHorizontal: 16,
    color: COLORS.warn,
    backgroundColor: COLORS.surface
  },
  error: {
    fontSize: 13,
    paddingHorizontal: 16,
    color: COLORS.error
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: COLORS.accent
  },
  buttonLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.window
  },
  headerAction: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.accent
  }
});
