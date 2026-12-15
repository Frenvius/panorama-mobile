import React from 'react';
import { View } from 'react-native';

import styles from './styles';

interface CardProps {
  children: React.ReactNode;
  style?: object;
}

const Card = ({ children, style }: CardProps) => (
  <View style={[styles.card, style]}>
    {children}
  </View>
);

export default Card;
