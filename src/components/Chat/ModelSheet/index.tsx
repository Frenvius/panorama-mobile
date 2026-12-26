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
  const [browsed, setBrowsed] = React.useState<string | null>(null);
  const { load, error, options, effort, efforts, select } = useModelOptions(client, tileId);

  React.useEffect(() => {
    if (!visible) return;
    setShowOlder(false);
    setBrowsed(null);
    void load();
  }, [visible, load]);

  const providers = options?.providers ?? [];
  const provider = browsed ?? options?.provider ?? '';
  const isCurrent = provider === options?.provider;
  const entry = providers.find((item) => item.provider === provider);
  const models = entry?.models ?? [];
  const model = isCurrent ? options?.model : null;
  const isShown = (item: ModelOption) => showOlder || item.section !== 'more' || item.id === model;
  const shown = models.filter(isShown);
  const hasOlder = shown.length < models.length;
  const revealOlder = () => setShowOlder(true);
  const browse = (id: string) => {
    setBrowsed(id);
    setShowOlder(false);
  };

  return (
    <BottomSheet visible={visible} title="Model" onClose={onClose}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.hint}>
          {isCurrent || !entry ? 'Changes apply from your next message.' : `Pick a model to continue this conversation with ${entry.label}.`}
        </Text>
        {error && <Text style={styles.error}>{error}</Text>}
        {!options && !error && <ActivityIndicator color={COLORS.dim} />}
        {providers.length > 1 && (
          <View style={styles.section}>
            <SectionLabel label="Provider" />
            <View style={styles.chips}>
              {providers.map((item) => (
                <Chip key={item.provider} label={item.label} selected={item.provider === provider} onPress={() => browse(item.provider)} />
              ))}
            </View>
          </View>
        )}
        {isCurrent && efforts.length > 0 && (
          <View style={styles.section}>
            <SectionLabel label="Effort" />
            <View style={styles.chips}>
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
              {shown.map((item, index) => (
                <ListRow
                  key={item.id}
                  last={!hasOlder && index === shown.length - 1}
                  onPress={() => void select({ provider, model: item.id })}
                >
                  <View style={styles.modelLabel}>
                    <ListRowLabel>{item.label}</ListRowLabel>
                  </View>
                  {item.id === model && <Feather name="check" size={18} color={COLORS.accent} accessibilityLabel="Selected" />}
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
