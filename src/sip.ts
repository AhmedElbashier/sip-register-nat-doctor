// Minimal SIP trace parsing: just enough to follow REGISTER / 200 OK, keepalives and
// the INVITE that should ring. Not a full RFC 3261 parser on purpose.

export interface Packet {
  transport?: 'UDP' | 'TCP' | 'TLS';
  time?: number; // ms since epoch (from the capture header line)
  src?: string; // "ip:port"
  dst?: string;
}

export interface SipMessage extends Packet {
  index: number; // position in the trace
  startLine: string;
  isRequest: boolean;
  method?: string;
  requestUri?: string;
  status?: number;
  headers: Array<{ name: string; value: string }>;
  body: string;
}

// RFC 3261 section 7.3.3 compact header forms.
const COMPACT: Record<string, string> = {
  v: 'via', m: 'contact', f: 'from', t: 'to', i: 'call-id',
  c: 'content-type', l: 'content-length', k: 'supported', s: 'subject', e: 'content-encoding',
};

export const canonicalName = (name: string) => {
  const n = name.trim().toLowerCase();
  return COMPACT[n] ?? n;
};

// ngrep -W byline / sngrep text export style capture line, e.g.
//   U 2026/11/29 10:00:00.500000 192.0.2.10:5060 -> 198.51.100.20:5060
//   T 2026/11/29 10:00:00.500000 192.0.2.10:5060 -> 198.51.100.20:5060
//   2026/11/29 10:00:00.500000 192.0.2.10:5060 -> 198.51.100.20:5060
const CAPTURE = /^(?:([UTS])\s+)?(\d{4})[/-](\d{2})[/-](\d{2})[ T](\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?\s+(\S+)\s+->\s+(\S+)/;

export function parseCaptureLine(line: string): Packet | null {
  const m = CAPTURE.exec(line.trim());
  if (!m) return null;
  const [, proto, y, mo, d, h, mi, s, frac = '0', src, dst] = m;
  const ms = Number((frac + '000000').slice(0, 6)) / 1000;
  return {
    transport: proto === 'T' ? 'TCP' : proto === 'S' ? 'TLS' : proto === 'U' ? 'UDP' : undefined,
    time: Date.UTC(+y, +mo - 1, +d, +h, +mi, +s) + ms,
    src, dst,
  };
}

export function parseSipMessage(raw: string, index = 0, packet: Packet = {}): SipMessage {
  const text = raw.replace(/\r\n/g, '\n').replace(/^\n+/, '');
  const split = text.indexOf('\n\n');
  const head = split === -1 ? text : text.slice(0, split);
  const body = split === -1 ? '' : text.slice(split + 2);
  const lines = head.split('\n');
  const startLine = lines.shift()?.trim() ?? '';
  const headers: SipMessage['headers'] = [];
  for (const line of lines) {
    if (/^[ \t]/.test(line) && headers.length) { // header folding
      headers[headers.length - 1].value += ' ' + line.trim();
      continue;
    }
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    headers.push({ name: canonicalName(line.slice(0, idx)), value: line.slice(idx + 1).trim() });
  }
  const resp = /^SIP\/2\.0\s+(\d{3})/i.exec(startLine);
  const req = /^([A-Z]+)\s+(\S+)\s+SIP\/2\.0$/i.exec(startLine);
  if (!resp && !req) throw new Error(`Not a SIP start line: "${startLine}"`);
  return {
    ...packet, index, startLine, headers, body,
    isRequest: !!req,
    method: req ? req[1].toUpperCase() : undefined,
    requestUri: req ? req[2] : undefined,
    status: resp ? Number(resp[1]) : undefined,
  };
}

/** A non-SIP packet in the trace: a keepalive (RFC 5626 double-CRLF ping / CRLF pong,
 * a STUN binding request/response, or an opaque UDP ping such as a 4-byte zero packet). */
export interface Keepalive extends Packet {
  index: number;
  kind: 'crlf-ping' | 'crlf-pong' | 'stun' | 'udp-ping';
}

/** How a keepalive block is written in a text trace (the payload after the capture line). */
export function keepaliveKind(payload: string): Keepalive['kind'] | null {
  const p = payload.trim().toUpperCase().replace(/\\R\\N/g, 'CRLF').replace(/[<>\s]+/g, ' ').trim();
  if (p === 'CRLF CRLF' || p === 'CRLFCRLF') return 'crlf-ping';
  if (p === 'CRLF') return 'crlf-pong';
  if (p.startsWith('STUN')) return 'stun';
  if (p === '' || /^(00\s*){1,8}$/.test(p) || /^(NAT )?PING\b/.test(p) || /^(\.)+$/.test(p)) return 'udp-ping';
  return null;
}

/** Split a text trace into SIP messages and keepalive packets. Blocks are separated by a line of
 * `---`; an optional capture line (time, src -> dst) may precede each block; `#` lines are comments.
 * A block whose payload is `CRLF CRLF`, `CRLF`, `STUN ...`, `00 00 00 00` or empty is a keepalive. */
export function parseCapture(text: string): { messages: SipMessage[]; keepalives: Keepalive[] } {
  const messages: SipMessage[] = [];
  const keepalives: Keepalive[] = [];
  let index = 0;
  for (const block of text.replace(/\r\n/g, '\n').split(/^---\s*$/m)) {
    const lines = block.split('\n');
    let packet: Packet = {};
    let sawCapture = false;
    while (lines.length) {
      const l = lines[0];
      if (!l.trim() || l.startsWith('#')) { lines.shift(); continue; }
      const cap = parseCaptureLine(l);
      if (cap) { packet = cap; sawCapture = true; lines.shift(); continue; }
      break;
    }
    const payload = lines.join('\n');
    const ka = sawCapture ? keepaliveKind(payload) : null;
    if (ka) { keepalives.push({ ...packet, index: index++, kind: ka }); continue; }
    if (!payload.trim()) continue;
    messages.push(parseSipMessage(payload, index++, packet));
  }
  return { messages, keepalives };
}

export const parseTrace = (text: string): SipMessage[] => parseCapture(text).messages;

export const header = (msg: SipMessage, name: string) => msg.headers.find((h) => h.name === canonicalName(name))?.value;

/** All values of a header, splitting comma-separated lists that are outside <...> and quotes. */
export function headerValues(msg: SipMessage, name: string): string[] {
  const want = canonicalName(name);
  return msg.headers.filter((h) => h.name === want).flatMap((h) => splitList(h.value));
}

export function splitList(v: string): string[] {
  const out: string[] = [];
  let cur = '', angle = 0, quote = false;
  for (const ch of v) {
    if (ch === '"') quote = !quote;
    if (!quote && ch === '<') angle++;
    if (!quote && ch === '>') angle--;
    if (ch === ',' && !angle && !quote) { if (cur.trim()) out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

export interface SipUri {
  raw: string;
  scheme: string;
  user?: string;
  host: string;
  port?: number;
  params: Record<string, string | true>;
}

/** Parse the URI part of a name-addr / addr-spec ("Bob" <sip:bob@192.0.2.1:5060;transport=tcp>;expires=60). */
export function parseUri(value: string): SipUri | null {
  const inAngle = /<([^>]*)>/.exec(value);
  const raw = (inAngle ? inAngle[1] : value.split(/[;\s]/)[0]).trim();
  const m = /^(sips?):(?:([^@]*)@)?(\[[^\]]+\]|[^:;?]+)(?::(\d+))?((?:;[^?]*)?)/i.exec(raw);
  if (!m) return null;
  const params: SipUri['params'] = {};
  for (const p of (m[5] ?? '').split(';').filter(Boolean)) {
    const [k, v] = p.split('=');
    params[k.toLowerCase()] = v === undefined ? true : v;
  }
  return { raw, scheme: m[1].toLowerCase(), user: m[2], host: m[3].replace(/^\[|\]$/g, ''), port: m[4] ? Number(m[4]) : undefined, params };
}

export const tagOf = (v: string | undefined) => (v ? /;\s*tag=([^;>\s]+)/i.exec(v.replace(/<[^>]*>/, ''))?.[1] : undefined);

export function cseqOf(msg: SipMessage): { num: number; method: string } | undefined {
  const m = /^(\d+)\s+([A-Z]+)/i.exec(header(msg, 'cseq') ?? '');
  return m ? { num: Number(m[1]), method: m[2].toUpperCase() } : undefined;
}

/** Transport from the top Via ("SIP/2.0/UDP host"). */
export function viaTransport(msg: SipMessage): string | undefined {
  return /SIP\/2\.0\/([A-Z]+)/i.exec(headerValues(msg, 'via')[0] ?? '')?.[1].toUpperCase();
}
