import type { PairedHost, DeviceIdentity } from '~/domain/interfaces/host.interface';

import { readJson, writeJson } from '~/adapter/storage/secure.storage';
import { fromBase64, toBase64 } from '~/adapter/codec/byte.codec';
import { createIdentity, identityFromSecret } from '~/adapter/transport/secure.channel';

const HOSTS_KEY = 'panorama.hosts';
const IDENTITY_KEY = 'panorama.identity';

class Service {
  async loadIdentity(): Promise<DeviceIdentity> {
    const stored = await readJson<{ secretKey: string }>(IDENTITY_KEY);
    if (stored) return identityFromSecret(fromBase64(stored.secretKey));
    const identity = createIdentity();
    await writeJson(IDENTITY_KEY, { secretKey: toBase64(identity.secretKey) });
    return identity;
  }

  async loadHosts(): Promise<PairedHost[]> {
    return (await readJson<PairedHost[]>(HOSTS_KEY)) ?? [];
  }

  async saveHosts(hosts: PairedHost[]): Promise<void> {
    await writeJson(HOSTS_KEY, hosts);
  }
}

export const hostsService = new Service();
