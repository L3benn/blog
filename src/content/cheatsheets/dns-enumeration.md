---
title: 'DNS Enumeration'
description: 'Record types, dangerous BIND configurations, enumeration tools, and a zone-transfer-first workflow'
category: 'Network'
pubDate: '2026-12-29'
---

## DNS Record Types

| Record | Description |
|---|---|
| A | IPv4 address |
| AAAA | IPv6 address |
| MX | Mail server |
| NS | Nameserver |
| TXT | Text information (SPF, DMARC, verification) |
| CNAME | Alias for another domain |
| PTR | Reverse lookup (IP to domain) |
| SOA | Zone authority and admin contact |

## Key Configuration Files (BIND9)

```bash
/etc/bind/named.conf.local    # Zone definitions
/etc/bind/named.conf.options  # Global options
/etc/bind/named.conf.log      # Logging config
/etc/bind/db.<domain>         # Zone files (forward)
/etc/bind/db.<reverse>        # Reverse lookup files
```

## Dangerous Settings

```bash
allow-query { any; }          # Anyone can query
allow-recursion { any; }      # Anyone can recurse
allow-transfer { any; }       # Anyone can zone transfer
zone-statistics yes           # Collect statistics
```

## Common DNS Ports

```bash
53/UDP    # Standard DNS queries
53/TCP    # Zone transfers, large responses
853/TCP   # DNS over TLS (DoT)
443/TCP   # DNS over HTTPS (DoH)
5353/UDP  # mDNS (multicast DNS)
```

## Attack Vectors

- Zone transfer (AXFR) misconfiguration
- Subdomain enumeration → hidden services
- DNS cache poisoning
- DNS tunneling for data exfiltration
- TXT record information disclosure
- Version disclosure (BIND vulnerabilities)
- Subdomain takeover

## Information to Extract

- Nameservers (NS records)
- Mail servers (MX records)
- Subdomains (A/AAAA records)
- IP addresses
- TXT records (SPF, DMARC, verification tokens)
- Internal hostnames via zone transfer
- DNS server version
- Admin email (SOA record)

## Tools

### NSLookup

```bash
# Interactive mode
nslookup
> server <dns-server>
> set type=A
> <domain>

# Direct query
nslookup <domain> <dns-server>
nslookup -type=A <domain> <dns-server>
nslookup -type=MX <domain> <dns-server>
nslookup -type=NS <domain> <dns-server>
nslookup -type=TXT <domain> <dns-server>
nslookup -type=SOA <domain> <dns-server>
nslookup -type=ANY <domain> <dns-server>
```

### Host

```bash
# Basic query
host <domain> <dns-server>

# Specific record type
host -t A <domain> <dns-server>
host -t MX <domain> <dns-server>
host -t NS <domain> <dns-server>
host -t TXT <domain> <dns-server>

# Zone transfer
host -l <domain> <dns-server>

# All records
host -a <domain> <dns-server>
```

### DNSEnum

```bash
# Basic enumeration
dnsenum <domain>

# Specify DNS server
dnsenum --dnsserver <dns-server> <domain>

# Full enumeration with wordlist
dnsenum --dnsserver <dns-server> --enum -p 0 -s 0 -o output.txt -f /path/to/wordlist.txt <domain>

# Options
-p 0                  # Skip Google scraping
-s 0                  # Skip subdomain brute force size
--enum                # Enable enumeration
-f <wordlist>         # Wordlist for brute force
-o <output>           # Output file
```

### DnsRecon

```bash
# Standard enumeration
dnsrecon -d <domain>

# Specify DNS server
dnsrecon -d <domain> -n <dns-server>

# Zone transfer
dnsrecon -d <domain> -t axfr

# Brute force subdomains
dnsrecon -d <domain> -D /path/to/wordlist.txt -t brt

# Reverse lookup
dnsrecon -r <ip-range>
```

## Workflow

```bash
# 1. Identify nameservers
dig NS <domain> @<dns-server>

# 2. Query version
dig CH TXT version.bind @<dns-server>

# 3. Get all records
dig ANY <domain> @<dns-server>

# 4. Attempt zone transfer
dig axfr <domain> @<dns-server>

# 5. If zone transfer fails, brute force
dnsenum --dnsserver <dns-server> --enum -f /usr/share/seclists/Discovery/DNS/subdomains-top1million-5000.txt <domain>

# 6. Check for internal zones
dig axfr internal.<domain> @<dns-server>

# 7. Reverse lookup interesting IPs
dig -x <ip> @<dns-server>
```

### Useful One-Liners

```bash
# Extract all A records from zone transfer
dig axfr <domain> @<dns-server> | grep -E '\sA\s' | awk '{print $1, $5}'

# Extract all subdomains
dig axfr <domain> @<dns-server> | grep -oE '[a-zA-Z0-9.-]+\.<domain>' | sort -u

# Find IP addresses
dig axfr <domain> @<dns-server> | grep -oE '([0-9]{1,3}\.){3}[0-9]{1,3}' | sort -u

# Check multiple nameservers
for ns in $(dig NS <domain> +short); do echo "Testing $ns"; dig axfr <domain> @$ns; done
```
