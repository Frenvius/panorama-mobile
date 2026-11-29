import React from 'react';
import { Stack } from 'expo-router';
import Constants from 'expo-constants';
import { ScrollView, Text, View, Pressable } from 'react-native';
import IconButton from '~/components/commons/IconButton';
import QuickCommands from '~/components/Terminal/QuickCommands';
import { clampFontSize, DEFAULT_PREFS, usePrefs } from '~/usecase/context/PrefsContext';
import styles from './styles';

const SettingsPage = () => {
  const { prefs, setPrefs } = usePrefs();
  const stepper = (label: string, key: 'terminalFontSize' | 'chatFontSize') => (
    <View style={styles.setting}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.controls}>
        <IconButton icon="minus" label={`Decrease ${label}`} onPress={() => setPrefs({ [key]: clampFontSize(prefs[key] - 1) })} />
        <Text style={styles.value}>{prefs[key]}</Text>
        <IconButton icon="plus" label={`Increase ${label}`} onPress={() => setPrefs({ [key]: clampFontSize(prefs[key] + 1) })} />
      </View>
      <Text style={[styles.preview, { fontSize: prefs[key], lineHeight: prefs[key] * 1.45 }]}>The quick brown fox jumps over the lazy dog.</Text>
    </View>
  );
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Settings' }} />
      <Text style={styles.heading}>Display</Text>
      {stepper('Terminal font size', 'terminalFontSize')}
      {stepper('Chat font size', 'chatFontSize')}
      <Pressable onPress={() => setPrefs({ terminalFontSize: DEFAULT_PREFS.terminalFontSize, chatFontSize: DEFAULT_PREFS.chatFontSize })} accessibilityRole="button"><Text style={styles.action}>Reset</Text></Pressable>
      <Text style={styles.heading}>Quick commands</Text>
      <QuickCommands />
      <Text style={styles.heading}>About</Text>
      <Text style={styles.label}>Version {Constants.expoConfig?.version ?? 'Unknown'}</Text>
    </ScrollView>
  );
};

export default SettingsPage;
