import { StyleSheet } from 'react-native';

import { COLORS, MONO_FONT } from '~/usecase/util/constants';

export default StyleSheet.create({
  section: {
    gap: 12
  },
  cardPad: {
    gap: 10,
    padding: 14
  },
  statusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10
  },
  halo: {
    alignItems: 'center',
    borderRadius: 7,
    height: 14,
    justifyContent: 'center',
    width: 14
  },
  dot: {
    borderRadius: 4,
    height: 8,
    width: 8
  },
  summary: {
    color: COLORS.strong,
    flex: 1,
    fontSize: 14
  },
  summaryMono: {
    fontFamily: MONO_FONT,
    fontSize: 13
  },
  outputBox: {
    backgroundColor: COLORS.window,
    borderRadius: 10,
    padding: 8,
    paddingHorizontal: 10
  },
  outputText: {
    color: COLORS.dim,
    fontFamily: MONO_FONT,
    fontSize: 12,
    lineHeight: 17
  },
  outputFailed: {
    color: '#ff8a8a'
  },
  pillRow: {
    flexDirection: 'row',
    gap: 8
  },
  pillFlex: {
    flex: 1
  },
  commandLabel: {
    color: COLORS.text,
    flex: 1,
    fontFamily: MONO_FONT,
    fontSize: 13
  },
  disabled: {
    opacity: 0.5
  },
  empty: {
    color: COLORS.dim,
    fontSize: 13,
    paddingHorizontal: 4
  }
});
