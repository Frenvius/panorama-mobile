import type { ToolPrompt } from '~/domain/interfaces/chat.interface';
import type { AnswerHandler } from '~/usecase/hooks/usePromptAnswer';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import { usePromptAnswer } from '~/usecase/hooks/usePromptAnswer';

import styles from './styles';

interface PermissionCardProps {
  prompt: ToolPrompt;
  onAnswer: AnswerHandler;
  onOpenTerminal: () => void;
}

const PermissionCard = ({ prompt, onAnswer, onOpenTerminal }: PermissionCardProps) => {
  const { busy, error, submit } = usePromptAnswer(onAnswer);

  const allow = () => submit({ action: 'allow' });
  const always = () => submit({ action: 'always' });
  const deny = () => submit({ action: 'deny' });

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Claude wants to use {prompt.tool}</Text>
      {prompt.summary.length > 0 && (
        <Text selectable style={styles.summary}>
          {prompt.summary}
        </Text>
      )}
      <View style={styles.actions}>
        <Pressable onPress={allow} disabled={busy} style={[styles.button, styles.allow, busy && styles.disabled]}>
          <Text style={styles.allowLabel}>Allow</Text>
        </Pressable>
        <Pressable onPress={deny} disabled={busy} style={[styles.button, busy && styles.disabled]}>
          <Text style={styles.label}>Deny</Text>
        </Pressable>
        <Pressable onPress={onOpenTerminal} style={styles.button}>
          <Text style={styles.label}>Terminal</Text>
        </Pressable>
      </View>
      {prompt.always && (
        <Pressable onPress={always} disabled={busy} style={[styles.always, busy && styles.disabled]}>
          <Text style={styles.label}>Always allow</Text>
          <Text numberOfLines={2} style={styles.rule}>
            {prompt.always}
          </Text>
        </Pressable>
      )}
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

export default PermissionCard;
