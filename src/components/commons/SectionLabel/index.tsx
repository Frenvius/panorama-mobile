import React from 'react';
import { Text } from 'react-native';

import styles from './styles';

interface SectionLabelProps {
  label: string;
}

const SectionLabel = ({ label }: SectionLabelProps) => (
  <Text style={styles.label}>{label}</Text>
);

export default SectionLabel;
