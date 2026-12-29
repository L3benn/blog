---
title: 'Pivoting & Port Forwarding'
description: 'SSH local and dynamic port forwarding with proxychains for pivoting into internal networks'
category: 'Network'
pubDate: '2026-12-29'
---

## SSH Local Port Forwarding

![SSH local port forwarding: the attack host requests forwarding of local port 1234 to the victim server's MySQL on port 3306, tunnelled over SSH port 22](/cheatsheets/pivoting-port-forwarding/local-forward-diagram.png)

### Scanning the Pivot Target

```shell-session
L3bnn@htb[/htb]$ nmap -sT -p22,3306 10.129.202.64

PORT     STATE  SERVICE
22/tcp   open   ssh
3306/tcp closed mysql
```

Only SSH is open directly. MySQL is bound to `localhost:3306` on the Ubuntu pivot host, so it can't be reached directly — it needs to be forwarded to our own localhost first (useful if we want to run a remote exploit against it that we can't run purely over an SSH session).

### Executing the Local Port Forward

```shell-session
ssh -L 1234:localhost:3306 ubuntu@10.129.202.64
```

The `-L` flag tells the SSH client to ask the SSH server to forward data sent to local port `1234` to `localhost:3306` on the remote (Ubuntu) server.

### Confirming the Port Forward

```shell-session
netstat -antp | grep 1234

tcp        0      0 127.0.0.1:1234          0.0.0.0:*               LISTEN      4034/ssh
```

```shell-session
nmap -v -sV -p1234 localhost

PORT     STATE SERVICE VERSION
1234/tcp open  mysql   MySQL 8.0.28-0ubuntu0.20.04.3
```

### Forwarding Multiple Ports

```shell-session
ssh -L 1234:localhost:3306 -L 8080:localhost:80 ubuntu@10.129.202.64
```

## Setting Up to Pivot (Dynamic Port Forwarding)

`ifconfig` on the pivot host may reveal multiple NICs: one facing the attack host, one facing another internal network, plus loopback. SSH dynamic port forwarding lets us route arbitrary traffic through the pivot host into that second network.

![SSH dynamic port forwarding: the attack host routes Nmap traffic through proxychains and a SOCKS listener on port 9050, tunnelled over SSH to reach an internal network behind the victim server](/cheatsheets/pivoting-port-forwarding/dynamic-forward-diagram.png)

The attack host starts the SSH client and requests the server forward TCP data over the SSH socket; the client then listens on `localhost:9050`. Anything sent there is broadcast to the pivot's internal network over SSH.

### Enabling Dynamic Port Forwarding with SSH

```shell-session
ssh -D 9050 ubuntu@10.129.202.64
```

The `-D` flag requests dynamic port forwarding. We then need a tool that can route another tool's packets over port `9050` — **proxychains**, which redirects TCP connections through TOR, SOCKS, or HTTP/HTTPS proxies (and can chain multiple). This also hides our real IP, since the receiving host only sees the pivot host's IP.

### Checking `/etc/proxychains.conf`

Add `socks4 127.0.0.1 9050` to the end of the file if it isn't already there:

```shell-session
L3bnn@htb[/htb]$ tail -4 /etc/proxychains.conf

# defaults set to "tor"
socks4 	127.0.0.1 9050
```

### Using Nmap with Proxychains

```shell-session
proxychains nmap -v -sn 172.16.5.1-200
proxychains nmap -v -Pn -sT 172.16.5.19
```

### Using Metasploit with Proxychains

```shell-session
proxychains msfconsole
```

```shell-session
msf6 > search rdp_scanner
msf6 > use auxiliary/scanner/rdp/rdp_scanner
msf6 auxiliary(scanner/rdp/rdp_scanner) > set rhosts 172.16.5.19
msf6 auxiliary(scanner/rdp/rdp_scanner) > run

|S-chain|-<>-127.0.0.1:9050-<><>-172.16.5.19:3389-<><>-OK
[*] 172.16.5.19:3389      - Detected RDP on 172.16.5.19:3389      (name:DC01) (domain:DC01)
```

### Using xfreerdp with Proxychains

```shell-session
proxychains xfreerdp /v:172.16.5.19 /u:victor /p:pass@123
```

![xfreerdp connecting through proxychains to an internal Windows host over the SOCKS tunnel](/cheatsheets/pivoting-port-forwarding/xfreerdp-proxychains.png)
