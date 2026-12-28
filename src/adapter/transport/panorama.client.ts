import type { LiveState, ChatHistory } from '~/domain/interfaces/chat.interface';
import type { TermView, TextPatch } from '~/domain/interfaces/frame.interface';
import type { PairedHost, PairingOffer, DeviceIdentity } from '~/domain/interfaces/host.interface';

import { ConnectionStatus } from '~/domain/enums/connection.enum';
import { utf8Decode, utf8Encode, fromBase64, toBase64, concatBytes, toArrayBuffer } from '~/adapter/codec/byte.codec';
import { lanEndpoint, relayEndpoint } from '~/adapter/transport/relay.endpoint';
import { randomNonce, SecureChannel, deriveSessionKey } from '~/adapter/transport/secure.channel';

const PROTOCOL_VERSION = 1;
const KIND_JSON = 0;
const KIND_FRAME = 1;
const LAN_TIMEOUT_MS = 3000;
const RELAY_TIMEOUT_MS = 10000;
const REQUEST_TIMEOUT_MS = 10000;
const MIN_REQUEST_MS = 3000;
const PONG_TIMEOUT_MS = 5000;
const RETRY_BASE_MS = 1000;
const RETRY_MAX_MS = 5000;
const HEARTBEAT_MS = 15000;
const RELAY_HEAD_START_MS = 300;

type Json = Record<string, unknown>;
export interface ConnectionEvent {
  time: number;
  endpoint: string;
  message: string;
}

type StatusListener = (status: ConnectionStatus) => void;

export interface TermWatcher {
  onFrame: (frame: Uint8Array) => void;
  onText: (patch: TextPatch) => void;
}

interface TermWatch {
  view: TermView;
  watcher: TermWatcher;
}

export interface ChatWatcher {
  onError: (error: Error) => void;
  onLive: (live: LiveState) => void;
  onHistory: (history: ChatHistory) => void;
}

export interface SharedDraft {
  at: number;
  text: string;
}

interface ChatWatch {
  watcher: ChatWatcher;
  cursor: { sessionId?: string; offset?: number };
}

interface Pending {
  timer: ReturnType<typeof setTimeout>;
  reject: (error: Error) => void;
  resolve: (value: unknown) => void;
}

interface Session {
  ws: WebSocket;
  welcome: Json;
  channel: SecureChannel;
}

interface SessionWaiter {
  reject: (error: Error) => void;
  resolve: (session: Session) => void;
}

interface Attempt {
  endpoint: string;
  session: Session;
}

export class DeniedError extends Error {}

class MessageQueue {
  private items: unknown[] = [];
  private waiters: ((value: unknown) => void)[] = [];

  push(item: unknown) {
    const waiter = this.waiters.shift();
    if (waiter) waiter(item);
    else this.items.push(item);
  }

  next(): Promise<unknown> {
    if (this.items.length > 0) return Promise.resolve(this.items.shift());
    return new Promise((resolve) => this.waiters.push(resolve));
  }
}

const withTimeout = <T>(task: Promise<T>, ms: number, label: string): Promise<T> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`${label} timed out`)), ms);
    task.then(resolve, reject).finally(() => clearTimeout(timer));
  });

const jsonEnvelope = (value: Json): Uint8Array =>
  concatBytes(Uint8Array.of(KIND_JSON), utf8Encode(JSON.stringify(value)));

const readJson = (plain: Uint8Array | null): Json | null =>
  plain && plain[0] === KIND_JSON ? (JSON.parse(utf8Decode(plain.subarray(1))) as Json) : null;

const toBytes = (data: unknown): Uint8Array | null => (data instanceof ArrayBuffer ? new Uint8Array(data) : null);

