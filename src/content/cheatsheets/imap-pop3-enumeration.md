---
title: 'IMAP & POP3 Enumeration'
description: 'Protocol commands, dangerous Dovecot configurations, and manual enumeration over TLS'
category: 'Network'
pubDate: '2026-12-29'
---

## Protocol Overview

**IMAP** (Internet Message Access Protocol)
- Port 143 (plaintext), 993 (SSL/TLS)
- Online email management on the server
- Supports folder structures & synchronization
- Multiple clients can access simultaneously
- Emails stay on the server until deleted

**POP3** (Post Office Protocol v3)
- Port 110 (plaintext), 995 (SSL/TLS)
- Basic functions: list, retrieve, delete
- Downloads emails locally
- No folder management on the server

## Key IMAP Commands

| Command | Description |
|---|---|
| `1 LOGIN username password` | User's login. |
| `1 LIST "" *` | Lists all directories. |
| `1 CREATE "INBOX"` | Creates a mailbox with a specified name. |
| `1 DELETE "INBOX"` | Deletes a mailbox. |
| `1 RENAME "ToRead" "Important"` | Renames a mailbox. |
| `1 LSUB "" *` | Returns the subset of names declared `active`/`subscribed`. |
| `1 SELECT INBOX` | Selects a mailbox so messages can be accessed. |
| `1 UNSELECT INBOX` | Exits the selected mailbox. |
| `1 FETCH <ID> all` | Retrieves data for a message in the mailbox. |
| `1 CLOSE` | Removes all messages with the `Deleted` flag set. |
| `1 LOGOUT` | Closes the connection with the IMAP server. |

## Key POP3 Commands

| Command | Description |
|---|---|
| `USER username` | Identifies the user. |
| `PASS password` | Authenticates the user with a password. |
| `STAT` | Requests the number of saved emails. |
| `LIST` | Requests the number and size of all emails. |
| `RETR id` | Requests delivery of the email by ID. |
| `DELE id` | Requests deletion of the email by ID. |
| `CAPA` | Requests the server's capabilities. |
| `RSET` | Requests a reset of the transmitted information. |
| `QUIT` | Closes the connection with the POP3 server. |

## Dangerous Configurations

| Setting | Description |
|---|---|
| `auth_debug` | Enables all authentication debug logging. |
| `auth_debug_passwords` | Adjusts log verbosity; submitted passwords get logged. |
| `auth_verbose` | Logs unsuccessful authentication attempts and their reasons. |
| `auth_verbose_passwords` | Passwords used for authentication are logged (may be truncated). |
| `auth_anonymous_username` | Specifies the username for the ANONYMOUS SASL mechanism. |

## Nmap Scan

```bash
sudo nmap <IP> -sV -p110,143,993,995 -sC
```

Look for:
- SSL certificate details (CN, organization, location)
- Service versions
- Capabilities (AUTH methods, SASL, STARTTLS)

## cURL Enumeration

```bash
# List mailboxes
curl -k 'imaps://<IP>' --user user:pass

# Verbose (shows TLS, cert, banner)
curl -k 'imaps://<IP>' --user user:pass -v
```

## OpenSSL Connection

```bash
# POP3S
openssl s_client -connect <IP>:pop3s

# IMAPS
openssl s_client -connect <IP>:imaps
```

## Manual Interaction

```bash
# After the OpenSSL connection to IMAPS:
1 LOGIN robin robin
1 LIST "" *
1 SELECT INBOX
1 FETCH 1 all
1 FETCH 1 BODY[]
1 LOGOUT
```

## Information to Extract

**From Nmap/SSL Cert:**
- Organization name
- FQDN (commonName)
- Location details
- Email addresses

**From Banner/Capabilities:**
- Server version
- Custom modifications
- Supported auth methods

**From Emails:**
- Flags in message bodies
- Admin email addresses
- Sensitive information

## Common Attack Vectors

1. Credential stuffing — try `username:username`
2. Anonymous login — if misconfigured
3. Plaintext capture — if TLS isn't enforced
4. Email enumeration — read sensitive data
5. Certificate analysis — extract org info
