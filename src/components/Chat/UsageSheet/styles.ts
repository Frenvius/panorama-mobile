import { Dimensions, StyleSheet } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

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
  headerButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.strong
  },
  scroll: {
    maxHeight: SCREEN_HEIGHT * 0.8
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 16,
    color: COLORS.dim,
    textTransform: 'uppercase'
  },
  card: {
    borderRadius: 16,
    padding: 16,
    backgroundColor: COLORS.surface
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  cardLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.strong
  },
  cardPercent: {
    fontSize: 14,
    color: COLORS.dim
  },
  cardPercentWarn: {
    fontSize: 14,
    color: COLORS.warn
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.faint,
    overflow: 'hidden',
    marginBottom: 8
  },
  barFill: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accent
  },
  barFillWarn: {
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.warn
  },
  cardSub: {
    fontSize: 13,
    color: COLORS.dim
  },
  errorText: {
    paddingVertical: 24,
    textAlign: 'center',
    fontSize: 14,
    color: COLORS.dim
  },
  spinner: {
    paddingVertical: 24
  }
});
