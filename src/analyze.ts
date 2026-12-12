// Why does a softphone show "Registered" while inbound calls never ring?
// Reads REGISTER / 200 OK (and optional INVITE) messages plus keepalive packets from a text trace and
// checks the three things that decide whether an INVITE to the AOR can reach a UA behind NAT:
//   1. what Contact the registrar actually stored (RFC 3261 10.3, RFC 3581 received/rport),
//   2. whether the NAT binding stays open until the next refresh (RFC 4787 REQ-5, RFC 5626 keepalives),
//   3. where the INVITE went and whether anything answered.
import { parseCapture, header, headerValues, parseUri, cseqOf, viaTransport, type SipMessage, type SipUri, type Keepalive } from './sip.ts';
import { scopeOf, unroutable, hostOf, type Scope } from './net.ts';

export type Severity = 'error' | 'warn' | 'info' | 'ok';
export interface Finding { severity: Severity; code: string; message: string }

export interface Options {
  /** Assumed NAT UDP mapping timeout in seconds. Default 120: the RFC 4787 REQ-5 floor
   * ("MUST NOT expire in less than two minutes"). Real NATs vary; pass the value you measured. */
  natTimeout?: number;
}
export const DEFAULT_NAT_TIMEOUT = 120;

export interface InviteInfo {
  callId: string;
  at: number; // s, first send
  sends: number;
  dst?: string;
  responses: number[];
}

export interface BindingReport {
  aor: string;
  transport: string;
  client?: string; // ip:port the registrar saw the REGISTER from
  registrar?: string;
  contactSent?: string;
  contactScope?: Scope;
  stored?: string; // Contact value in the 200 OK that belongs to this UA
  contactFixed: boolean;
  granted?: number; // s
  registers: number;
  challenges: number;
  registeredAt: number[]; // s, times of 200 OK
  keepalives: Record<string, number>;
  longestSilence?: { from: number; to: number; seconds: number; until: string };
  outbound: { requested: boolean; supported: boolean; flowTimer?: number };
  invites: InviteInfo[];
  natTimeout: number;
  findings: Finding[];
  likelyCause?: string;
  verdict: string[];
}

const SCOPE_LABEL: Record<Scope, string> = {
  private: 'an RFC 1918 private address', cgnat: 'RFC 6598 shared (carrier-grade NAT) space', loopback: 'a loopback address',
  'link-local': 'a link-local address', documentation: 'public (RFC 5737 documentation range)', public: 'public', hostname: 'a hostname', ipv6: 'IPv6',
};
const SCOPE_LABEL_V6: Partial<Record<Scope, string>> = {
  private: 'an IPv6 unique local address (RFC 4193 fc00::/7)', loopback: 'the IPv6 loopback address',
  'link-local': 'an IPv6 link-local address (fe80::/10)', documentation: 'public (RFC 3849 documentation range)', ipv6: 'global IPv6',
};
export function scopeLabel(host: string): string {
  const scope = scopeOf(host);
  if (!host.includes(':')) return SCOPE_LABEL[scope];
  if (/^\[?::ffff:/i.test(host)) return `${SCOPE_LABEL[scope]}, IPv4-mapped`;
  return SCOPE_LABEL_V6[scope] ?? SCOPE_LABEL[scope];
}

const fmt = (s: number) => `${s.toFixed(1)} s`;
// IPv6 hosts keep their brackets so hostOf() can split the port off again (RFC 3261 25.1 IPv6reference).
const hostPort = (u: SipUri) => `${u.host.includes(':') ? `[${u.host}]` : u.host}:${u.port ?? 5060}`;

/** Expiration the registrar granted for one Contact: its ;expires= param, else the Expires header (RFC 3261 10.2.4). */
export function grantedExpires(ok: SipMessage, contact: string): number | undefined {
  const m = /;\s*expires\s*=\s*(\d+)/i.exec(contact.replace(/<[^>]*>/, ''));
  if (m) return Number(m[1]);
  const e = header(ok, 'expires');
  return e && /^\d+$/.test(e.trim()) ? Number(e.trim()) : undefined;
}

/** The address a Contact really points at after registrar-side NAT fixing: Kamailio's
 * ;received="sip:ip:port" (fix_nated_register + received_avp), an ;alias=ip~port~proto, or the URI itself. */
export function effectiveTarget(contact: string): { addr: string; how: 'received' | 'alias' | 'uri' } | undefined {
  // Kamailio appends received to the Contact in the 200 OK; accept it outside or inside the <...>.
  const rcv = /;\s*received\s*=\s*"?([^";>]+)"?/i.exec(contact);
  if (rcv) { const u = parseUri(rcv[1]); if (u) return { addr: hostPort(u), how: 'received' }; }
  const u = parseUri(contact);
  if (!u) return undefined;
  const alias = typeof u.params.alias === 'string' ? /^([^~]+)~(\d+)/.exec(u.params.alias) : null;
  if (alias) return { addr: `${alias[1]}:${alias[2]}`, how: 'alias' };
  return { addr: hostPort(u), how: 'uri' };
}

