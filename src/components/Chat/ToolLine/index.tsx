import type { ToolState, ToolEntry } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import { usePrefs } from '~/usecase/context/PrefsContext';
import ImageStrip from '~/components/Chat/ImageStrip';
import SentFiles from '~/components/Chat/SentFiles';

import styles from './styles';

interface ToolLineProps {
  tool: ToolEntry;
}

const STATE_COLOR: Record<ToolState, string> = {
  ok: COLORS.ok,
  error: COLORS.error,
  running: COLORS.warn
};

const ToolLine = ({ tool }: ToolLineProps) => {
  const { prefs } = usePrefs();
  const [open, setOpen] = React.useState(false);
  const expandable = tool.output.length > 0 || tool.detail.length > tool.summary.length;
  const argument = open ? tool.detail || tool.summary : tool.summary;
  const scale = prefs.chatFontSize / 15;

  const toggle = () => setOpen((current) => !current);

  const hasAdd = typeof (tool as { add?: number }).add === 'number';
  const hasDel = typeof (tool as { del?: number }).del === 'number';
  const addCount = (tool as { add?: number }).add;
  const delCount = (tool as { del?: number }).del;

  if (tool.files.length > 0) return <SentFiles files={tool.files} summary={tool.summary} scale={scale} />;

  return (
    <Pressable onPress={toggle} disabled={!expandable} style={styles.tool}>
      <View style={styles.line}>
        <View style={[styles.dot, { backgroundColor: STATE_COLOR[tool.state] }]} />
        <Text style={[styles.name, { fontSize: 12 * scale, lineHeight: 17 * scale }]}>{tool.name}</Text>
        {argument ? (
          <Text style={[styles.arg, { fontSize: 12 * scale, lineHeight: 17 * scale }]} numberOfLines={open ? undefined : 1} ellipsizeMode="middle">
            {argument}
          </Text>
        ) : null}
        {(hasAdd || hasDel) && (
          <View style={styles.counts}>
            {hasAdd ? <Text style={[styles.add, { fontSize: 11 * scale }]}>{`+${addCount}`}</Text> : null}
            {hasDel ? <Text style={[styles.del, { fontSize: 11 * scale }]}>{`-${delCount}`}</Text> : null}
          </View>
        )}
        {expandable ? <Text style={styles.chevron}>{open ? '-' : '+'}</Text> : null}
      </View>
      {open && tool.output.length > 0 && (
        <Text selectable style={[styles.output, tool.state === 'error' && styles.outputError, { fontSize: 11 * scale, lineHeight: 15 * scale }]}>
          {tool.output}
        </Text>
      )}
      {tool.images.length > 0 && (
        <View style={styles.images}>
          <ImageStrip refs={tool.images} fromUser={false} />
        </View>
      )}
    </Pressable>
  );
};

export default React.memo(ToolLine);
