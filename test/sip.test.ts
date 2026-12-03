import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCaptureLine, parseCapture, parseTrace, parseUri, keepaliveKind, cseqOf } from '../src/sip.ts';

test('capture line: ngrep style with transport letter and microseconds', () => {
  const p = parseCaptureLine('U 2026/12/03 09:00:01.500250 203.0.113.7:40123 -> 198.51.100.10:5060')!;
  assert.equal(p.transport, 'UDP');
  assert.equal(p.time! - Date.UTC(2026, 11, 3, 9, 0, 1), 500.25);
  assert.deepEqual([p.src, p.dst], ['203.0.113.7:40123', '198.51.100.10:5060']);
  assert.equal(parseCaptureLine('REGISTER sip:example.com SIP/2.0'), null);
});

test('keepalive payloads: RFC 5626 double-CRLF ping / CRLF pong, STUN, zero-byte UDP ping', () => {
  assert.equal(keepaliveKind('CRLF CRLF'), 'crlf-ping');
  assert.equal(keepaliveKind('\\r\\n\\r\\n'), 'crlf-ping');
  assert.equal(keepaliveKind('<CRLF>'), 'crlf-pong');
  assert.equal(keepaliveKind('STUN Binding Request'), 'stun');
  assert.equal(keepaliveKind('00 00 00 00'), 'udp-ping');
  assert.equal(keepaliveKind(''), 'udp-ping');
  assert.equal(keepaliveKind('OPTIONS sip:x SIP/2.0'), null);
});

test('parseCapture separates SIP messages from keepalive blocks; compact headers work', () => {
  const t = '# synthetic\nT 2026/12/03 09:00:00.000000 203.0.113.7:41877 -> 198.51.100.10:5060\nREGISTER sip:example.com SIP/2.0\r\ni: abc\r\nm: <sip:1001@192.168.1.20>;reg-id=1\r\nCSeq: 7 REGISTER\r\n\r\n---\nT 2026/12/03 09:01:40.000000 203.0.113.7:41877 -> 198.51.100.10:5060\nCRLF CRLF\n---\nT 2026/12/03 09:01:40.020000 198.51.100.10:5060 -> 203.0.113.7:41877\nCRLF\n';
  const { messages, keepalives } = parseCapture(t);
  assert.equal(messages.length, 1);
  assert.deepEqual(cseqOf(messages[0]), { num: 7, method: 'REGISTER' });
  assert.equal(messages[0].headers.find((h) => h.name === 'contact')!.value, '<sip:1001@192.168.1.20>;reg-id=1');
  assert.deepEqual(keepalives.map((k) => k.kind), ['crlf-ping', 'crlf-pong']);
  assert.equal(parseTrace(t).length, 1);
});

test('parseUri: params, port, name-addr; header params stay outside', () => {
  const u = parseUri('<sip:1001@192.168.1.20:5070;transport=tcp;ob>;expires=60')!;
  assert.deepEqual([u.user, u.host, u.port, u.params.transport, u.params.ob, u.params.expires], ['1001', '192.168.1.20', 5070, 'tcp', true, undefined]);
});
