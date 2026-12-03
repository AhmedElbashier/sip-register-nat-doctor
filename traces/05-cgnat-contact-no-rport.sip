# SYNTHETIC trace written for sip-register-nat-doctor. Not captured from any real network.
# Captured at the registrar 198.51.100.10. The UA sits behind a NAT whose public address is 203.0.113.7.
# Mobile-style client in carrier-grade NAT space (100.64.12.7, RFC 6598). Its Via has no ;rport, so the
# registrar only adds received= and answers to port 5060 (it happens to work here because the NAT kept port
# 5060). It stores the CGNAT Contact unchanged; the INVITE at 30 s goes to 100.64.12.7.
U 2026/12/03 09:00:00.000000 203.0.113.7:5060 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 100.64.12.7:5060;branch=z9hG4bK-05-1
Max-Forwards: 70
From: <sip:1001@example.com>;tag=05-ua
To: <sip:1001@example.com>
Call-ID: reg-05@100.64.12.7
CSeq: 1 REGISTER
Contact: <sip:1001@100.64.12.7:5060>
Expires: 600
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:00:00.015000 198.51.100.10:5060 -> 203.0.113.7:5060
SIP/2.0 200 OK
Via: SIP/2.0/UDP 100.64.12.7:5060;received=203.0.113.7;branch=z9hG4bK-05-1
From: <sip:1001@example.com>;tag=05-ua
To: <sip:1001@example.com>;tag=05-reg
Call-ID: reg-05@100.64.12.7
CSeq: 1 REGISTER
Contact: <sip:1001@100.64.12.7:5060>;expires=600
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
U 2026/12/03 09:00:30.000000 198.51.100.10:5060 -> 100.64.12.7:5060
INVITE sip:1001@100.64.12.7:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-05@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:30.500000 198.51.100.10:5060 -> 100.64.12.7:5060
INVITE sip:1001@100.64.12.7:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-05@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:31.500000 198.51.100.10:5060 -> 100.64.12.7:5060
INVITE sip:1001@100.64.12.7:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-05@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:33.500000 198.51.100.10:5060 -> 100.64.12.7:5060
INVITE sip:1001@100.64.12.7:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-05@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:37.500000 198.51.100.10:5060 -> 100.64.12.7:5060
INVITE sip:1001@100.64.12.7:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-05@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:45.500000 198.51.100.10:5060 -> 100.64.12.7:5060
INVITE sip:1001@100.64.12.7:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-05@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:01:01.500000 198.51.100.10:5060 -> 100.64.12.7:5060
INVITE sip:1001@100.64.12.7:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-05@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
