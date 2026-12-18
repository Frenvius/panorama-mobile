import type { SentFile } from '~/domain/interfaces/chat.interface';

import React from 'react';

import ChatImage from '~/components/Chat/ChatImage';

interface MarkdownFileImageProps {
  file: SentFile;
}

const INLINE_IMAGE_SIZE = 240;

const MarkdownFileImage = ({ file }: MarkdownFileImageProps) => (
  <ChatImage imageRef={file.ref} fromUser={false} squareSize={INLINE_IMAGE_SIZE} />
);

export default MarkdownFileImage;
