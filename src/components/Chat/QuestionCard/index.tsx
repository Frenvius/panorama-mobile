import type { AnswerHandler } from '~/usecase/hooks/usePromptAnswer';
import type { QuestionDraft } from '~/usecase/converter/prompt.converter';
import type { QuestionPrompt, PromptQuestion } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { View, Text, Pressable } from 'react-native';

import cardStyles from '~/styles/card.styles';
import { agentLabel } from '~/usecase/util/constants';
import { usePromptAnswer } from '~/usecase/hooks/usePromptAnswer';
import QuestionField from '~/components/Chat/QuestionCard/QuestionField';
import { typeOther, emptyDraft, pickOption, collectAnswers } from '~/usecase/converter/prompt.converter';

interface QuestionCardProps {
  prompt: QuestionPrompt;
  agent?: string | null;
  onAnswer: AnswerHandler;
  onOpenTerminal?: () => void;
}

const QuestionCard = ({ prompt, agent, onAnswer, onOpenTerminal }: QuestionCardProps) => {
  const { busy, error, submit } = usePromptAnswer(onAnswer);
  const [drafts, setDrafts] = React.useState<Record<string, QuestionDraft>>({});
  const answers = collectAnswers(prompt.questions, drafts);
  const ready = answers !== null && !busy;

  const update = (question: PromptQuestion, change: (draft: QuestionDraft) => QuestionDraft) =>
    setDrafts((prev) => ({ ...prev, [question.question]: change(prev[question.question] ?? emptyDraft) }));

  const send = () => {
    if (answers) submit({ answers });
  };

  return (
    <View style={cardStyles.card}>
      <Text style={cardStyles.title}>{agentLabel(agent)} has a question</Text>
      {prompt.questions.map((question) => {
        const draft = drafts[question.question] ?? emptyDraft;
        return (
          <QuestionField
            key={question.question}
            question={question}
            other={draft.other}
            picked={draft.picked}
            onPick={(label) => update(question, (d) => pickOption(question, d, label))}
            onOther={(text) => update(question, (d) => typeOther(question, d, text))}
          />
        );
      })}
      <View style={cardStyles.actions}>
        <Pressable onPress={send} disabled={!ready} style={[cardStyles.button, cardStyles.primary, !ready && cardStyles.disabled]}>
          <Text style={cardStyles.primaryLabel}>Send answer</Text>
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

export default QuestionCard;
