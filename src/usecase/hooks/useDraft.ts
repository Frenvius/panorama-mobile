import React from 'react';

import { getDraft, patchDraft } from '~/usecase/store/drafts';

export const useDraft = (key?: string) => {
  const [text, setText] = React.useState(() => (key ? getDraft(key).text : ''));

  const update = React.useCallback((value: string) => {
    setText(value);
    if (key) patchDraft(key, { text: value });
  }, [key]);

  return [text, update] as const;
};
