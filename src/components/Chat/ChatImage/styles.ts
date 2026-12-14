import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export const THUMB_SIZE = 180;

export default StyleSheet.create({
  alignRight: {
    alignSelf: 'flex-end'
  },
  alignLeft: {
    alignSelf: 'flex-start'
  },
  placeholder: {
    width: 160,
    height: 120,
    borderRadius: 12,
    marginVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.raised
  },
  thumb: {
    borderWidth: 1,
    borderRadius: 12,
    marginVertical: 4,
    overflow: 'hidden',
    borderColor: COLORS.faint
  },
  error: {
    fontSize: 12,
    marginVertical: 4,
    paddingHorizontal: 8,
    color: COLORS.dim
  }
});
