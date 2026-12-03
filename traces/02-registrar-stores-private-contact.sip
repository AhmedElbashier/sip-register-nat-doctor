# SYNTHETIC trace written for sip-register-nat-doctor. Not captured from any real network.
# Captured at the registrar 198.51.100.10. The UA sits behind a NAT whose public address is 203.0.113.7.
# The registrar answers 200 OK with the Contact exactly as sent (<sip:1001@192.168.1.20:5060>;expires=3600):
# no received, no alias, no rewrite. The softphone shows "Registered". The INVITE for 1001 at 45 s is sent to
# 192.168.1.20:5060, an RFC 1918 address nobody outside the LAN can reach, and is retransmitted per Timer A.
U 2026/12/03 09:00:00.000000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-02-1
Max-Forwards: 70
From: <sip:1001@example.com>;tag=02-ua
To: <sip:1001@example.com>
Call-ID: reg-02@192.168.1.20
CSeq: 1 REGISTER
Contact: <sip:1001@192.168.1.20:5060>
Expires: 3600
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:00:00.012000 198.51.100.10:5060 -> 203.0.113.7:40123
SIP/2.0 401 Unauthorized
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-02-1
From: <sip:1001@example.com>;tag=02-ua
To: <sip:1001@example.com>;tag=02-reg
Call-ID: reg-02@192.168.1.20
CSeq: 1 REGISTER
WWW-Authenticate: Digest realm="example.com", nonce="c3ludGhldGlj", algorithm=MD5
Content-Length: 0
---
U 2026/12/03 09:00:00.040000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-02-2
Max-Forwards: 70
From: <sip:1001@example.com>;tag=02-ua
To: <sip:1001@example.com>
Call-ID: reg-02@192.168.1.20
CSeq: 2 REGISTER
Contact: <sip:1001@192.168.1.20:5060>
Expires: 3600
Authorization: Digest username="1001", realm="example.com", nonce="c3ludGhldGlj", uri="sip:example.com", response="00000000000000000000000000000000", algorithm=MD5
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:00:00.055000 198.51.100.10:5060 -> 203.0.113.7:40123
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-02-2
From: <sip:1001@example.com>;tag=02-ua
To: <sip:1001@example.com>;tag=02-reg
Call-ID: reg-02@192.168.1.20
CSeq: 2 REGISTER
Contact: <sip:1001@192.168.1.20:5060>;expires=3600
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
U 2026/12/03 09:00:45.000000 198.51.100.10:5060 -> 192.168.1.20:5060
INVITE sip:1001@192.168.1.20:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-02@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:45.500000 198.51.100.10:5060 -> 192.168.1.20:5060
INVITE sip:1001@192.168.1.20:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-02@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:46.500000 198.51.100.10:5060 -> 192.168.1.20:5060
INVITE sip:1001@192.168.1.20:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-02@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:48.500000 198.51.100.10:5060 -> 192.168.1.20:5060
INVITE sip:1001@192.168.1.20:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-02@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:52.500000 198.51.100.10:5060 -> 192.168.1.20:5060
INVITE sip:1001@192.168.1.20:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-02@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:01:00.500000 198.51.100.10:5060 -> 192.168.1.20:5060
INVITE sip:1001@192.168.1.20:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-02@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:01:16.500000 198.51.100.10:5060 -> 192.168.1.20:5060
INVITE sip:1001@192.168.1.20:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-02@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
