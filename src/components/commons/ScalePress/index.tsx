import type { StyleProp, ViewStyle } from 'react-native';

import React from 'react';
import { Animated, Pressable } from 'react-native';

interface ScalePressProps {
  label: string;
  disabled?: boolean;
  onPress?: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const PRESSED_SCALE = 0.9;

const ScalePress = ({ label, disabled, onPress, children, style }: ScalePressProps) => {
  const scale = React.useRef(new Animated.Value(1)).current;

  const springTo = (toValue: number) => Animated.spring(scale, { toValue, speed: 40, bounciness: 8, useNativeDriver: true }).start();
  const pressIn = () => springTo(PRESSED_SCALE);
  const pressOut = () => springTo(1);

  return (
    <Pressable
      onPress={onPress}
      onPressIn={pressIn}
      disabled={disabled}
      onPressOut={pressOut}
      accessibilityLabel={label}
      accessibilityRole="button"
    >
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
};

export default ScalePress;
