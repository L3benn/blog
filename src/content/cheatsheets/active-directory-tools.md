---
title: 'Active Directory Attack Tools'
description: 'Reference list of tools for Active Directory enumeration, attacks, and post-exploitation'
category: 'Active Directory'
pubDate: '2026-12-29'
---

A reference list of the tools that come up again and again across AD engagements — enumeration, credential attacks, lateral movement, and abuse of specific misconfigurations.

| Tool | Description |
|---|---|
| [PowerView](https://github.com/PowerShellMafia/PowerSploit/blob/master/Recon/PowerView.ps1) / [SharpView](https://github.com/dmchell/SharpView) | PowerShell tool and .NET port for AD situational awareness. Replaces various Windows `net*` commands; good for checking access with a new set of credentials or finding quick wins like Kerberoastable/AS-REP roastable users. |
| [BloodHound](https://github.com/BloodHoundAD/BloodHound) | Visually maps AD relationships and attack paths. Uses the [SharpHound](https://github.com/BloodHoundAD/BloodHound/tree/master/Collectors) ingestor and a Neo4j database for graphical analysis. |
| [SharpHound](https://github.com/BloodHoundAD/BloodHound/tree/master/Collectors) | C# data collector for AD objects (users, groups, computers, ACLs, GPOs, sessions) that feeds BloodHound. |
| [BloodHound.py](https://github.com/fox-it/BloodHound.py) | Python-based BloodHound ingestor built on Impacket; runs from a non-domain-joined host. |
| [Kerbrute](https://github.com/ropnop/kerbrute) | Enumerates AD accounts, password sprays, and brute-forces via Kerberos pre-authentication. |
| [Impacket toolkit](https://github.com/SecureAuthCorp/impacket) | Python library and scripts for interacting with network protocols; the basis for many of the tools below. |
| [Responder](https://github.com/lgandx/Responder) | Poisons LLMNR, NBT-NS, and mDNS. |
| [Inveigh.ps1](https://github.com/Kevin-Robertson/Inveigh/blob/master/Inveigh.ps1) / [C# Inveigh (InveighZero)](https://github.com/Kevin-Robertson/Inveigh/tree/master/Inveigh) | PowerShell/C# tools for network spoofing and poisoning, similar to Responder. The C# version adds a semi-interactive console. |
| [rpcinfo](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/rpcinfo) | Queries RPC program status or enumerates RPC services on a remote host, e.g. `rpcinfo -p 10.0.0.1`. |
| [rpcclient](https://www.samba.org/samba/docs/current/man-html/rpcclient.1.html) | Samba tool for AD enumeration over the RPC service. |
| [CrackMapExec (CME)](https://github.com/byt3bl33d3r/CrackMapExec) | Enumeration, attack, and post-exploitation toolkit that lives off the land via SMB, WMI, WinRM, and MSSQL. |
| [Rubeus](https://github.com/GhostPack/Rubeus) | C# tool built for Kerberos abuse. |
| [GetUserSPNs.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/GetUserSPNs.py) | Impacket module for finding SPNs tied to normal users (Kerberoasting). |
| [GetNPUsers.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/GetNPUsers.py) | Performs AS-REP Roasting against users with Kerberos pre-auth disabled. |
| [Hashcat](https://hashcat.net/hashcat/) | Hash cracking and password recovery. |
| [enum4linux](https://github.com/CiscoCXSecurity/enum4linux) / [enum4linux-ng](https://github.com/cddmp/enum4linux-ng) | Enumerates information from Windows/Samba systems; `-ng` is a modern rework. |
| [ldapsearch](https://linux.die.net/man/1/ldapsearch) | Built-in interface for interacting with LDAP. |
| [windapsearch](https://github.com/ropnop/windapsearch) | Enumerates AD users, groups, and computers via LDAP queries; good for automating custom queries. |
| [DomainPasswordSpray.ps1](https://github.com/dafthack/DomainPasswordSpray) | Password spray attack against domain users. |
| [LAPSToolkit](https://github.com/leoloobeek/LAPSToolkit) | PowerView-based functions to audit and attack environments running Microsoft LAPS. |
| [smbmap](https://github.com/ShawnDEvans/smbmap) | SMB share enumeration across a domain. |
| [psexec.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/psexec.py) | Impacket Psexec-like semi-interactive shell. |
| [wmiexec.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/wmiexec.py) | Impacket command execution over WMI. |
| [Snaffler](https://github.com/SnaffCon/Snaffler) | Finds sensitive information (e.g. credentials) on AD computers with accessible file shares. |
| [smbserver.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/smbserver.py) | Spins up a simple SMB server for interacting with and transferring files to/from Windows hosts. |
| [setspn.exe](<https://docs.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/cc731241(v=ws.11)>) | Adds, reads, modifies, and deletes SPNs for an AD service account. |
| [Mimikatz](https://github.com/ParrotSec/mimikatz) | Pass-the-hash, plaintext password extraction, and Kerberos ticket extraction from memory. |
| [secretsdump.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/secretsdump.py) | Remotely dumps SAM and LSA secrets from a host. |
| [evil-winrm](https://github.com/Hackplayers/evil-winrm) | Interactive shell over the WinRM protocol. |
| [mssqlclient.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/mssqlclient.py) | Interact with MSSQL databases. |
| [noPac.py](https://github.com/Ridter/noPac) | Exploits CVE-2021-42278 + CVE-2021-42287 to impersonate a Domain Admin from a standard domain user. |
| [rpcdump.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/rpcdump.py) | Impacket RPC endpoint mapper. |
| [CVE-2021-1675.py](https://github.com/cube0x0/CVE-2021-1675/blob/main/CVE-2021-1675.py) | PrintNightmare PoC. |
| [ntlmrelayx.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/ntlmrelayx.py) | Performs SMB relay attacks. |
| [PetitPotam.py](https://github.com/topotam/PetitPotam) | Coerces Windows hosts to authenticate to other machines via MS-EFSRPC (CVE-2021-36942). |
| [gettgtpkinit.py](https://github.com/dirkjanm/PKINITtools/blob/master/gettgtpkinit.py) / [getnthash.py](https://github.com/dirkjanm/PKINITtools/blob/master/getnthash.py) | Manipulate certificates/TGTs; request a PAC via U2U using an existing TGT. |
| [adidnsdump](https://github.com/dirkjanm/adidnsdump) | Enumerates and dumps DNS records from a domain, similar to a DNS zone transfer. |
| [gpp-decrypt](https://github.com/t0thkr1s/gpp-decrypt) | Extracts usernames and passwords from Group Policy Preferences files. |
| [lookupsid.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/lookupsid.py) | SID brute-forcing tool. |
| [ticketer.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/ticketer.py) | Creates and customizes TGT/TGS tickets — Golden Ticket, child-to-parent trust attacks, etc. |
| [raiseChild.py](https://github.com/SecureAuthCorp/impacket/blob/master/examples/raiseChild.py) | Automated child-to-parent domain privilege escalation. |
| [Active Directory Explorer](https://docs.microsoft.com/en-us/sysinternals/downloads/adexplorer) | AD viewer/editor; can snapshot and diff an AD database offline. |
| [PingCastle](https://www.pingcastle.com/documentation/) | Audits an AD environment's security level against a risk/maturity framework. |
| [Group3r](https://github.com/Group3r/Group3r) | Finds security misconfigurations in AD GPOs. |
| [ADRecon](https://github.com/adrecon/ADRecon) | Extracts data from an AD environment, with Excel output for analysis. |
