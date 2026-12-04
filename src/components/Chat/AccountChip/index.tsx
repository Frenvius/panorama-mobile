import type { TileAccount } from '~/domain/interfaces/account.interface';

import React from 'react';
import { Alert, Animated, Modal, Pressable, ScrollView, Text, TextInput, View, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ScalePress from '~/components/commons/ScalePress';
import { COLORS, agentLabel } from '~/usecase/util/constants';
import { useTileAccounts } from '~/usecase/hooks/useTileAccounts';

import styles from './styles';

interface AccountChipProps {
  hostId: string;
  tileId: string;
  agent: string;
  account: TileAccount | null;
}

const HIDDEN_OFFSET = 400;
const EXIT_MS = 180;

const AccountChip = ({ hostId, tileId, agent, account }: AccountChipProps) => {
  const insets = useSafeAreaInsets();
  const { accounts, loading, error, hasCap, hasRenameCap, load, switchAccount, renameAccount } = useTileAccounts(hostId, agent);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [mounted, setMounted] = React.useState(false);
  const [optimisticLabel, setOptimisticLabel] = React.useState<string | null>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editValue, setEditValue] = React.useState('');
  const submitFiredRef = React.useRef(false);
  const progress = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    setOptimisticLabel(null);
  }, [account]);

  const displayLabel = optimisticLabel ?? account?.label ?? null;

  const openSheet = () => {
    setSheetOpen(true);
    setMounted(true);
    void load();
    Animated.spring(progress, { toValue: 1, speed: 16, bounciness: 4, useNativeDriver: true }).start();
  };

  const dismiss = (after?: () => void) => {
    Animated.timing(progress, { toValue: 0, duration: EXIT_MS, useNativeDriver: true }).start(() => {
      setMounted(false);
      setSheetOpen(false);
      after?.();
    });
  };

  const close = () => dismiss();

  const pickAccount = (id: string) => {
    if (editingId) return;
    const picked = accounts.find((a) => a.id === id);
    if (picked) setOptimisticLabel(picked.label);
    dismiss(() => {
      switchAccount(tileId, agent, id)
        .then((result) => {
          if (!result.restarted) {
            Alert.alert('Account switched', 'Saved. Applies when the desktop app restarts the tile.');
          }
        })
        .catch((e: unknown) => {
          setOptimisticLabel(null);
          Alert.alert('Switch failed', String(e));
        });
    });
  };

  const startEdit = (id: string, currentLabel: string) => {
    submitFiredRef.current = false;
    setEditingId(id);
    setEditValue(currentLabel);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const commitEdit = (id: string) => {
    submitFiredRef.current = true;
    const label = editValue.trim();
    setEditingId(null);
    setEditValue('');
    renameAccount(agent, id, label)
      .then(() => {
        if (id === account?.id) {
          const updated = accounts.find((a) => a.id === id);
          if (updated) setOptimisticLabel(label || updated.email || updated.label);
        }
      })
      .catch((e: unknown) => Alert.alert('Rename failed', String(e)));
  };

  const handleEditBlur = (id: string) => {
    if (!submitFiredRef.current) cancelEdit();
    submitFiredRef.current = false;
    void id;
  };

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [HIDDEN_OFFSET, 0] });

  if (!hasCap) return null;

  const currentId = account?.id ?? null;
  const isAgy = agent === 'antigravity';

  return (
    <>
      <Pressable
        onPress={openSheet}
        accessibilityRole="button"
        accessibilityLabel={`Switch ${agentLabel(agent)} account`}
        style={({ pressed }) => [styles.chip, pressed && styles.chipPressed]}
      >
        <Text style={styles.chipLabel} numberOfLines={1}>
          {displayLabel ?? 'Account'}
        </Text>
      </Pressable>
      <Modal visible={mounted} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
        <View style={styles.root}>
          <Animated.View style={[styles.backdrop, { opacity: progress }]}>
            <Pressable style={styles.fill} onPress={close} accessibilityLabel="Close" />
          </Animated.View>
          <Animated.View style={[styles.sheet, { paddingBottom: insets.bottom + 16, transform: [{ translateY }] }]}>
            <View style={styles.handle} />
            <View style={styles.header}>
              <ScalePress label="Close" onPress={close} style={styles.headerButton}>
                <Feather name="x" size={20} color={COLORS.text} />
              </ScalePress>
              <Text style={styles.title}>{agentLabel(agent)} account</Text>
              <View style={styles.headerSpacer} />
            </View>
            {isAgy && (
              <Text style={styles.agentNote}>
                Switches Antigravity on the whole PC; open agy tiles restart.
              </Text>
            )}
            {loading && accounts.length === 0 ? (
              <ActivityIndicator style={styles.spinner} color={COLORS.accent} accessibilityLabel="Loading accounts" />
            ) : error ? (
              <Text style={styles.errorText}>{error}</Text>
            ) : (
              <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
                {accounts.map((a) => {
                  const checked = a.id === currentId;
                  const isEditing = editingId === a.id;
                  const handlePress = () => pickAccount(a.id);
                  const handlePencil = () => startEdit(a.id, a.label);
                  const handleSubmit = () => commitEdit(a.id);
                  const handleBlur = () => handleEditBlur(a.id);
                  const showEmail = Boolean(a.email && a.email !== a.label);
                  return (
                    <Pressable
                      key={a.id}
                      accessibilityRole="button"
                      accessibilityLabel={checked ? `${a.label}, selected` : a.label}
                      onPress={handlePress}
                      style={({ pressed }) => [styles.row, pressed && !isEditing && styles.rowPressed]}
                    >
                      <View style={styles.rowContent}>
                        {isEditing ? (
                          <TextInput
                            style={styles.renameInput}
                            value={editValue}
                            onChangeText={setEditValue}
                            placeholder={a.email ?? 'Nickname'}
                            placeholderTextColor={COLORS.dim}
                            maxLength={40}
                            returnKeyType="done"
                            autoFocus
                            onSubmitEditing={handleSubmit}
                            onBlur={handleBlur}
                          />
                        ) : (
                          <>
                            <Text style={styles.rowLabel}>{a.label}</Text>
                            {showEmail ? <Text style={styles.rowEmail}>{a.email}</Text> : null}
                          </>
                        )}
                      </View>
                      <View style={styles.rowRight}>
                        {checked && !isEditing ? <Feather name="check" size={16} color={COLORS.accent} /> : null}
                        {hasRenameCap && !isEditing ? (
                          <Pressable
                            onPress={handlePencil}
                            accessibilityRole="button"
                            accessibilityLabel={`Rename ${a.label}`}
                            style={styles.pencilButton}
                          >
                            <Feather name="edit-2" size={14} color={COLORS.dim} />
                          </Pressable>
                        ) : null}
                      </View>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
          </Animated.View>
        </View>
      </Modal>
    </>
  );
};

export default AccountChip;
