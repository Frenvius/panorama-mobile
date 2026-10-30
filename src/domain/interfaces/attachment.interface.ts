export type ImageSource = 'library' | 'camera';

export interface PickedImage {
  uri: string;
  mime: string;
  base64: string;
}
