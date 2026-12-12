import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { analyzeTrace, effectiveTarget, grantedExpires, DEFAULT_NAT_TIMEOUT } from '../src/analyze.ts';
import { parseSipMessage } from '../src/sip.ts';

const trace = (f: string, o = {}) => analyzeTrace(readFileSync(new URL(`../traces/${f}`, import.meta.url), 'utf8'), o).bindings;
const codes = (b: { findings: { code: string; severity: string }[] }, sev?: string) => b.findings.filter((f) => !sev || f.severity === sev).map((f) => f.code);

test('default NAT timeout is the RFC 4787 REQ-5 floor of two minutes', () => {
  assert.equal(DEFAULT_NAT_TIMEOUT, 120);
});

test('01 fixed Contact (;received=), 60 s expires, re-REGISTER every 55 s: rings, no errors', () => {
  const [b] = trace('01-fixed-contact-short-expires.sip');
  assert.equal(b.granted, 60);
  assert.ok(b.contactFixed);
  assert.equal(b.registeredAt.length, 6);
  assert.deepEqual(codes(b, 'error'), []);
  assert.ok(codes(b).includes('INVITE_RINGS'));
  assert.match(b.verdict.at(-1)!, /Looks correct/);
});

test('02 registrar stores the private Contact: INVITE goes to 192.168.1.20, Timer A retransmits 7x', () => {
  const [b] = trace('02-registrar-stores-private-contact.sip');
  assert.equal(b.client, '203.0.113.7:40123');
  assert.equal(b.challenges, 1);
  assert.ok(codes(b, 'error').includes('CONTACT_STORED_PRIVATE'));
  assert.equal(b.invites[0].dst, '192.168.1.20:5060');
  assert.equal(b.invites[0].sends, 7); // 0, 0.5, 1.5, 3.5, 7.5, 15.5, 31.5 s
  assert.equal(b.likelyCause, 'INVITE_TO_UNROUTABLE');
  assert.match(b.verdict.join('\n'), /fix_nated_register\(\)[\s\S]*rewrite_contact=yes/);
});

test('03 Contact rewritten to the source but 3600 s with no keepalives: binding expired before the INVITE', () => {
  const [b] = trace('03-binding-expired-no-keepalive.sip');
  assert.ok(b.contactFixed);
  assert.ok(codes(b, 'warn').includes('EXPIRES_EXCEEDS_NAT_TIMEOUT'));
  assert.equal(b.likelyCause, 'BINDING_LIKELY_EXPIRED');
  assert.ok(Math.abs(b.longestSilence!.seconds - 599.945) < 0.01);
  assert.match(b.findings.find((f) => f.code === 'BINDING_LIKELY_EXPIRED')!.message, /gone at 120\.1 s, before the INVITE at 600\.0 s/);
  assert.match(b.verdict.join('\n'), /qualify_frequency/);
});

test('03 with a NAT timeout longer than the silence the binding is not blamed', () => {
  const [b] = trace('03-binding-expired-no-keepalive.sip', { natTimeout: 900 });
  assert.ok(!codes(b).includes('BINDING_LIKELY_EXPIRED'));
  assert.equal(b.likelyCause, 'INVITE_UNANSWERED');
});

test('04 server OPTIONS answered by the UA every 60 s keep the binding warm: rings', () => {
  const [b] = trace('04-server-qualify-keeps-binding.sip');
  assert.equal(b.keepalives['OPTIONS answered by UA'], 9);
  assert.ok(codes(b, 'ok').includes('KEEPALIVE_OK'));
  assert.ok(Math.abs(b.longestSilence!.seconds - 60) < 0.1);
  assert.deepEqual(codes(b, 'error'), []);
});

test('05 CGNAT Contact and a Via without ;rport', () => {
  const [b] = trace('05-cgnat-contact-no-rport.sip');
  assert.equal(b.contactScope, 'cgnat');
  assert.ok(codes(b, 'warn').includes('VIA_NO_RPORT'));
  assert.match(b.findings.find((f) => f.code === 'CONTACT_STORED_PRIVATE')!.message, /RFC 6598/);
  assert.equal(b.invites[0].dst, '100.64.12.7:5060');
});

test('06 RFC 5626 Outbound over TCP with CRLF keepalives: private Contact is fine, rings', () => {
  const [b] = trace('06-outbound-tcp-crlf-keepalive.sip');
  assert.deepEqual(b.outbound, { requested: true, supported: true, flowTimer: 120 });
  assert.equal(b.transport, 'TCP');
  assert.equal(b.keepalives['crlf-ping from UA'], 6);
  assert.ok(codes(b).includes('CONTACT_VIA_FLOW'));
  assert.ok(!codes(b).includes('CONTACT_STORED_PRIVATE'));
  assert.ok(!codes(b).includes('FLOW_TIMER_MISSED'));
  assert.deepEqual(codes(b, 'error'), []);
});

