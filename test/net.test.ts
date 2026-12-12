import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scopeOf, unroutable, hostOf } from '../src/net.ts';

test('RFC 1918, RFC 6598 CGNAT and friends are unroutable from outside', () => {
  for (const h of ['10.1.2.3', '172.16.0.1', '172.31.255.255', '192.168.1.20', '100.64.0.1', '100.127.255.254', '127.0.0.1', '169.254.1.1']) assert.ok(unroutable(h), h);
  for (const h of ['172.32.0.1', '100.63.255.255', '100.128.0.1', '192.0.2.20', '8.8.8.8', 'pbx.example.com']) assert.ok(!unroutable(h), h);
  assert.equal(scopeOf('100.64.12.7'), 'cgnat');
  assert.equal(scopeOf('198.51.100.10'), 'documentation');
});

test('hostOf strips ports', () => {
  assert.equal(hostOf('192.0.2.1:5060'), '192.0.2.1');
  assert.equal(hostOf('[2001:db8::1]:5060'), '2001:db8::1');
});

test('IPv6: IPv4-mapped, unique local, link-local and loopback are unroutable; global and 2001:db8:: are not', () => {
  // ::ffff:a.b.c.d is how dual-stack sockets and some SBC/proxy logs print an IPv4 peer.
  assert.equal(scopeOf('::ffff:192.168.1.20'), 'private');
  assert.equal(scopeOf('[::FFFF:100.64.3.4]'), 'cgnat');
  assert.equal(scopeOf('::ffff:c0a8:114'), 'private'); // hex form of ::ffff:192.168.1.20
  assert.equal(scopeOf('::ffff:203.0.113.7'), 'documentation');
  assert.equal(scopeOf('fd12:3456:789a::10'), 'private');
  assert.equal(scopeOf('fe80::1%eth0'), 'link-local');
  assert.equal(scopeOf('::1'), 'loopback');
  assert.equal(scopeOf('2001:db8::20'), 'documentation');
  assert.equal(scopeOf('2a00:1450:4001:80b::200e'), 'ipv6');
  for (const h of ['::ffff:10.0.0.5', 'fd00::5', 'fe80::a00:27ff:fe4e:66a1', '::1']) assert.ok(unroutable(h), h);
  for (const h of ['::ffff:8.8.8.8', '2001:db8::1', '2a00:1450:4001:80b::200e', 'fe::1', '1:2:3']) assert.ok(!unroutable(h), h);
});

test('hostOf + scopeOf on a bracketed IPv4-mapped capture address', () => {
  assert.equal(hostOf('[::ffff:192.168.1.20]:5060'), '::ffff:192.168.1.20');
  assert.ok(unroutable(hostOf('[::ffff:192.168.1.20]:5060')!));
});
