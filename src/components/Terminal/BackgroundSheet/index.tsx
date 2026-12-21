import type { BackgroundItem } from '~/domain/interfaces/tile.interface';

import React from 'react';
import { ScrollView, Text } from 'react-native';

import BottomSheet from '~/components/commons/BottomSheet';
import BackgroundWorkList from '~/components/Tiles/BackgroundWorkList';

import styles from './styles';

interface BackgroundSheetProps {
  visible: boolean;
  items: BackgroundItem[];
  onClose: () => void;
}

const BackgroundSheet = ({ visible, items, onClose }: BackgroundSheetProps) => (
  <BottomSheet visible={visible} title="Running in background" onClose={onClose}>
    <ScrollView contentContainerStyle={styles.content}>
      {items.length > 0 ? (
        <BackgroundWorkList items={items} variant="full" />
      ) : (
        <Text style={styles.empty}>Nothing running in the background.</Text>
      )}
    </ScrollView>
  </BottomSheet>
);

export default BackgroundSheet;
