// Classify the host part of a Contact / Record-Route URI.
export type Scope = 'private' | 'cgnat' | 'loopback' | 'link-local' | 'documentation' | 'public' | 'hostname' | 'ipv6';

export function ipv4(host: string): number[] | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return null;
  const o = m.slice(1).map(Number);
  return o.every((x) => x <= 255) ? o : null;
}

export function scopeOf(host: string): Scope {
  const o = ipv4(host);
  if (!o) return host.includes(':') ? 'ipv6' : 'hostname';
  const [a, b, c] = o;
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return 'private'; // RFC 1918
  if (a === 100 && b >= 64 && b <= 127) return 'cgnat'; // RFC 6598 shared address space 100.64.0.0/10
  if (a === 127) return 'loopback';
  if (a === 169 && b === 254) return 'link-local';
  // RFC 5737 documentation ranges: treated as "public" stand-ins in the synthetic traces
  if ((a === 192 && b === 0 && c === 2) || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113)) return 'documentation';
  return 'public';
}

/** True when a peer on the public internet cannot send to this address. */
export const unroutable = (host: string) => ['private', 'cgnat', 'loopback', 'link-local'].includes(scopeOf(host));

export function hostOf(addr: string | undefined): string | undefined {
  if (!addr) return undefined;
  const v6 = /^\[([^\]]+)\](?::\d+)?$/.exec(addr);
  if (v6) return v6[1];
  return (addr.match(/:/g) ?? []).length > 1 ? addr : addr.replace(/:\d+$/, '');
}
