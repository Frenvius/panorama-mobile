import type { PushTarget } from '~/domain/interfaces/push.interface';

import React from 'react';
import { useRouter } from 'expo-router';

import { useHosts } from '~/usecase/context/HostsContext';
import { hostIdFromKey } from '~/usecase/util/pairingUtils';
import { toPushTarget } from '~/usecase/converter/push.converter';
import { promptActionService } from '~/usecase/service/promptAction';
import { onPushOpen, lastPushOpen, clearPushOpen } from '~/adapter/push/push.notifications';

export const usePushRouting = () => {
  const router = useRouter();
  const { hosts } = useHosts();
  const handled = React.useRef(new Set<string>());
  const [target, setTarget] = React.useState<PushTarget | null>(() => toPushTarget(lastPushOpen()));

  React.useEffect(
    () =>
      onPushOpen((open) => {
        if (promptActionService.isPromptAction(open)) void promptActionService.answerFromPush(open);
        else setTarget(toPushTarget(open));
      }),
    []
  );

  React.useEffect(() => {
    if (!target || handled.current.has(target.id)) return;
    const hostId = hostIdFromKey(target.hostKey);
    if (!hosts.some((host) => host.id === hostId)) return;
    handled.current.add(target.id);
    clearPushOpen();
    router.push({
      pathname: '/terminal',
      params: { host: hostId, tile: target.tileId, title: target.title, agent: target.agent }
    });
  }, [target, hosts, router]);
};
