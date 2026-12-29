---
title: 'MSSQL Enumeration'
description: 'Tools, Nmap scripts, and T-SQL commands for enumerating Microsoft SQL Server'
category: 'Network'
pubDate: '2026-12-29'
---

## Protocol Overview

**MSSQL (Microsoft SQL Server)**
- Port: 1433 (TCP default)
- Closed source, Windows-focused
- Strong .NET framework integration
- Can run on Linux/macOS, but primarily Windows
- Uses T-SQL (Transact-SQL)

## Common Tools

- **SSMS** (SQL Server Management Studio) — GUI client
- **mssqlclient.py** (Impacket) — CLI pentesting tool
- **mssql-cli** — command-line interface
- **SQL Server PowerShell** — PowerShell module
- **HeidiSQL** — multi-DB GUI client

## Nmap

```bash
sudo nmap --script ms-sql-info,ms-sql-empty-password,ms-sql-xp-cmdshell,ms-sql-config,ms-sql-ntlm-info,ms-sql-tables,ms-sql-hasdbaccess,ms-sql-dac,ms-sql-dump-hashes --script-args mssql.instance-port=1433,mssql.username=sa,mssql.password=,mssql.instance-name=MSSQLSERVER -sV -p 1433 <IP>
```

Look for:
- Hostname (Windows server name)
- Instance name
- Version
- Named pipe path

## Metasploit

```bash
msfconsole
use auxiliary/scanner/mssql/mssql_ping
set rhosts <IP>
run
```

## Connect with mssqlclient.py

```bash
python3 mssqlclient.py Administrator@<IP> -windows-auth
python3 mssqlclient.py backdoor:Password1@<IP> -windows-auth
```

## T-SQL Commands

```sql
SELECT name FROM sys.databases;        -- List databases
SELECT @@SERVERNAME;                   -- Get hostname
SELECT @@version;                      -- Get version
```
