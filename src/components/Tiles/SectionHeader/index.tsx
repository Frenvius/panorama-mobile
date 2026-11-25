import React from 'react';
import { View, Text } from 'react-native';

import styles from './styles';

interface SectionHeaderProps {
  title: string;
}

const SectionHeader = ({ title }: SectionHeaderProps) => (
  <View style={styles.container}>
    <Text style={styles.title}>{title}</Text>
  </View>
);

export default SectionHeader;
