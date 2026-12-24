import React from 'react';
import { View, Animated } from 'react-native';

import { useImageZoom } from '~/usecase/hooks/useImageZoom';

import styles from './styles';

interface ZoomableImageProps {
  uri: string;
}

const ZoomableImage = ({ uri }: ZoomableImageProps) => {
  const { panHandlers, imageTransform, onLayout, onLoad } = useImageZoom();

  return (
    <View style={styles.viewport} onLayout={onLayout} {...panHandlers}>
      <Animated.Image source={{ uri }} onLoad={onLoad} resizeMode="contain" style={[styles.image, { transform: imageTransform }]} />
    </View>
  );
};

export default ZoomableImage;
