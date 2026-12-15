import React from 'react';
import { View, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import CircleButton from '~/components/commons/CircleButton';

import styles from './styles';

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  onBack?: () => void;
  hideBack?: boolean;
}

const AppHeader = ({ title, subtitle, left, right, onBack, hideBack }: AppHeaderProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleBack = onBack ?? (() => router.back());

  const leftSlot = left ?? (
    hideBack
      ? <View style={styles.placeholder} />
      : <CircleButton icon="chevron-left" label="Back" onPress={handleBack} />
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <View style={styles.slot}>{leftSlot}</View>
      <View style={styles.titleGroup}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      <View style={styles.slot}>
        {right ?? <View style={styles.placeholder} />}
      </View>
    </View>
  );
};

export default AppHeader;
