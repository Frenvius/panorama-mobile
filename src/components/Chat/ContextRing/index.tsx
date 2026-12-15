import type { ChatContext } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { COLORS, FONTS } from '~/usecase/util/constants';
import { contextPercent } from '~/usecase/converter/usage.converter';

interface ContextRingProps {
  context: ChatContext;
  onPress: () => void;
}

const SIZE = 34;
const STROKE = 4;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const ContextRing = ({ context, onPress }: ContextRingProps) => {
  const percent = contextPercent(context);
  if (percent === null) return null;

  const filled = (percent / 100) * CIRCUMFERENCE;
  const dashArray = `${filled} ${CIRCUMFERENCE}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={`Context ${Math.round(percent)}% used`}
      hitSlop={{ top: 5, bottom: 5, left: 5, right: 5 }}
    >
      <View style={{ width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={SIZE} height={SIZE} style={{ position: 'absolute' }}>
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={COLORS.border}
            strokeWidth={STROKE}
            fill="none"
          />
          <Circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={COLORS.accent}
            strokeWidth={STROKE}
            fill="none"
            strokeDasharray={dashArray}
            strokeDashoffset={0}
            strokeLinecap="round"
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        </Svg>
        <Text style={{ color: COLORS.strong, fontFamily: FONTS.mono, fontSize: 10 }}>
          {Math.round(percent)}
        </Text>
      </View>
    </Pressable>
  );
};

export default ContextRing;
