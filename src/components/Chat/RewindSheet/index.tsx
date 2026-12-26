import type { RewindRestore } from '~/domain/interfaces/chat.interface';

import React from 'react';
import { Text, View } from 'react-native';

import BottomSheet from '~/components/commons/BottomSheet';
import ListGroup, { ListRow, ListRowLabel } from '~/components/commons/ListGroup';

import styles from './styles';

interface RewindSheetProps {
  visible: boolean;
  onClose: () => void;
  onPick: (restore: RewindRestore) => void;
}

const OPTIONS: { hint: string; label: string; restore: RewindRestore }[] = [
  { restore: 'files', label: 'Files', hint: 'Undo file changes made since this message.' },
  { restore: 'conversation', label: 'Conversation', hint: 'Remove this message and everything after it.' },
  { restore: 'both', label: 'Files and conversation', hint: 'Undo the changes and remove the messages.' }
];

const RewindSheet = ({ visible, onClose, onPick }: RewindSheetProps) => (
  <BottomSheet visible={visible} title="Rewind to this message" onClose={onClose}>
    <ListGroup>
      {OPTIONS.map(({ hint, label, restore }, index) => (
        <ListRow key={restore} last={index === OPTIONS.length - 1} onPress={() => onPick(restore)}>
          <View style={styles.option}>
            <ListRowLabel>{label}</ListRowLabel>
            <Text style={styles.hint}>{hint}</Text>
          </View>
        </ListRow>
      ))}
    </ListGroup>
  </BottomSheet>
);

export default RewindSheet;
