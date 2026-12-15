import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

import { COLORS } from '~/usecase/util/constants';
import { useActiveHost } from '~/usecase/hooks/useActiveHost';

const HostRedirect = () => {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { setActiveHost } = useActiveHost();

  React.useEffect(() => {
    if (!id) return;
    setActiveHost(id);
    router.replace('/(tabs)/tiles');
  }, [id, setActiveHost, router]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.window }}>
      <ActivityIndicator color={COLORS.accent} />
    </View>
  );
};

export default HostRedirect;