const sameAddr = (a?: string, b?: string) => !!a && !!b && a.replace(/:5060$/, '') === b.replace(/:5060$/, '');

/** Source address from the top Via of a response (received + rport), RFC 3581 section 4. */
function viaSource(msg: SipMessage): { received?: string; rport?: string; sentBy?: string; rportFlag: boolean } {
  const v = headerValues(msg, 'via')[0] ?? '';
  const sentBy = /SIP\/2\.0\/[A-Z]+\s+([^;\s]+)/i.exec(v)?.[1];
  const rport = /;\s*rport(?:=(\d+))?/i.exec(v);
  return { sentBy, received: /;\s*received=([^;\s]+)/i.exec(v)?.[1], rport: rport?.[1], rportFlag: !!rport };
}

const isReg = (m: SipMessage) => cseqOf(m)?.method === 'REGISTER';
const aorOf = (m: SipMessage) => { const u = parseUri(header(m, 'to') ?? ''); return u ? `${u.scheme}:${u.user ? u.user + '@' : ''}${u.host}` : '?'; };

export function analyzeTrace(text: string, opts: Options = {}) {
  const natTimeout = opts.natTimeout ?? DEFAULT_NAT_TIMEOUT;
  const { messages, keepalives } = parseCapture(text);
  const t0 = Math.min(...[...messages, ...keepalives].map((m) => m.time ?? Infinity));
  const sec = (p: { time?: number }) => (p.time !== undefined && Number.isFinite(t0) ? (p.time - t0) / 1000 : undefined);
  const traceEnd = Math.max(0, ...[...messages, ...keepalives].map((m) => sec(m) ?? 0));

  const byAor = new Map<string, SipMessage[]>();
  for (const m of messages.filter(isReg)) {
    const k = aorOf(m);
    byAor.set(k, [...(byAor.get(k) ?? []), m]);
  }
  const bindings: BindingReport[] = [];
  for (const [aor, regMsgs] of byAor) bindings.push(analyzeBinding(aor, regMsgs, messages, keepalives, sec, traceEnd, natTimeout));
  return { messages: messages.length, keepalives: keepalives.length, bindings };
}

