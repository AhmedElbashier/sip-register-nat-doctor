# SYNTHETIC trace written for sip-register-nat-doctor. Not captured from any real network.
# Captured at the registrar 198.51.100.10. The UA sits behind a NAT whose public address is 203.0.113.7.
# The UA asks for RFC 5626 Outbound (reg-id, +sip.instance, Supported: outbound) but the registrar does not
# support it: no Require: outbound in the 200 OK, and it stores the 10.20.30.40 Contact unchanged. Per RFC 5626
# 4.2.1 the UA "has potentially registered an un-routable contact". The INVITE at 20 s goes to 10.20.30.40.
U 2026/12/03 09:00:00.000000 203.0.113.7:40999 -> 198.51.100.10:5060
REGISTER sip:example.com SIP/2.0
Via: SIP/2.0/UDP 10.20.30.40:5060;rport;branch=z9hG4bK-07-1
Max-Forwards: 70
From: <sip:1001@example.com>;tag=07-ua
To: <sip:1001@example.com>
Call-ID: reg-07@10.20.30.40
CSeq: 1 REGISTER
Contact: <sip:1001@10.20.30.40:5060>;reg-id=1;+sip.instance="<urn:uuid:00000000-0000-4000-8000-000000000007>"
Expires: 3600
Supported: path, outbound
User-Agent: synthetic-softphone/0.1
Content-Length: 0
---
U 2026/12/03 09:00:00.015000 198.51.100.10:5060 -> 203.0.113.7:40999
SIP/2.0 200 OK
Via: SIP/2.0/UDP 10.20.30.40:5060;rport=40999;received=203.0.113.7;branch=z9hG4bK-07-1
From: <sip:1001@example.com>;tag=07-ua
To: <sip:1001@example.com>;tag=07-reg
Call-ID: reg-07@10.20.30.40
CSeq: 1 REGISTER
Contact: <sip:1001@10.20.30.40:5060>;reg-id=1;+sip.instance="<urn:uuid:00000000-0000-4000-8000-000000000007>";expires=3600
Date: Thu, 03 Dec 2026 09:00:00 GMT
Content-Length: 0
---
U 2026/12/03 09:00:20.000000 198.51.100.10:5060 -> 10.20.30.40:5060
INVITE sip:1001@10.20.30.40:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-07@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:20.500000 198.51.100.10:5060 -> 10.20.30.40:5060
INVITE sip:1001@10.20.30.40:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-07@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:21.500000 198.51.100.10:5060 -> 10.20.30.40:5060
INVITE sip:1001@10.20.30.40:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-07@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:23.500000 198.51.100.10:5060 -> 10.20.30.40:5060
INVITE sip:1001@10.20.30.40:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-07@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:27.500000 198.51.100.10:5060 -> 10.20.30.40:5060
INVITE sip:1001@10.20.30.40:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-07@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:35.500000 198.51.100.10:5060 -> 10.20.30.40:5060
INVITE sip:1001@10.20.30.40:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-07@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
---
U 2026/12/03 09:00:51.500000 198.51.100.10:5060 -> 10.20.30.40:5060
INVITE sip:1001@10.20.30.40:5060 SIP/2.0
Via: SIP/2.0/UDP 198.51.100.10:5060;branch=z9hG4bK-inv-call-0
Via: SIP/2.0/UDP 192.0.2.30:5060;received=192.0.2.30;branch=z9hG4bK-caller-call-0
Max-Forwards: 69
From: "Front desk" <sip:2000@example.net>;tag=c-call
To: <sip:1001@example.com>
Call-ID: call-07@198.51.100.10
CSeq: 1 INVITE
Contact: <sip:2000@192.0.2.30:5060>
Record-Route: <sip:198.51.100.10;lr>
Content-Type: application/sdp
Content-Length: 0
