---
title: 'CMS & Application Enumeration'
description: 'Fingerprinting and enumerating Drupal, GitLab, Jenkins, Joomla, osTicket, Splunk, Tomcat, and WordPress'
category: 'Web'
pubDate: '2026-12-29'
---

## Drupal

### Discovery/Footprinting

```shell-session
L3bnn@htb[/htb]$ curl -s http://drupal.inlanefreight.local | grep Drupal

<meta name="Generator" content="Drupal 8 (https://www.drupal.org)" />
      <span>Powered by <a href="https://www.drupal.org">Drupal</a></span>
```

Content such as a blog post, poll, or article is usually found at a URI of the form `/node/<nodeid>`. This is a useful identifier even when a custom theme is in use.

### Enumeration

```shell-session
L3bnn@htb[/htb]$ curl -s http://drupal-acc.inlanefreight.local/CHANGELOG.txt | grep -m2 ""

Drupal 7.57, 2018-02-21
```

```shell-session
L3bnn@htb[/htb]$ droopescan scan drupal -u http://drupal.inlanefreight.local

[+] Plugins found:
    php http://drupal.inlanefreight.local/modules/php/
        http://drupal.inlanefreight.local/modules/php/LICENSE.txt

[+] No themes found.

[+] Possible version(s):
    8.9.0
    8.9.1

[+] Possible interesting urls found:
    Default admin - http://drupal.inlanefreight.local/user/login

[+] Scan finished (0:03:19.199526 elapsed)
```

---

## GitLab

### Footprinting & Discovery