function analyzeBinding(
  aor: string, regMsgs: SipMessage[], all: SipMessage[], kas: Keepalive[],
  sec: (p: { time?: number }) => number | undefined, traceEnd: number, natTimeout: number,
): BindingReport {
  const f: Finding[] = [];
  const add = (severity: Severity, code: string, message: string) => f.push({ severity, code, message });
  const requests = regMsgs.filter((m) => m.isRequest);
  const responses = regMsgs.filter((m) => !m.isRequest && (m.status ?? 0) >= 200);
  const oks = responses.filter((m) => m.status === 200);
  const challenges = responses.filter((m) => m.status === 401 || m.status === 407).length;
  const first = requests[0];
  const lastOk = oks.at(-1);
  const transport = viaTransport(first) ?? first.transport ?? 'UDP';
  const udp = transport === 'UDP';

  // Where the REGISTER really came from: capture src, else received/rport from the response Via.
  const vs = lastOk ? viaSource(lastOk) : undefined;
  const client = first.src ?? (vs?.received ? `${vs.received}:${vs.rport ?? 5060}` : undefined);
  const registrar = first.dst;
  const lastReq = lastOk ? requests.filter((r) => header(r, 'call-id') === header(lastOk, 'call-id') && cseqOf(r)?.num === cseqOf(lastOk)?.num).at(-1) ?? requests.at(-1)! : requests.at(-1)!;
  const contactSent = headerValues(lastReq, 'contact')[0];
  const cu = contactSent ? parseUri(contactSent) : null;
  const contactScope = cu ? scopeOf(cu.host) : undefined;

  const report: BindingReport = {
    aor, transport, client, registrar, contactSent, contactScope, contactFixed: false, registers: requests.length, challenges,
    registeredAt: oks.map((o) => sec(o)).filter((t): t is number => t !== undefined),
    keepalives: {}, outbound: { requested: false, supported: false }, invites: [], natTimeout, findings: f, verdict: [],
  };

  // --- 1. Via: rport / received (RFC 3581) ---
  const topVia = headerValues(first, 'via')[0] ?? '';
  if (udp && !/;\s*rport\b/i.test(topVia)) {
    add('warn', 'VIA_NO_RPORT', `REGISTER top Via "${topVia.split(';')[0]}" has no ;rport. Without it the registrar answers to the Via sent-by port instead of the NAT's source port (RFC 3581 section 3: the client MAY include an empty rport to ask for symmetric response routing). Asterisk PJSIP force_rport=yes (default yes) treats every request as if rport were present.`);
  }
  if (lastOk && vs) {
    const sentHost = hostOf(vs.sentBy);
    if (!vs.received && client && sentHost && hostOf(client) !== sentHost) {
      add('warn', 'RESPONSE_NO_RECEIVED', `The 200 OK top Via has no received= although the REGISTER came from ${client} and Via says ${vs.sentBy}. RFC 3261 18.2.1 and RFC 3581 section 4 want the server to record the source IP there.`);
    } else if (vs.rportFlag && !vs.rport && client) {
      add('warn', 'RESPONSE_RPORT_EMPTY', 'The REGISTER asked for rport but the 200 OK Via carries no rport value, so the registrar did not record the source port (RFC 3581 section 4: it MUST set rport to the source port).');
    } else if (vs.received) {
      add('info', 'VIA_RECEIVED', `Registrar saw the REGISTER from ${vs.received}${vs.rport ? `:${vs.rport}` : ''} (Via received${vs.rport ? '/rport' : ''}); the UA put ${vs.sentBy} in its Via. ${client && sentHost && hostOf(client) !== sentHost ? 'That difference is the NAT.' : ''}`.trim());
    }
  }

  // --- Outbound (RFC 5626) state, needed to judge the stored Contact ---
  const ob = contactSent ? /;\s*reg-id\s*=/i.test(contactSent) && /\+sip\.instance\s*=/i.test(contactSent) : false;
  const requireOb = lastOk ? headerValues(lastOk, 'require').some((v) => v.toLowerCase() === 'outbound') : false;
  const ft = lastOk ? header(lastOk, 'flow-timer') : undefined;
  report.outbound = { requested: ob, supported: ob && requireOb, flowTimer: ft ? Number(ft) : undefined };
  // --- 2. What did the registrar store? ---
  if (!oks.length) {
    add('error', 'NOT_REGISTERED', `No 200 OK for any REGISTER (${responses.map((r) => r.status).join(', ') || 'no final response'}). This trace is not the "Registered but no ring" case.`);
  }
  let target: ReturnType<typeof effectiveTarget>;
  if (lastOk && cu) {
    const okContacts = headerValues(lastOk, 'contact');
    const mine = okContacts.find((c) => { const u = parseUri(c); return u && u.user === cu.user && (hostPort(u) === hostPort(cu) || sameAddr(hostPort(u), client)); }) ?? okContacts[0];
    report.stored = mine;
    report.granted = mine ? grantedExpires(lastOk, mine) : undefined;
    target = mine ? effectiveTarget(mine) : undefined;
    const sentPrivate = unroutable(cu.host);
    const clientPublic = client ? !unroutable(hostOf(client)!) : false;
    if (!mine) {
      add('warn', 'NO_CONTACT_IN_200', 'The 200 OK lists no Contact. RFC 3261 10.3 step 8: it MUST enumerate all current bindings, each with an expires parameter.');
    } else if (ob && requireOb && target && unroutable(hostOf(target.addr)!)) {
      report.contactFixed = true;
      add('ok', 'CONTACT_VIA_FLOW', `Stored Contact <${parseUri(mine)?.raw}> is ${scopeLabel(hostOf(target.addr)!)}, which is expected with SIP Outbound: the registrar sends INVITEs for this instance back over the flow the REGISTER arrived on (${client}), not to the Contact address (RFC 5626 sections 5.3 and 6).`);
    } else if (target && unroutable(hostOf(target.addr)!) && clientPublic) {
      add('error', 'CONTACT_STORED_PRIVATE', `REGISTER came from ${client}, but the registrar stored Contact <${parseUri(mine)?.raw}> (${scopeLabel(hostOf(target.addr)!)}) with no received/alias fix-up. RFC 3261 10.3 binds exactly the Contact the UA sent, so an INVITE to ${aor} is sent to ${target.addr}, which nobody outside the UA's LAN can reach.`);
    } else if (sentPrivate && target && sameAddr(target.addr, client)) {
      report.contactFixed = true;
      add('ok', 'CONTACT_FIXED', target.how === 'uri'
        ? `UA sent Contact <${cu.raw}> (${scopeLabel(cu.host)}); the registrar stored the source address ${target.addr} instead (Asterisk PJSIP rewrite_contact=yes behaves like this).`
        : `UA sent Contact <${cu.raw}> (${scopeLabel(cu.host)}); the registrar kept it but recorded the source ${target.addr} as ;${target.how} (Kamailio: fix_nated_register() with received_avp, or add_contact_alias()). INVITEs go to ${target.addr}.`);
    } else if (sentPrivate && target && target.how !== 'uri') {
      report.contactFixed = true;
      add('info', 'CONTACT_FIXED_OTHER', `Contact is ${scopeLabel(cu.host)} and the registrar recorded ${target.addr} (${target.how}), which is not the address the trace shows the REGISTER coming from (${client ?? '?'}).`);
    } else if (!sentPrivate) {
      add('info', 'CONTACT_PUBLIC', `UA sent a reachable Contact <${cu.raw}> (${scopeLabel(cu.host)}).${client && !sameAddr(hostPort(cu), client) ? ` It differs from the source ${client}; fine only if the UA really listens there (STUN-learned address, port forward).` : ''}`);
    }
  }

  // --- 3. Outbound (RFC 5626) ---
  if (ob && requireOb) {
    add('info', 'OUTBOUND_IN_USE', `SIP Outbound flow: Contact has +sip.instance and reg-id, 200 OK has Require: outbound${ft ? `, Flow-Timer: ${ft}` : ''}. The registrar routes INVITEs back over this flow and the UA MUST keep it alive (RFC 5626 4.4${ft ? `: keepalives at least every ${ft} s` : ''}).`);
  } else if (ob) {
    add('warn', 'OUTBOUND_NOT_SUPPORTED', 'Contact has +sip.instance and reg-id, but the 200 OK has no Require: outbound. RFC 5626 4.2.1: then "the UA has potentially registered an un-routable contact".');
  } else {
    add('info', 'OUTBOUND_ABSENT', 'No ;reg-id / +sip.instance in the Contact: RFC 5626 Outbound is not in use, so nothing in the protocol obliges the UA to send keepalives; the NAT binding lives only as long as packets keep flowing.');
  }

  // --- 4. Keepalives and the NAT binding (only outbound packets reliably refresh it: RFC 4787 REQ-6) ---
  const fromClient = (p: { src?: string }) => !!client && sameAddr(p.src, client);
  const toClient = (p: { dst?: string }) => !!client && sameAddr(p.dst, client);
  const okOptions = all.filter((m) => !m.isRequest && cseqOf(m)?.method === 'OPTIONS' && fromClient(m));
  const optReqToClient = all.filter((m) => m.isRequest && m.method === 'OPTIONS' && toClient(m));
  const kaOut = kas.filter(fromClient);
  const kaIn = kas.filter(toClient);
  const count = (k: string, n: number) => { if (n) report.keepalives[k] = n; };
  count('re-REGISTER', Math.max(0, oks.length - 1));
  count('OPTIONS from UA', all.filter((m) => m.isRequest && m.method === 'OPTIONS' && fromClient(m)).length);
  count('OPTIONS answered by UA', okOptions.length);
  for (const k of ['crlf-ping', 'crlf-pong', 'stun', 'udp-ping'] as const) count(`${k} from UA`, kaOut.filter((x) => x.kind === k).length);
  count('CRLF pong to UA', kaIn.filter((x) => x.kind === 'crlf-pong').length);
  const pingsIn = kaIn.filter((x) => x.kind !== 'crlf-pong');
  count('pings to UA (inbound only)', pingsIn.length + Math.max(0, optReqToClient.length - okOptions.length));

  const invites = collectInvites(aor, all, client, sec);
  report.invites = invites;
  const firstOk = report.registeredAt[0];
  const firstUnanswered = invites.find((i) => !i.responses.some((s) => s >= 100));
  const windowEnd = firstUnanswered?.at ?? traceEnd;
  const untilLabel = firstUnanswered ? 'the INVITE' : 'end of trace';
  if (firstOk !== undefined) {
    const out = [...all.filter(fromClient), ...kaOut].map((p) => sec(p)).filter((t): t is number => t !== undefined && t >= firstOk && t <= windowEnd).sort((a, b) => a - b);
    const pts = [firstOk, ...out.filter((t) => t > firstOk), windowEnd];
    const gaps: Array<{ from: number; to: number; seconds: number; until: string }> = [];
    for (let i = 1; i < pts.length; i++) gaps.push({ from: pts[i - 1], to: pts[i], seconds: pts[i] - pts[i - 1], until: i === pts.length - 1 ? untilLabel : 'next packet from the UA' });
    const best = gaps.reduce((a, g) => (g.seconds > a.seconds ? g : a), { from: firstOk, to: firstOk, seconds: 0, until: untilLabel });
    const beforeInvite = firstUnanswered ? gaps.at(-1) : undefined;
    report.longestSilence = best;
    const nonRegister = Object.entries(report.keepalives).some(([k]) => k !== 're-REGISTER' && !k.startsWith('pings to UA') && !k.startsWith('CRLF pong'));
    const ftLimit = report.outbound.flowTimer;

    if (report.granted !== undefined && report.granted > natTimeout && udp && !nonRegister) {
      add('warn', 'EXPIRES_EXCEEDS_NAT_TIMEOUT', `Registrar granted ${report.granted} s, longer than the assumed NAT UDP timeout of ${natTimeout} s (--nat-timeout), and no keepalive traffic from the UA is in the trace. Between re-REGISTERs the binding can sit idle for up to ${report.granted} s.`);
    }
    if ((pingsIn.length || optReqToClient.length) && !okOptions.length && !kaOut.length) {
      add('warn', 'KEEPALIVE_INBOUND_ONLY', `The server sends ${pingsIn.length + optReqToClient.length} ping(s) to the UA but nothing comes back. RFC 4787 REQ-6 only requires NATs to refresh on outbound packets, so inbound-only pings may not keep the binding (the Kamailio nathelper docs say the same of its 4-byte UDP ping).`);
    }
    if (nonRegister) {
      const kinds = Object.entries(report.keepalives).filter(([k]) => k !== 're-REGISTER' && !k.startsWith('pings to UA') && !k.startsWith('CRLF pong')).map(([k, n]) => `${n}x ${k}`).join(', ');
      if (best.seconds <= natTimeout) add('ok', 'KEEPALIVE_OK', `Keepalive traffic from the UA (${kinds}); longest silence ${fmt(best.seconds)}, under the assumed NAT timeout of ${natTimeout} s.`);
      else add('warn', 'KEEPALIVE_TOO_SLOW', `Keepalive traffic from the UA (${kinds}), but the longest silence is ${fmt(best.seconds)}, over the assumed NAT timeout of ${natTimeout} s.`);
    }
    if (ftLimit && best.seconds > ftLimit) {
      add('warn', 'FLOW_TIMER_MISSED', `Flow-Timer is ${ftLimit} s but the UA was silent for ${fmt(best.seconds)}. RFC 5626 4.4: "The UA MUST send keep-alives at least as often as this number of seconds."`);
    }
    if (best.seconds > natTimeout && udp) {
      const g = beforeInvite && beforeInvite.seconds > natTimeout ? beforeInvite : best;
      const earlier = g !== best ? ` An earlier gap already exceeded it; after a mapping is gone, the UA's next packet can open a new one, possibly on a different public port than the ${client} the registrar stored (longest gap: ${fmt(best.seconds)}).` : '';
      add('error', 'BINDING_LIKELY_EXPIRED', `No packet from the UA for ${fmt(g.seconds)} (${fmt(g.from)} -> ${fmt(g.to)}, ${g.until}). With a NAT UDP timeout of ${natTimeout} s the mapping for ${client} would be gone at ${fmt(g.from + natTimeout)}${firstUnanswered && g.to === firstUnanswered.at ? `, before the INVITE at ${fmt(firstUnanswered.at)}` : ''}. The registrar still shows the binding as valid.${earlier}`);
    } else if (best.seconds > natTimeout) {
      add('warn', 'FLOW_IDLE', `${transport} flow idle for ${fmt(best.seconds)} (${fmt(best.from)} -> ${fmt(best.to)}). NAT and firewall timers for TCP are usually longer than for UDP, but RFC 5626 still wants double-CRLF keepalives on the flow.`);
    }
    if (report.granted !== undefined) {
      const lastReg = report.registeredAt.at(-1)!;
      for (const inv of invites) if (inv.at > lastReg + report.granted) add('error', 'REGISTRATION_EXPIRED', `INVITE at ${fmt(inv.at)} is after the binding expired (${fmt(lastReg)} + ${report.granted} s) and no refresh is in the trace.`);
    }
  }

  // --- 5. INVITEs to the AOR ---
  for (const inv of invites) {
    const dstHost = hostOf(inv.dst);
    const rang = inv.responses.find((s) => s === 180 || s === 183 || (s >= 200 && s < 300));
    if (dstHost && unroutable(dstHost)) {
      add('error', 'INVITE_TO_UNROUTABLE', `INVITE for ${aor} (${inv.callId}) at ${fmt(inv.at)} is sent to ${inv.dst}, ${scopeLabel(dstHost)} taken from the stored Contact. ${inv.responses.length ? '' : `Sent ${inv.sends}x, no response.`}`.trim());
    } else if (rang) {
      add('ok', 'INVITE_RINGS', `INVITE at ${fmt(inv.at)} to ${inv.dst ?? '?'} got ${inv.responses.filter((s) => s >= 100).join(', ')}: the phone rings.`);
    } else if (!inv.responses.some((s) => s >= 100)) {
      add('error', 'INVITE_UNANSWERED', `INVITE at ${fmt(inv.at)} to ${inv.dst ?? '?'} sent ${inv.sends}x with no response at all (not even 100 Trying). The registrar thinks the UA is there; the packets are not reaching it.`);
    } else {
      add('info', 'INVITE_TRYING_ONLY', `INVITE at ${fmt(inv.at)} got only ${inv.responses.join(', ')}.`);
    }
  }

  report.likelyCause = pickCause(f);
  report.verdict = verdict(report);
  return report;
}

