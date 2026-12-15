import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk';
import { JetBrainsMono_400Regular, JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';

import { COLORS } from '~/usecase/util/constants';
import { HostsProvider } from '~/usecase/context/HostsContext';
import { PrefsProvider } from '~/usecase/context/PrefsContext';
import { AllTilesProvider } from '~/usecase/context/AllTilesContext';

const SCREEN_OPTIONS = {
  headerShown: false,
  contentStyle: { backgroundColor: COLORS.window }
};

const RootLayout = () => {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    SpaceGrotesk_500Medium,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <PrefsProvider>
      <HostsProvider>
        <AllTilesProvider>
          <StatusBar style="light" />
          <Stack screenOptions={SCREEN_OPTIONS} />
        </AllTilesProvider>
      </HostsProvider>
    </PrefsProvider>
  );
};

export default RootLayout;