Browsing to the GitLab URL redirects to the login page, which displays the GitLab logo. The only way to footprint the version number is browsing to `/help` while logged in — if registration is open, register an account first. There have been serious exploits against GitLab [12.9.0](https://www.exploit-db.com/exploits/48431), [11.4.7](https://www.exploit-db.com/exploits/49257), and Community Edition [13.10.3](https://www.exploit-db.com/exploits/49821), [13.9.3](https://www.exploit-db.com/exploits/49944), [13.10.2](https://www.exploit-db.com/exploits/49951).

### Enumeration

Without a version number or a session, there's little to do directly. Start with `/explore` for public projects — these can leak infrastructure details, production code, hard-coded credentials, or secrets like SSH private keys. GitLab is also vulnerable to **username and email enumeration** via the registration form:

- An invalid username on login → `username is not registered on this site`.
- Registering with a taken email → `Email has already been taken`.
- Registering with a taken username → `Username is already taken`.

This works even when `Sign-up enabled` is cleared, since `/users/sign_up` can still be browsed to enumerate (just not to register). Mitigations include enforcing 2FA, using Fail2Ban against brute-forcing, and restricting which IPs can reach the instance.

Once registered (e.g. `hacker:Welcome`) and logged in, `/explore` may reveal additional **internal** projects not visible externally — worth reviewing for source code, hidden functionality, or credentials.

---

## Jenkins

### Discovery/Footprinting

Jenkins often runs on Windows servers as the all-powerful SYSTEM account — gaining RCE here can be a foothold into AD. It runs on Tomcat port **8080** by default, and uses port **5000** to attach slave servers. Jenkins can use a local database, LDAP, the Unix user database, delegate to a servlet container, or use no authentication at all.

### Enumeration

The default install uses Jenkins' own database and does not allow self-registration, fingerprinted quickly by the telltale login page. Weak or default credentials (`admin:admin`) or no authentication at all are not uncommon, especially on internal engagements.

---

## Joomla

### Discovery/Footprinting

```shell-session
L3bnn@htb[/htb]$ curl -s http://dev.inlanefreight.local/ | grep Joomla

	<meta name="generator" content="Joomla! - Open Source Content Management" />
```

A Joomla `robots.txt` typically disallows `/administrator/`, `/bin/`, `/cache/`, `/cli/`, `/components/`, `/includes/`, `/installation/`, `/language/`, `/layouts/`, `/libraries/`, `/logs/`, `/modules/`, `/plugins/`, `/tmp/`. The version can often be fingerprinted via `README.txt`:

```shell-session
L3bnn@htb[/htb]$ curl -s http://dev.inlanefreight.local/README.txt | head -n 5

1- What is this?
	* This is a Joomla! installation/upgrade package to version 3.x
```

Or via the manifest file:

```shell-session
L3bnn@htb[/htb]$ curl -s http://dev.inlanefreight.local/administrator/manifests/files/joomla.xml | xmllint --format -

<extension version="3.6" type="file" method="upgrade">
  <name>files_joomla</name>
  <version>3.9.4</version>
```

The `cache.xml` file at `plugins/system/cache/cache.xml` can also help approximate the version.

### Enumeration

[droopescan](https://github.com/droope/droopescan) has limited but useful support for Joomla:

```shell-session
L3bnn@htb[/htb]$ droopescan scan joomla --url http://dev.inlanefreight.local/

[+] Possible version(s):
    3.8.10
    3.8.11
    <SNIP>

[+] Possible interesting urls found:
    Detailed version information. - http://dev.inlanefreight.local/administrator/manifests/files/joomla.xml
    Login page. - http://dev.inlanefreight.local/administrator/
    License file. - http://dev.inlanefreight.local/LICENSE.txt
```

---

## osTicket

### Footprinting/Discovery/Enumeration

An EyeWitness scan screenshot may reveal an osTicket instance along with a cookie named `OSTSESSID`. The footer usually shows the osTicket logo with "powered by" and the phrase "Support Ticket System". An Nmap scan against it only reveals the underlying webserver (Apache/IIS) — it won't help fingerprint the application itself.

osTicket is highly maintained with very few CVEs, which makes it a good example of why understanding an application's *workflow* matters even when it isn't directly vulnerable:

1. **User Input** — Since osTicket is open-source, documentation shows only staff/admins can access the admin panel. A technical problem paired with "lack of" knowledge is a common social-engineering pretext to get more information from staff.
2. **Processing** — Staff reproduce issues in an isolated environment resembling production; deeper bugs pull in more technical staff.
3. **Solution** — Email correspondence during this process can leak new staff email addresses and usernames — useful for OSINT, brute-forcing the admin panel, or applying elsewhere in the organization.

---

## Splunk

### Discovery/Footprinting

Splunk commonly runs as root (Linux) or SYSTEM (Windows) internally, and occasionally shows up externally — e.g. a forgotten trial instance that auto-converted to the free version, which requires **no authentication**. The web server runs on port **8000** by default. Older versions default to `admin:changeme`, shown right on the login page; newer versions set credentials during install, so also try common weak passwords (`admin`, `Welcome`, `Welcome1`, `Password123`).

```shell-session
L3bnn@htb[/htb]$ sudo nmap -sV 10.129.201.50

PORT     STATE SERVICE       VERSION
8000/tcp open  ssl/http      Splunkd httpd
8089/tcp open  ssl/http      Splunkd httpd
```

Port **8089** is the Splunk management port for the REST API.

### Enumeration

The Splunk Enterprise trial converts to the free version after 60 days, which has **no authentication or role management** — easy to forget about. Once logged in (or on an unauthenticated Free instance), you can browse data, run reports, build dashboards, and install custom applications from Splunkbase — a path to RCE.

---

## Tomcat

### Discovery/Footprinting

Tomcat servers are identified by the `Server` header. Behind a reverse proxy, requesting an invalid page can still reveal the version through the default error page (e.g. Tomcat `9.0.30`). If custom error pages hide this, the `/docs` default documentation page is another fingerprinting avenue. General folder structure:

```shell-session
├── bin
├── conf
│   ├── tomcat-users.xml
│   └── web.xml
├── lib
├── logs
├── webapps
│   ├── manager
│   └── ROOT
└── work
```

### Enumeration

```shell-session
L3bnn@htb[/htb]$ gobuster dir -u http://web01.inlanefreight.local:8180/ -w /usr/share/dirbuster/wordlists/directory-list-2.3-small.txt

/docs (Status: 302)
/examples (Status: 302)
/manager (Status: 302)
```

Try weak credentials against `/manager` (`tomcat:tomcat`, `admin:admin`) or brute-force the login page. Successful login allows uploading a **WAR (Web Application Resource/ARchive)** file containing a JSP web shell for RCE.

---

## WordPress

### Discovery/Footprinting

A typical WordPress `robots.txt` disallows `/wp-admin/` (while allowing `admin-ajax.php`) — the presence of `/wp-admin` and `/wp-content` is a dead giveaway. Browsing to `/wp-admin` redirects to `/wp-login.php`.

![WordPress login page](/cheatsheets/application-enumeration/wordpress-login-redirect.png)

### Enumeration

```shell-session
L3bnn@htb[/htb]$ curl -s http://blog.inlanefreight.local | grep WordPress

<meta name="generator" content="WordPress 5.8" />
```

Theme and plugins leak through static asset paths:

```shell-session
L3bnn@htb[/htb]$ curl -s http://blog.inlanefreight.local/ | grep plugins

<script src='.../wp-content/plugins/mail-masta/lib/subscriber.js?ver=5.8'></script>
```

### Enumerating Users

The login page at `/wp-login.php` is vulnerable to **username enumeration**: a valid username with a wrong password returns *"The password for username admin is incorrect"*, while an invalid username returns *"The username someone is not registered on this site"*.

### WPScan

[WPScan](https://github.com/wpscanteam/wpscan) is an automated scanner that checks themes/plugins for known vulnerabilities, installed by default on Parrot OS. An API token from WPVulnDB (25 free requests/day) enables richer vulnerability data via `--api-token`.

```shell-session
L3bnn@htb[/htb]$ sudo wpscan --url http://blog.inlanefreight.local --enumerate --api-token <TOKEN>

[+] WordPress version 5.8 identified (Insecure, released on 2021-07-20).
[+] WordPress theme in use: transport-gravity
[i] Plugin(s) Identified:
[+] mail-masta
 | [!] 2 vulnerabilities identified:
 | [!] Title: Mail Masta <= 1.0 - Unauthenticated Local File Inclusion (LFI)
 | [!] Title: Mail Masta 1.0 - Multiple SQL Injection
[i] User(s) Identified:
[+] admin
[+] john
```

`--enumerate` targets plugins, themes, users, media, and backups by default (restrict with e.g. `--enumerate ap` for plugins only). Default thread count is 5, adjustable with `-t`.
