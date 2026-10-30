import type { PushOpen } from '~/domain/interfaces/push.interface';
import type { PromptAnswer } from '~/domain/interfaces/chat.interface';

import { hostsService } from '~/usecase/service/hosts';
import { hostIdFromKey } from '~/usecase/util/pairingUtils';
import { requestOnce } from '~/adapter/transport/panorama.client';
import { toPushPrompt } from '~/usecase/converter/push.converter';
import { showNotice, dismissPush } from '~/adapter/push/push.notifications';

const ACTIONS: Record<string, PromptAnswer> = {
  allow: { action: 'allow' },
  deny: { action: 'deny' },
  always: { action: 'always' }
};

class Service {
  private handled = new Set<string>();

  isPromptAction(open: PushOpen): boolean {
    return open.action in ACTIONS;
  }

  async answerFromPush(open: PushOpen): Promise<void> {
    const answer = ACTIONS[open.action];
    const target = toPushPrompt(open);
    if (!answer || !target || this.handled.has(open.id)) return;
    this.handled.add(open.id);
    try {
      const host = (await hostsService.loadHosts()).find((h) => h.id === hostIdFromKey(target.hostKey));
      if (!host) throw new Error('this computer is no longer paired');
      const params = { tileId: target.tileId, promptId: target.promptId, answer };
      await requestOnce(host, await hostsService.loadIdentity(), 'agent.answer', params);
      await dismissPush(open.id);
    } catch (e) {
      await dismissPush(open.id);
      await showNotice('Answer not delivered', e instanceof Error ? e.message : String(e));
    }
  }
}

export const promptActionService = new Service();
