import React from 'react';
import { Feather } from '@expo/vector-icons';
import { View, Text, Pressable, TextInput, ScrollView } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import { TileFilter } from '~/domain/enums/tileFilter.enum';

import styles from './styles';

const FILTER_LABELS: Record<TileFilter, string> = {
  all: 'All',
  waiting: 'Needs you',
  busy: 'Working',
  idle: 'Idle',
  exited: 'Exited'
};

interface TileFiltersProps {
  query: string;
  filter: TileFilter;
  counts: Record<TileFilter, number>;
  onQueryChange: (query: string) => void;
  onFilterChange: (filter: TileFilter) => void;
}

const TileFilters = ({ query, filter, counts, onQueryChange, onFilterChange }: TileFiltersProps) => {
  const visibleFilters = (Object.keys(FILTER_LABELS) as TileFilter[]).filter(
    (key) => key === TileFilter.All || key === filter || counts[key] > 0
  );

  return (
    <View style={styles.container}>
      <View style={styles.search}>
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
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
        {visibleFilters.map((key) => (
          <Pressable
            key={key}
            onPress={() => onFilterChange(key)}
            style={[styles.pill, key === filter && styles.pillSelected]}
          >
            <Text style={[styles.pillLabel, key === filter && styles.pillLabelSelected]}>{FILTER_LABELS[key]}</Text>
            <Text style={styles.pillCount}>{counts[key]}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};

export default TileFilters;
