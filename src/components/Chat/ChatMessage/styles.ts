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
    alignSelf: 'flex-end',
    backgroundColor: COLORS.bubble,
    borderBottomRightRadius: 4,
    borderRadius: 18,
    maxWidth: '82%',
    paddingHorizontal: 14,
    paddingVertical: 10
  },
  prose: {
    color: COLORS.text,
    fontSize: 15,
    lineHeight: 22
  },
  userProse: {
    color: COLORS.strong,
    lineHeight: 20
  }
});
