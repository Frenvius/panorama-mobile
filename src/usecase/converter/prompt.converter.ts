import type { PromptQuestion } from '~/domain/interfaces/chat.interface';

export type QuestionDraft = { picked: string[]; other: string };

export const emptyDraft: QuestionDraft = { picked: [], other: '' };

export const pickOption = (question: PromptQuestion, draft: QuestionDraft, label: string): QuestionDraft => {
  if (!question.multiSelect) return { picked: [label], other: '' };
  const picked = draft.picked.includes(label) ? draft.picked.filter((l) => l !== label) : [...draft.picked, label];
  return { ...draft, picked };
};

export const typeOther = (question: PromptQuestion, draft: QuestionDraft, other: string): QuestionDraft =>
  question.multiSelect ? { ...draft, other } : { picked: [], other };

export const replyOf = (draft: QuestionDraft): string => [...draft.picked, draft.other.trim()].filter(Boolean).join(', ');

export const collectAnswers = (questions: PromptQuestion[], drafts: Record<string, QuestionDraft>): Record<string, string> | null => {
  const answers: Record<string, string> = {};
  for (const q of questions) {
    const reply = replyOf(drafts[q.question] ?? emptyDraft);
    if (!reply) return null;
    answers[q.question] = reply;
  }
  return answers;
};
