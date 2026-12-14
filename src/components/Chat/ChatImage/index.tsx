import React from 'react';
import { View, Text, Image, Pressable, ActivityIndicator } from 'react-native';

import { COLORS } from '~/usecase/util/constants';
import ImageViewer from '~/components/Chat/ImageViewer';
import { useChatImageLoader } from '~/usecase/context/ChatImageContext';

import styles, { THUMB_SIZE } from './styles';

interface ChatImageProps {
  imageRef: string;
  fromUser: boolean;
  squareSize?: number;
}

const ChatImage = ({ imageRef, fromUser, squareSize }: ChatImageProps) => {
  const loader = useChatImageLoader();
  const [uri, setUri] = React.useState<string | null>(null);
  const [fetchError, setFetchError] = React.useState(false);
  const [aspect, setAspect] = React.useState(1);
  const [imageReady, setImageReady] = React.useState(false);
  const [viewerOpen, setViewerOpen] = React.useState(false);

  React.useEffect(() => {
    if (!loader) return;
    setUri(null);
    setFetchError(false);
    setImageReady(false);
    setAspect(1);
    let active = true;
    const measure = (loaded: string) => Image.getSize(loaded, (width, height) => {
      if (!active) return;
      if (height > 0) setAspect(width / height);
      setUri(loaded);
      setImageReady(true);
    }, () => active && setFetchError(true));
    loader(imageRef)
      .then(measure)
      .catch(() => active && setFetchError(true));
    return () => { active = false; };
  }, [loader, imageRef]);

  const openViewer = () => setViewerOpen(true);
  const closeViewer = () => setViewerOpen(false);

  const alignStyle = fromUser ? styles.alignRight : styles.alignLeft;

  if (!loader) return null;

  if (fetchError) {
    return <Text style={[styles.error, alignStyle]}>Image unavailable</Text>;
  }

  if (!uri || !imageReady) {
    const sized = squareSize ? { width: squareSize, height: squareSize } : null;
    return <View style={[styles.placeholder, sized, alignStyle]}><ActivityIndicator color={COLORS.dim} /></View>;
  }

  const boxWidth = aspect >= 1 ? THUMB_SIZE : THUMB_SIZE * aspect;
  const boxHeight = aspect >= 1 ? THUMB_SIZE / aspect : THUMB_SIZE;
  const imgWidth = squareSize ?? boxWidth;
  const imgHeight = squareSize ?? boxHeight;

  return (
    <>
      <Pressable
        onPress={openViewer}
        accessibilityLabel="Image, tap to enlarge"
        style={[styles.thumb, alignStyle]}
      >
        <Image
          source={{ uri }}
          style={{ width: imgWidth, height: imgHeight }}
          resizeMode="cover"
        />
      </Pressable>
      <ImageViewer uri={uri} visible={viewerOpen} onClose={closeViewer} />
    </>
  );
};

export default React.memo(ChatImage);
