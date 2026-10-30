import type { AnswerHandler } from '~/usecase/hooks/usePromptAnswer';
import type { AgentPrompt } from '~/domain/interfaces/chat.interface';

import React from 'react';

import PlanCard from '~/components/Chat/PlanCard';
import QuestionCard from '~/components/Chat/QuestionCard';
import PermissionCard from '~/components/Chat/PermissionCard';

interface PromptCardProps {
  prompt: AgentPrompt;
  onAnswer: AnswerHandler;
  onOpenTerminal: () => void;
}

const PromptCard = ({ prompt, onAnswer, onOpenTerminal }: PromptCardProps) => {
  if (prompt.kind === 'question') return <QuestionCard prompt={prompt} onAnswer={onAnswer} onOpenTerminal={onOpenTerminal} />;
  if (prompt.kind === 'plan') return <PlanCard prompt={prompt} onAnswer={onAnswer} onOpenTerminal={onOpenTerminal} />;
  return <PermissionCard prompt={prompt} onAnswer={onAnswer} onOpenTerminal={onOpenTerminal} />;
};

export default PromptCard;
