---
title: 'SMTP Enumeration'
description: 'VRFY/EXPN user enumeration and manual SMTP commands'
category: 'Network'
pubDate: '2026-12-29'
---

## Connect

```bash
telnet <target> 25
nc -nv <target> 25
openssl s_client -starttls smtp -connect <target>:587
```

## Basic Enumeration

```bash
# Nmap
nmap -p25,465,587 -sV -sC <target>
nmap -p25 --script smtp-* <target>
nmap -p25 --script smtp-open-relay <target>
nmap -p25 --script smtp-enum-users --script-args smtp-enum-users.methods={VRFY,EXPN,RCPT} <target>

# User enumeration
smtp-user-enum -M VRFY -U users.txt -t <target>
smtp-user-enum -M EXPN -U users.txt -t <target>
smtp-user-enum -M RCPT -U users.txt -t <target>
```

## Manual Commands

```text
EHLO domain.com           # List capabilities
VRFY root                 # Verify user
EXPN mailinglist          # Expand list
MAIL FROM:<user@test.com>
RCPT TO:<user@domain.com>
DATA
Subject: Test
Body text
.
QUIT
```