function collectInvites(aor: string, all: SipMessage[], client: string | undefined, sec: (p: { time?: number }) => number | undefined): InviteInfo[] {
  const user = /^sips?:([^@]+)@/.exec(aor)?.[1];
  const out = new Map<string, InviteInfo>();
  for (const m of all) {
    if (!m.isRequest || m.method !== 'INVITE' || (client && sameAddr(m.src, client))) continue;
    const ru = m.requestUri ? parseUri(m.requestUri) : null;
    const to = parseUri(header(m, 'to') ?? '');
    if (user && ru?.user !== user && to?.user !== user) continue;
    const id = header(m, 'call-id') ?? '?';
    const t = sec(m) ?? 0;
    const cur = out.get(id);
    if (cur) cur.sends++;
    else out.set(id, { callId: id, at: t, sends: 1, dst: m.dst, responses: [] });
  }
  for (const inv of out.values()) {
    inv.responses = [...new Set(all.filter((m) => !m.isRequest && header(m, 'call-id') === inv.callId && cseqOf(m)?.method === 'INVITE'
      && (!inv.dst || !m.src || sameAddr(m.src, inv.dst))).map((m) => m.status!))];
  }
  return [...out.values()];
}

const CAUSE_ORDER = ['INVITE_TO_UNROUTABLE', 'CONTACT_STORED_PRIVATE', 'BINDING_LIKELY_EXPIRED', 'REGISTRATION_EXPIRED', 'NOT_REGISTERED', 'INVITE_UNANSWERED', 'OUTBOUND_NOT_SUPPORTED', 'KEEPALIVE_TOO_SLOW', 'FLOW_TIMER_MISSED', 'EXPIRES_EXCEEDS_NAT_TIMEOUT', 'VIA_NO_RPORT', 'RESPONSE_NO_RECEIVED', 'RESPONSE_RPORT_EMPTY', 'KEEPALIVE_INBOUND_ONLY'];
const pickCause = (f: Finding[]) => CAUSE_ORDER.find((c) => f.some((x) => x.code === c));

