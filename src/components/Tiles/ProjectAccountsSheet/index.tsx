import type { PanoramaClient } from '~/adapter/transport/panorama.client';
import type { ConnectionStatus } from '~/domain/enums/connection.enum';
import type { AccountAgent } from '~/domain/interfaces/account.interface';

import React from 'react';
import { Text, View, ScrollView, ActivityIndicator } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import Chip from '~/components/commons/Chip';
import BottomSheet from '~/components/commons/BottomSheet';
import SectionLabel from '~/components/commons/SectionLabel';
import { useProjectAccounts } from '~/usecase/hooks/useProjectAccounts';

import styles from './styles';

interface ProjectAccountsSheetProps {
  path: string;
  visible: boolean;
  folderName: string;
  onClose: () => void;
  status: ConnectionStatus;
  client: PanoramaClient | null;
}

const AGENTS: { agent: AccountAgent; label: string }[] = [
  { agent: 'claude', label: 'Claude' },
  { agent: 'codex', label: 'Codex' },
  { agent: 'antigravity', label: 'Antigravity' }
];

const ProjectAccountsSheet = ({ path, client, status, visible, folderName, onClose }: ProjectAccountsSheetProps) => {
  const { own, load, error, saving, setAccount, accountsOf, inheritedAccount } = useProjectAccounts({
    path,
    client,
    status,
    supported: visible
  });

  React.useEffect(() => {
    if (visible) void load();
  }, [visible, load]);

  const inheritLabel = (agent: AccountAgent) => {
    const inherited = inheritedAccount(agent);
    if (inherited) return `Default (${inherited.label})`;
    return agent === 'antigravity' ? 'Keep current' : 'Default';
  };

  const choose = (agent: AccountAgent, id: string | null) => {
    if (!saving) void setAccount(agent, id);
  };

  return (
    <BottomSheet visible={visible} title={`Accounts for ${folderName}`} onClose={onClose}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.hint}>New terminals and chats in this folder start with these accounts. Open ones keep theirs.</Text>
        {!own && !error && <ActivityIndicator color={COLORS.dim} />}
        {own &&
          AGENTS.map(({ agent, label }) => (
            <View key={agent} style={styles.agent}>
              <SectionLabel label={label} />
              <View style={styles.options}>
                <Chip label={inheritLabel(agent)} selected={!own[agent]} onPress={() => choose(agent, null)} />
                {accountsOf(agent).map((account) => (
                  <Chip
                    key={account.id}
                    label={account.label}
                    selected={own[agent] === account.id}
                    onPress={() => choose(agent, account.id)}
                  />
                ))}
              </View>
            </View>
          ))}
        {own && (
          <Text style={styles.hint}>Antigravity uses one account at a time. Opening it here switches the account for the whole computer.</Text>
        )}
        {error && <Text style={styles.error}>{error}</Text>}
      </ScrollView>
    </BottomSheet>
  );
};

export default ProjectAccountsSheet;
