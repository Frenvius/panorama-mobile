import { normalizeTarget, toLinkedFiles, findLinkedFile, splitLinkedImages } from './markdownTarget';

const expectEqual = (actual: unknown, expected: unknown) => {
  if (actual !== expected) throw new Error(`Expected ${String(expected)} but got ${String(actual)}`);
};

expectEqual(normalizeTarget('C:/a/b.png'), 'C:/a/b.png');
expectEqual(normalizeTarget('<C:/my dir/b.png>'), 'C:/my dir/b.png');
expectEqual(normalizeTarget('<C:/my dir/b.png> "title"'), 'C:/my dir/b.png');
expectEqual(normalizeTarget('C:/a/b.png "title"'), 'C:/a/b.png');

const file = { target: '<C:/my dir/b.png>', ref: 'r1', name: 'b.png', image: true };
const files = toLinkedFiles([file]);
expectEqual(findLinkedFile(files, 'C:/my dir/b.png')?.ref, 'r1');
expectEqual(findLinkedFile(files, 'C:/my%20dir/b.png')?.ref, 'r1');
expectEqual(findLinkedFile(files, 'C:/other.png'), null);
expectEqual(findLinkedFile(toLinkedFiles(undefined), 'x'), null);

const tokens = [
  { type: 'text', raw: 'see ' },
  { type: 'image', raw: '![b](C:/my dir/b.png)', href: 'C:/my%20dir/b.png' },
  { type: 'text', raw: '\n' },
  { type: 'image', raw: '![x](C:/x.png)', href: 'C:/x.png' }
];
const segments = splitLinkedImages(tokens, files);
expectEqual(segments.length, 3);
expectEqual(segments[0].kind, 'inline');
expectEqual(segments[1].kind === 'image' && segments[1].file.ref, 'r1');
expectEqual(segments[2].kind === 'inline' && segments[2].tokens.length, 2);
expectEqual(splitLinkedImages([{ type: 'text', raw: 'plain' }], files).length, 1);
