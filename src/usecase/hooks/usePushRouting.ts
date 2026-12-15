import type { PushTarget } from '~/domain/interfaces/push.interface';

import React from 'react';
import { useRouter, usePathname, useGlobalSearchParams } from 'expo-router';

import { useHosts } from '~/usecase/context/HostsContext';
import { useActiveHost } from '~/usecase/hooks/useActiveHost';
import { hostIdFromKey } from '~/usecase/util/pairingUtils';
import { toPushTarget } from '~/usecase/converter/push.converter';
import { promptActionService } from '~/usecase/service/promptAction';
import { onPushOpen, lastPushOpen, clearPushOpen } from '~/adapter/push/push.notifications';

export const usePushRouting = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { hosts } = useHosts();
  const { setActiveHost } = useActiveHost();
  const handled = React.useRef(new Set<string>());
  const current = useGlobalSearchParams<{ host?: string; tile?: string }>();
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
    if (pathname === '/terminal' && current.host === hostId && current.tile === target.tileId) return;
    setActiveHost(hostId);
    if (router.canDismiss()) router.dismissAll();
    router.replace('/(tabs)/tiles');
    router.push({
      pathname: '/terminal',
      params: { host: hostId, tile: target.tileId, title: target.title, agent: target.agent }
    });
  }, [target, hosts, router, pathname, current.host, current.tile]);
};
