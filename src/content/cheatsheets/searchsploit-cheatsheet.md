---
title: 'Searchsploit Cheatsheet'
description: 'Searching, filtering, and mirroring Exploit-DB entries offline'
category: 'Tools'
pubDate: '2026-12-29'
---

## Update Exploit-DB

```bash
searchsploit -u
```

## Basic Search

```bash
searchsploit apache
searchsploit smb
searchsploit windows 10
```

## Exact Match

```bash
searchsploit -e "Apache 2.4.49"
```

## Copy an Exploit

```bash
searchsploit -m 12345
searchsploit -m 12345 exploit.c   # full path
```

## Common Flags

```bash
-u   update db
-e   exact
-i   case insensitive
-t   title search
-p   show path
-m   mirror/copy
-x   examine
```
