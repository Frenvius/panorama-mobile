import type { DraftSync } from '~/usecase/util/draftSync';
import type { SharedDraft, PanoramaClient } from '~/adapter/transport/panorama.client';

import React from 'react';

import { createDraftSync } from '~/usecase/util/draftSync';
import { getDraft, patchDraft } from '~/usecase/store/drafts';
import { ConnectionStatus } from '~/domain/enums/connection.enum';

export interface DraftLink {
  tileId: string;
  client: PanoramaClient;
}

export const useDraft = (key?: string, link?: DraftLink | null) => {
  const [text, setText] = React.useState(() => (key ? getDraft(key).text : ''));
  const syncRef = React.useRef<DraftSync | null>(null);

  React.useEffect(() => {
    if (!key || !link) return;
    const { client, tileId } = link;
    const stored = getDraft(key);
    const sync = createDraftSync(
      {
        apply: setText,
        onChange: (version) => patchDraft(key, version),
        load: () => client.request<SharedDraft>('chat.draft', { tileId }),
        save: (value) => client.request<{ at: number }>('chat.setDraft', { tileId, text: value })
      },
      { text: stored.text, at: stored.at ?? 0 }
    );
    syncRef.current = sync;
    const unwatch = client.watchDraft(tileId, sync.receive);
    sync.pull();
    return () => {
      unwatch();
      syncRef.current = null;
      sync.edit(getDraft(key).text);
      sync.close(client.getStatus() === ConnectionStatus.Ready);
    };
  }, [key, link]);

  const update = React.useCallback((value: string) => {
    setText(value);
    if (syncRef.current) syncRef.current.edit(value);
    else if (key) patchDraft(key, { text: value });
  }, [key]);

  return [text, update] as const;
};
