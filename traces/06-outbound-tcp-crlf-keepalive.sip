# SYNTHETIC trace written for sip-register-nat-doctor. Not captured from any real network.
# Captured at the registrar 198.51.100.10. The UA sits behind a NAT whose public address is 203.0.113.7.
# RFC 5626 SIP Outbound over TCP. Contact carries reg-id and +sip.instance; the 200 OK has Require: outbound
# and Flow-Timer: 120. The UA sends a double-CRLF ping every 97-118 s (80-100% of 120 s) and the registrar
# answers with a single CRLF. The registrar routes the INVITE at 600 s back over the same flow; it rings.
T 2026/12/03 09:00:00.000000 203.0.113.7:41877 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/TCP 192.168.1.20:52011;rport;branch=z9hG4bK-06-1
Max-Forwards: 70
From: <sip:1001@example.com>;tag=06-ua
To: <sip:1001@example.com>
Call-ID: reg-06@192.168.1.20
CSeq: 1 REGISTER
Contact: <sip:1001@192.168.1.20:52011;transport=tcp>;reg-id=1;+sip.instance="<urn:uuid:00000000-0000-4000-8000-000000000006>"
Expires: 3600
Supported: path, outbound
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
T 2026/12/03 09:00:00.012000 198.51.100.10:5060 -> 203.0.113.7:41877
SIP/2.0 401 Unauthorized
Via: SIP/2.0/TCP 192.168.1.20:52011;rport=41877;received=203.0.113.7;branch=z9hG4bK-06-1
From: <sip:1001@example.com>;tag=06-ua
To: <sip:1001@example.com>;tag=06-reg
Call-ID: reg-06@192.168.1.20
CSeq: 1 REGISTER
WWW-Authenticate: Digest realm="example.com", nonce="c3ludGhldGlj", algorithm=MD5
Content-Length: 0
---
T 2026/12/03 09:00:00.040000 203.0.113.7:41877 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/TCP 192.168.1.20:52011;rport;branch=z9hG4bK-06-2
Max-Forwards: 70
From: <sip:1001@example.com>;tag=06-ua
To: <sip:1001@example.com>
Call-ID: reg-06@192.168.1.20
CSeq: 2 REGISTER
Contact: <sip:1001@192.168.1.20:52011;transport=tcp>;reg-id=1;+sip.instance="<urn:uuid:00000000-0000-4000-8000-000000000006>"
Expires: 3600
Authorization: Digest username="1001", realm="example.com", nonce="c3ludGhldGlj", uri="sip:example.com", response="00000000000000000000000000000000", algorithm=MD5
Supported: path, outbound
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
T 2026/12/03 09:00:00.055000 198.51.100.10:5060 -> 203.0.113.7:41877
SIP/2.0 200 OK
Via: SIP/2.0/TCP 192.168.1.20:52011;rport=41877;received=203.0.113.7;branch=z9hG4bK-06-2
From: <sip:1001@example.com>;tag=06-ua
To: <sip:1001@example.com>;tag=06-reg
Call-ID: reg-06@192.168.1.20
CSeq: 2 REGISTER
Contact: <sip:1001@192.168.1.20:52011;transport=tcp>;reg-id=1;+sip.instance="<urn:uuid:00000000-0000-4000-8000-000000000006>";expires=3600
Require: outbound
Flow-Timer: 120
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
T 2026/12/03 09:01:41.000000 203.0.113.7:41877 -> 198.51.100.10:5060
CRLF CRLF
---
T 2026/12/03 09:01:41.020000 198.51.100.10:5060 -> 203.0.113.7:41877
CRLF
---
T 2026/12/03 09:03:34.000000 203.0.113.7:41877 -> 198.51.100.10:5060
CRLF CRLF
---
T 2026/12/03 09:03:34.020000 198.51.100.10:5060 -> 203.0.113.7:41877
CRLF
---
T 2026/12/03 09:05:11.000000 203.0.113.7:41877 -> 198.51.100.10:5060
CRLF CRLF
---
T 2026/12/03 09:05:11.020000 198.51.100.10:5060 -> 203.0.113.7:41877
CRLF
---
T 2026/12/03 09:07:09.000000 203.0.113.7:41877 -> 198.51.100.10:5060
CRLF CRLF
---
T 2026/12/03 09:07:09.020000 198.51.100.10:5060 -> 203.0.113.7:41877
CRLF
---
T 2026/12/03 09:08:55.000000 203.0.113.7:41877 -> 198.51.100.10:5060
CRLF CRLF
---
T 2026/12/03 09:08:55.020000 198.51.100.10:5060 -> 203.0.113.7:41877
CRLF
---
T 2026/12/03 09:10:00.000000 198.51.100.10:5060 -> 203.0.113.7:41877
INVITE sip:1001@203.0.113.7:41877;transport=tcp SIP/2.0
Via: SIP/2.0/TCP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-06@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
T 2026/12/03 09:10:00.030000 203.0.113.7:41877 -> 198.51.100.10:5060
SIP/2.0 100 Trying
Via: SIP/2.0/TCP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-06@198.51.100.10
CSeq: 1 INVITE
Content-Length: 0
---
T 2026/12/03 09:10:00.090000 203.0.113.7:41877 -> 198.51.100.10:5060
SIP/2.0 180 Ringing
Via: SIP/2.0/TCP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>;tag=06-call
Call-ID: call-06@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:1001@192.168.1.20:52011>
Content-Length: 0
---
T 2026/12/03 09:10:36.000000 203.0.113.7:41877 -> 198.51.100.10:5060
CRLF CRLF
---
T 2026/12/03 09:10:36.020000 198.51.100.10:5060 -> 203.0.113.7:41877
CRLF
