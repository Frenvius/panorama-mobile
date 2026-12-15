import type { PickedAttachments } from '~/domain/interfaces/attachment.interface';

const pendingPrompts = new Map<string, PickedAttachments>();

export const setPendingPrompt = (tileId: string, attachments: PickedAttachments) => {
  pendingPrompts.set(tileId, attachments);
};

export const consumePendingPrompt = (tileId: string): PickedAttachments | undefined => {
  const attachments = pendingPrompts.get(tileId);
  pendingPrompts.delete(tileId);
  return attachments;
};
