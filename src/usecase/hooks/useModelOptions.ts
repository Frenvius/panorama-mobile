import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { ModelOptions, ModelSelection } from '~/domain/interfaces/model.interface';

import React from 'react';

export const useModelOptions = (client: PanoramaClient | null, tileId: string) => {
  const [options, setOptions] = React.useState<ModelOptions | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [saving, setSaving] = React.useState(false);

  const load = React.useCallback(async () => {
    if (!client) return;
    try {
      setOptions(await client.request<ModelOptions>('agent.models', { tileId }));
      setError(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }, [client, tileId]);

  const select = async (selection: ModelSelection) => {
    if (!client || !options || saving) return;
    const previous = options;
    setSaving(true);
    setOptions({ ...previous, ...selection });
    try {
      await client.request('agent.select', { tileId, ...selection });
      setError(null);
    } catch (e: unknown) {
      setOptions(previous);
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const models = options?.providers.find((entry) => entry.provider === options.provider)?.models ?? [];
  const current = models.find((entry) => entry.id === options?.model) ?? null;
  const efforts = current?.efforts ?? [];
  const supported = options?.effort && efforts.includes(options.effort);
  const effort = supported ? options.effort : (current?.defaultEffort ?? null);

  return { load, error, select, effort, efforts, options };
};
