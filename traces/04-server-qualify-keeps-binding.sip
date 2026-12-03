# SYNTHETIC trace written for sip-register-nat-doctor. Not captured from any real network.
# Captured at the registrar 198.51.100.10. The UA sits behind a NAT whose public address is 203.0.113.7.
# Same as 03 (Contact rewritten to the source, 3600 s granted), but the registrar sends OPTIONS to the UA every
# 60 s (Asterisk qualify_frequency=60 / Kamailio nathelper SIP pings style) and the UA answers each one. Every
# 200 OK to an OPTIONS is an outbound packet through the NAT, so the binding stays warm. INVITE at 600 s rings.
U 2026/12/03 09:00:00.000000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-04-1
Max-Forwards: 70
From: <sip:1001@example.com>;tag=04-ua
To: <sip:1001@example.com>
Call-ID: reg-04@192.168.1.20
CSeq: 1 REGISTER
Contact: <sip:1001@192.168.1.20:5060>
Expires: 3600
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:00:00.012000 198.51.100.10:5060 -> 203.0.113.7:40123
SIP/2.0 401 Unauthorized
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-04-1
From: <sip:1001@example.com>;tag=04-ua
To: <sip:1001@example.com>;tag=04-reg
Call-ID: reg-04@192.168.1.20
CSeq: 1 REGISTER
WWW-Authenticate: Digest realm="example.com", nonce="c3ludGhldGlj", algorithm=MD5
Content-Length: 0
---
U 2026/12/03 09:00:00.040000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-04-2
Max-Forwards: 70
From: <sip:1001@example.com>;tag=04-ua
To: <sip:1001@example.com>
Call-ID: reg-04@192.168.1.20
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
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-04-2
From: <sip:1001@example.com>;tag=04-ua
To: <sip:1001@example.com>;tag=04-reg
Call-ID: reg-04@192.168.1.20
CSeq: 2 REGISTER
Contact: <sip:1001@203.0.113.7:40123>;expires=3600
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
U 2026/12/03 09:01:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
OPTIONS sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-1
Max-Forwards: 70
From: <sip:qualify@example.com>;tag=q1
To: <sip:1001@203.0.113.7:40123>
Call-ID: qualify-04-1@198.51.100.10
CSeq: 1 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:01:00.021000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 200 OK
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-1
From: <sip:qualify@example.com>;tag=q1
To: <sip:1001@203.0.113.7:40123>;tag=04-q
Call-ID: qualify-04-1@198.51.100.10
CSeq: 1 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:02:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
OPTIONS sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-2
Max-Forwards: 70
From: <sip:qualify@example.com>;tag=q2
To: <sip:1001@203.0.113.7:40123>
Call-ID: qualify-04-2@198.51.100.10
CSeq: 2 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:02:00.021000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 200 OK
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-2
From: <sip:qualify@example.com>;tag=q2
To: <sip:1001@203.0.113.7:40123>;tag=04-q
Call-ID: qualify-04-2@198.51.100.10
CSeq: 2 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:03:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
OPTIONS sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-3
Max-Forwards: 70
From: <sip:qualify@example.com>;tag=q3
To: <sip:1001@203.0.113.7:40123>
Call-ID: qualify-04-3@198.51.100.10
CSeq: 3 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:03:00.021000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 200 OK
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-3
From: <sip:qualify@example.com>;tag=q3
To: <sip:1001@203.0.113.7:40123>;tag=04-q
Call-ID: qualify-04-3@198.51.100.10
CSeq: 3 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:04:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
OPTIONS sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-4
Max-Forwards: 70
From: <sip:qualify@example.com>;tag=q4
To: <sip:1001@203.0.113.7:40123>
Call-ID: qualify-04-4@198.51.100.10
CSeq: 4 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:04:00.021000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 200 OK
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-4
From: <sip:qualify@example.com>;tag=q4
To: <sip:1001@203.0.113.7:40123>;tag=04-q
Call-ID: qualify-04-4@198.51.100.10
CSeq: 4 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:05:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
OPTIONS sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-5
Max-Forwards: 70
From: <sip:qualify@example.com>;tag=q5
To: <sip:1001@203.0.113.7:40123>
Call-ID: qualify-04-5@198.51.100.10
CSeq: 5 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:05:00.021000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 200 OK
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-5
From: <sip:qualify@example.com>;tag=q5
To: <sip:1001@203.0.113.7:40123>;tag=04-q
Call-ID: qualify-04-5@198.51.100.10
CSeq: 5 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:06:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
OPTIONS sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-6
Max-Forwards: 70
From: <sip:qualify@example.com>;tag=q6
To: <sip:1001@203.0.113.7:40123>
Call-ID: qualify-04-6@198.51.100.10
CSeq: 6 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:06:00.021000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 200 OK
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-6
From: <sip:qualify@example.com>;tag=q6
To: <sip:1001@203.0.113.7:40123>;tag=04-q
Call-ID: qualify-04-6@198.51.100.10
CSeq: 6 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:07:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
OPTIONS sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-7
Max-Forwards: 70
From: <sip:qualify@example.com>;tag=q7
To: <sip:1001@203.0.113.7:40123>
Call-ID: qualify-04-7@198.51.100.10
CSeq: 7 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:07:00.021000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 200 OK
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-7
From: <sip:qualify@example.com>;tag=q7
To: <sip:1001@203.0.113.7:40123>;tag=04-q
Call-ID: qualify-04-7@198.51.100.10
CSeq: 7 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:08:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
OPTIONS sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-8
Max-Forwards: 70
From: <sip:qualify@example.com>;tag=q8
To: <sip:1001@203.0.113.7:40123>
Call-ID: qualify-04-8@198.51.100.10
CSeq: 8 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:08:00.021000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 200 OK
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-8
From: <sip:qualify@example.com>;tag=q8
To: <sip:1001@203.0.113.7:40123>;tag=04-q
Call-ID: qualify-04-8@198.51.100.10
CSeq: 8 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:09:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
OPTIONS sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-9
Max-Forwards: 70
From: <sip:qualify@example.com>;tag=q9
To: <sip:1001@203.0.113.7:40123>
Call-ID: qualify-04-9@198.51.100.10
CSeq: 9 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:09:00.021000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 200 OK
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-q-04-9
From: <sip:qualify@example.com>;tag=q9
To: <sip:1001@203.0.113.7:40123>;tag=04-q
Call-ID: qualify-04-9@198.51.100.10
CSeq: 9 OPTIONS
Content-Length: 0
---
U 2026/12/03 09:10:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
INVITE sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-04@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:10:00.030000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 100 Trying
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-04@198.51.100.10
CSeq: 1 INVITE
Content-Length: 0
---
U 2026/12/03 09:10:00.090000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 180 Ringing
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>;tag=04-call
Call-ID: call-04@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:1001@192.168.1.20:5060>
Content-Length: 0
