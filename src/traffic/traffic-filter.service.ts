import { BadRequestException, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { BlockList, isIP, SocketAddress } from 'node:net';
import { DataSource } from 'typeorm';

const nonPublic = new BlockList();
nonPublic.addSubnet('0.0.0.0', 8);
nonPublic.addSubnet('10.0.0.0', 8);
nonPublic.addSubnet('100.64.0.0', 10);
nonPublic.addSubnet('127.0.0.0', 8);
nonPublic.addSubnet('169.254.0.0', 16);
nonPublic.addSubnet('172.16.0.0', 12);
nonPublic.addSubnet('192.168.0.0', 16);
nonPublic.addSubnet('224.0.0.0', 3);
nonPublic.addAddress('::', 'ipv6');
nonPublic.addAddress('::1', 'ipv6');
nonPublic.addSubnet('fc00::', 7, 'ipv6');
nonPublic.addSubnet('fe80::', 10, 'ipv6');
nonPublic.addSubnet('ff00::', 8, 'ipv6');

export function publicAddress(raw = '') {
  const address = raw.trim();
  const version = isIP(address);
  if (!version) return;
  if (version === 4)
    return nonPublic.check(address, 'ipv4') ? undefined : address;
  const normalized = new SocketAddress({ address, family: 'ipv6' }).address;
  if (normalized.startsWith('::ffff:'))
    return publicAddress(normalized.slice(7));
  return nonPublic.check(normalized, 'ipv6') ? undefined : normalized;
}

export function trafficClientAddress(request: Request) {
  const peer = request.socket.remoteAddress;
  const trustProxy = request.app.get('trust proxy fn') as
    | ((address: string, index: number) => boolean)
    | undefined;
  if (peer && trustProxy?.(peer, 0) && !request.ips.length) return;
  return publicAddress(request.ip);
}

@Injectable()
export class TrafficFilter {
  constructor(private readonly db: DataSource) {}

  async ignores(request: Request) {
    const user = request.user as { roles?: { name: string }[] } | undefined;
    if (user?.roles?.some(({ name }) => name === 'admin')) return true;
    if (
      /bot|crawler|spider|slurp|preview|headless|curl\//i.test(
        request.get('user-agent') ?? '',
      )
    ) {
      return true;
    }
    const address = trafficClientAddress(request);
    if (!address) return false;
    const rows = await this.db.query(
      'SELECT 1 FROM traffic_excluded_ips WHERE address = ?',
      [address],
    );
    return rows.length > 0;
  }

  async list(request: Request) {
    const address = trafficClientAddress(request);
    const rows: { address: string }[] = await this.db.query(
      'SELECT address FROM traffic_excluded_ips ORDER BY address',
    );
    return {
      currentIp: address ?? null,
      addresses: rows.map((row) => row.address),
    };
  }

  async exclude(request: Request, supplied?: string) {
    const address =
      supplied === undefined
        ? trafficClientAddress(request)
        : publicAddress(supplied);
    if (!address)
      throw new BadRequestException(
        'La API necesita una dirección IPv4 o IPv6 pública.',
      );
    await this.db.query(
      'INSERT IGNORE INTO traffic_excluded_ips (address) VALUES (?)',
      [address],
    );
    return this.list(request);
  }

  async remove(request: Request, supplied: string) {
    const address = publicAddress(supplied);
    if (!address)
      throw new BadRequestException(
        'Introduce una dirección IPv4 o IPv6 pública.',
      );
    await this.db.query('DELETE FROM traffic_excluded_ips WHERE address = ?', [
      address,
    ]);
    return this.list(request);
  }
}