export const FIXES: Record<string, string> = {
  contact: 'Registrar-side contact fixing. Kamailio: fix_nated_register() before save(), with received_avp set to the same AVP in nathelper and registrar (or add_contact_alias() + handle_ruri_alias()); fix_nated_contact() for dialog-forming requests. Asterisk PJSIP: rewrite_contact=yes on the endpoint (with force_rport=yes, and max_contacts=1 + remove_existing=yes on the AoR so refreshes replace the old contact).',
  keepalive: 'Keep the NAT binding warm with packets *from* the UA more often than the NAT timeout: client keepalives (RFC 5626 4.4: STUN for UDP, double-CRLF for TCP/TLS), or server pings the UA must answer (Kamailio nathelper natping_interval with sipping_from for SIP OPTIONS pings, or nat_traversal nat_keepalive(); Asterisk qualify_frequency on the AoR). Or have the registrar grant a shorter Expires so the re-REGISTER itself refreshes the binding.',
  expired: 'The UA stopped refreshing. Check why its re-REGISTER failed or never left (RFC 3261 10.2.4: refresh before the granted interval elapses).',
  rport: 'Add ;rport to the UA Via (RFC 3581) or make the server act as if it were there (Asterisk force_rport=yes); make sure the registrar records received/rport.',
  outbound: 'Either enable RFC 5626 Outbound on the registrar/edge proxy (Require: outbound, Flow-Timer) or stop advertising reg-id/+sip.instance and fall back to registrar-side contact fixing plus keepalives.',
  path: 'The registrar did its part; trace the INVITE further: firewall, SIP ALG, or a NAT that changed the mapping (compare the INVITE destination with the latest REGISTER source).',
};
const CAUSE_FIX: Record<string, string> = {
  INVITE_TO_UNROUTABLE: 'contact', CONTACT_STORED_PRIVATE: 'contact', BINDING_LIKELY_EXPIRED: 'keepalive', KEEPALIVE_TOO_SLOW: 'keepalive', FLOW_TIMER_MISSED: 'keepalive',
  EXPIRES_EXCEEDS_NAT_TIMEOUT: 'keepalive', KEEPALIVE_INBOUND_ONLY: 'keepalive', REGISTRATION_EXPIRED: 'expired', VIA_NO_RPORT: 'rport', RESPONSE_NO_RECEIVED: 'rport',
  RESPONSE_RPORT_EMPTY: 'rport', OUTBOUND_NOT_SUPPORTED: 'outbound', INVITE_UNANSWERED: 'path',
};

