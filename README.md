# sip-register-nat-doctor

[![ci](https://github.com/AhmedElbashier/sip-register-nat-doctor/actions/workflows/ci.yml/badge.svg)](https://github.com/AhmedElbashier/sip-register-nat-doctor/actions/workflows/ci.yml)

Your softphone says **Registered**. The registrar's location table agrees. And still, **nobody's call ever rings**. Feed this tool the SIP trace and it tells you why.

A 200 OK to REGISTER only proves one thing: the UA could reach the registrar. Inbound calls need the opposite direction, and behind NAT that depends on two things the 200 OK doesn't show:

1. **What Contact the registrar stored.** RFC 3261 section 10.3 binds the Contact the UA sent. If that is `192.168.1.20`, the INVITE goes to `192.168.1.20`. Unless the registrar fixes it from the source address (RFC 3581 `received`/`rport`), or the UA uses RFC 5626 SIP Outbound.
2. **Whether the NAT still has the UDP mapping when the INVITE comes.** RFC 4787 REQ-5 says a NAT UDP mapping timer "MUST NOT expire in less than two minutes" and recommends five minutes or more, but real devices vary. A registrar that grants 3600 s with no keepalives in between is betting the mapping outlives the silence.

This small, dependency-free TypeScript CLI reads a text SIP trace of REGISTER / 200 OK (plus optional INVITEs, OPTIONS and keepalive packets), checks both, and names the likely cause and the config knob that fixes it.

![terminal output for trace 03](docs/terminal-03.png)

## What it checks

| Code | Severity | What it means |
|---|---|---|
| `VIA_NO_RPORT` | warn | UDP REGISTER whose top Via has no `;rport` (RFC 3581 section 3). Responses go to the Via sent-by port, not the NAT's source port |
| `RESPONSE_NO_RECEIVED` / `RESPONSE_RPORT_EMPTY` | warn | the 200 OK Via does not record the source IP / port (RFC 3261 18.2.1, RFC 3581 section 4) |
| `VIA_RECEIVED` | info | what the registrar saw (received/rport) vs what the UA wrote in its Via: that difference is the NAT |
| `CONTACT_STORED_PRIVATE` | error | the REGISTER came from a public address but the 200 OK Contact is RFC 1918, RFC 6598 CGNAT (`100.64.0.0/10`), loopback or link-local (IPv6 too: `fc00::/7` unique local, `fe80::/10`, `::1`, and IPv4-mapped `::ffff:a.b.c.d` is judged by its IPv4 address) with no `received` / `alias` fix-up |
| `CONTACT_FIXED` | ok | private Contact, but the registrar stored the source: Kamailio-style `;received="sip:ip:port"` or `;alias=ip~port~proto`, or a Contact rewritten to the source (Asterisk `rewrite_contact=yes` style) |
| `CONTACT_VIA_FLOW` | ok | private Contact with RFC 5626 Outbound accepted: INVITEs go back over the flow, not to the Contact |
| `OUTBOUND_IN_USE` / `OUTBOUND_NOT_SUPPORTED` / `OUTBOUND_ABSENT` | info / warn / info | Contact `;reg-id` + `+sip.instance` vs `Require: outbound` (and `Flow-Timer`) in the 200 OK (RFC 5626 4.2.1) |
| `EXPIRES_EXCEEDS_NAT_TIMEOUT` | warn | the granted expiry (Contact `;expires=`, else `Expires`) is longer than `--nat-timeout` and nothing else from the UA keeps the mapping alive |
| `KEEPALIVE_OK` / `KEEPALIVE_TOO_SLOW` | ok / warn | outbound packets from the UA between refreshes (re-REGISTER, OPTIONS, answers to server OPTIONS, double-CRLF, STUN) and the longest silence |
| `KEEPALIVE_INBOUND_ONLY` | warn | the server pings but the UA never answers; RFC 4787 REQ-6 only requires NATs to refresh on outbound traffic |
| `FLOW_TIMER_MISSED` | warn | silence longer than the `Flow-Timer` the registrar asked for (RFC 5626 4.4) |
| `BINDING_LIKELY_EXPIRED` | error | the UA was silent longer than `--nat-timeout`; the tool says when the mapping would be gone and whether the INVITE came after that |
| `REGISTRATION_EXPIRED` | error | the INVITE came after the granted interval with no refresh |
| `INVITE_TO_UNROUTABLE` | error | the INVITE for the AOR is sent to the private/CGNAT stored Contact |
| `INVITE_RINGS` / `INVITE_UNANSWERED` | ok / error | the INVITE got 180/183/2xx, or nothing at all (not even 100 Trying) |
| `NOT_REGISTERED` | error | no 200 OK for any REGISTER: a different problem |

The diagnosis then names one likely cause and the fix family:

- **Registrar-side contact fixing** (stored private Contact): Kamailio `fix_nated_register()` with `received_avp` set in both nathelper and registrar, or `add_contact_alias()` + `handle_ruri_alias()`; `fix_nated_contact()` for dialog-forming requests. Asterisk PJSIP `rewrite_contact=yes` (with `force_rport=yes`, and `max_contacts=1` + `remove_existing=yes` on the AoR).
- **Keepalive** (binding expired): packets *from* the UA more often than the NAT timeout. Client keepalives (RFC 5626 4.4: STUN for UDP, double-CRLF for TCP/TLS), or server pings the UA must answer (Kamailio nathelper `natping_interval` + `sipping_from`, or nat_traversal `nat_keepalive()`; Asterisk `qualify_frequency` on the AoR).
- **Shorter Expires**, so the re-REGISTER itself keeps the mapping open.

Option names were checked against the Kamailio nathelper / registrar / nat_traversal module docs and the Asterisk `pjsip.conf.sample` and res_pjsip docs. Read your version's docs before you change anything.

## Usage

Node 22.18+ (runs `.ts` directly via Node's built-in type stripping, no build step).

```bash
git clone https://github.com/AhmedElbashier/sip-register-nat-doctor && cd sip-register-nat-doctor
npm ci           # dev deps for typecheck only; the CLI has zero runtime dependencies
npm test         # 20 tests, node:test
node src/cli.ts traces/03-binding-expired-no-keepalive.sip
node src/cli.ts traces/*.sip --json
node src/cli.ts my-trace.txt --nat-timeout 30   # use the UDP timeout you measured on your NAT
```

**`--nat-timeout` is an assumption, not a measurement.** The default is 120 s, the floor from RFC 4787 REQ-5. The same RFC recommends 5 minutes or more as a default, and RFC 5626 4.4.2 notes "many NATs have UDP timeouts as low as 30 seconds". If you know your NAT's value, pass it. Trace 08 shows the verdict changing with it.

Exit code is `2` when any `error` finding exists.

Sample output (trace 02, the registrar stored the private Contact):

```
== traces/02-registrar-stores-private-contact.sip  (11 SIP messages, 0 keepalive packets, 1 AOR)
  AOR sip:1001@example.com  UDP from 203.0.113.7:40123 to registrar 198.51.100.10:5060
  Contact sent    <sip:1001@192.168.1.20:5060>  (an RFC 1918 private address)
  Contact stored  <sip:1001@192.168.1.20:5060>;expires=3600  -> granted 3600 s
  REGISTER x2 (1 challenged), 200 OK at 0.1 s  | keepalive evidence: none
  INVITE at 45.0 s -> 192.168.1.20:5060  sent 7x, responses: none
  NAT timeout assumed 120 s (--nat-timeout)
    INFO  VIA_RECEIVED                Registrar saw the REGISTER from 203.0.113.7:40123 (Via received/rport); the UA put 192.168.1.20:5060 in its Via. That difference is the NAT.
    ERROR CONTACT_STORED_PRIVATE      REGISTER came from 203.0.113.7:40123, but the registrar stored Contact <sip:1001@192.168.1.20:5060> (an RFC 1918 private address) with no received/alias fix-up. RFC 3261 10.3 binds exactly the Contact the UA sent, so an INVITE to sip:1001@example.com is sent to 192.168.1.20:5060, which nobody outside the UA's LAN can reach.
    INFO  OUTBOUND_ABSENT             No ;reg-id / +sip.instance in the Contact: RFC 5626 Outbound is not in use, so nothing in the protocol obliges the UA to send keepalives; the NAT binding lives only as long as packets keep flowing.
    WARN  EXPIRES_EXCEEDS_NAT_TIMEOUT Registrar granted 3600 s, longer than the assumed NAT UDP timeout of 120 s (--nat-timeout), and no keepalive traffic from the UA is in the trace. Between re-REGISTERs the binding can sit idle for up to 3600 s.
    ERROR INVITE_TO_UNROUTABLE        INVITE for sip:1001@example.com (call-02@198.51.100.10) at 45.0 s is sent to 192.168.1.20:5060, an RFC 1918 private address taken from the stored Contact. Sent 7x, no response.
  Diagnosis:
    -> Registered: 1 x 200 OK, granted 3600 s. The softphone shows "Registered" either way.
    -> Longest silence from the UA: 44.9 s (assumed NAT timeout 120 s).
    -> Likely cause: INVITE_TO_UNROUTABLE.
    -> Fix: Registrar-side contact fixing. Kamailio: fix_nated_register() before save(), with received_avp set to the same AVP in nathelper and registrar (or add_contact_alias() + handle_ruri_alias()); fix_nated_contact() for dialog-forming requests. Asterisk PJSIP: rewrite_contact=yes on the endpoint (with force_rport=yes, and max_contacts=1 + remove_existing=yes on the AoR so refreshes replace the old contact).
    -> Also: EXPIRES_EXCEEDS_NAT_TIMEOUT -> Keep the NAT binding warm with packets *from* the UA more often than the NAT timeout: client keepalives (RFC 5626 4.4: STUN for UDP, double-CRLF for TCP/TLS), or server pings the UA must answer (Kamailio nathelper natping_interval with sipping_from for SIP OPTIONS pings, or nat_traversal nat_keepalive(); Asterisk qualify_frequency on the AoR). Or have the registrar grant a shorter Expires so the re-REGISTER itself refreshes the binding.
```

### Input format

ngrep/sngrep-style text: blocks separated by a line of `---`, each optionally preceded by a capture line

```
U 2026/12/03 09:00:00.040000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
...
```

(`U`/`T`/`S` = UDP/TCP/TLS, optional). Timing and src/dst come from those lines. Without them the tool still checks the stored Contact, rport/received and Outbound, but it can't measure silences. Lines starting with `#` before a message are comments. LF or CRLF. Compact header names (`m:`, `i:`, `v:` ...) are understood.

A block whose payload is `CRLF CRLF` (RFC 5626 ping), `CRLF` (pong), `STUN ...`, `00 00 00 00` or empty is read as a keepalive packet. Direction matters: only packets *from* the UA's public address count as keeping the mapping alive.

Capture at the registrar works best: you see the REGISTER source (the NAT's public address) and where the INVITE goes.

### Library

```ts
import { analyzeTrace } from './src/analyze.ts';
const { bindings } = analyzeTrace(text, { natTimeout: 120 });
// bindings[0] = { aor, client, contactSent, stored, granted, contactFixed, keepalives, longestSilence, outbound, invites, findings, likelyCause, verdict }
```

## The timeline

![registrar view vs NAT mapping for traces 03 and 04](docs/nat-binding-vs-register.png)

## The sample traces are synthetic

Every file in [`traces/`](traces) is generated by [`scripts/gen-traces.ts`](scripts/gen-traces.ts) for this repo. None was captured from a real network. Public-side addresses are RFC 5737 documentation ranges (registrar `198.51.100.10`, NAT `203.0.113.7`, caller `192.0.2.30`); "inside" addresses are RFC 1918 (`192.168.1.20`, `10.20.30.40`) and RFC 6598 (`100.64.12.7`); domains are `example.com` / `example.net`. The digest responses are all zeros.

| Trace | Scenario | Result (default `--nat-timeout 120`) |
|---|---|---|
| `01-fixed-contact-short-expires.sip` | private Contact, registrar adds `;received=`, 60 s granted, re-REGISTER every 55 s | rings, looks correct |
| `02-registrar-stores-private-contact.sip` | 200 OK echoes `192.168.1.20` unchanged, INVITE sent there | `INVITE_TO_UNROUTABLE` (+ `CONTACT_STORED_PRIVATE`) |
| `03-binding-expired-no-keepalive.sip` | Contact rewritten to the source, 3600 s, nothing for 600 s, INVITE unanswered | `BINDING_LIKELY_EXPIRED` |
| `04-server-qualify-keeps-binding.sip` | same as 03, plus server OPTIONS every 60 s answered by the UA | rings, looks correct |
| `05-cgnat-contact-no-rport.sip` | `100.64.12.7` Contact, Via without `;rport` | `INVITE_TO_UNROUTABLE` (+ `VIA_NO_RPORT`) |
| `06-outbound-tcp-crlf-keepalive.sip` | RFC 5626 over TCP, `Require: outbound`, `Flow-Timer: 120`, CRLF pings every 97-118 s | rings, looks correct |
| `07-outbound-ignored-by-registrar.sip` | `reg-id` + `+sip.instance`, but no `Require: outbound`; `10.20.30.40` stored | `INVITE_TO_UNROUTABLE` (+ `OUTBOUND_NOT_SUPPORTED`) |
| `08-keepalive-slower-than-nat.sip` | UA sends OPTIONS every 180 s, INVITE 170 s after the last one | `BINDING_LIKELY_EXPIRED`; with `--nat-timeout 300` the binding is not blamed |

Full output of one run (8 traces, 5 with an error, 10 error / 7 warn / 15 info / 10 ok findings): [`docs/demo-output.txt`](docs/demo-output.txt). Test run: [`docs/test-output.txt`](docs/test-output.txt).

## Limits

It reads what is in the trace. It can't see the NAT, so "binding likely expired" means "silent longer than the timeout you told me". Measure your NAT, or capture on both sides of it, before you trust the number. It doesn't decode STUN or TLS, doesn't follow RFC 3263 DNS, doesn't know about Path/edge proxies beyond what the 200 OK shows, and handles one registrar view per AOR. Use it to decide which knob to turn and where to capture next.

## License

MIT. By [Ahmed Elbashier](https://github.com/AhmedElbashier) · [portfolio](https://ahmedelbashier-portfolio.netlify.app/)
