import type { AnswerHandler } from '~/usecase/hooks/usePromptAnswer';
import type { PlanMode, PlanPrompt } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';

import cardStyles from '~/styles/card.styles';
import { COLORS, agentLabel } from '~/usecase/util/constants';
import { usePromptAnswer } from '~/usecase/hooks/usePromptAnswer';

import styles from './styles';

interface PlanCardProps {
  prompt: PlanPrompt;
  agent?: string | null;
  onAnswer: AnswerHandler;
  onOpenTerminal?: () => void;
}

const APPROVALS: { mode: PlanMode; label: string }[] = [
  { mode: 'auto', label: 'Approve, auto mode' },
  { mode: 'acceptEdits', label: 'Approve, accept edits' },
  { mode: 'default', label: 'Approve, ask for edits' }
];

const COLLAPSED_LINES = 12;

const PlanCard = ({ prompt, agent, onAnswer, onOpenTerminal }: PlanCardProps) => {
  const { busy, error, submit } = usePromptAnswer(onAnswer);
  const [expanded, setExpanded] = React.useState(false);
  const [feedback, setFeedback] = React.useState('');
  const canRevise = feedback.trim().length > 0 && !busy;

  const toggleExpanded = () => setExpanded((current) => !current);
  const revise = () => submit({ action: 'revise', feedback });

  return (
    <View style={cardStyles.card}>
      <Text style={cardStyles.title}>{agentLabel(agent)} has a plan ready</Text>
      <Pressable onPress={toggleExpanded} style={styles.plan}>
        <Text selectable numberOfLines={expanded ? undefined : COLLAPSED_LINES} style={cardStyles.mono}>
          {prompt.plan}
        </Text>
        <Text style={styles.toggle}>{expanded ? 'Show less' : 'Show full plan'}</Text>
      </Pressable>
      {APPROVALS.map(({ mode, label }, index) => (
        <Pressable
          key={mode}
          disabled={busy}
          onPress={() => submit({ action: 'approve', mode })}
          style={[cardStyles.button, index === 0 && cardStyles.primary, busy && cardStyles.disabled]}
        >
          <Text style={index === 0 ? cardStyles.primaryLabel : cardStyles.label}>{label}</Text>
        </Pressable>
      ))}
      <TextInput
        multiline
        value={feedback}
        onChangeText={setFeedback}
        style={cardStyles.input}
        placeholder={`Tell ${agentLabel(agent)} what to change`}
        placeholderTextColor={COLORS.dim}
      />
      <View style={cardStyles.actions}>
        <Pressable onPress={revise} disabled={!canRevise} style={[cardStyles.button, !canRevise && cardStyles.disabled]}>
          <Text style={cardStyles.label}>Keep planning</Text>
        </Pressable>
        {onOpenTerminal && (
          <Pressable onPress={onOpenTerminal} style={cardStyles.button}>
            <Text style={cardStyles.label}>Terminal</Text>
          </Pressable>
        )}
      </View>
      {error && <Text style={cardStyles.error}>{error}</Text>}
    </View>
  );
};

export default PlanCard;
