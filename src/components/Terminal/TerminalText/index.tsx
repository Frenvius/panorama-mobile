import type { ListRenderItem } from 'react-native';
import type { TextLine, TextScreen } from '~/domain/interfaces/frame.interface';

import React from 'react';
import { FlatList, PanResponder, View } from 'react-native';
import { clampFontSize, usePrefs } from '~/usecase/context/PrefsContext';

import TextRow from './TextRow';
import styles from './styles';

interface TerminalTextProps {
  screen: TextScreen;
}

interface Row {
  id: string;
  line: TextLine;
  cursorCol: number;
}

const renderRow: ListRenderItem<Row> = ({ item }) => <TextRow line={item.line} cursorCol={item.cursorCol} />;

const rowKey = (row: Row) => row.id;

const TerminalText = ({ screen }: TerminalTextProps) => {
  const { lines, base, cursor } = screen;
  const { prefs, setPrefs } = usePrefs();
  const size = React.useRef(prefs.terminalFontSize);
  size.current = prefs.terminalFontSize;
  const pinch = React.useRef({ distance: 0, size: 0, active: false });
  const responder = React.useRef(PanResponder.create({
    onMoveShouldSetPanResponderCapture: (event) => event.nativeEvent.touches.length === 2,
    onPanResponderGrant: (event) => {
      const touches = event.nativeEvent.touches;
      if (touches.length !== 2) return;
      pinch.current = { distance: Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY), size: size.current, active: true };
    },
    onPanResponderMove: (event) => {
      const touches = event.nativeEvent.touches;
      if (!pinch.current.active || touches.length !== 2 || !pinch.current.distance) return;
      const distance = Math.hypot(touches[0].pageX - touches[1].pageX, touches[0].pageY - touches[1].pageY);
      size.current = clampFontSize(pinch.current.size * distance / pinch.current.distance);
      setPrefs({ terminalFontSize: size.current }, false);
    },
    onPanResponderEnd: (event) => {
      if (pinch.current.active && event.nativeEvent.touches.length < 2) {
        pinch.current.active = false;
        setPrefs({ terminalFontSize: size.current });
      }
    },
    onPanResponderTerminate: () => {
      if (pinch.current.active) setPrefs({ terminalFontSize: size.current });
      pinch.current.active = false;
    }
  })).current;
  const newestFirst = React.useMemo(
    () =>
      lines
        .map((line, i) => ({ id: String(base + i), line, cursorCol: cursor?.[0] === i ? cursor[1] : -1 }))
        .reverse(),
    [lines, base, cursor]
  );

  return (
    <View style={styles.terminal} {...responder.panHandlers}>
    <FlatList
      inverted
      data={newestFirst}
      keyExtractor={rowKey}
      renderItem={renderRow}
      style={styles.terminal}
      scrollsChildToFocus={false}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
    />
    </View>
  );
};

export default TerminalText;
