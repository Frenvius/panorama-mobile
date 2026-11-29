import { expect, test } from 'bun:test';
import { appliesToTile, commandInput } from '../src/usecase/converter/quickCommand.converter';

const command = { id: '1', label: 'Test', text: 'echo test', kind: 'command', appendEnter: true, scope: '/project' };

test('quick commands match global, group, or cwd and preserve input', () => {
  expect(appliesToTile(command, '/project', '/project/sub')).toBe(true);
  expect(appliesToTile(command, '/other', '/project')).toBe(true);
  expect(appliesToTile(command, '/other', '/other')).toBe(false);
  expect(appliesToTile({ ...command, scope: 'global' })).toBe(true);
  expect(commandInput(command)).toBe('echo test\r');
  expect(commandInput({ ...command, appendEnter: false })).toBe('echo test');
});
