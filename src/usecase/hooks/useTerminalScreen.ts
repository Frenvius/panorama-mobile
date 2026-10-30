import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { TermView, TerminalScreen } from '~/domain/interfaces/frame.interface';

import React from 'react';

import { decodeFrame } from '~/adapter/codec/frame.codec';
import { applyTextPatch } from '~/usecase/converter/frame.converter';

export const useTerminalScreen = (client: PanoramaClient | null, tileId: string, view: TermView) => {
  const [screen, setScreen] = React.useState<TerminalScreen | null>(null);

  React.useEffect(() => {
    if (!client) return;
    return client.watchTerm(tileId, view, {
      onFrame: (bytes) => {
        const frame = decodeFrame(bytes);
        if (frame) setScreen({ kind: 'grid', frame });
      },
      onText: (patch) =>
        setScreen((prev) => {
          const text = prev?.kind === 'text' ? prev : { lines: [], base: 0 };
          return {
            kind: 'text',
            lines: applyTextPatch(text.lines, patch),
            base: text.base + patch.drop,
            cursor: patch.cursor ?? null
          };
        })
    });
  }, [client, tileId, view]);

  return screen;
};
