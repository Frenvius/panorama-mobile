import type { TermView } from '~/domain/interfaces/frame.interface';
import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { LayoutChangeEvent, NativeScrollEvent, ScrollViewInstance, NativeSyntheticEvent } from 'react-native';

import React from 'react';
import { View, ScrollView, ActivityIndicator } from 'react-native';

import pageStyles from '~/styles/page.styles';
import TerminalGrid from '~/components/Terminal/TerminalGrid';
import TerminalText from '~/components/Terminal/TerminalText';
import { COLORS } from '~/usecase/util/constants';
import { useTerminalScreen } from '~/usecase/hooks/useTerminalScreen';

import styles from './styles';

interface TerminalViewProps {
  tileId: string;
  view: TermView;
  client: PanoramaClient | null;
}

const TerminalView = ({ client, tileId, view }: TerminalViewProps) => {
  const screen = useTerminalScreen(client, tileId, view);
  const [width, setWidth] = React.useState(0);
  const scrollRef = React.useRef<ScrollViewInstance>(null);
  const pinnedToBottom = React.useRef(true);

  const followOutput = () => {
    if (pinnedToBottom.current) scrollRef.current?.scrollToEnd({ animated: false });
  };

  const trackWidth = (e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
    followOutput();
  };

  const trackScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    pinnedToBottom.current = contentOffset.y + layoutMeasurement.height >= contentSize.height - 24;
  };

  if (!screen) {
    return (
      <View style={pageStyles.centered}>
        <ActivityIndicator color={COLORS.accent} />
      </View>
    );
  }

  if (screen.kind === 'text') return <TerminalText screen={screen} />;

  return (
    <ScrollView
      ref={scrollRef}
      onLayout={trackWidth}
      style={styles.terminal}
      onScroll={trackScroll}
      scrollEventThrottle={100}
      onContentSizeChange={followOutput}
    >
      {width > 0 && <TerminalGrid frame={screen.frame} width={width} />}
    </ScrollView>
  );
};

export default TerminalView;
