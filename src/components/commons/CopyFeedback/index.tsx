import React from 'react';
import { Text } from 'react-native';

import styles from './styles';

interface CopyFeedbackProps {
  visible: boolean;
}

const CopyFeedback = ({ visible }: CopyFeedbackProps) =>
  visible ? <Text accessibilityLiveRegion="polite" style={styles.label}>Copied</Text> : null;

export default CopyFeedback;
