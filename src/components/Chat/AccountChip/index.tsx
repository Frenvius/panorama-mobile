import type { TileAccount } from '~/domain/interfaces/account.interface';

import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface AccountChipProps {
  agent: string;
  account: TileAccount | null;
  onPress: () => void;
}

const SWATCH_COLORS = ['#d97757', '#3a7fdd', '#3fb950', '#d29922', '#b080d4', '#5b9cff'];

const swatchColor = (id: string): string => SWATCH_COLORS[id.charCodeAt(0) % SWATCH_COLORS.length];

const AccountChip = ({ account, onPress }: AccountChipProps) => {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Account: ${account?.label ?? 'switch'}`}
      style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
    >
      {account && <View style={[styles.swatch, { backgroundColor: swatchColor(account.id) }]} />}
      <Text style={styles.chipLabel} numberOfLines={1}>{account?.label ?? 'Account'}</Text>
    </Pressable>
  );
};

export default AccountChip;
