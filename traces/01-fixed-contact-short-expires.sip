# SYNTHETIC trace written for sip-register-nat-doctor. Not captured from any real network.
# Captured at the registrar 198.51.100.10. The UA sits behind a NAT whose public address is 203.0.113.7.
# UA sends a private Contact (192.168.1.20). The registrar records the source as ;received="sip:203.0.113.7:40123"
# (the way Kamailio's fix_nated_register() + received_avp shows up in the 200 OK), grants 60 s, and the UA
# re-REGISTERs every 55 s, so the NAT binding never idles long. The INVITE at 300 s rings.
U 2026/12/03 09:00:00.000000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-01-1
Max-Forwards: 70
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>
Call-ID: reg-01@192.168.1.20
CSeq: 1 REGISTER
Contact: <sip:1001@192.168.1.20:5060>
Expires: 60
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:00:00.012000 198.51.100.10:5060 -> 203.0.113.7:40123
SIP/2.0 401 Unauthorized
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-01-1
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>;tag=01-reg
Call-ID: reg-01@192.168.1.20
CSeq: 1 REGISTER
WWW-Authenticate: Digest realm="example.com", nonce="c3ludGhldGlj", algorithm=MD5
Content-Length: 0
---
U 2026/12/03 09:00:00.040000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-01-2
Max-Forwards: 70
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>
Call-ID: reg-01@192.168.1.20
CSeq: 2 REGISTER
Contact: <sip:1001@192.168.1.20:5060>
Expires: 60
Authorization: Digest username="1001", realm="example.com", nonce="c3ludGhldGlj", uri="sip:example.com", response="00000000000000000000000000000000", algorithm=MD5
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:00:00.055000 198.51.100.10:5060 -> 203.0.113.7:40123
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-01-2
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>;tag=01-reg
Call-ID: reg-01@192.168.1.20
CSeq: 2 REGISTER
Contact: <sip:1001@192.168.1.20:5060>;expires=60;received="sip:203.0.113.7:40123"
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
U 2026/12/03 09:00:55.000000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-01-3
Max-Forwards: 70
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>
Call-ID: reg-01@192.168.1.20
CSeq: 3 REGISTER
Contact: <sip:1001@192.168.1.20:5060>
Expires: 60
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:00:55.015000 198.51.100.10:5060 -> 203.0.113.7:40123
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-01-3
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>;tag=01-reg
Call-ID: reg-01@192.168.1.20
CSeq: 3 REGISTER
Contact: <sip:1001@192.168.1.20:5060>;expires=60;received="sip:203.0.113.7:40123"
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
U 2026/12/03 09:01:50.000000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-01-4
Max-Forwards: 70
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>
Call-ID: reg-01@192.168.1.20
CSeq: 4 REGISTER
Contact: <sip:1001@192.168.1.20:5060>
Expires: 60
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:01:50.015000 198.51.100.10:5060 -> 203.0.113.7:40123
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-01-4
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>;tag=01-reg
Call-ID: reg-01@192.168.1.20
CSeq: 4 REGISTER
Contact: <sip:1001@192.168.1.20:5060>;expires=60;received="sip:203.0.113.7:40123"
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
U 2026/12/03 09:02:45.000000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-01-5
Max-Forwards: 70
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>
Call-ID: reg-01@192.168.1.20
CSeq: 5 REGISTER
Contact: <sip:1001@192.168.1.20:5060>
Expires: 60
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:02:45.015000 198.51.100.10:5060 -> 203.0.113.7:40123
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-01-5
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>;tag=01-reg
Call-ID: reg-01@192.168.1.20
CSeq: 5 REGISTER
Contact: <sip:1001@192.168.1.20:5060>;expires=60;received="sip:203.0.113.7:40123"
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
U 2026/12/03 09:03:40.000000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-01-6
Max-Forwards: 70
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>
Call-ID: reg-01@192.168.1.20
CSeq: 6 REGISTER
Contact: <sip:1001@192.168.1.20:5060>
Expires: 60
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:03:40.015000 198.51.100.10:5060 -> 203.0.113.7:40123
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-01-6
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>;tag=01-reg
Call-ID: reg-01@192.168.1.20
CSeq: 6 REGISTER
Contact: <sip:1001@192.168.1.20:5060>;expires=60;received="sip:203.0.113.7:40123"
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
U 2026/12/03 09:04:35.000000 203.0.113.7:40123 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 192.168.1.20:5060;rport;branch=z9hG4bK-01-7
Max-Forwards: 70
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>
Call-ID: reg-01@192.168.1.20
CSeq: 7 REGISTER
Contact: <sip:1001@192.168.1.20:5060>
Expires: 60
Supported: path
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:04:35.015000 198.51.100.10:5060 -> 203.0.113.7:40123
SIP/2.0 200 OK
Via: SIP/2.0/UDP 192.168.1.20:5060;rport=40123;received=203.0.113.7;branch=z9hG4bK-01-7
From: <sip:1001@example.com>;tag=01-ua
To: <sip:1001@example.com>;tag=01-reg
Call-ID: reg-01@192.168.1.20
CSeq: 7 REGISTER
Contact: <sip:1001@192.168.1.20:5060>;expires=60;received="sip:203.0.113.7:40123"
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
U 2026/12/03 09:05:00.000000 198.51.100.10:5060 -> 203.0.113.7:40123
INVITE sip:1001@203.0.113.7:40123 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-01@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:05:00.030000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 100 Trying
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-01@198.51.100.10
CSeq: 1 INVITE
Content-Length: 0
---
U 2026/12/03 09:05:00.090000 203.0.113.7:40123 -> 198.51.100.10:5060
SIP/2.0 180 Ringing
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>;tag=01-call
Call-ID: call-01@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:1001@192.168.1.20:5060>
Content-Length: 0
