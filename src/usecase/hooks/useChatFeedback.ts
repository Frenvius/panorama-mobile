import type { AgentStatus } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { Vibration } from 'react-native';

const TICK_MS = 15;
const TICK_GAP_MS = 2000;
const DONE_PATTERN = [0, 30, 90, 30];
const WAITING_PATTERN = [0, 60, 120, 60, 120, 60];

interface ChatFeedbackInput {
  lastEntryId?: string;
  busy: boolean;
  status: AgentStatus | null;
  following: boolean;
}

export const useChatFeedback = ({ lastEntryId, busy, status, following }: ChatFeedbackInput): boolean => {
  const [unseen, setUnseen] = React.useState(false);
  const previous = React.useRef({ lastEntryId, busy, status });
  const lastTickAt = React.useRef(0);

  React.useEffect(() => {
    if (following) setUnseen(false);
  }, [following]);

  React.useEffect(() => {
    const before = previous.current;
    previous.current = { lastEntryId, busy, status };
    if (following) return;
    if (status === 'waiting' && before.status !== 'waiting') {
      Vibration.vibrate(WAITING_PATTERN);
      return;
    }
    if (before.busy && !busy) {
      setUnseen(true);
      Vibration.vibrate(DONE_PATTERN);
      return;
    }
    if (lastEntryId === before.lastEntryId) return;
    setUnseen(true);
    const now = Date.now();
    if (now - lastTickAt.current < TICK_GAP_MS) return;
    lastTickAt.current = now;
    Vibration.vibrate(TICK_MS);
  }, [lastEntryId, busy, status, following]);

  return unseen;
};