test('07 Outbound requested but no Require: outbound in the 200 OK', () => {
  const [b] = trace('07-outbound-ignored-by-registrar.sip');
  assert.deepEqual(b.outbound, { requested: true, supported: false, flowTimer: undefined });
  assert.ok(codes(b, 'warn').includes('OUTBOUND_NOT_SUPPORTED'));
  assert.ok(codes(b, 'error').includes('CONTACT_STORED_PRIVATE'));
  assert.match(b.verdict.join('\n'), /Also: OUTBOUND_NOT_SUPPORTED/);
});

test('08 keepalives every 180 s: expired at --nat-timeout 120, not at 300', () => {
  const [a] = trace('08-keepalive-slower-than-nat.sip');
  assert.ok(codes(a, 'warn').includes('KEEPALIVE_TOO_SLOW'));
  assert.equal(a.likelyCause, 'BINDING_LIKELY_EXPIRED');
  assert.match(a.findings.find((f) => f.code === 'BINDING_LIKELY_EXPIRED')!.message, /170\.0 s \(360\.0 s -> 530\.0 s, the INVITE\)/);
  const [b] = trace('08-keepalive-slower-than-nat.sip', { natTimeout: 300 });
  assert.ok(codes(b, 'ok').includes('KEEPALIVE_OK'));
  assert.ok(!codes(b).includes('BINDING_LIKELY_EXPIRED'));
});

test('inbound-only pings do not count as keepalive evidence (RFC 4787 REQ-6)', () => {
  const reg = readFileSync(new URL('../traces/03-binding-expired-no-keepalive.sip', import.meta.url), 'utf8');
  const pings = [30, 60, 90, 120, 150].map((t) => `U 2026/12/03 09:${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}.000000 198.51.100.10:5060 -> 203.0.113.7:40123\n00 00 00 00\n`).join('---\n');
  const [b] = analyzeTrace(`${reg}\n---\n${pings}`).bindings;
  assert.equal(b.keepalives['pings to UA (inbound only)'], 5);
  assert.ok(codes(b, 'warn').includes('KEEPALIVE_INBOUND_ONLY'));
  assert.ok(codes(b, 'error').includes('BINDING_LIKELY_EXPIRED'));
});

test('granted expiry: Contact ;expires= wins over the Expires header (RFC 3261 10.2.4)', () => {
  const ok = parseSipMessage('SIP/2.0 200 OK\nExpires: 3600\nContact: <sip:a@192.0.2.1>;expires=120\n\n');
  assert.equal(grantedExpires(ok, '<sip:a@192.0.2.1>;expires=120'), 120);
  assert.equal(grantedExpires(ok, '<sip:a@192.0.2.1>'), 3600);
  assert.equal(grantedExpires(ok, '<sip:a@192.0.2.1;expires=9>'), 3600); // a URI param is not the header param
});

test('effective target: received=, alias= and plain URI', () => {
  assert.deepEqual(effectiveTarget('<sip:a@192.168.1.2:5060>;expires=60;received="sip:203.0.113.7:40123"'), { addr: '203.0.113.7:40123', how: 'received' });
  assert.deepEqual(effectiveTarget('<sip:a@192.168.1.2:5060;alias=203.0.113.7~40123~1>'), { addr: '203.0.113.7:40123', how: 'alias' });
  assert.deepEqual(effectiveTarget('<sip:a@192.0.2.9>'), { addr: '192.0.2.9:5060', how: 'uri' });
});

test('no 200 OK at all is reported as NOT_REGISTERED', () => {
  const t = 'U 2026/12/03 09:00:00.000000 203.0.113.7:40123 -> 198.51.100.10:5060\nREGISTER sip:example.com SIP/2.0\nVia: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-x\nTo: <sip:1001@example.com>\nCall-ID: x\nCSeq: 1 REGISTER\nContact: <sip:1001@192.168.1.20>\n\n---\nU 2026/12/03 09:00:00.010000 198.51.100.10:5060 -> 203.0.113.7:40123\nSIP/2.0 403 Forbidden\nVia: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-x\nTo: <sip:1001@example.com>;tag=r\nCall-ID: x\nCSeq: 1 REGISTER\n\n';
  const [b] = analyzeTrace(t).bindings;
  assert.ok(codes(b, 'error').includes('NOT_REGISTERED'));
});

test('02 with an IPv6 Contact: ULA and IPv4-mapped private Contacts are still CONTACT_STORED_PRIVATE', () => {
  const text = readFileSync(new URL('../traces/02-registrar-stores-private-contact.sip', import.meta.url), 'utf8');
  for (const [addr, label] of [['[fd12:3456:789a::20]', /IPv6 unique local/], ['[::ffff:192.168.1.20]', /RFC 1918 private address, IPv4-mapped/]] as const) {
    const [b] = analyzeTrace(text.replaceAll('192.168.1.20:5060', `${addr}:5060`)).bindings;
    const f = b.findings.find((x) => x.code === 'CONTACT_STORED_PRIVATE');
    assert.ok(f, addr);
    assert.match(f.message, label);
    assert.equal(b.likelyCause, 'INVITE_TO_UNROUTABLE', addr);
  }
});
