import * as Sharing from 'expo-sharing';

export const shareFile = async (uri: string, mime: string, name: string): Promise<void> => {
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing is not available on this device');
  await Sharing.shareAsync(uri, { mimeType: mime, dialogTitle: name });
};
