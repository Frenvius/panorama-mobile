import type { OpenMessageMenu } from '~/usecase/hooks/useMessageMenu';

import React from 'react';
import { Feather } from '@expo/vector-icons';
import { Text, View, Pressable, BackHandler } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import { menuTop } from '~/usecase/util/menuPlacement';
import { useCopyText } from '~/usecase/hooks/useCopyText';

import styles, { MENU_HEIGHT } from './styles';

interface MessageMenuProps {
  menu: OpenMessageMenu;
  onClose: () => void;
  onRewind?: () => void;
}

const MessageMenu = ({ menu, onClose, onRewind }: MessageMenuProps) => {
  const { copied, copy } = useCopyText(onClose);
  const top = menuTop({ message: menu.frame, container: menu.container, menuHeight: MENU_HEIGHT });

  React.useEffect(() => {
    const closeOnBack = () => {
      onClose();
      return true;
    };
    const subscription = BackHandler.addEventListener('hardwareBackPress', closeOnBack);
    return () => subscription.remove();
  }, [onClose]);

  return (
    <View style={[styles.menu, { top }]} accessibilityRole="menu">
      <Pressable
        accessibilityRole="menuitem"
        onPress={() => void copy(menu.message.text)}
        style={({ pressed }) => [styles.item, pressed && styles.pressed]}
      >
        <Feather name={copied ? 'check' : 'copy'} size={16} color={copied ? COLORS.ok : COLORS.strong} />
        <Text accessibilityLiveRegion="polite" style={styles.label}>{copied ? 'Copied' : 'Copy'}</Text>
      </Pressable>
      {onRewind && (
        <Pressable
          onPress={onRewind}
          accessibilityRole="menuitem"
          accessibilityLabel="Rewind to this message"
          style={({ pressed }) => [styles.item, styles.divided, pressed && styles.pressed]}
        >
          <Feather name="rotate-ccw" size={16} color={COLORS.strong} />
          <Text style={styles.label}>Rewind</Text>
        </Pressable>
      )}
    </View>
  );
};

export default MessageMenu;
