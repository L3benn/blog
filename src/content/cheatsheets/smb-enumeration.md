---
title: 'SMB Enumeration'
description: 'Samba configuration, null sessions, RPC, SMBClient, SMBMap, and CrackMapExec'
category: 'Network'
pubDate: '2026-12-29'
---

SMB is a client-server protocol enabling file sharing, printer access, and network resource communication. Originally developed for Windows, it allows reading, writing, and managing files on remote servers as if they were local. SMB operates on TCP ports **139** (NetBIOS) and **445** (direct SMB), with a control channel for commands and a data channel for file transfers. It uses Access Control Lists (ACLs) independent of the server's local file system. Samba provides cross-platform compatibility, letting Linux/Unix systems participate in SMB networks and even act as domain controllers. Modern implementations use SMB 2.0+, while legacy CIFS (SMB 1.0) persists in some environments despite known vulnerabilities. SMB is a frequent target due to anonymous access, weak authentication, and exploitable vulnerabilities such as EternalBlue (MS17-010).

## Key Configuration Files (Samba)

```bash
/etc/samba/smb.conf       # Main config
/var/log/samba/           # Logs
```

## Dangerous Settings

```bash
browseable = yes              # List shares
read only = no                # Allow modifications
writable = yes                # Allow writes
guest ok = yes                # No password required
enable privileges = yes       # Honor SID privileges
create mask = 0777            # File permissions
directory mask = 0777         # Directory permissions
```

## Nmap

```bash
# Basic SMB scan
sudo nmap -sV -sC -p139,445 <target>

# Find SMB scripts
find / -type f -name smb* 2>/dev/null | grep scripts
ls /usr/share/nmap/scripts/smb*
```

## Workflow

```bash
# 1. Scan
nmap -sV -sC -p139,445 <target>

# 2. List shares
smbclient -N -L //<target>

# 3. Enumerate with multiple tools
crackmapexec smb <target> --shares -u '' -p ''
enum4linux-ng.py <target> -A

# 4. RPC enumeration
rpcclient -N -U "" <target>
> enumdomusers
> netshareenumall

# 5. Access shares
smbclient //<target>/<share>
> ls -R
> get <file>

# 6. Brute force RIDs if needed
for i in $(seq 500 1100); do rpcclient -N -U "" <target> -c "queryuser 0x$(printf '%x\n' $i)"; done
```

## CrackMapExec

```bash
# Enumerate shares
crackmapexec smb <target> --shares -u '' -p ''
crackmapexec smb <target> --shares -u <user> -p <pass>

# Enumerate users
crackmapexec smb <target> -u '' -p '' --users

# Password spray
crackmapexec smb <target> -u users.txt -p passwords.txt

# Check SMB signing
crackmapexec smb <target>
```

## RPCClient

```bash
# Connect (null session)
rpcclient -U "" <target>
rpcclient -N -U "" <target>

# RPC commands
srvinfo                       # Server info
enumdomains                   # List domains
querydominfo                  # Domain info
netshareenumall               # List all shares
netsharegetinfo <share>       # Share details
enumdomusers                  # List users
queryuser <RID>                # User details
querygroup <RID>               # Group details
getdompwinfo                  # Password policy
```

## SMBClient

```bash
# List shares (null session)
smbclient -N -L //<target>
smbclient -L //<target> -U <user>

# Connect to share
smbclient //<target>/<share>
smbclient //<target>/<share> -U <user>

# SMB commands
ls                    # List files
ls -R                 # Recursive list
get <file>            # Download file
put <file>            # Upload file
mget *                # Download all
cd <dir>              # Change directory
!<cmd>                # Execute local command
help                  # Show commands
```

## SMBMap

```bash
# List Shares
smbmap -H <target>
smbmap -H <target> -u <user> -p <pass>

# Recursive listing
smbmap -H <target> -R <share>

# Download file
smbmap -H <target> --download '<share>\<file>'

# Upload file
smbmap -H <target> --upload '<local>' '<share>\<remote>'
```

## Other Tools

### Enum4Linux-ng

```bash
# Install
git clone https://github.com/cddmp/enum4linux-ng.git
cd enum4linux-ng
pip3 install -r requirements.txt

# Full enumeration
./enum4linux-ng.py <target> -A

# Specific enumeration
./enum4linux-ng.py <target> -U    # Users
./enum4linux-ng.py <target> -S    # Shares
./enum4linux-ng.py <target> -G    # Groups
./enum4linux-ng.py <target> -P    # Password policy
```

### Impacket Tools

```bash
# samrdump - enumerate users
samrdump.py <target>

# smbclient.py
smbclient.py <domain>/<user>:<pass>@<target>

# lookupsid - enumerate users via SID
lookupsid.py <domain>/<user>:<pass>@<target>
```

### Manual Interaction

```bash
nc -nv <target> 139
nc -nv <target> 445
telnet <target> 139
```

### Samba Status (Server-side)

```bash
smbstatus                 # Show connections
systemctl restart smbd    # Restart service
```

## Common Share Names

```bash
C$, ADMIN$, IPC$          # Default Windows shares
print$                    # Printer drivers
SYSVOL, NETLOGON          # Domain controller shares
Users, Public             # Common user shares
```
