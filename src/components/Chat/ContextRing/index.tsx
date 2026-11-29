import type { ChatContext } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { Pressable } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { COLORS } from '~/usecase/util/constants';
import { contextPercent } from '~/usecase/converter/usage.converter';

interface ContextRingProps {
  context: ChatContext;
  onPress: () => void;
}

const SIZE = 18;
const STROKE = 2.5;
const HIT = 40;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const HIT_OFFSET = (HIT - SIZE) / 2;

const ContextRing = ({ context, onPress }: ContextRingProps) => {
  const percent = contextPercent(context);
  if (percent === null) return null;

  const dashOffset = CIRCUMFERENCE - (percent / 100) * CIRCUMFERENCE;

  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={`Context ${Math.round(percent)}% used`}
      hitSlop={{ top: HIT_OFFSET, bottom: HIT_OFFSET, left: HIT_OFFSET, right: HIT_OFFSET }}
    >
      <Svg width={SIZE} height={SIZE} style={{ transform: [{ rotate: '-90deg' }] }}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={COLORS.faint}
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
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
        />
      </Svg>
    </Pressable>
  );
};

export default ContextRing;
