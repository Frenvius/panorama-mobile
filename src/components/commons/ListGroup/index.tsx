import React from 'react';
import { View, Text, Pressable } from 'react-native';

import styles from './styles';

interface ListGroupProps {
  children: React.ReactNode;
}

interface ListRowProps {
  children: React.ReactNode;
  last?: boolean;
  onPress?: () => void;
}

export const ListRow = ({ children, last = false, onPress }: ListRowProps) => (
  <Pressable
    accessibilityRole={onPress ? 'button' : 'none'}
    onPress={onPress}
    style={[styles.row, last && styles.rowLast]}
  >
    {children}
  </Pressable>
);

export const ListRowLabel = ({ children }: { children: React.ReactNode }) => (
  <Text style={styles.rowLabel}>{children}</Text>
);

const ListGroup = ({ children }: ListGroupProps) => (
  <View style={styles.group}>{children}</View>
);

export default ListGroup;
