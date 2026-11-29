import { StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

export default StyleSheet.create({
  container: {
    gap: 8,
    height: 40,
    marginTop: 8,
    borderRadius: 8,
    marginHorizontal: 16,
    paddingHorizontal: 16,
    alignItems: 'center',
    flexDirection: 'row',
    backgroundColor: COLORS.surface
  },
  input: {
    flex: 1,
    padding: 0,
    fontSize: 14,
    color: COLORS.text
  }
});
