import type { ToolState, ToolEntry } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import { COLORS } from '~/usecase/util/constants';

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
  const [open, setOpen] = React.useState(false);
  const expandable = tool.output.length > 0 || tool.detail.length > tool.summary.length;
  const argument = open ? tool.detail || tool.summary : tool.summary;

  const toggle = () => setOpen((current) => !current);

  return (
    <Pressable onPress={toggle} disabled={!expandable} style={styles.tool}>
      <View style={styles.line}>
        <View style={[styles.dot, { backgroundColor: STATE_COLOR[tool.state] }]} />
        <Text style={styles.text} numberOfLines={open ? undefined : 2}>
          <Text style={styles.name}>{tool.name}</Text>
          {argument ? `  ${argument}` : ''}
        </Text>
        {expandable && <Text style={styles.chevron}>{open ? '-' : '+'}</Text>}
      </View>
      {open && tool.output.length > 0 && (
        <Text selectable style={[styles.output, tool.state === 'error' && styles.outputError]}>
          {tool.output}
        </Text>
      )}
    </Pressable>
  );
};

export default React.memo(ToolLine);
