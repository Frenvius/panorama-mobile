import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { ModelOption } from '~/domain/interfaces/model.interface';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, View, ScrollView, ActivityIndicator } from 'react-native';

import Chip from '~/components/commons/Chip';
import { COLORS } from '~/usecase/util/constants';
import BottomSheet from '~/components/commons/BottomSheet';
import SectionLabel from '~/components/commons/SectionLabel';
import { useModelOptions } from '~/usecase/hooks/useModelOptions';
import ListGroup, { ListRow, ListRowLabel } from '~/components/commons/ListGroup';

import styles from './styles';

interface ModelSheetProps {
  tileId: string;
  visible: boolean;
  onClose: () => void;
  client: PanoramaClient | null;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const ModelSheet = ({ client, tileId, visible, onClose }: ModelSheetProps) => {
  const [showOlder, setShowOlder] = React.useState(false);
  const { load, error, model, models, effort, efforts, select } = useModelOptions(client, tileId);

  React.useEffect(() => {
    if (!visible) return;
    setShowOlder(false);
    void load();
  }, [visible, load]);

  const isShown = (entry: ModelOption) => showOlder || entry.section !== 'more' || entry.id === model;
  const shown = models?.filter(isShown) ?? [];
  const hasOlder = shown.length < (models?.length ?? 0);
  const revealOlder = () => setShowOlder(true);

  return (
    <BottomSheet visible={visible} title="Model and effort" onClose={onClose}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.hint}>Changes apply from your next message.</Text>
        {error && <Text style={styles.error}>{error}</Text>}
        {!models && !error && <ActivityIndicator color={COLORS.dim} />}
        {efforts.length > 0 && (
          <View style={styles.section}>
            <SectionLabel label="Effort" />
            <View style={styles.efforts}>
              {efforts.map((level) => (
                <Chip key={level} label={capitalize(level)} selected={level === effort} onPress={() => void select({ effort: level })} />
              ))}
            </View>
          </View>
        )}
        {shown.length > 0 && (
          <View style={styles.section}>
            <SectionLabel label="Model" />
            <ListGroup>
              {shown.map((entry, index) => (
                <ListRow
                  key={entry.id}
                  last={!hasOlder && index === shown.length - 1}
                  onPress={() => void select({ model: entry.id })}
                >
                  <View style={styles.modelLabel}>
                    <ListRowLabel>{entry.label}</ListRowLabel>
                  </View>
                  {entry.id === model && <Feather name="check" size={18} color={COLORS.accent} accessibilityLabel="Selected" />}
                </ListRow>
              ))}
              {hasOlder && (
                <ListRow last onPress={revealOlder}>
                  <View style={styles.modelLabel}>
                    <Text style={styles.hint}>Older models</Text>
                  </View>
                  <Feather name="chevron-down" size={18} color={COLORS.dim} />
                </ListRow>
              )}
            </ListGroup>
          </View>
        )}
      </ScrollView>
    </BottomSheet>
  );
};

export default ModelSheet;
