import type { QuickCommandsHandle } from '~/components/Terminal/QuickCommands';
import type { QuickCommand } from '~/domain/interfaces/prefs.interface';

import React from 'react';
import { Stack, useRouter } from 'expo-router';
import Constants from 'expo-constants';
import { Feather } from '@expo/vector-icons';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppHeader from '~/components/commons/AppHeader';
import Badge from '~/components/commons/Badge';
import ListGroup, { ListRow } from '~/components/commons/ListGroup';
import SectionLabel from '~/components/commons/SectionLabel';
import SheetSurface from '~/components/commons/SheetSurface';
import QuickCommands from '~/components/Terminal/QuickCommands';
import { COLORS } from '~/usecase/util/constants';
import { clampFontSize, DEFAULT_PREFS, usePrefs } from '~/usecase/context/PrefsContext';
import { useActiveHost } from '~/usecase/hooks/useActiveHost';

import styles from './styles';

const SettingsPage = () => {
  const router = useRouter();
  const { prefs, setPrefs } = usePrefs();
  const { host: activeHost } = useActiveHost();
  const commandsRef = React.useRef<QuickCommandsHandle>(null);

  const decreaseTerminal = () => setPrefs({ terminalFontSize: clampFontSize(prefs.terminalFontSize - 1) });
  const increaseTerminal = () => setPrefs({ terminalFontSize: clampFontSize(prefs.terminalFontSize + 1) });
  const decreaseChat = () => setPrefs({ chatFontSize: clampFontSize(prefs.chatFontSize - 1) });
  const increaseChat = () => setPrefs({ chatFontSize: clampFontSize(prefs.chatFontSize + 1) });
  const resetFonts = () => setPrefs({ terminalFontSize: DEFAULT_PREFS.terminalFontSize, chatFontSize: DEFAULT_PREFS.chatFontSize });
  const openAdd = () => commandsRef.current?.openEdit();
  const openEdit = (cmd: QuickCommand) => commandsRef.current?.openEdit(cmd);
  const goNotifications = () => { if (activeHost) router.push({ pathname: '/notifications', params: { id: activeHost.id } }); };
  const goConnectionLog = () => { if (activeHost) router.push({ pathname: '/connection-log', params: { id: activeHost.id } }); };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppHeader title="Settings" />
      <SheetSurface>
        <ScrollView contentContainerStyle={styles.content}>
          <SectionLabel label="Display" />
          <ListGroup>
            <ListRow>
              <Text style={styles.rowLabel}>Terminal font size</Text>
              <View style={styles.stepper}>
                <Pressable
                  onPress={decreaseTerminal}
                  style={styles.stepperBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Decrease terminal font size"
                >
                  <Feather name="minus" size={16} color={COLORS.text} />
                </Pressable>
                <Text style={styles.stepperValue}>{prefs.terminalFontSize}</Text>
                <Pressable
                  onPress={increaseTerminal}
                  style={styles.stepperBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Increase terminal font size"
                >
                  <Feather name="plus" size={16} color={COLORS.text} />
                </Pressable>
              </View>
            </ListRow>
            <ListRow>
              <Text style={styles.rowLabel}>Chat font size</Text>
              <View style={styles.stepper}>
                <Pressable
                  onPress={decreaseChat}
                  style={styles.stepperBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Decrease chat font size"
                >
                  <Feather name="minus" size={16} color={COLORS.text} />
                </Pressable>
                <Text style={styles.stepperValue}>{prefs.chatFontSize}</Text>
                <Pressable
                  onPress={increaseChat}
                  style={styles.stepperBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Increase chat font size"
                >
                  <Feather name="plus" size={16} color={COLORS.text} />
                </Pressable>
              </View>
            </ListRow>
            <ListRow last>
              <Text style={[styles.previewText, { fontSize: prefs.chatFontSize }]} numberOfLines={1}>
                The quick brown fox jumps over the lazy dog.
              </Text>
            </ListRow>
          </ListGroup>
          <Pressable onPress={resetFonts} accessibilityRole="button" style={styles.resetRow}>
            <Text style={styles.resetLink}>Reset</Text>
          </Pressable>
          <View style={styles.sectionHeader}>
            <SectionLabel label="Quick commands" />
            <Pressable onPress={openAdd} accessibilityRole="button">
              <Text style={styles.addLink}>Add</Text>
            </Pressable>
          </View>
          <ListGroup>
            {prefs.quickCommands.length === 0 && (
              <ListRow last>
                <Text style={styles.emptyText}>No quick commands yet.</Text>
              </ListRow>
            )}
            {prefs.quickCommands.map((cmd, idx) => (
              <ListRow
                key={cmd.id}
                last={idx === prefs.quickCommands.length - 1}
                onPress={() => openEdit(cmd)}
              >
                <View style={styles.commandText}>
                  <Text style={styles.commandLabel} numberOfLines={1}>{cmd.label}</Text>
                  <Text style={styles.commandMono} numberOfLines={1}>{cmd.text}</Text>
                </View>
                <Badge tone={cmd.kind === 'command' ? 'muted' : 'busy'} label={cmd.kind === 'command' ? 'Command' : 'Prompt'} />
              </ListRow>
            ))}
          </ListGroup>
          <SectionLabel label="About" />
          <ListGroup>
            <ListRow onPress={goNotifications}>
              <Text style={styles.rowLabel}>Notifications</Text>
              <Feather name="chevron-right" size={16} color={COLORS.dim} />
            </ListRow>
            <ListRow onPress={goConnectionLog}>
              <Text style={styles.rowLabel}>Connection log</Text>
              <Feather name="chevron-right" size={16} color={COLORS.dim} />
            </ListRow>
            <ListRow last>
              <Text style={styles.rowLabel}>Version</Text>
              <Text style={styles.versionMono}>{Constants.expoConfig?.version ?? 'Unknown'}</Text>
            </ListRow>
          </ListGroup>
        </ScrollView>
      </SheetSurface>
      <QuickCommands ref={commandsRef} hideList />
    </View>
  );
};

export default SettingsPage;
