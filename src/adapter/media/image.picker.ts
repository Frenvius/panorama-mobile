import type { PickedImage, ImageSource } from '~/domain/interfaces/attachment.interface';

import * as ImagePicker from 'expo-image-picker';
import { SaveFormat, manipulateAsync } from 'expo-image-manipulator';

const MAX_EDGE = 1568;
const JPEG_QUALITY = 0.75;

const launch = async (source: ImageSource): Promise<ImagePicker.ImagePickerResult | null> => {
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    return permission.granted ? ImagePicker.launchCameraAsync(options) : null;
  }
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return permission.granted ? ImagePicker.launchImageLibraryAsync(options) : null;
};

export const pickImage = async (source: ImageSource): Promise<PickedImage | null> => {
  const result = await launch(source);
  const asset = result && !result.canceled ? result.assets[0] : null;
  if (!asset) return null;
  const landscape = asset.width >= asset.height;
  const tooBig = Math.max(asset.width, asset.height) > MAX_EDGE;
  const resize = landscape ? { width: MAX_EDGE } : { height: MAX_EDGE };
  const image = await manipulateAsync(asset.uri, tooBig ? [{ resize }] : [], {
    base64: true,
    compress: JPEG_QUALITY,
    format: SaveFormat.JPEG
  });
  if (!image.base64) return null;
  return { uri: image.uri, base64: image.base64, mime: 'image/jpeg' };
};
