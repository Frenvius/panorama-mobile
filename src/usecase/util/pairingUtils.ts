import type { PairingOffer } from '~/domain/interfaces/host.interface';

export type PairingParams = Partial<Record<'v' | 'k' | 'c' | 'n' | 'h', string | string[]>>;

const first = (value: string | string[] | undefined): string => (Array.isArray(value) ? value[0] : value) ?? '';

export const offerFromParams = (params: PairingParams): PairingOffer | null => {
  const serverKey = first(params.k);
  const code = first(params.c);
  const addresses = first(params.h).split(',').filter(Boolean);
  if (first(params.v) !== '1' || !serverKey || !code || addresses.length === 0) return null;
  return { code, serverKey, addresses, name: first(params.n) || 'Panorama' };
};

export const offerFromUri = (uri: string): PairingOffer | null => {
  const query = uri.trim().split('?')[1];
  if (!query) return null;
  const params: PairingParams = {};
  for (const pair of query.split('&')) {
    const [key, value = ''] = pair.split('=');
    params[key as keyof PairingParams] = decodeURIComponent(value);
  }
  return offerFromParams(params);
};

export const hostIdFromKey = (serverKey: string): string =>
  serverKey.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
