import type { IconName } from '~/components/commons/IconButton';

import React from 'react';
import { View } from 'react-native';

import IconButton from '~/components/commons/IconButton';

import styles from './styles';

export interface ToolbarAction {
  icon: IconName;
  label: string;
  onPress: () => void;
}

interface TileToolbarProps {
  actions: ToolbarAction[];
}

const TileToolbar = ({ actions }: TileToolbarProps) => (
  <View style={styles.bar}>
    {actions.map((action) => (
      <IconButton key={action.label} icon={action.icon} label={action.label} onPress={action.onPress} />
    ))}
  </View>
);

export default TileToolbar;
