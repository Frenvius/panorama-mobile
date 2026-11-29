import React from 'react';
import { Text, TextInput, View } from 'react-native';

import IconButton from '~/components/commons/IconButton';

import styles from './styles';

interface FindBarProps {
  query: string;
  current: number;
  total: number;
  onChange: (query: string) => void;
  onMove: (delta: number) => void;
  onClose: () => void;
}

const FindBar = ({ query, current, total, onChange, onMove, onClose }: FindBarProps) => (
  <View style={styles.bar}>
    <TextInput autoFocus accessibilityLabel="Find in text" placeholder="Find" placeholderTextColor={styles.placeholder.color}
      value={query} onChangeText={onChange} style={styles.input} autoCorrect={false} />
    <Text accessibilityLiveRegion="polite" style={styles.count}>{total ? current + 1 : 0} of {total}</Text>
    <IconButton icon="chevron-up" label="Previous match" onPress={() => onMove(-1)} />
    <IconButton icon="chevron-down" label="Next match" onPress={() => onMove(1)} />
    <IconButton icon="x" label="Close find" onPress={onClose} />
  </View>
);

export default FindBar;
