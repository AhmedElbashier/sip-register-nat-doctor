// Writes the SYNTHETIC traces in traces/. Every address is from RFC 5737 (documentation),
// RFC 1918 (private) or RFC 6598 (shared/CGNAT) space. Nothing here was captured from a real network.
// All traces are "captured at the registrar" (198.51.100.10), which is where you usually have tcpdump.
// usage: node scripts/gen-traces.ts
import { writeFileSync } from 'node:fs';

const BASE = Date.UTC(2026, 11, 3, 9, 0, 0);
const stamp = (s: number) => {
  const ms = s * 1000;
  const d = new Date(BASE + Math.floor(ms));
  const p = (n: number, w = 2) => String(n).padStart(w, '0');
  const us = Math.round((ms - Math.floor(ms)) * 1000) + d.getUTCMilliseconds() * 1000;
  return `${d.getUTCFullYear()}/${p(d.getUTCMonth() + 1)}/${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}.${p(us, 6)}`;
};
type Msg = { t: number; src: string; dst: string; proto?: 'U' | 'T'; text: string };
const write = (file: string, comment: string, msgs: Msg[]) => {
  const blocks = msgs.sort((a, b) => a.t - b.t).map((m) => `${m.proto ?? 'U'} ${stamp(m.t)} ${m.src} -> ${m.dst}\n${m.text.trim()}\n`);
  writeFileSync(new URL(`../traces/${file}`, import.meta.url), comment.trim().split('\n').map((l) => `# ${l}`).join('\n') + '\n' + blocks.join('---\n'));
};

const REG = '198.51.100.10:5060'; // registrar / PBX (documentation range)
const NAT = '203.0.113.7'; // the home/office NAT's public address (documentation range)
const CALLER = '192.0.2.30:5060'; // whoever calls ext 1001

interface Ua {
  id: string; user: string; lan: string; pub: string; proto?: 'UDP' | 'TCP';
  rport?: boolean; contactExtra?: string;
}
const tp = (u: Ua) => u.proto ?? 'UDP';
const P = (u: Ua) => (tp(u) === 'TCP' ? 'T' : 'U') as 'U' | 'T';

function register(u: Ua, cseq: number, expires: number, auth = false) {
  return `REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/${tp(u)} ${u.lan};${u.rport === false ? '' : 'rport;'}branch=z9hG4bK-${u.id}-${cseq}
Max-Forwards: 70
From: <sip:${u.user}@example.com>;tag=${u.id}-ua
To: <sip:${u.user}@example.com>
Call-ID: reg-${u.id}@${u.lan.split(':')[0]}
CSeq: ${cseq} REGISTER
Contact: <sip:${u.user}@${u.lan}${tp(u) === 'TCP' ? ';transport=tcp' : ''}>${u.contactExtra ?? ''}
Expires: ${expires}
${auth ? `Authorization: Digest username="${u.user}", realm="example.com", nonce="c3ludGhldGlj", uri="sip:example.com", response="00000000000000000000000000000000", algorithm=MD5\n` : ''}Supported: path${u.contactExtra?.includes('reg-id') ? ', outbound' : ''}
User-Agent: synthetic-softphone/0.1
Content-Length: 0`;
}
function response(u: Ua, cseq: number, status: string, extra: string, via: 'full' | 'received-only' | 'none' = 'full') {
  const [pip, pport] = u.pub.split(':');
  const v = `Via: SIP/2.0/${tp(u)} ${u.lan};${via === 'full' ? `rport=${pport};received=${pip};` : via === 'received-only' ? `received=${pip};` : ''}branch=z9hG4bK-${u.id}-${cseq}`;
  return `SIP/2.0 ${status}
${v}
From: <sip:${u.user}@example.com>;tag=${u.id}-ua
To: <sip:${u.user}@example.com>;tag=${u.id}-reg
Call-ID: reg-${u.id}@${u.lan.split(':')[0]}
CSeq: ${cseq} REGISTER
${extra}${extra ? '\n' : ''}Content-Length: 0`;
}
const challenge = (u: Ua, cseq: number) => response(u, cseq, '401 Unauthorized', 'WWW-Authenticate: Digest realm="example.com", nonce="c3ludGhldGlj", algorithm=MD5');
const okReg = (u: Ua, cseq: number, contact: string, extra = '', via: 'full' | 'received-only' | 'none' = 'full') =>
  response(u, cseq, '200 OK', `Contact: ${contact}\n${extra}${extra ? '\n' : ''}Date: Thu, 03 Dec 2026 09:00:00 GMT`, via);

