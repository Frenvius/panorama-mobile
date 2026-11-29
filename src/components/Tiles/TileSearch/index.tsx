import React from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Pressable, TextInput } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface TileSearchProps {
  query: string;
  onQueryChange: (query: string) => void;
}

const TileSearch = ({ query, onQueryChange }: TileSearchProps) => (
  <View style={styles.container}>
    <Feather name="search" size={14} color={COLORS.dim} />
    <TextInput
      value={query}
      autoCorrect={false}
      autoCapitalize="none"
      style={styles.input}
      placeholder="Search"
      returnKeyType="search"
      onChangeText={onQueryChange}
      placeholderTextColor={COLORS.dim}
    />
    {query.length > 0 && (
      <Pressable hitSlop={8} onPress={() => onQueryChange('')} accessibilityLabel="Clear search">
        <Feather name="x" size={14} color={COLORS.dim} />
      </Pressable>
    )}
  </View>
);

export default TileSearch;
