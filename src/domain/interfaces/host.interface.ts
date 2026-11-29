export interface PairedHost {
  id: string;
  name: string;
  displayName?: string;
  deviceId: string;
  pairedAt: number;
  serverKey: string;
  addresses: string[];
}

export interface PairingOffer {
  code: string;
  name: string;
  serverKey: string;
  addresses: string[];
}

export interface DeviceIdentity {
  publicKey: Uint8Array;
  secretKey: Uint8Array;
}