/** REGISTER (401) REGISTER+auth (200) at time t, returns messages. */
function registerFlow(u: Ua, t: number, cseq: number, expires: number, contact200: string, opts: { challenge?: boolean; extra?: string; via?: 'full' | 'received-only' | 'none' } = {}): Msg[] {
  const m: Msg[] = [];
  let c = cseq;
  if (opts.challenge) {
    m.push({ t, src: u.pub, dst: REG, proto: P(u), text: register(u, c, expires) });
    m.push({ t: t + 0.012, src: REG, dst: u.pub, proto: P(u), text: challenge(u, c) });
    c++; t += 0.04;
  }
  m.push({ t, src: u.pub, dst: REG, proto: P(u), text: register(u, c, expires, !!opts.challenge) });
  m.push({ t: t + 0.015, src: REG, dst: u.pub, proto: P(u), text: okReg(u, c, contact200, opts.extra, opts.via) });
  return m;
}

// RFC 3261 17.1.1.2 Timer A: INVITE over UDP retransmitted at T1, 2*T1, 4*T1 ... until Timer B = 64*T1.
const timerA = () => { const o = [0]; for (let t = 0, iv = 0.5; (t += iv) < 32; iv *= 2) o.push(t); return o; };
const invite = (u: Ua, callId: string, dst: string) => `INVITE sip:${u.user}@${dst}${tp(u) === 'TCP' ? ';transport=tcp' : ''} SIP/2.0
Via: SIP/2.0/${tp(u)} 198.51.100.10:5060;branch=z9hG4bK-inv-${callId.slice(0, 6)}
Via: SIP/2.0/UDP ${CALLER};received=192.0.2.30;branch=z9hG4bK-caller-${callId.slice(0, 6)}
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-${callId.slice(0, 4)}
To: <sip:${u.user}@example.com>
Call-ID: ${callId}
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0`;
const inviteResp = (u: Ua, callId: string, status: string) => `SIP/2.0 ${status}
Via: SIP/2.0/${tp(u)} 198.51.100.10:5060;branch=z9hG4bK-inv-${callId.slice(0, 6)}
Via: SIP/2.0/UDP ${CALLER};received=192.0.2.30;branch=z9hG4bK-caller-${callId.slice(0, 6)}
From: "Front desk" <sip:2000@example.net>;tag=c-${callId.slice(0, 4)}
To: <sip:${u.user}@example.com>${status.startsWith('100') ? '' : `;tag=${u.id}-call`}
Call-ID: ${callId}
CSeq: 1 INVITE${status.startsWith('100') ? '' : `\nContact: <sip:${u.user}@${u.lan}>`}
Content-Length: 0`;
/** INVITE that nobody answers: Timer A retransmissions. */
const deadInvite = (u: Ua, t: number, callId: string, dst: string): Msg[] => timerA().map((dt) => ({ t: t + dt, src: REG, dst, proto: P(u), text: invite(u, callId, dst) }));
const ringingInvite = (u: Ua, t: number, callId: string, dst: string): Msg[] => [
  { t, src: REG, dst, proto: P(u), text: invite(u, callId, dst) },
  { t: t + 0.03, src: u.pub, dst: REG, proto: P(u), text: inviteResp(u, callId, '100 Trying') },
  { t: t + 0.09, src: u.pub, dst: REG, proto: P(u), text: inviteResp(u, callId, '180 Ringing') },
];
const options = (u: Ua, n: number, fromUa: boolean) => fromUa
  ? `OPTIONS sip:example.com SIP/2.0
Via: SIP/2.0/${tp(u)} ${u.lan};rport;branch=z9hG4bK-opt-${u.id}-${n}
Max-Forwards: 70
From: <sip:${u.user}@example.com>;tag=o${n}
To: <sip:example.com>
Call-ID: opt-${u.id}-${n}@${u.lan.split(':')[0]}
CSeq: ${n} OPTIONS
Content-Length: 0`
  : `OPTIONS sip:${u.user}@${u.pub} SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-${u.id}-${n}
Max-Forwards: 70
From: <sip:qualify@example.com>;tag=q${n}
To: <sip:${u.user}@${u.pub}>
Call-ID: qualify-${u.id}-${n}@198.51.100.10
CSeq: ${n} OPTIONS
Content-Length: 0`;
const optionsOk = (u: Ua, n: number) => `SIP/2.0 200 OK
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-${u.id}-${n}
From: <sip:qualify@example.com>;tag=q${n}
To: <sip:${u.user}@${u.pub}>;tag=${u.id}-q
Call-ID: qualify-${u.id}-${n}@198.51.100.10
CSeq: ${n} OPTIONS
Content-Length: 0`;

const HDR = 'SYNTHETIC trace written for sip-register-nat-doctor. Not captured from any real network.\nCaptured at the registrar 198.51.100.10. The UA sits behind a NAT whose public address is 203.0.113.7.';

