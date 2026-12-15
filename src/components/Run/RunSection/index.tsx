import type { RunKind, RunStatus } from '~/domain/interfaces/run.interface';

import React from 'react';
import { View, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';

import Card from '~/components/commons/Card';
import ListGroup, { ListRow } from '~/components/commons/ListGroup';
import PillButton from '~/components/commons/PillButton';
import SectionLabel from '~/components/commons/SectionLabel';
import { COLORS } from '~/usecase/util/constants';
import { isRunning, runFailed } from '~/usecase/converter/run.converter';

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

const getDotColor = (status: RunStatus): string => {
  if (isRunning(status)) return COLORS.ok;
  return runFailed(status) ? COLORS.error : COLORS.faint;
};

interface SummaryTextProps {
  status: RunStatus;
}

const SummaryText = ({ status }: SummaryTextProps) => {
  if (status.state === 'none') return <Text style={styles.summary}>Not running</Text>;
  if (status.state === 'running') {
    const prefix =
      status.phase === 'stopping' || status.phase === 'killing'
        ? 'Stopping'
        : status.ready === false
          ? 'Starting'
          : 'Running';
    return (
      <Text style={styles.summary}>
        {`${prefix} `}
        <Text style={styles.summaryMono}>{status.cmd ?? ''}</Text>
      </Text>
    );
  }
  if (status.stoppedByUser) {
    return (
      <Text style={styles.summary}>
        {'Stopped '}
        <Text style={styles.summaryMono}>{status.cmd ?? ''}</Text>
      </Text>
    );
  }
  return (
    <Text style={styles.summary}>
      <Text style={styles.summaryMono}>{status.cmd ?? ''}</Text>
      {` exited with code ${status.exitCode ?? '?'}`}
    </Text>
  );
};

const RunSection = ({ kind, status, commands, onStart, onStop, onLogs }: RunSectionProps) => {
  const running = isRunning(status);
  const failed = runFailed(status);
  const hasLogs = Boolean(status.sessionId);
  const color = getDotColor(status);
  const showRunAgain = !running && status.state === 'exited' && Boolean(status.cmd);

  const handleStop = () => onStop(kind);
  const handleLogs = () => onLogs(kind);
  const handleRunAgain = () => { if (status.cmd) onStart(status.cmd, kind); };

  return (
    <View style={styles.section}>
      <SectionLabel label={TITLE[kind]} />
      <Card style={styles.cardPad}>
        <View style={styles.statusRow}>
          {running ? (
            <View style={[styles.halo, { backgroundColor: 'rgba(63,185,80,0.18)' }]}>
              <View style={[styles.dot, { backgroundColor: color }]} />
            </View>
          ) : (
            <View style={[styles.dot, { backgroundColor: color }]} />
          )}
          <SummaryText status={status} />
        </View>
        {status.lastLine ? (
          <View style={styles.outputBox}>
            <Text style={[styles.outputText, failed && styles.outputFailed]} numberOfLines={2}>
              {status.lastLine}
            </Text>
          </View>
        ) : null}
        {(hasLogs || running || showRunAgain) ? (
          <View style={styles.pillRow}>
            {hasLogs && <PillButton label="Logs" variant="ghost" style={styles.pillFlex} onPress={handleLogs} />}
            {running && <PillButton label="Stop" variant="danger" style={styles.pillFlex} onPress={handleStop} />}
            {showRunAgain && <PillButton label="Run again" variant="ghost" style={styles.pillFlex} onPress={handleRunAgain} />}
          </View>
        ) : null}
      </Card>
      {commands.length > 0 && (
        <ListGroup>
          {commands.map((cmd, i) => (
            <ListRow key={cmd} last={i === commands.length - 1} onPress={running ? undefined : () => onStart(cmd, kind)}>
              <Feather name="play" size={16} color={running ? 'rgba(63,185,80,0.5)' : COLORS.ok} />
              <Text style={[styles.commandLabel, running && styles.disabled]} numberOfLines={1}>
                {cmd}
              </Text>
            </ListRow>
          ))}
        </ListGroup>
      )}
      {commands.length === 0 && (
        <Text style={styles.empty}>No {TITLE[kind].toLowerCase()} commands found.</Text>
      )}
    </View>
  );
};

export default RunSection;
