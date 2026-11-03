import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { COLORS } from '~/usecase/util/constants';
import { HostsProvider } from '~/usecase/context/HostsContext';

const SCREEN_OPTIONS = {
  headerShadowVisible: false,
  headerTintColor: COLORS.strong,
  headerTitleAlign: 'center' as const,
  headerStyle: { backgroundColor: COLORS.window },
  contentStyle: { backgroundColor: COLORS.window },
  headerTitleStyle: { fontSize: 17, fontWeight: '500' as const }
};

const RootLayout = () => (
  <HostsProvider>
    <StatusBar style="light" />
    <Stack screenOptions={SCREEN_OPTIONS} />
  </HostsProvider>
);

export default RootLayout;
