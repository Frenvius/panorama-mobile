import React from 'react';
import { View } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import { ConnectionStatus } from '~/domain/enums/connection.enum';

import styles from './styles';

interface StatusDotProps {
  status: ConnectionStatus;
}

const STATUS_COLOR: Record<ConnectionStatus, string> = {
  idle: COLORS.dim,
  ready: COLORS.ok,
  denied: COLORS.error,
  offline: COLORS.error,
  connecting: COLORS.warn
};

const StatusDot = ({ status }: StatusDotProps) => <View style={[styles.dot, { backgroundColor: STATUS_COLOR[status] }]} />;

export default React.memo(StatusDot);