// 01: registrar fixes the Contact (;received=, Kamailio fix_nated_register style), grants 60 s, the UA
// re-REGISTERs every ~55 s, the INVITE at 300 s rings.
{
  const u: Ua = { id: '01', user: '1001', lan: '192.168.1.20:5060', pub: `${NAT}:40123` };
  const m: Msg[] = [];
  let cseq = 1;
  for (let i = 0, t = 0; t < 300; i++, t += 55) {
    m.push(...registerFlow(u, t, cseq, 60, `<sip:1001@192.168.1.20:5060>;expires=60;received="sip:${u.pub}"`, { challenge: i === 0 }));
    cseq += i === 0 ? 2 : 1;
  }
  m.push(...ringingInvite(u, 300, 'call-01@198.51.100.10', u.pub));
  write('01-fixed-contact-short-expires.sip', `${HDR}
UA sends a private Contact (192.168.1.20). The registrar records the source as ;received="sip:203.0.113.7:40123"
(the way Kamailio's fix_nated_register() + received_avp shows up in the 200 OK), grants 60 s, and the UA
re-REGISTERs every 55 s, so the NAT binding never idles long. The INVITE at 300 s rings.`, m);
}

// 02: the classic: registrar stores the private Contact as-is. INVITE goes to 192.168.1.20.
{
  const u: Ua = { id: '02', user: '1001', lan: '192.168.1.20:5060', pub: `${NAT}:40123` };
  write('02-registrar-stores-private-contact.sip', `${HDR}
The registrar answers 200 OK with the Contact exactly as sent (<sip:1001@192.168.1.20:5060>;expires=3600):
no received, no alias, no rewrite. The softphone shows "Registered". The INVITE for 1001 at 45 s is sent to
192.168.1.20:5060, an RFC 1918 address nobody outside the LAN can reach, and is retransmitted per Timer A.`, [
    ...registerFlow(u, 0, 1, 3600, '<sip:1001@192.168.1.20:5060>;expires=3600', { challenge: true }),
    ...deadInvite(u, 45, 'call-02@198.51.100.10', '192.168.1.20:5060'),
  ]);
}

// 03: registrar fixes the Contact, but grants 3600 s and nobody sends keepalives; INVITE at 600 s dies.
{
  const u: Ua = { id: '03', user: '1001', lan: '192.168.1.20:5060', pub: `${NAT}:40123` };
  write('03-binding-expired-no-keepalive.sip', `${HDR}
The registrar stores the source address (<sip:1001@203.0.113.7:40123>;expires=3600, the way Asterisk
PJSIP rewrite_contact=yes looks). Nothing is sent by the UA after the REGISTER: no keepalives, no
re-REGISTER for an hour. The INVITE at 600 s goes to the right public address and gets no response:
with any NAT UDP timeout under 600 s (RFC 4787 REQ-5 only guarantees 2 minutes) the mapping is gone.`, [
    ...registerFlow(u, 0, 1, 3600, `<sip:1001@${u.pub}>;expires=3600`, { challenge: true }),
    ...deadInvite(u, 600, 'call-03@198.51.100.10', u.pub),
  ]);
}

// 04: same registration as 03, but the registrar qualifies the UA with OPTIONS every 60 s and the UA answers.
{
  const u: Ua = { id: '04', user: '1001', lan: '192.168.1.20:5060', pub: `${NAT}:40123` };
  const m: Msg[] = registerFlow(u, 0, 1, 3600, `<sip:1001@${u.pub}>;expires=3600`, { challenge: true });
  for (let n = 1, t = 60; t < 600; n++, t += 60) {
    m.push({ t, src: REG, dst: u.pub, text: options(u, n, false) });
    m.push({ t: t + 0.021, src: u.pub, dst: REG, text: optionsOk(u, n) });
  }
  m.push(...ringingInvite(u, 600, 'call-04@198.51.100.10', u.pub));
  write('04-server-qualify-keeps-binding.sip', `${HDR}
Same as 03 (Contact rewritten to the source, 3600 s granted), but the registrar sends OPTIONS to the UA every
60 s (Asterisk qualify_frequency=60 / Kamailio nathelper SIP pings style) and the UA answers each one. Every
200 OK to an OPTIONS is an outbound packet through the NAT, so the binding stays warm. INVITE at 600 s rings.`, m);
}

