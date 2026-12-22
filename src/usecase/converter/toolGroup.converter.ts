import type { ChatEntry, ChatRow, ToolEntry } from '~/domain/interfaces/chat.interface';

const STANDALONE_TOOLS = new Set([
  'Edit',
  'Task',
  'Agent',
  'Write',
  'MultiEdit',
  'NotebookEdit',
  'ExitPlanMode',
  'AskUserQuestion'
]);
const SEARCH_TOOLS = new Set(['Grep', 'Glob', 'Search', 'LS']);
const READ_TOOLS = new Set(['Read', 'NotebookRead']);
const WEB_TOOLS = new Set(['Web', 'WebFetch', 'WebSearch']);
const COMMAND_TOOLS = new Set(['Bash', 'PowerShell', 'BashOutput']);
const MIN_GROUP = 2;

const isGroupable = (entry: ChatEntry): entry is ToolEntry =>
  entry.kind === 'tool' && entry.files.length === 0 && !STANDALONE_TOOLS.has(entry.name);

export const groupToolRuns = (entries: ChatEntry[]): ChatRow[] => {
  const rows: ChatRow[] = [];
  let run: ToolEntry[] = [];
  const flush = () => {
    if (run.length >= MIN_GROUP) rows.push({ id: run[0].id, kind: 'toolGroup', tools: run });
    else rows.push(...run);
    run = [];
  };
  for (const entry of entries) {
    if (isGroupable(entry)) {
      run.push(entry);
      continue;
    }
    flush();
    rows.push(entry);
  }
  flush();
  return rows;
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

const mcpServer = (name: string): string | null =>
  name.startsWith('mcp__') ? name.slice(5).split('__')[0].replace(/^_+/, '') || null : null;

export const summarizeToolGroup = (tools: ToolEntry[], active: boolean): string => {
  let search = 0;
  let read = 0;
  let web = 0;
  let command = 0;
  let other = 0;
  const servers = new Map<string, number>();
  for (const { name } of tools) {
    const server = mcpServer(name);
    if (SEARCH_TOOLS.has(name)) search++;
    else if (READ_TOOLS.has(name)) read++;
    else if (WEB_TOOLS.has(name)) web++;
    else if (COMMAND_TOOLS.has(name)) command++;
    else if (server) servers.set(server, (servers.get(server) ?? 0) + 1);
    else other++;
  }
  const parts: [string, string, string][] = [];
  if (search) parts.push(['Searched for', 'Searching for', plural(search, 'pattern', 'patterns')]);
  if (read) parts.push(['Read', 'Reading', plural(read, 'file', 'files')]);
  if (web) parts.push(['Fetched', 'Fetching', plural(web, 'URL', 'URLs')]);
  for (const [server, n] of servers) parts.push(['Called', 'Calling', `${server} ${plural(n, 'time', 'times')}`]);
  if (other) parts.push(['Called', 'Calling', plural(other, 'tool', 'tools')]);
  if (command) parts.push(['Ran', 'Running', plural(command, 'shell command', 'shell commands')]);
  return parts
    .map(([done, doing, object], index) => {
      const verb = active ? doing : done;
      return `${index === 0 ? verb : verb.charAt(0).toLowerCase() + verb.slice(1)} ${object}`;
    })
    .join(', ');
};
