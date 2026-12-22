import type { ToolGroupEntry, ToolState } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import ToolLine from '~/components/Chat/ToolLine';
import { COLORS } from '~/usecase/util/constants';
import { usePrefs } from '~/usecase/context/PrefsContext';
import { summarizeToolGroup } from '~/usecase/converter/toolGroup.converter';

import styles from './styles';

interface ToolGroupProps {
  group: ToolGroupEntry;
}

const STATE_COLOR: Record<ToolState, string> = {
  ok: COLORS.ok,
  error: COLORS.error,
  running: COLORS.warn
};

const ToolGroup = ({ group }: ToolGroupProps) => {
  const { prefs } = usePrefs();
  const [open, setOpen] = React.useState(false);
  const active = group.tools.some((tool) => tool.state === 'running');
  const failed = group.tools.filter((tool) => tool.state === 'error').length;
  const state: ToolState = active ? 'running' : failed > 0 ? 'error' : 'ok';
  const summary = summarizeToolGroup(group.tools, active);
  const scale = prefs.chatFontSize / 15;
  const textSize = { fontSize: 12 * scale, lineHeight: 17 * scale };

  const toggle = () => setOpen((current) => !current);

  return (
    <View style={styles.group}>
      <Pressable
        onPress={toggle}
        style={styles.line}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={failed > 0 ? `${summary}, ${failed} failed` : summary}
      >
        <View style={[styles.dot, { backgroundColor: STATE_COLOR[state] }]} />
        <Text style={[styles.summary, textSize]} numberOfLines={1}>
          {summary}
          {failed > 0 && <Text style={styles.failed}>{` (${failed} failed)`}</Text>}
        </Text>
        <Text style={styles.chevron}>{open ? '-' : '+'}</Text>
      </Pressable>
      {open && (
        <View style={styles.tools}>
          {group.tools.map((tool) => (
            <ToolLine key={tool.id} tool={tool} />
          ))}
        </View>
      )}
    </View>
  );
};

export default React.memo(ToolGroup);
