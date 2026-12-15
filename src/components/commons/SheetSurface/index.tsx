import React from 'react';
import { View } from 'react-native';

import styles from './styles';

interface SheetSurfaceProps {
  children: React.ReactNode;
  borderRadius?: number;
}

const SheetSurface = ({ children, borderRadius = 28 }: SheetSurfaceProps) => (
  <View style={[styles.sheet, { borderTopLeftRadius: borderRadius, borderTopRightRadius: borderRadius }]}>
    {children}
  </View>
);

export default SheetSurface;