const handshake = async (endpoint: string, identity: DeviceIdentity, serverKey: string, intro: Json): Promise<Session> => {
  const ws = new WebSocket(endpoint);
  ws.binaryType = 'arraybuffer';
  const queue = new MessageQueue();
  ws.onmessage = (event) => queue.push(event.data);
  ws.onclose = () => queue.push(null);
  ws.onerror = () => queue.push(null);

  const run = async (): Promise<Session> => {
    await new Promise<void>((resolve, reject) => {
      ws.onopen = () => resolve();
      ws.onerror = () => reject(new Error(`cannot reach ${endpoint}`));
    });
    ws.onerror = () => queue.push(null);
    const clientNonce = randomNonce();
    ws.send(JSON.stringify({ t: 'hello', v: PROTOCOL_VERSION, pk: toBase64(identity.publicKey), n: toBase64(clientNonce) }));
    const helloRaw = await queue.next();
    if (typeof helloRaw !== 'string') throw new Error('connection closed during handshake');
    const hello = JSON.parse(helloRaw) as { t?: string; pk?: string; n?: string };
    if (hello.t !== 'hello' || !hello.n) throw new Error('unexpected handshake reply');
    if (hello.pk !== serverKey) throw new Error('host key changed, pair again');
    const key = deriveSessionKey(identity, fromBase64(serverKey), { client: clientNonce, server: fromBase64(hello.n) });
    const channel = new SecureChannel(key);
    ws.send(toArrayBuffer(channel.seal(jsonEnvelope(intro))));
    const sealed = toBytes(await queue.next());
    const welcome = sealed ? readJson(channel.open(sealed)) : null;
    if (welcome?.t === 'denied') throw new DeniedError('this phone is not paired with the host');
    if (welcome?.t !== 'welcome') throw new Error('handshake failed');
    return { ws, channel, welcome };
  };

  const timeoutMs = endpoint.startsWith('wss://') ? RELAY_TIMEOUT_MS : LAN_TIMEOUT_MS;
  try {
    return await withTimeout(run(), timeoutMs, `connect ${endpoint}`);
  } catch (error) {
    ws.close();
    throw error;
  }
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const firstHandshake = (endpoints: string[], identity: DeviceIdentity, serverKey: string, intro: Json = { t: 'auth' }, log?: (endpoint: string, message: string) => void): Promise<Attempt> =>
  new Promise((resolve, reject) => {
    let winner: Attempt | null = null;
    let failed = 0;
    let denied: DeniedError | null = null;
    const fail = (error: unknown) => {
      if (error instanceof DeniedError) denied = error;
      failed += 1;
      if (failed === endpoints.length) reject(denied ?? error);
    };
    const attempt = async (endpoint: string) => {
      await delay(endpoint.startsWith('wss://') ? RELAY_HEAD_START_MS : 0);
      if (winner) return;
      log?.(endpoint, 'Connecting');
      let session: Session;
      try {
        session = await handshake(endpoint, identity, serverKey, intro);
        log?.(endpoint, 'Handshake succeeded');
      } catch (error) {
        log?.(endpoint, `Handshake failed: ${error instanceof Error ? error.message.replaceAll(endpoint, endpoint.startsWith('wss://') ? 'relay' : endpoint) : 'unknown error'}`);
        throw error;
      }
      if (winner) {
        session.ws.close();
        return;
      }
      winner = { endpoint, session };
      resolve(winner);
    };
    if (endpoints.length === 0) reject(new Error('no addresses'));
    for (const endpoint of endpoints) attempt(endpoint).catch(fail);
  });

export const pairWithOffer = async (
  offer: PairingOffer,
  identity: DeviceIdentity,
  deviceName: string
): Promise<Omit<PairedHost, 'id'>> => {
  const relay = relayEndpoint(offer.serverKey);
  const endpoints = [...offer.addresses.map(lanEndpoint), relay];
  const intro = { t: 'pair', code: offer.code, name: deviceName };
  try {
    const { endpoint, session } = await firstHandshake(endpoints, identity, offer.serverKey, intro);
    session.ws.close();
    const won = endpoint === relay ? null : offer.addresses[endpoints.indexOf(endpoint)];
    const addresses = won ? [won, ...offer.addresses.filter((a) => a !== won)] : offer.addresses;
    return {
      pairedAt: Date.now(),
      serverKey: offer.serverKey,
      deviceId: String(session.welcome.deviceId),
      name: String(session.welcome.host ?? offer.name),
      addresses
    };
  } catch (error) {
    if (error instanceof DeniedError) throw new DeniedError('pairing code expired or already used');
    throw error;
  }
};

const exchange = <T>(session: Session, method: string, params: Json): Promise<T> =>
  new Promise<T>((resolve, reject) => {
    session.ws.onmessage = (event) => {
      const sealed = toBytes(event.data);
      const msg = sealed ? readJson(session.channel.open(sealed)) : null;
      if (msg?.t !== 'res' || msg.id !== 1) return;
      if (msg.ok) resolve(msg.r as T);
      else reject(new Error(String(msg.err ?? 'request failed')));
    };
    session.ws.onclose = () => reject(new Error('connection lost'));
    session.ws.send(toArrayBuffer(session.channel.seal(jsonEnvelope({ t: 'req', id: 1, m: method, p: params }))));
  });

export const requestOnce = async <T>(host: PairedHost, identity: DeviceIdentity, method: string, params: Json): Promise<T> => {
  const endpoints = [...host.addresses.map(lanEndpoint), relayEndpoint(host.serverKey)];
  const { session } = await firstHandshake(endpoints, identity, host.serverKey);
  try {
    return await withTimeout(exchange<T>(session, method, params), REQUEST_TIMEOUT_MS, method);
  } finally {
    session.ws.close();
  }
};

export class PanoramaClient {
  private session: Session | null = null;
  private endpoint = '';
  private readonly events: ConnectionEvent[] = [];
  private readonly eventListeners = new Set<(event: ConnectionEvent) => void>();
  private nextId = 1;
  private retryMs = RETRY_BASE_MS;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private heartbeat: ReturnType<typeof setInterval> | null = null;
  private pongTimer: ReturnType<typeof setTimeout> | null = null;
  private lastHeard = 0;
  private running = false;
  private relayed = false;
  private pushToken: string | null = null;
  private status: ConnectionStatus = ConnectionStatus.Idle;
  private readonly pending = new Map<number, Pending>();
  private readonly statusListeners = new Set<StatusListener>();
  private caps = new Set<string>();
  private readonly capsListeners = new Set<() => void>();
  private readonly termWatches = new Map<string, TermWatch>();
  private readonly chatWatches = new Map<string, ChatWatch>();
  private readonly draftWatches = new Map<string, (draft: SharedDraft) => void>();
  private readonly sessionWaiters = new Set<SessionWaiter>();
  private readonly addressListeners = new Set<(addresses: string[]) => void>();

  constructor(
    private host: PairedHost,
    private readonly identity: DeviceIdentity
  ) {}

  getEvents(): ConnectionEvent[] {
    return [...this.events];
  }

  onEvent(listener: (event: ConnectionEvent) => void): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  private log(endpoint: string, message: string) {
    const event = { time: Date.now(), endpoint: endpoint.startsWith('wss://') ? 'relay' : endpoint || '-', message };
    this.events.push(event);
    if (this.events.length > 200) this.events.shift();
    for (const listener of this.eventListeners) listener(event);
  }

  getStatus(): ConnectionStatus {
    return this.status;
  }

  start() {
    if (this.running) return;
    this.running = true;
    void this.connect();
  }

  stop() {
    this.running = false;
    this.rejectWaiters(new Error('not connected'));
    if (this.retryTimer) clearTimeout(this.retryTimer);
    if (this.session) {
      this.session.ws.close();
      this.detach(this.session);
    }
    this.setStatus(ConnectionStatus.Idle);
  }

  reconnectNow() {
    if (!this.running || this.status === ConnectionStatus.Connecting) return;
    if (this.session) {
      this.checkAlive(this.session);
      return;
    }
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.retryMs = RETRY_BASE_MS;
    void this.connect();
  }

  onStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => this.statusListeners.delete(listener);
  }

  hasCap(method: string): boolean {
    return this.caps.has(method);
  }

  onCaps(listener: () => void): () => void {
    this.capsListeners.add(listener);
    return () => this.capsListeners.delete(listener);
  }

  private setCaps(methods: string[]) {
    this.caps = new Set(methods);
    for (const listener of this.capsListeners) listener();
  }

  onAddresses(listener: (addresses: string[]) => void): () => void {
    this.addressListeners.add(listener);
    return () => this.addressListeners.delete(listener);
  }

  request<T>(method: string, params: Json = {}, timeoutMs = REQUEST_TIMEOUT_MS): Promise<T> {
    if (this.session) return this.send<T>(this.session, method, params, timeoutMs);
    if (!this.running) {
      this.log(this.endpoint, `${method}: not connected`);
      return Promise.reject(new Error('not connected'));
    }
    const startedAt = Date.now();
    return this.waitForSession(timeoutMs).then(
      (session) => this.send<T>(session, method, params, Math.max(timeoutMs - (Date.now() - startedAt), MIN_REQUEST_MS)),
      (error: Error) => {
        this.log(this.endpoint, `${method}: ${error.message}`);
        throw error;
      }
    );
  }

  private waitForSession(timeoutMs: number): Promise<Session> {
    this.reconnectNow();
    return new Promise<Session>((resolve, reject) => {
      const waiter: SessionWaiter = {
        resolve: (session) => {
          clearTimeout(timer);
          resolve(session);
        },
        reject: (error) => {
          clearTimeout(timer);
          reject(error);
        }
      };
      const timer = setTimeout(() => {
        this.sessionWaiters.delete(waiter);
        reject(new Error('not connected'));
      }, timeoutMs);
      this.sessionWaiters.add(waiter);
    });
  }

  private rejectWaiters(error: Error) {
    for (const waiter of this.sessionWaiters) waiter.reject(error);
    this.sessionWaiters.clear();
  }

  private send<T>(session: Session, method: string, params: Json, timeoutMs: number): Promise<T> {
    const id = this.nextId++;
    try {
      session.ws.send(toArrayBuffer(session.channel.seal(jsonEnvelope({ t: 'req', id, m: method, p: params }))));
    } catch (error) {
      this.log(this.endpoint, `${method}: ${error instanceof Error ? error.message : 'send failed'}`);
      return Promise.reject(error);
    }
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        this.log(this.endpoint, `${method}: timed out`);
        reject(new Error(`${method} timed out`));
      }, timeoutMs);
      this.pending.set(id, { timer, reject: (error) => { this.log(this.endpoint, `${method}: ${error.message}`); reject(error); }, resolve: resolve as (value: unknown) => void });
    });
  }

  setPushToken(token: string) {
    this.pushToken = token;
    if (this.session) this.registerPush();
  }

  private registerPush() {
    if (!this.pushToken) return;
    this.request('push.register', { token: this.pushToken }).catch((error: Error) =>
      console.warn(`push.register failed: ${error.message}`)
    );
  }

  watchTerm(tileId: string, view: TermView, watcher: TermWatcher): () => void {
    const watch: TermWatch = { view, watcher };
    this.termWatches.set(tileId, watch);
    if (this.session) this.subscribeTerm(tileId, watch);
    return () => {
      if (this.termWatches.get(tileId) !== watch) return;
      this.termWatches.delete(tileId);
      if (this.session) void this.request('term.unsubscribe', { tileId }).catch(() => undefined);
    };
  }

  private subscribeTerm(tileId: string, watch: TermWatch) {
    void this.request('term.subscribe', { tileId, view: watch.view }).catch(() => undefined);
  }

  watchChat(tileId: string, watcher: ChatWatcher): () => void {
    const watch: ChatWatch = { watcher, cursor: {} };
    this.chatWatches.set(tileId, watch);
    if (this.session) this.subscribeChat(tileId, watch);
    return () => {
      if (this.chatWatches.get(tileId) !== watch) return;
      this.chatWatches.delete(tileId);
      if (this.session) void this.request('chat.unsubscribe', { tileId }).catch(() => undefined);
    };
  }

  watchDraft(tileId: string, onDraft: (draft: SharedDraft) => void): () => void {
    this.draftWatches.set(tileId, onDraft);
    return () => {
      if (this.draftWatches.get(tileId) === onDraft) this.draftWatches.delete(tileId);
    };
  }

  private subscribeChat(tileId: string, watch: ChatWatch) {
    this.request<ChatHistory>('chat.subscribe', { tileId, ...watch.cursor })
      .then((history) => this.deliverChat(tileId, history))
      .catch((error: Error) => watch.watcher.onError(error));
  }

  private deliverChat(tileId: string, history: ChatHistory) {
    const watch = this.chatWatches.get(tileId);
    if (!watch) return;
    watch.cursor = { sessionId: history.sessionId, offset: history.offset };
    watch.watcher.onHistory(history);
  }

  private setStatus(status: ConnectionStatus) {
    this.status = status;
    for (const listener of this.statusListeners) listener(status);
  }

  isRelayed(): boolean {
    return this.relayed;
  }

  private async connect() {
    this.setStatus(ConnectionStatus.Connecting);
    const relay = relayEndpoint(this.host.serverKey);
    const endpoints = [...this.host.addresses.map(lanEndpoint), relay];
    try {
      const { endpoint, session } = await firstHandshake(endpoints, this.identity, this.host.serverKey, { t: 'auth' }, (endpoint, message) => this.log(endpoint, message));
      if (!this.running) {
        session.ws.close();
        return;
      }
      this.endpoint = endpoint;
      this.relayed = endpoint === relay;
      this.refreshAddresses(session, this.relayed ? null : this.host.addresses[endpoints.indexOf(endpoint)]);
      this.attach(session);
    } catch (error) {
      if (!this.running) return;
      if (error instanceof DeniedError) {
        this.running = false;
        this.rejectWaiters(error);
        this.setStatus(ConnectionStatus.Denied);
        return;
      }
      this.setStatus(ConnectionStatus.Offline);
      this.scheduleRetry();
    }
  }

  private checkAlive(session: Session) {
    if (this.pongTimer || session.ws.readyState !== WebSocket.OPEN) return;
    const sentAt = Date.now();
    this.pongTimer = setTimeout(() => {
      this.pongTimer = null;
      if (this.lastHeard >= sentAt) return;
      this.log(this.endpoint, 'Pong timeout');
      session.ws.close();
      this.detach(session, 'pong timeout');
    }, PONG_TIMEOUT_MS);
    this.request('ping').catch(() => undefined);
  }

  private refreshAddresses(session: Session, won: string | null) {
    const announced = Array.isArray(session.welcome.addresses)
      ? session.welcome.addresses.filter((a): a is string => typeof a === 'string')
      : [];
    const known = announced.length > 0 ? announced : this.host.addresses;
    const addresses = won ? [won, ...known.filter((a) => a !== won)] : known;
    if (addresses.join() === this.host.addresses.join()) return;
    this.host = { ...this.host, addresses };
    for (const listener of this.addressListeners) listener(addresses);
  }

  private scheduleRetry() {
    if (!this.running) return;
    this.log(this.endpoint, `Reconnect scheduled in ${this.retryMs} ms`);
    this.retryTimer = setTimeout(() => void this.connect(), this.retryMs);
    this.retryMs = Math.min(this.retryMs * 2, RETRY_MAX_MS);
  }

  private attach(session: Session) {
    this.session = session;
    this.retryMs = RETRY_BASE_MS;
    this.lastHeard = Date.now();
    this.heartbeat = setInterval(() => this.checkAlive(session), HEARTBEAT_MS);
    session.ws.onmessage = (event) => this.receive(session, event.data);
    session.ws.onclose = (event) => this.detach(session, `code ${event.code}${event.reason ? `: ${event.reason}` : ''}`);
    session.ws.onerror = () => session.ws.close();
    void this.request<{ methods: string[] }>('caps').then((result) => {
      if (this.session === session) this.setCaps(Array.isArray(result?.methods) ? result.methods.filter((method) => typeof method === 'string') : []);
    }).catch(() => {
      if (this.session === session) this.setCaps([]);
    });
    this.setStatus(ConnectionStatus.Ready);
    this.registerPush();
    for (const [tileId, watch] of this.termWatches) this.subscribeTerm(tileId, watch);
    for (const [tileId, watch] of this.chatWatches) this.subscribeChat(tileId, watch);
    for (const waiter of this.sessionWaiters) waiter.resolve(session);
    this.sessionWaiters.clear();
  }

  private detach(session: Session, reason = 'stopped') {
    if (this.session !== session) return;
    this.session = null;
    this.setCaps([]);
    this.log(this.endpoint, `Disconnected: ${reason}`);
    if (this.heartbeat) clearInterval(this.heartbeat);
    if (this.pongTimer) clearTimeout(this.pongTimer);
    this.heartbeat = null;
    this.pongTimer = null;
    for (const [id, pending] of this.pending) {
      clearTimeout(pending.timer);
      pending.reject(new Error('connection lost'));
      this.pending.delete(id);
    }
    if (!this.running) return;
    this.setStatus(ConnectionStatus.Offline);
    this.scheduleRetry();
  }

  private receive(session: Session, data: unknown) {
    this.lastHeard = Date.now();
    const sealed = toBytes(data);
    const plain = sealed ? session.channel.open(sealed) : null;
    if (!plain) {
      session.ws.close();
      return;
    }
    if (plain[0] === KIND_FRAME) {
      this.dispatchFrame(plain);
      return;
    }
    const msg = readJson(plain);
    if (msg?.t === 'evt' && msg.e === 'chat') {
      this.deliverChat(String(msg.tileId), msg.r as ChatHistory);
      return;
    }
    if (msg?.t === 'evt' && msg.e === 'text') {
      this.termWatches.get(String(msg.tileId))?.watcher.onText(msg.r as TextPatch);
      return;
    }
    if (msg?.t === 'evt' && msg.e === 'live') {
      this.chatWatches.get(String(msg.tileId))?.watcher.onLive(msg.r as LiveState);
      return;
    }
    if (msg?.t === 'evt' && msg.e === 'draft') {
      this.draftWatches.get(String(msg.tileId))?.(msg.r as SharedDraft);
      return;
    }
    if (msg?.t !== 'res') return;
    const pending = this.pending.get(Number(msg.id));
    if (!pending) return;
    this.pending.delete(Number(msg.id));
    clearTimeout(pending.timer);
    if (msg.ok) pending.resolve(msg.r);
    else pending.reject(new Error(String(msg.err ?? 'request failed')));
  }

  private dispatchFrame(plain: Uint8Array) {
    const idLen = plain[1] | (plain[2] << 8);
    const tileId = utf8Decode(plain.subarray(3, 3 + idLen));
    const frame = plain.subarray(3 + idLen);
    this.termWatches.get(tileId)?.watcher.onFrame(frame);
  }
}
