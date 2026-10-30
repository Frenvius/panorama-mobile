import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { COLORS } from '~/usecase/util/constants';
import { HostsProvider } from '~/usecase/context/HostsContext';

const SCREEN_OPTIONS = {
  headerTintColor: COLORS.strong,
  headerStyle: { backgroundColor: COLORS.surface },
  contentStyle: { backgroundColor: COLORS.window }
};

const RootLayout = () => (
  <HostsProvider>
    <StatusBar style="light" />
    <Stack screenOptions={SCREEN_OPTIONS} />
  </HostsProvider>
);

export default RootLayout;
