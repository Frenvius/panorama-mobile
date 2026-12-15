import type { QuickCommand } from '~/domain/interfaces/prefs.interface';

import React from 'react';
import { randomUUID } from 'expo-crypto';
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';

import BottomSheet from '~/components/commons/BottomSheet';
import IconButton from '~/components/commons/IconButton';
import { usePrefs } from '~/usecase/context/PrefsContext';
import { appliesToTile } from '~/usecase/converter/quickCommand.converter';
import { COLORS } from '~/usecase/util/constants';
import styles from './styles';

export interface QuickCommandsHandle {
  openEdit: (command?: QuickCommand) => void;
}

interface QuickCommandsProps {
  hideList?: boolean;
  visible?: boolean;
  onClose?: () => void;
  onRun?: (command: QuickCommand) => void;
  projectPath?: string;
  cwd?: string;
}

const QuickCommands = React.forwardRef<QuickCommandsHandle, QuickCommandsProps>(
  ({ visible, onClose, onRun, projectPath, cwd, hideList }, ref) => {
    const { prefs, setPrefs } = usePrefs();
    const [editing, setEditing] = React.useState<QuickCommand | null>(null);
    const [project, setProject] = React.useState(false);
    const [path, setPath] = React.useState('');
    const commands = onRun
      ? prefs.quickCommands.filter((item) => appliesToTile(item, projectPath, cwd))
      : prefs.quickCommands;

    const edit = (command?: QuickCommand) => {
      const item = command ?? { id: randomUUID(), label: '', text: '', kind: 'command', appendEnter: true, scope: 'global' };
      setEditing(item);
      setProject(item.scope !== 'global');
      setPath(item.scope === 'global' ? projectPath ?? '' : item.scope);
    };

    React.useImperativeHandle(ref, () => ({ openEdit: edit }));

    const close = () => {
      if (editing) { setEditing(null); return; }
      onClose?.();
    };

    const save = () => {
      if (!editing || !editing.label.trim() || !editing.text.trim() || (project && !path.trim())) return;
      const item = { ...editing, label: editing.label.trim(), scope: project ? path.trim() : 'global' };
      const exists = prefs.quickCommands.some((command) => command.id === item.id);
      setPrefs({
        quickCommands: exists
          ? prefs.quickCommands.map((command) => command.id === item.id ? item : command)
          : [...prefs.quickCommands, item]
      });
      setEditing(null);
    };

    const remove = (command: QuickCommand) => Alert.alert(
      'Delete quick command?',
      `Delete "${command.label}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => setPrefs({ quickCommands: prefs.quickCommands.filter((item) => item.id !== command.id) }) }
      ]
    );

    const list = (
      <View style={styles.list}>
        {commands.length === 0 && <Text style={styles.dim}>No quick commands yet.</Text>}
        {commands.map((command) => (
          <View key={command.id} style={styles.row}>
            <Pressable
              style={styles.rowText}
              onPress={onRun ? () => onRun(command) : () => edit(command)}
              accessibilityRole="button"
              accessibilityLabel={onRun ? `Run ${command.label}` : `Edit ${command.label}`}
            >
              <Text style={styles.label}>{command.label}</Text>
              <Text style={styles.dim} numberOfLines={1}>{command.scope === 'global' ? 'Global' : command.scope} · {command.kind}</Text>
            </Pressable>
            <IconButton icon="edit-2" label={`Edit ${command.label}`} onPress={() => edit(command)} />
            <IconButton icon="trash-2" label={`Delete ${command.label}`} onPress={() => remove(command)} />
          </View>
        ))}
        <Pressable onPress={() => edit()} accessibilityRole="button">
          <Text style={styles.action}>+ Add quick command</Text>
        </Pressable>
      </View>
    );

    const sheetVisible = Boolean(visible || editing);
    const sheetTitle = editing ? 'Quick command' : 'Commands';

    return (
      <>
        {!onRun && !hideList && list}
        <BottomSheet visible={sheetVisible} title={sheetTitle} onClose={close}>
          {editing && (
            <View style={styles.headerActions}>
              <IconButton icon="check" label="Save" onPress={save} />
            </View>
          )}
          <ScrollView keyboardShouldPersistTaps="handled">
            {editing ? (
              <View style={styles.list}>
                <Text style={styles.label}>Label</Text>
                <TextInput
                  style={styles.input}
                  value={editing.label}
                  onChangeText={(label) => setEditing({ ...editing, label })}
                  accessibilityLabel="Label"
                />
                <Text style={styles.label}>Text</Text>
                <TextInput
                  style={[styles.input, styles.multiline]}
                  multiline
                  value={editing.text}
                  onChangeText={(text) => setEditing({ ...editing, text })}
                  accessibilityLabel="Text"
                />
                <Text style={styles.label}>Kind</Text>
                <View style={styles.row} accessibilityRole="radiogroup">
                  {(['command', 'prompt'] as const).map((kind) => (
                    <Pressable
                      key={kind}
                      onPress={() => setEditing({ ...editing, kind })}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: editing.kind === kind }}
                    >
                      <Text style={editing.kind === kind ? styles.action : styles.label}>
                        {kind === 'command' ? 'Command' : 'Prompt'}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <View style={styles.row}>
                  <Text style={styles.label}>Append Enter</Text>
                  <Switch
                    value={editing.appendEnter}
                    onValueChange={(appendEnter) => setEditing({ ...editing, appendEnter })}
                    accessibilityLabel="Append Enter"
                  />
                </View>
                <Text style={styles.label}>Scope</Text>
                <View style={styles.row} accessibilityRole="radiogroup">
                  <Pressable
                    onPress={() => setProject(false)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: !project }}
                  >
                    <Text style={!project ? styles.action : styles.label}>Global</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setProject(true)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: project }}
                  >
                    <Text style={project ? styles.action : styles.label}>This project</Text>
                  </Pressable>
                </View>
                {project && (
                  <TextInput
                    style={styles.input}
                    value={path}
                    onChangeText={setPath}
                    placeholder="Project path"
                    placeholderTextColor={COLORS.dim}
                    autoCapitalize="none"
                    autoCorrect={false}
                    accessibilityLabel="Project path"
                  />
                )}
                <Pressable onPress={save} accessibilityRole="button">
                  <Text style={styles.action}>Save command</Text>
                </Pressable>
              </View>
            ) : list}
          </ScrollView>
        </BottomSheet>
      </>
    );
  }
);

QuickCommands.displayName = 'QuickCommands';

export default QuickCommands;
