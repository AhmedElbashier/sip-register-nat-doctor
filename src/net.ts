// Classify the host part of a Contact / Record-Route URI.
export type Scope = 'private' | 'cgnat' | 'loopback' | 'link-local' | 'documentation' | 'public' | 'hostname' | 'ipv6';

export function ipv4(host: string): number[] | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
  if (!m) return null;
  const o = m.slice(1).map(Number);
  return o.every((x) => x <= 255) ? o : null;
}

/** Parse an IPv6 literal (brackets, `::` shorthand, dotted IPv4 tail, %zone) into 8 hextets. */
export function ipv6(host: string): number[] | null {
  let h = host.replace(/^\[|\]$/g, '').replace(/%.*$/, '');
  if (!h.includes(':')) return null;
  const tail = /(\d+\.\d+\.\d+\.\d+)$/.exec(h);
  if (tail) {
    const o = ipv4(tail[1]);
    if (!o) return null;
    h = h.slice(0, -tail[1].length) + `${((o[0] << 8) | o[1]).toString(16)}:${((o[2] << 8) | o[3]).toString(16)}`;
  }
  const parts = h.split('::');
  if (parts.length > 2) return null;
  const side = (s: string) => (s ? s.split(':') : []);
  const head = side(parts[0]);
  const rest = parts.length === 2 ? side(parts[1]) : [];
  const fill = 8 - head.length - rest.length;
  if (parts.length === 2 ? fill < 1 : fill !== 0) return null;
  const groups = [...head, ...Array(parts.length === 2 ? fill : 0).fill('0'), ...rest];
  if (!groups.every((g) => /^[0-9a-f]{1,4}$/i.test(g))) return null;
  return groups.map((g) => parseInt(g, 16));
}

function scopeOf6(g: number[]): Scope {
  // ::ffff:a.b.c.d (RFC 4291 2.5.5.2), what dual-stack sockets and some SBC logs print for IPv4 peers.
  if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) {
    return scopeOf(`${g[6] >> 8}.${g[6] & 255}.${g[7] >> 8}.${g[7] & 255}`);
  }
  if (g.slice(0, 7).every((x) => x === 0) && g[7] === 1) return 'loopback'; // ::1
  if ((g[0] & 0xfe00) === 0xfc00) return 'private'; // fc00::/7 unique local (RFC 4193)
  if ((g[0] & 0xffc0) === 0xfe80) return 'link-local'; // fe80::/10
  if (g[0] === 0x2001 && g[1] === 0x0db8) return 'documentation'; // 2001:db8::/32 (RFC 3849)
  return 'ipv6';
}

export function scopeOf(host: string): Scope {
  const o = ipv4(host);
  if (!o) {
    const g = ipv6(host);
    if (g) return scopeOf6(g);
    return host.includes(':') ? 'ipv6' : 'hostname';
  }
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
