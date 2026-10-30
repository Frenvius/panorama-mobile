import type { PromptAnswer } from '~/domain/interfaces/chat.interface';

import React from 'react';

export type AnswerHandler = (answer: PromptAnswer) => Promise<void>;

export const usePromptAnswer = (onAnswer: AnswerHandler) => {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const submit = React.useCallback(
    (answer: PromptAnswer) => {
      setBusy(true);
      setError(null);
      onAnswer(answer).catch((e: unknown) => {
        setBusy(false);
        setError(e instanceof Error ? e.message : String(e));
      });
    },
    [onAnswer]
  );

  return { busy, error, submit };
};
