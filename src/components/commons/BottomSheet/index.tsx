import React from 'react';
import { Modal, View, Text, Pressable, Animated, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKeyboardInset } from '~/usecase/hooks/useKeyboardInset';

import styles from './styles';

interface BottomSheetProps {
  visible: boolean;
  title?: string;
  onClose: () => void;
  onHidden?: () => void;
  children: React.ReactNode;
}

const EXIT_MS = 180;
const DISMISS_SETTLE_MS = 150;
const KEYBOARD_GAP = 16;

const BottomSheet = ({ visible, title, onClose, onHidden, children }: BottomSheetProps) => {
  const insets = useSafeAreaInsets();
  const keyboardInset = useKeyboardInset();
  const { height: windowHeight } = useWindowDimensions();
  const mountedRef = React.useRef(false);
  const hiddenRef = React.useRef(false);
  const [mounted, setMounted] = React.useState(false);
  const translateY = React.useRef(new Animated.Value(300)).current;

  React.useEffect(() => {
    if (visible) {
      mountedRef.current = true;
      setMounted(true);
      Animated.spring(translateY, { toValue: 0, useNativeDriver: false, damping: 20, stiffness: 180 }).start();
    } else if (mountedRef.current) {
      Animated.timing(translateY, { toValue: 300, duration: EXIT_MS, useNativeDriver: false }).start(() => {
        mountedRef.current = false;
        hiddenRef.current = true;
        setMounted(false);
      });
    }
  }, [visible, translateY]);

  React.useEffect(() => {
    if (mounted || !hiddenRef.current) return;
    hiddenRef.current = false;
    const timer = setTimeout(() => onHidden?.(), DISMISS_SETTLE_MS);
    return () => clearTimeout(timer);
  }, [mounted, onHidden]);

  const keyboardLayout = {
    bottom: keyboardInset,
    paddingBottom: KEYBOARD_GAP,
    maxHeight: windowHeight - keyboardInset - insets.top - KEYBOARD_GAP
  };

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.overlay} onPress={onClose} />
      <Animated.View style={[styles.sheet, keyboardInset > 0 ? keyboardLayout : { paddingBottom: insets.bottom + 16 }, { transform: [{ translateY }] }]}>
        <View style={styles.handle} />
        {title ? <Text style={styles.title}>{title}</Text> : null}
        {children}
      </Animated.View>
    </Modal>
  );
};

export default BottomSheet;
