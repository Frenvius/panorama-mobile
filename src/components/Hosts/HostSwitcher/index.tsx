import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';

import BottomSheet from '~/components/commons/BottomSheet';
import { COLORS, FONTS } from '~/usecase/util/constants';
import { useHosts } from '~/usecase/context/HostsContext';
import { useAllTiles } from '~/usecase/context/AllTilesContext';
import { useActiveHost } from '~/usecase/hooks/useActiveHost';
import { ConnectionStatus } from '~/domain/enums/connection.enum';

interface HostSwitcherProps {
  visible: boolean;
  onClose: () => void;
}

const HostSwitcher = ({ visible, onClose }: HostSwitcherProps) => {
  const { hosts } = useHosts();
  const { hostId, setActiveHost } = useActiveHost();
  const { byHost } = useAllTiles();

  const handleSelect = (id: string) => {
    setActiveHost(id);
    onClose();
  };

  return (
    <BottomSheet visible={visible} title="Switch host" onClose={onClose}>
      {hosts.map((host) => {
        const data = byHost[host.id];
        const connected = data?.status === ConnectionStatus.Ready;
        const active = host.id === hostId;
        const handlePress = () => handleSelect(host.id);
        return (
          <Pressable
            key={host.id}
            onPress={handlePress}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 }}
          >
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: connected ? COLORS.ok : COLORS.faint }} />
            <Text style={{ color: active ? COLORS.strong : COLORS.text, fontFamily: FONTS.uiMedium, fontSize: 15, flex: 1 }}>
              {host.displayName || host.name}
            </Text>
            {active && <Feather name="check" size={16} color={COLORS.accent} />}
          </Pressable>
        );
      })}
    </BottomSheet>
  );
};

export default HostSwitcher;
