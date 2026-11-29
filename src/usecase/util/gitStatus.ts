export const gitStatus = (status: string) => ({
  staged: status[0] !== ' ' && status[0] !== '?',
  unstaged: status[1] !== ' ' || status === '??'
});
