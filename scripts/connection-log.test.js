import { test, expect, mock } from 'bun:test';

mock.module('expo-crypto', () => ({ getRandomBytes: (length) => new Uint8Array(length) }));
const { PanoramaClient } = await import('../src/adapter/transport/panorama.client');

test('connection events are bounded, observable and hide relay room paths', () => {
  const client = new PanoramaClient({}, {});
  const received = [];
  const unsubscribe = client.onEvent((event) => received.push(event));
  for (let i = 0; i < 201; i++) client.log('wss://relay.example/secret', String(i));
  unsubscribe();
  client.log('ws://192.168.1.2:9779', 'last');
  const events = client.getEvents();
  expect(events).toHaveLength(200);
  expect(events[0].message).toBe('2');
  expect(events[0].endpoint).toBe('relay');
  expect(events.at(-1).endpoint).toBe('ws://192.168.1.2:9779');
  expect(received).toHaveLength(201);
});
