import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  prose: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.strong
  },
  heading: {
    fontWeight: '700'
  },
  h1: {
    fontSize: 20,
    lineHeight: 28
  },
  h2: {
    fontSize: 18,
    lineHeight: 26
  },
  h3: {
    fontSize: 16,
    lineHeight: 24
  },
  hr: {
    height: 1,
    backgroundColor: COLORS.border
  },
  quote: {
    gap: 8,
    paddingLeft: 16,
    borderLeftWidth: 2,
    borderColor: COLORS.faint
  },
  list: {
    gap: 4
  },
  item: {
    gap: 8,
    flexDirection: 'row'
  },
  marker: {
    minWidth: 16,
    color: COLORS.dim
  },
  itemBody: {
    flex: 1,
    gap: 4
  }
});
