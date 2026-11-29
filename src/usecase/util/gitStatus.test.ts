import { gitStatus } from './gitStatus';

const check = (status: string, staged: boolean, unstaged: boolean) => {
  const result = gitStatus(status);
  if (result.staged !== staged || result.unstaged !== unstaged) throw new Error(`Unexpected status: ${status}`);
};

check('M ', true, false);
check(' M', false, true);
check('MM', true, true);
check('??', false, true);
check('  ', false, false);
