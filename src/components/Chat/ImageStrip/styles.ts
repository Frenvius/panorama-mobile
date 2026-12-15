import { StyleSheet } from 'react-native';

export const THUMB_SIZE = 64;

export default StyleSheet.create({
  raised: {
    flexGrow: 0,
    flexShrink: 0,
    marginTop: -16
  },
  strip: {
    gap: 8,
    flexGrow: 1
  },
  fromUser: {
    justifyContent: 'flex-end'
  }
});
