import type { RunKind, RunStatus } from '~/domain/interfaces/run.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import { isRunning, runFailed, runSummary } from '~/usecase/converter/run.converter';

import styles from './styles';

interface RunSectionProps {
  kind: RunKind;
  status: RunStatus;
  commands: string[];
  onStart: (cmd: string, kind: RunKind) => void;
  onStop: (kind: RunKind) => void;
  onLogs: (kind: RunKind) => void;
}

const TITLE: Record<RunKind, string> = { run: 'Run', build: 'Build' };

const statusColor = (status: RunStatus): string => {
  if (isRunning(status)) return COLORS.ok;
  return runFailed(status) ? COLORS.error : COLORS.dim;
};

const RunSection = ({ kind, status, commands, onStart, onStop, onLogs }: RunSectionProps) => {
  const running = isRunning(status);
  const hasLogs = Boolean(status.sessionId);

  return (
    <View style={styles.section}>
      <Text style={styles.title}>{TITLE[kind]}</Text>
      <View style={styles.card}>
        <View style={styles.statusRow}>
          <View style={[styles.dot, { backgroundColor: statusColor(status) }]} />
          <Text style={styles.summary} numberOfLines={2}>
            {runSummary(status)}
          </Text>
        </View>
        {status.lastLine ? (
          <Text style={styles.lastLine} numberOfLines={2}>
            {status.lastLine}
          </Text>
        ) : null}
        {(running || hasLogs) && (
          <View style={styles.actions}>
            {hasLogs && (
              <Pressable onPress={() => onLogs(kind)} style={styles.action} hitSlop={8}>
                <Text style={styles.actionLabel}>Logs</Text>
              </Pressable>
            )}
            {running && (
              <Pressable onPress={() => onStop(kind)} style={styles.action} hitSlop={8}>
                <Text style={styles.stopLabel}>Stop</Text>
              </Pressable>
            )}
          </View>
        )}
      </View>
      {commands.map((cmd) => (
        <Pressable
          key={cmd}
          disabled={running}
          onPress={() => onStart(cmd, kind)}
          style={({ pressed }) => [styles.command, pressed && styles.pressed, running && styles.disabled]}
        >
          <Text style={styles.play}>▶</Text>
          <Text style={styles.commandLabel} numberOfLines={1}>
            {cmd}
          </Text>
        </Pressable>
      ))}
      {commands.length === 0 && <Text style={styles.empty}>No {TITLE[kind].toLowerCase()} commands found.</Text>}
    </View>
  );
};

export default RunSection;
