import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  modal: {
    flex: 1,
    padding: 16,
    paddingTop: 48,
    backgroundColor: COLORS.window
  },
  close: {
    color: COLORS.accent,
    alignSelf: 'flex-end',
    padding: 8
  },
  user: {
    maxWidth: '88%',
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignSelf: 'flex-end',
    borderRadius: 16,
    borderBottomRightRadius: 4,
    backgroundColor: COLORS.raised
  },
  prose: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.strong
  }
});
