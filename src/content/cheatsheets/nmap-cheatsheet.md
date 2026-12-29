---
title: 'Nmap Cheatsheet'
description: 'Host discovery, port scanning, output formats, and the Nmap Scripting Engine'
category: 'Tools'
pubDate: '2026-12-29'
---

## Scanning Options

| Nmap Option | Description |
|---|---|
| `10.10.10.0/24` | Target network range. |
| `-sn` | Disables port scanning. |
| `-Pn` | Disables ICMP Echo Requests. |
| `-n` | Disables DNS Resolution. |
| `-PE` | Performs the ping scan using ICMP Echo Requests. |
| `--packet-trace` | Shows all packets sent and received. |
| `--reason` | Displays the reason for a specific result. |
| `--disable-arp-ping` | Disables ARP Ping Requests. |
| `--top-ports=<num>` | Scans the specified number of most frequent ports. |
| `-p-` | Scan all ports. |
| `-p22-110` | Scan all ports between 22 and 110. |
| `-p22,25` | Scans only the specified ports 22 and 25. |
| `-F` | Scans the top 100 ports. |
| `-sS` | Performs a TCP SYN scan. |
| `-sA` | Performs a TCP ACK scan. |
| `-sU` | Performs a UDP scan. |
| `-sV` | Scans discovered services for their versions. |
| `-sC` | Performs a script scan with scripts categorized as "default". |
| `--script <script>` | Performs a script scan with the specified scripts. |
| `-O` | Performs OS detection. |
| `-A` | Performs OS detection, service detection, and traceroute. |
| `-D RND:5` | Sets the number of random decoys used to scan the target. |
| `-e` | Specifies the network interface used for the scan. |
| `-S 10.10.10.200` | Specifies the source IP address for the scan. |
| `-g` | Specifies the source port for the scan. |
| `--dns-server <ns>` | Performs DNS resolution using a specified name server. |

## Output Options

| Nmap Option | Description |
|---|---|
| `-oA filename` | Stores the results in all available formats. |
| `-oN filename` | Stores the results in normal format. |
| `-oG filename` | Stores the results in "grepable" format. |
| `-oX filename` | Stores the results in XML format. |

## Performance Options

| Nmap Option | Description |
|---|---|
| `--max-retries <num>` | Sets the number of retries for scans of specific ports. |
| `--stats-every=5s` | Displays scan status every 5 seconds. |
| `-v`/`-vv` | Displays verbose output during the scan. |
| `--initial-rtt-timeout 50ms` | Sets the specified value as initial RTT timeout. |
| `--max-rtt-timeout 100ms` | Sets the specified value as maximum RTT timeout. |
| `--min-rate 300` | Sets the number of packets sent simultaneously. |
| `-T <0-5>` | Specifies the timing template. |

## Port States

| State | Description |
|---|---|
| `open` | A connection to the scanned port has been established. |
| `closed` | The TCP protocol indicates the received packet contains an `RST` flag — also usable to determine if the target is alive. |
| `filtered` | Nmap can't identify whether the port is open or closed — no response or an error code from the target. |
| `unfiltered` | Only occurs during a TCP-ACK scan: the port is accessible, but open/closed can't be determined. |
| `open\|filtered` | No response for a specific port — may indicate a firewall or packet filter. |
| `closed\|filtered` | Only occurs in IP ID idle scans — can't determine closed vs. filtered by a firewall. |

## Host Discovery

### Scan a Network Range

```bash
sudo nmap 10.129.2.0/24 -sn -oA tnet | grep for | cut -d" " -f5
```

### Scan an IP List

```bash
sudo nmap -sn -oA tnet -iL hosts.lst | grep for | cut -d" " -f5
```

### Scan Multiple IPs / a Range

```bash
sudo nmap -sn -oA tnet 10.129.2.18 10.129.2.19 10.129.2.20 | grep for | cut -d" " -f5
sudo nmap -sn -oA tnet 10.129.2.18-20 | grep for | cut -d" " -f5
```

### Scan a Single IP

```bash
sudo nmap 10.129.2.18 -sn -oA host
sudo nmap 10.129.2.18 -sn -oA host -PE --packet-trace --disable-arp-ping
```

## Port Scanning Example

```shell-session
L3bnn@htb[/htb]$ sudo nmap 10.129.2.28 -sU -Pn -n --disable-arp-ping --packet-trace -p 138 --reason
```

```shell-session
L3bnn@htb[/htb]$ sudo nmap 10.129.2.28 -Pn -n --disable-arp-ping --packet-trace -p 445 --reason -sV
```

## Saving Output

```shell-session
L3bnn@htb[/htb]$ sudo nmap 10.129.2.28 -p- -oA target

PORT      STATE SERVICE
22/tcp    open  ssh
25/tcp    open  smtp
80/tcp    open  http
```

| Format | File |
|---|---|
| Normal | `target.nmap` |
| Grepable | `target.gnmap` |
| XML | `target.xml` |

### Style Sheets

XML output can be converted into an easy-to-read HTML report with `xsltproc`:

```bash
xsltproc target.xml -o target.html
```

## Nmap Scripting Engine (NSE)

NSE scripts are written in Lua. Categories:

| Category | Description |
|---|---|
| `auth` | Determination of authentication credentials. |
| `broadcast` | Host discovery by broadcasting; discovered hosts may be added to remaining scans. |
| `brute` | Brute-force login attempts against a service. |
| `default` | Default scripts executed with `-sC`. |
| `discovery` | Evaluation of accessible services. |
| `dos` | Checks services for denial-of-service vulnerabilities. |
| `exploit` | Attempts to exploit known vulnerabilities for the scanned port. |
| `external` | Uses external services for further processing. |
| `fuzzer` | Identifies vulnerabilities/unexpected packet handling (can take a long time). |
| `intrusive` | Intrusive scripts that could negatively affect the target. |
| `malware` | Checks if malware infects the target. |
| `safe` | Defensive, non-intrusive scripts. |
| `version` | Extension for service detection. |
| `vuln` | Identification of specific vulnerabilities. |

```bash
# Default scripts
sudo nmap <target> -sC

# Specific script category
sudo nmap <target> --script <category>

# Defined scripts
sudo nmap <target> --script <script-name>,<script-name>,...

# Example: specific scripts on a specific port
sudo nmap 10.129.2.28 -p 25 --script banner,smtp-commands
```

### Vulnerability Assessment

```bash
sudo nmap 10.129.2.28 -p 80 -sV --script vuln
```
