---
title: 'FTP Enumeration'
description: 'vsFTPd configuration, Nmap scripts, client commands, and anonymous access'
category: 'Network'
pubDate: '2026-12-29'
---

## TFTP (69)

- Uses UDP instead of TCP
- No authentication
- Simpler than FTP
- Local/protected networks only

## Key Configuration Files (vsFTPd)

```bash
/etc/vsftpd.conf           # Main config
/etc/ftpusers              # Denied users list
```

## Dangerous Settings

```bash
anonymous_enable=YES              # Anonymous login
anon_upload_enable=YES            # Anonymous uploads
anon_mkdir_write_enable=YES       # Anonymous create dirs
no_anon_password=YES              # No password required
write_enable=YES                  # Allow write commands
ls_recurse_enable=YES             # Recursive listing
hide_ids=YES                      # Hide UIDs/GUIDs
```

## Enumeration Commands

```bash
# Update NSE script DB
sudo nmap --script-updatedb

# Find FTP scripts
find / -type f -name ftp* 2>/dev/null | grep scripts

# Basic FTP scan
sudo nmap -sV -p21 -sC -A <target>

# Script trace (detailed)
sudo nmap -sV -p21 -sC -A <target> --script-trace
```

## FTP Client Commands

### Connect

```bash
ftp <target>
nc -nv <target> 21
telnet <target> 21
```

### Anonymous Login

```text
Username: anonymous
Password: [blank or any email]
```

### Commands

```bash
status                    # Show connection status
debug                     # Enable debugging
trace                     # Enable packet tracing
ls                        # List files
ls -R                     # Recursive listing
get <file>                # Download file
put <file>                # Upload file
binary                    # Set binary mode
```

### FTP over TLS/SSL

```bash
openssl s_client -connect <target>:21 -starttls ftp
```

### Download a File

```shell-session
ftp> ls

200 PORT command successful. Consider using PASV.
150 Here comes the directory listing.
-rwxrwxrwx    1 ftp      ftp             0 Sep 16 17:24 Calendar.pptx
drwxrwxrwx    4 ftp      ftp          4096 Sep 16 17:57 Clients
drwxrwxrwx    2 ftp      ftp          4096 Sep 16 18:05 Documents
-rwxrwxrwx    1 ftp      ftp            41 Sep 18 15:58 Important Notes.txt
226 Directory send OK.

ftp> get Important\ Notes.txt

local: Important Notes.txt remote: Important Notes.txt
200 PORT command successful. Consider using PASV.
150 Opening BINARY mode data connection for Important Notes.txt (41 bytes).
226 Transfer complete.

ftp> exit

221 Goodbye.
```

### Download All Files

```bash
wget -m --no-passive ftp://anonymous:anonymous@<target>
wget -m ftp://user:pass@<target>
```

### Upload a File

```bash
ftp> put testupload.txt
```

## NSE Scripts

```bash
ftp-anon.nse              # Check anonymous access
ftp-syst.nse              # Server status/version
ftp-vsftpd-backdoor.nse   # vsFTPd backdoor
ftp-proftpd-backdoor.nse  # ProFTPd backdoor
ftp-brute.nse             # Brute force
ftp-bounce.nse            # FTP bounce attack
```

## Status Codes

| Code | Meaning |
|---|---|
| 220 | Service ready |
| 230 | Login successful |
| 200 | Command successful |
| 150 | File status okay |
| 226 | Transfer complete |
| 530 | Not logged in |