function verdict(r: BindingReport): string[] {
  const v: string[] = [];
  if (r.registeredAt.length) v.push(`Registered: ${r.registeredAt.length} x 200 OK${r.granted !== undefined ? `, granted ${r.granted} s` : ''}. The softphone shows "Registered" either way.`);
  if (r.longestSilence) v.push(`Longest silence from the UA: ${fmt(r.longestSilence.seconds)} (assumed NAT timeout ${r.natTimeout} s).`);
  const errors = r.findings.filter((x) => x.severity === 'error');
  if (!r.likelyCause || (!errors.length && !r.findings.some((x) => x.severity === 'warn'))) { v.push('Looks correct: the stored target is reachable and the NAT binding stays warm.'); return v; }
  v.push(`Likely cause: ${r.likelyCause}.`);
  const fix = CAUSE_FIX[r.likelyCause];
  if (fix) v.push(`Fix: ${FIXES[fix]}`);
  // a second, independent problem gets its own line
  const second = CAUSE_ORDER.find((c) => c !== r.likelyCause && c !== 'INVITE_UNANSWERED' && CAUSE_FIX[c] && CAUSE_FIX[c] !== fix && r.findings.some((x) => x.code === c && x.severity !== 'info'));
  if (second) v.push(`Also: ${second} -> ${FIXES[CAUSE_FIX[second]]}`);
  return v;
}