// 05: CGNAT client, no ;rport, registrar records received= only and stores the CGNAT Contact.
{
  const u: Ua = { id: '05', user: '1001', lan: '100.64.12.7:5060', pub: `${NAT}:5060`, rport: false };
  write('05-cgnat-contact-no-rport.sip', `${HDR}
Mobile-style client in carrier-grade NAT space (100.64.12.7, RFC 6598). Its Via has no ;rport, so the
registrar only adds received= and answers to port 5060 (it happens to work here because the NAT kept port
5060). It stores the CGNAT Contact unchanged; the INVITE at 30 s goes to 100.64.12.7.`, [
    ...registerFlow(u, 0, 1, 600, '<sip:1001@100.64.12.7:5060>;expires=600', { via: 'received-only' }),
    ...deadInvite(u, 30, 'call-05@198.51.100.10', '100.64.12.7:5060'),
  ]);
}

// 06: RFC 5626 Outbound over TCP: reg-id + instance, Require: outbound, Flow-Timer 120, CRLF keepalives.
{
  const u: Ua = { id: '06', user: '1001', lan: '192.168.1.20:52011', pub: `${NAT}:41877`, proto: 'TCP',
    contactExtra: ';reg-id=1;+sip.instance="<urn:uuid:00000000-0000-4000-8000-000000000006>"' };
  const m: Msg[] = registerFlow(u, 0, 1, 3600, `<sip:1001@192.168.1.20:52011;transport=tcp>;reg-id=1;+sip.instance="<urn:uuid:00000000-0000-4000-8000-000000000006>";expires=3600`,
    { challenge: true, extra: 'Require: outbound\nFlow-Timer: 120' });
  for (let t = 0, i = 0; t < 560; i++) {
    t += [101, 113, 97, 118, 106][i % 5]; // between 80% and 100% of Flow-Timer 120 (RFC 5626 4.4)
    m.push({ t, src: u.pub, dst: REG, proto: 'T', text: 'CRLF CRLF' });
    m.push({ t: t + 0.02, src: REG, dst: u.pub, proto: 'T', text: 'CRLF' });
  }
  m.push(...ringingInvite(u, 600, 'call-06@198.51.100.10', u.pub));
  write('06-outbound-tcp-crlf-keepalive.sip', `${HDR}
RFC 5626 SIP Outbound over TCP. Contact carries reg-id and +sip.instance; the 200 OK has Require: outbound
and Flow-Timer: 120. The UA sends a double-CRLF ping every 97-118 s (80-100% of 120 s) and the registrar
answers with a single CRLF. The registrar routes the INVITE at 600 s back over the same flow; it rings.`, m);
}

// 07: Outbound requested, registrar ignores it (no Require: outbound) and stores the private Contact.
{
  const u: Ua = { id: '07', user: '1001', lan: '10.20.30.40:5060', pub: `${NAT}:40999`,
    contactExtra: ';reg-id=1;+sip.instance="<urn:uuid:00000000-0000-4000-8000-000000000007>"' };
  write('07-outbound-ignored-by-registrar.sip', `${HDR}
The UA asks for RFC 5626 Outbound (reg-id, +sip.instance, Supported: outbound) but the registrar does not
support it: no Require: outbound in the 200 OK, and it stores the 10.20.30.40 Contact unchanged. Per RFC 5626
4.2.1 the UA "has potentially registered an un-routable contact". The INVITE at 20 s goes to 10.20.30.40.`, [
    ...registerFlow(u, 0, 1, 3600, `<sip:1001@10.20.30.40:5060>;reg-id=1;+sip.instance="<urn:uuid:00000000-0000-4000-8000-000000000007>";expires=3600`),
    ...deadInvite(u, 20, 'call-07@198.51.100.10', '10.20.30.40:5060'),
  ]);
}

// 08: client keepalives exist but are too slow: OPTIONS from the UA every 180 s; INVITE at 530 s dies.
{
  const u: Ua = { id: '08', user: '1001', lan: '192.168.1.20:5060', pub: `${NAT}:40123` };
  const m: Msg[] = registerFlow(u, 0, 1, 1800, `<sip:1001@192.168.1.20:5060>;expires=1800;received="sip:${u.pub}"`, { challenge: true });
  for (let n = 1, t = 180; t < 530; n++, t += 180) {
    m.push({ t, src: u.pub, dst: REG, text: options(u, n, true) });
  }
  m.push(...deadInvite(u, 530, 'call-08@198.51.100.10', u.pub));
  write('08-keepalive-slower-than-nat.sip', `${HDR}
Contact is fixed (;received=), 1800 s granted, and the UA does send keepalives (OPTIONS to the registrar),
but only every 180 s. The INVITE at 530 s comes 170 s after the last packet from the UA. Whether that
works depends on the NAT: with --nat-timeout 120 the tool calls it expired; with --nat-timeout 300 it doesn't.`, m);
}
console.log('traces written');
