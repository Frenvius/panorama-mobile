import type { PickedImage, ImageSource } from '~/domain/interfaces/attachment.interface';

import * as ImagePicker from 'expo-image-picker';
import { SaveFormat, manipulateAsync } from 'expo-image-manipulator';

const MAX_EDGE = 1568;
const JPEG_QUALITY = 0.75;

const launch = async (source: ImageSource, limit: number): Promise<ImagePicker.ImagePickerResult | null> => {
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    return permission.granted ? ImagePicker.launchCameraAsync(options) : null;
  }
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) return null;
  return ImagePicker.launchImageLibraryAsync({ ...options, allowsMultipleSelection: true, selectionLimit: limit });
};

export const pickImages = async (source: ImageSource, limit: number): Promise<PickedImage[]> => {
  const result = await launch(source, limit);
  if (!result || result.canceled) return [];
  const images = await Promise.all(result.assets.slice(0, limit).map(toPickedImage));
  return images.filter((image): image is PickedImage => image !== null);
};

const toPickedImage = async (asset: ImagePicker.ImagePickerAsset): Promise<PickedImage | null> => {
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
