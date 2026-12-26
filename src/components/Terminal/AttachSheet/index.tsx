import type { IconName } from '~/components/commons/IconButton';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, View } from 'react-native';

import BottomSheet from '~/components/commons/BottomSheet';
import ScalePress from '~/components/commons/ScalePress';
import { COLORS } from '~/usecase/util/constants';

import styles from './styles';

interface AttachSheetProps {
  visible: boolean;
  model: string | null;
  effort: string | null;
  onClose: () => void;
  onFiles: () => void;
  onCamera: () => void;
  onPhotos: () => void;
  onChangeModel?: () => void;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const AttachSheet = ({ visible, model, effort, onClose, onFiles, onCamera, onPhotos, onChangeModel }: AttachSheetProps) => {
  const pendingRef = React.useRef<(() => void) | null>(null);

  const closeThen = (action: () => void) => {
    pendingRef.current = action;
    onClose();
  };

  const runPending = React.useCallback(() => {
    const action = pendingRef.current;
    pendingRef.current = null;
    action?.();
  }, []);

  const pickCamera = () => closeThen(onCamera);
  const pickPhotos = () => closeThen(onPhotos);
  const pickFiles = () => closeThen(onFiles);
  const changeModel = () => onChangeModel && closeThen(onChangeModel);

  const tiles: { icon: IconName; label: string; onPress: () => void }[] = [
    { icon: 'camera', label: 'Camera', onPress: pickCamera },
    { icon: 'image', label: 'Photos', onPress: pickPhotos },
    { icon: 'file-plus', label: 'Files', onPress: pickFiles }
  ];

  return (
    <BottomSheet visible={visible} title="Add context" onClose={onClose} onHidden={runPending}>
      <View style={styles.tiles}>
        {tiles.map((tile) => (
          <View key={tile.label} style={styles.tileSlot}>
            <ScalePress label={tile.label} onPress={tile.onPress} style={styles.tile}>
              <Feather name={tile.icon} size={28} color={COLORS.text} />
              <Text style={styles.tileLabel}>{tile.label}</Text>
            </ScalePress>
          </View>
        ))}
      </View>
      {(model || onChangeModel) && (
        <ScalePress label="Change provider, model and effort" onPress={changeModel} disabled={!onChangeModel} style={styles.modelRow}>
          <View style={styles.modelIcon}>
            <Feather name="cpu" size={18} color={COLORS.text} />
          </View>
          <View style={styles.modelText}>
            <Text style={styles.modelName}>{model ?? 'Default model'}</Text>
            {effort && <Text style={styles.modelEffort}>{`${capitalize(effort)} effort`}</Text>}
          </View>
          {onChangeModel && <Feather name="chevron-right" size={18} color={COLORS.dim} />}
        </ScalePress>
      )}
    </BottomSheet>
  );
};

export default AttachSheet;
