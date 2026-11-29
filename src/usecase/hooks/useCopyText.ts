import React from 'react';
import { Alert } from 'react-native';

import { copyText } from '~/adapter/clipboard';

export const useCopyText = () => {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const copy = async (text: string) => {
    try {
      if (!(await copyText(text))) throw new Error();
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      Alert.alert('Unable to copy', 'Please try again.');
    }
  };

  return { copied, copy };
};
