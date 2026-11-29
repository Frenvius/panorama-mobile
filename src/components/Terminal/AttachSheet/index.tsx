import type { IconName } from '~/components/commons/IconButton';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, View, Modal, Animated, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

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
}

const HIDDEN_OFFSET = 400;
const EXIT_MS = 180;

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const AttachSheet = ({ visible, model, effort, onClose, onFiles, onCamera, onPhotos }: AttachSheetProps) => {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = React.useState(visible);
  const progress = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (!visible) return;
    setMounted(true);
    Animated.spring(progress, { toValue: 1, speed: 16, bounciness: 4, useNativeDriver: true }).start();
  }, [visible, progress]);

  const dismiss = (after?: () => void) => {
    Animated.timing(progress, { toValue: 0, duration: EXIT_MS, useNativeDriver: true }).start(() => {
      setMounted(false);
      onClose();
      after?.();
    });
  };

  const close = () => dismiss();
  const pickCamera = () => dismiss(onCamera);
  const pickPhotos = () => dismiss(onPhotos);
  const pickFiles = () => dismiss(onFiles);

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [HIDDEN_OFFSET, 0] });
  const tiles: { icon: IconName; label: string; onPress: () => void }[] = [
    { icon: 'camera', label: 'Camera', onPress: pickCamera },
    { icon: 'image', label: 'Photos', onPress: pickPhotos },
    { icon: 'file-plus', label: 'Files', onPress: pickFiles }
  ];

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, { opacity: progress }]}>
          <Pressable style={styles.fill} onPress={close} accessibilityLabel="Close" />
        </Animated.View>
        <Animated.View style={[styles.sheet, { paddingBottom: insets.bottom + 16, transform: [{ translateY }] }]}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <ScalePress label="Close" onPress={close} style={styles.closeButton}>
              <Feather name="x" size={20} color={COLORS.text} />
            </ScalePress>
            <Text style={styles.title}>Add context</Text>
            <View style={styles.closeSpacer} />
          </View>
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
          {model && (
            <View style={styles.modelRow}>
              <View style={styles.modelIcon}>
                <Feather name="cpu" size={18} color={COLORS.text} />
              </View>
              <View style={styles.modelText}>
                <Text style={styles.modelName}>{model}</Text>
                {effort && <Text style={styles.modelEffort}>{`${capitalize(effort)} effort`}</Text>}
              </View>
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
};

export default AttachSheet;
