import React from 'react';
import { Text } from 'react-native';

import { diffLineKind } from '~/usecase/converter/git.converter';

import styles from './styles';

interface DiffLineProps {
  line: string;
}

const DiffLine = ({ line }: DiffLineProps) => <Text style={[styles.line, styles[diffLineKind(line)]]}>{line || ' '}</Text>;

export default React.memo(DiffLine);
