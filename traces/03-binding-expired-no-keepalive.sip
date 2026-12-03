# SYNTHETIC trace written for sip-register-nat-doctor. Not captured from any real network.
# Captured at the registrar 198.51.100.10. The UA sits behind a NAT whose public address is 203.0.113.7.
# The registrar stores the source address (<sip:1001@203.0.113.7:40123>;expires=3600, the way Asterisk
# PJSIP rewrite_contact=yes looks). Nothing is sent by the UA after the REGISTER: no keepalives, no
# re-REGISTER for an hour. The INVITE at 600 s goes to the right public address and gets no response:
# with any NAT UDP timeout under 600 s (RFC 4787 REQ-5 only guarantees 2 minutes) the mapping is gone.
U 2026/12/03 09:00:00.000000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-03-1
Max-Forwards: 70
From: <sip:1001@example.com>;tag=03-ua
To: <sip:1001@example.com>
Call-ID: reg-03@192.168.1.20
CSeq: 1 REGISTER
Contact: <sip:1001@192.168.1.20:5060>
Expires: 3600
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:00:00.012000 198.51.100.10:5060 -> 203.0.113.7:40123
SIP/2.0 401 Unauthorized
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-03-1
From: <sip:1001@example.com>;tag=03-ua
To: <sip:1001@example.com>;tag=03-reg
Call-ID: reg-03@192.168.1.20
CSeq: 1 REGISTER
WWW-Authenticate: Digest realm="example.com", nonce="c3ludGhldGlj", algorithm=MD5
Content-Length: 0
---
U 2026/12/03 09:00:00.040000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-03-2
Max-Forwards: 70
From: <sip:1001@example.com>;tag=03-ua
To: <sip:1001@example.com>
Call-ID: reg-03@192.168.1.20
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
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-03-2
From: <sip:1001@example.com>;tag=03-ua
To: <sip:1001@example.com>;tag=03-reg
Call-ID: reg-03@192.168.1.20
CSeq: 2 REGISTER
Contact: <sip:1001@203.0.113.7:40123>;expires=3600
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
U 2026/12/03 09:10:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
INVITE sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-03@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:10:00.500000 198.51.100.10:5060 -> 203.0.113.7:40123
INVITE sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-03@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:10:01.500000 198.51.100.10:5060 -> 203.0.113.7:40123
INVITE sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-03@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:10:03.500000 198.51.100.10:5060 -> 203.0.113.7:40123
INVITE sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-03@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:10:07.500000 198.51.100.10:5060 -> 203.0.113.7:40123
INVITE sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-03@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:10:15.500000 198.51.100.10:5060 -> 203.0.113.7:40123
INVITE sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-03@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:10:31.500000 198.51.100.10:5060 -> 203.0.113.7:40123
INVITE sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-03@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
