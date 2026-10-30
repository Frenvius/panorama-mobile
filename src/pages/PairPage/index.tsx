import type { BarcodeScanningResult } from 'expo-camera';
import type { PairingOffer } from '~/domain/interfaces/host.interface';
import type { PairingParams } from '~/usecase/util/pairingUtils';

import React from 'react';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Stack, useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, Text, Pressable, TextInput, ActivityIndicator } from 'react-native';

import pageStyles from '~/styles/page.styles';
import { COLORS } from '~/usecase/util/constants';
import { useHosts } from '~/usecase/context/HostsContext';
import { offerFromUri, offerFromParams } from '~/usecase/util/pairingUtils';

import styles from './styles';

const PairPage = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<PairingParams>();
  const { pair, ready } = useHosts();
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
        .then((host) => router.replace({ pathname: '/host/[id]', params: { id: host.id } }))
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
    <View style={[pageStyles.screen, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: 'Pair a computer' }} />
      {pairing ? (
        <View style={pageStyles.centered}>
          <ActivityIndicator color={COLORS.accent} />
          <Text style={pageStyles.body}>Pairing...</Text>
        </View>
      ) : (
        <View style={styles.content}>
          {permission?.granted ? (
            <CameraView
              style={styles.camera}
              onBarcodeScanned={ready ? scan : undefined}
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            />
          ) : (
            <View style={[styles.camera, pageStyles.centered]}>
              <Text style={pageStyles.body}>Scan the code from Settings, Mobile in Panorama.</Text>
              <Pressable style={pageStyles.button} onPress={allowCamera}>
                <Text style={pageStyles.buttonLabel}>Allow camera</Text>
              </Pressable>
            </View>
          )}
          {error && <Text style={pageStyles.error}>{error}</Text>}
          <Text style={styles.label}>Or paste the pairing link</Text>
          <View style={styles.linkRow}>
            <TextInput
              value={link}
              autoCorrect={false}
              style={styles.input}
              autoCapitalize="none"
              onChangeText={setLink}
              placeholderTextColor={COLORS.dim}
              placeholder="panorama-mobile://pair?..."
            />
            <Pressable style={pageStyles.button} onPress={pairFromLink}>
              <Text style={pageStyles.buttonLabel}>Pair</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
};

export default PairPage;
