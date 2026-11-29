import { findMatches } from './findMatches';

const check = (actual: unknown, expected: unknown) => {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error('Unexpected search matches');
};

check(findMatches(['Foo foo', 'a.b .'], 'FOO'), [
  { line: 0, start: 0, end: 3 },
  { line: 0, start: 4, end: 7 }
]);
check(findMatches(['a.b .'], '.'), [
  { line: 0, start: 1, end: 2 },
  { line: 0, start: 4, end: 5 }
]);
check(findMatches(['abc'], ''), []);
