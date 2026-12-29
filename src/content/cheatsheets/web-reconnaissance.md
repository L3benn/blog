---
title: 'Web Reconnaissance'
description: 'WAF/version fingerprinting, OSINT scraping, sub-domain and VHost discovery, and Google dorking'
category: 'Web'
pubDate: '2026-12-29'
---

## Fingerprinting

### Banner Grabbing

```bash
curl -I inlanefreight.com     # or --head for headers
```

### Web Application Firewalls

**Wafw00f** — before further probing, check whether a WAF is in front of the target, since it can interfere with or block requests:

```bash
pip3 install git+https://github.com/EnableSecurity/wafw00f
```

```shell-session
L3bnn@htb[/htb]$ wafw00f inlanefreight.com

[*] Checking https://inlanefreight.com
[+] The site https://inlanefreight.com is behind Wordfence (Defiant) WAF.
```

**Nikto**

```bash
sudo apt update && sudo apt install -y perl
git clone https://github.com/sullo/nikto
cd nikto/program
chmod +x ./nikto.pl

# Running the fingerprinting module
nikto -h inlanefreight.com -Tuning b
```

## OSINT Scraping

### Scrapy / ReconSpider

```bash
pip3 install scrapy

wget -O ReconSpider.zip https://academy.hackthebox.com/storage/modules/144/ReconSpider.v1.2.zip
unzip ReconSpider.zip
python3 ReconSpider.py http://inlanefreight.com
```

Results are saved to `results.json`:

| JSON Key | Description |
|---|---|
| `emails` | Email addresses found on the domain. |
| `links` | URLs of links found within the domain. |
| `external_files` | URLs of external files such as PDFs. |
| `js_files` | URLs of JavaScript files used by the site. |
| `form_fields` | Form fields found on the domain. |
| `images` | URLs of images found on the domain. |
| `videos` / `audio` | Media URLs found on the domain. |
| `comments` | HTML comments found in the source code. |

### FinalRecon

```bash
git clone https://github.com/thewhiteh4t/FinalRecon.git
cd FinalRecon
pip3 install -r requirements.txt
chmod +x ./finalrecon.py
```

| Option | Description |
|---|---|
| `--url` | Specify the target URL. |
| `--headers` | Retrieve header information. |
| `--sslinfo` | SSL certificate information. |
| `--whois` | Whois lookup for the target domain. |
| `--crawl` | Crawl the target website. |
| `--dns` | DNS enumeration on the target domain. |
| `--sub` | Enumerate subdomains. |
| `--dir` | Search for directories. |
| `--wayback` | Retrieve Wayback URLs. |
| `--ps` | Fast port scan. |
| `--full` | Full reconnaissance scan. |

```bash
./finalrecon.py --headers --whois --url http://inlanefreight.com
```

## Sub-Domain Enumeration

| Tool | Description |
|---|---|
| [dnsenum](https://github.com/fwaeytens/dnsenum) | Comprehensive DNS enumeration, supports dictionary/brute-force. |
| [fierce](https://github.com/mschwager/fierce) | Recursive subdomain discovery with wildcard detection. |
| [dnsrecon](https://github.com/darkoperator/dnsrecon) | Combines multiple DNS recon techniques with customizable output. |
| [amass](https://github.com/owasp-amass/amass) | Actively maintained, integrates with other tools and data sources. |
| [assetfinder](https://github.com/tomnomnom/assetfinder) | Simple, lightweight subdomain discovery. |
| [puredns](https://github.com/d3mondev/puredns) | Flexible DNS brute-forcing with effective resolving/filtering. |

```bash
dnsenum --enum inlanefreight.com -f /usr/share/seclists/Discovery/DNS/subdomains-top1million-20000.txt -r
```

## Virtual Host Discovery

| Tool | Description |
|---|---|
| [gobuster](https://github.com/OJ/gobuster) | Multi-purpose; fast and supports custom wordlists for VHost discovery. |
| [Feroxbuster](https://github.com/epi052/feroxbuster) | Rust-based, fast; supports recursion and wildcard discovery. |
| [ffuf](https://github.com/ffuf/ffuf) | Fast web fuzzer; discovers VHosts by fuzzing the `Host` header. |

```bash
gobuster vhost -u http://<target_IP_address> -w <wordlist_file> --append-domain
```

## Google Dorking

Google Dorking (Google Hacking) uses search operators to uncover sensitive information, vulnerabilities, or hidden content. See the [Google Hacking Database](https://www.exploit-db.com/google-hacking-database) for more.

- **Finding Login Pages:** `site:example.com inurl:login` · `site:example.com (inurl:login OR inurl:admin)`
- **Identifying Exposed Files:** `site:example.com filetype:pdf` · `site:example.com (filetype:xls OR filetype:docx)`
- **Uncovering Configuration Files:** `site:example.com inurl:config.php` · `site:example.com (ext:conf OR ext:cnf)`
- **Locating Database Backups:** `site:example.com inurl:backup` · `site:example.com filetype:sql`

### Search Operators

| Operator | Description | Example | Example Description |
|---|---|---|---|
| `site:` | Limits results to a domain. | `site:example.com` | All publicly accessible pages on example.com. |
| `inurl:` | Term in the URL. | `inurl:login` | Login pages on any site. |
| `filetype:` | Files of a particular type. | `filetype:pdf` | Downloadable PDF documents. |
| `intitle:` | Term in the title. | `intitle:"confidential report"` | Documents titled "confidential report" or similar. |
| `intext:`/`inbody:` | Term in the body text. | `intext:"password reset"` | Pages containing "password reset". |
| `cache:` | Cached version of a page. | `cache:example.com` | Previous cached content of example.com. |
| `link:` | Pages linking to a URL. | `link:example.com` | Sites linking to example.com. |
| `related:` | Sites related to a URL. | `related:example.com` | Sites similar to example.com. |
| `info:` | Summary about a page. | `info:example.com` | Title and description for example.com. |
| `define:` | Definition of a word/phrase. | `define:phishing` | Definitions of "phishing". |
| `numrange:` | Numbers within a range. | `site:example.com numrange:1000-2000` | Pages with numbers 1000–2000. |
| `allintext:` | All words in the body text. | `allintext:admin password reset` | Pages containing both terms. |
| `allinurl:` | All words in the URL. | `allinurl:admin panel` | Pages with "admin" and "panel" in the URL. |
| `allintitle:` | All words in the title. | `allintitle:confidential report 2023` | Pages titled with all three terms. |
| `AND` | Requires all terms. | `site:example.com AND (inurl:admin OR inurl:login)` | Admin/login pages on example.com. |
| `OR` | Includes any term. | `"linux" OR "ubuntu" OR "debian"` | Pages mentioning any of the three. |
| `NOT` | Excludes a term. | `site:bank.com NOT inurl:login` | Pages on bank.com excluding login pages. |
| `*` (wildcard) | Any character/word. | `site:socialnetwork.com filetype:pdf user* manual` | User manuals in PDF format. |
| `..` (range) | Numerical range. | `site:ecommerce.com "price" 100..500` | Products priced 100–500. |
| `" "` (quotes) | Exact phrase. | `"information security policy"` | Documents with this exact phrase. |
| `-` (minus) | Excludes a term. | `site:news.com -inurl:sports` | News articles excluding sports content. |
