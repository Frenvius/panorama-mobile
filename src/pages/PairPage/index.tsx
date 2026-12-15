import type { BarcodeScanningResult } from 'expo-camera';
import type { PairingOffer } from '~/domain/interfaces/host.interface';
import type { PairingParams } from '~/usecase/util/pairingUtils';

import React from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, Text, Pressable, TextInput, ActivityIndicator, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';

import AppHeader from '~/components/commons/AppHeader';
import SheetSurface from '~/components/commons/SheetSurface';
import { COLORS } from '~/usecase/util/constants';
import { useHosts } from '~/usecase/context/HostsContext';
import { useActiveHost } from '~/usecase/hooks/useActiveHost';
import { offerFromUri, offerFromParams } from '~/usecase/util/pairingUtils';

import styles from './styles';

const STEPS = [
  'Open Panorama on your computer',
  'Go to Settings, Mobile, Show pairing code',
  'Point the camera at the code'
];

const PairPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<PairingParams>();
  const { pair, ready } = useHosts();
  const { setActiveHost } = useActiveHost();
  const [permission, requestPermission] = useCameraPermissions();
  const [pairing, setPairing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [link, setLink] = React.useState('');
  const busy = React.useRef(false);

  const startPairing = React.useCallback(
    (offer: PairingOffer | null) => {
      if (busy.current) return;
      if (!offer) {
        setError('That is not a Panorama pairing code.');
        return;
      }
      busy.current = true;
      setPairing(true);
      setError(null);
      pair(offer)
        .then((host) => {
          setActiveHost(host.id);
          router.replace('/(tabs)/tiles');
        })
        .catch((e: unknown) => {
          setError(e instanceof Error ? e.message : String(e));
          setPairing(false);
          busy.current = false;
        });
    },
    [pair, router]
  );

  const linkCode = typeof params.c === 'string' ? params.c : '';

  React.useEffect(() => {
    if (ready && linkCode) startPairing(offerFromParams(params));
  }, [ready, linkCode]);

  const scan = (result: BarcodeScanningResult) => startPairing(offerFromUri(result.data));
  const pairFromLink = () => startPairing(offerFromUri(link));
  const allowCamera = () => void requestPermission();

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title="Pair a computer" hideBack={false} />

      <SheetSurface>
        {pairing ? (
          <View style={styles.pairingCenter}>
            <ActivityIndicator color={COLORS.accent} />
            <Text style={styles.pairingText}>Pairing...</Text>
          </View>
        ) : (
          <View style={styles.sheet}>
            <View style={styles.cameraBox}>
              {permission?.granted ? (
                <CameraView
                  style={{ flex: 1, width: '100%' }}
                  onBarcodeScanned={ready ? scan : undefined}
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                />
              ) : (
                <>
                  <Text style={styles.noCameraText}>
                    Scan the code from Settings, Mobile in Panorama.
                  </Text>
                  <Pressable style={styles.allowBtn} onPress={allowCamera} accessibilityRole="button">
                    <Text style={styles.allowLabel}>Allow camera</Text>
                  </Pressable>
                </>
              )}
              <View style={styles.cornerTL} />
              <View style={styles.cornerTR} />
              <View style={styles.cornerBL} />
              <View style={styles.cornerBR} />
              <View style={[styles.scanLine, { top: 149 }]} />
            </View>

            <View style={styles.steps}>
              {STEPS.map((step, i) => (
                <View key={i} style={styles.stepItem}>
                  <View style={styles.stepNum}>
                    <Text style={styles.stepNumText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>

            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>Or paste the pairing link</Text>
              <View style={styles.dividerLine} />
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <View style={styles.linkRow}>
              <TextInput
                value={link}
                autoCorrect={false}
                style={styles.linkInput}
                autoCapitalize="none"
                onChangeText={setLink}
                placeholderTextColor={COLORS.dim}
                placeholder="panorama-mobile://pair?..."
              />
              <Pressable style={styles.pairBtn} onPress={pairFromLink} accessibilityRole="button">
                <Text style={styles.pairLabel}>Pair</Text>
              </Pressable>
            </View>
          </View>
        )}
      </SheetSurface>
    </View>
  );
};

export default PairPage;
