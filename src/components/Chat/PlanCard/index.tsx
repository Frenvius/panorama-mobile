import type { AnswerHandler } from '~/usecase/hooks/usePromptAnswer';
import type { PlanMode, PlanPrompt } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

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

const COLLAPSED_LINES = 12;

const PlanCard = ({ prompt, agent, onAnswer, onOpenTerminal }: PlanCardProps) => {
  const { busy, error, submit } = usePromptAnswer(onAnswer);
  const [expanded, setExpanded] = React.useState(false);
  const [feedback, setFeedback] = React.useState('');
  const canRevise = feedback.trim().length > 0 && !busy;

  const toggleExpanded = () => setExpanded((current) => !current);
  const revise = () => submit({ action: 'revise', feedback });
  const approveAuto = () => submit({ action: 'approve', mode: 'auto' as PlanMode });
  const approveEdits = () => submit({ action: 'approve', mode: 'acceptEdits' as PlanMode });
  const approveAsk = () => submit({ action: 'approve', mode: 'default' as PlanMode });

  return (
    <View style={cardStyles.card}>
      <View style={cardStyles.titleRow}>
        <Feather name="list" size={16} color={COLORS.accent} />
        <Text style={cardStyles.title}>{agentLabel(agent)} has a plan ready</Text>
      </View>
      <Pressable onPress={toggleExpanded} style={cardStyles.mono}>
        <Text selectable numberOfLines={expanded ? undefined : COLLAPSED_LINES} style={styles.planText}>
          {prompt.plan}
        </Text>
        <Text style={styles.toggle}>{expanded ? 'Show less' : 'Show full plan'}</Text>
      </Pressable>
      <Pressable onPress={approveAuto} disabled={busy} style={[cardStyles.button, cardStyles.primary, busy && cardStyles.disabled]}>
        <Text style={cardStyles.primaryLabel}>Approve, auto mode</Text>
      </Pressable>
      <View style={cardStyles.actions}>
        <Pressable onPress={approveEdits} disabled={busy} style={[cardStyles.button, busy && cardStyles.disabled]}>
          <Text style={cardStyles.label}>Accept edits</Text>
        </Pressable>
        <Pressable onPress={approveAsk} disabled={busy} style={[cardStyles.button, busy && cardStyles.disabled]}>
          <Text style={cardStyles.label}>Ask for edits</Text>
        </Pressable>
      </View>
      <View style={styles.feedbackRow}>
        <TextInput
          multiline
          value={feedback}
          onChangeText={setFeedback}
          style={[cardStyles.input, styles.feedbackInput]}
          placeholder={`Tell ${agentLabel(agent)} what to change`}
          placeholderTextColor={COLORS.dim}
        />
        <Pressable onPress={revise} disabled={!canRevise} style={[cardStyles.button, styles.keepBtn, !canRevise && cardStyles.disabled]}>
          <Text style={[cardStyles.label, styles.keepLabel]}>Keep planning</Text>
        </Pressable>
      </View>
      {onOpenTerminal && (
        <Pressable onPress={onOpenTerminal} style={cardStyles.button}>
          <Text style={cardStyles.label}>Terminal</Text>
        </Pressable>
      )}
      {error && <Text style={cardStyles.error}>{error}</Text>}
    </View>
  );
};

export default PlanCard;
