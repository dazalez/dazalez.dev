---
title: LaLiga's IP blocks and why I built dienes
description: On match days, thousands of websites unrelated to soccer stop loading in Spain. How dienes, the DNS server I built to avoid it, works and how to install it.
category: Networking
pubDate: 2026-12-26
translationKey: laliga-ip-blocks
---

It is the weekend, there is a match on, and a website that worked an hour ago stops loading. It is not down: it opens fine over mobile data from another carrier, or from another country. What happened is that your ISP has blocked its IP address.

## What is going on

In December 2024, a commercial court in Barcelona authorized LaLiga, Spain's top soccer league, and Telefónica to ask ISPs to block IP addresses that stream matches without permission. The list is not fixed: [they can add new IPs before and during each match](https://bandaancha.eu/articulos/ya-puedes-leer-sentencia-autoriza-11314) (in Spanish), and the ruling runs until the end of the 2026/27 season.

The problem is that an IP address is not a website. Services such as Cloudflare use the same address for thousands of customers, so blocking one because of a pirate stream also takes down every other website that shares it.

The internet censorship observatory OONI [measured the effect](https://ooni.org/post/2026-laliga-collateral) between January and June 2026:

- **7,441 blocked IPs**, from 36 infrastructure providers.
- **More than 554,000 domains affected** at some point.
- **Blocking 4 to 20 IPs within an hour** was enough to affect more than 400,000 domains.

LaLiga argues that the blocks are not indiscriminate and holds the providers hosting those streams on shared IPs responsible. Cloudflare and the security association RootedCON took the case to Spain's Constitutional Court, which in December 2026 [declined to hear the appeals](https://bandaancha.eu/articulos/constitucional-rechaza-recursos-amparo-12013) (in Spanish) without assessing whether the blocks are proportionate. For now, nothing has changed.

## Why I built dienes

The usual advice is to change your DNS, but it does not help here. Cloudflare or Quad9 will give you the correct IP, and your ISP will still drop the traffic to it.

A VPN does work, but it makes you choose between installing it on every device and sending all your home traffic through it, including everything that is not blocked.

I wanted something in between: reroute only what is blocked, only while it is blocked, and for the whole network without touching each device. Since every device already asks a DNS server before connecting, that was the place to decide. That is how [dienes](https://github.com/dazalez/dienes) was born, an open source DNS server written in Rust.

## How it works

When a device asks for a domain, dienes resolves it over encrypted DNS (DoH) and checks whether the IPs in the answer are blocked on your connection. It combines two sources:

- **Public lists of blocked IPs**, such as the ones [hayahora.futbol](https://hayahora.futbol) publishes for each ISP.
- **Its own connection tests** to IPs in the ranges that are usually affected; by default, Cloudflare's.

Depending on the result, it answers one thing or the other:

- **The IP works:** it returns the real IP and stays out of the way. This is the usual case, and traffic goes direct.
- **It is blocked:** it returns its own IP. The device connects to dienes, which reads the domain at the start of the connection and forwards it through a proxy that exits through a VPN.

```text
            ┌─ reachable IP ──> direct connection to the website
device ──> dienes
            └─ blocked IP ────> dienes ──> proxy ──> VPN ──> website
```

dienes **does not decrypt your traffic**. The domain travels in the clear in the TLS handshake (the SNI field), and that is all it needs to know where to send it. The certificate your browser sees is still the original website's.

These answers expire after a minute, so when the block ends, traffic goes direct again.

## How to install it

The easiest way is Docker Compose, with dienes next to [gluetun](https://github.com/qdm12/gluetun), which connects to your VPN and provides the proxy. You need:

- An always-on Linux machine with Docker.
- An IP on your local network with ports 53, 80 and 443 free. I use `192.168.1.53` in the examples.
- A VPN supported by gluetun, with an exit outside the ISPs that apply the blocks.

The machine itself must not reach the internet through the VPN: dienes has to see the same blocks as your devices.

Download the two example files:

```sh
mkdir dienes && cd dienes
curl -O https://raw.githubusercontent.com/dazalez/dienes/main/deploy/docker-compose.yml
curl -O https://raw.githubusercontent.com/dazalez/dienes/main/deploy/config.toml
```

In `docker-compose.yml`, replace `192.0.2.53` with your IP in the four port entries and fill in your VPN details. The variables for each provider are in the [gluetun wiki](https://github.com/qdm12/gluetun-wiki):

```yaml
environment:
  VPN_SERVICE_PROVIDER: your-provider
  HTTPPROXY: "on"
```

## How to configure it

In `config.toml` you only need to change two values, the IP and your ISP's list:

```toml
[reroute]
answer_ip = "192.168.1.53"

[feeds]
blocked_ips = ["https://hayahora.futbol/estado/blocked-movistar.txt"]

[proxy]
address = "gluetun:8888"

[storage]
path = "/data/dienes.sqlite"
```

There are lists for `digi`, `masmovil`, `movistar` (also for O2), `orange` and `vodafone`. If you are not sure which one to use, `blocked-any.txt` combines them all, although it will reroute more than necessary.

Every other option has a default value and is explained in [`config.example.toml`](https://github.com/dazalez/dienes/blob/main/config.example.toml).

### Start it and test it

The container does not run as root, so first give it permission to edit its configuration:

```sh
sudo chown 65532 config.toml
docker compose up -d
dig @192.168.1.53 example.com
```

If `dig` returns addresses, dienes is answering. To test rerouting without waiting for a match, force a domain by adding this line to the `[reroute]` section:

```toml
domains = ["example.com"]
```

dienes applies the change without restarting. Repeat the query and it should answer `192.168.1.53`, and the website should still open from a device that already uses dienes. Then remove the line.

### Use it on your whole network

You have two options:

- **With AdGuard Home or Pi-hole (recommended):** set dienes as the only upstream DNS server and, if your server supports it, a public one as the fallback. Disable its cache so that blocks are noticed right away. If dienes goes down, your network keeps working.
- **Without another DNS server:** set your router's DHCP to hand out dienes' IP as the only DNS. If you add a second one, devices could bypass dienes; and if dienes goes down, you are left without DNS.

### The web panel

dienes includes an optional panel that shows what was rerouted and why. To enable it, add this to `config.toml`:

```toml
[web]
enabled = true
```

Also set `DIENES_ADMIN_USERNAME` and `DIENES_ADMIN_PASSWORD` in `docker-compose.yml`, where they are commented out, and run `docker compose up -d` again. The panel is on port 9153. It runs over plain HTTP, so do not expose it to the internet.

## What it does not solve

- It only reroutes web traffic (HTTP and HTTPS), and only over IPv4.
- It cannot see connections that go straight to an IP, because they involve no DNS query.
- It has no effect on devices that use their own encrypted DNS, such as Android's private DNS or iCloud Private Relay. You will have to turn that off on them.

The code, the full documentation and a Kubernetes example are on [GitHub](https://github.com/dazalez/dienes).
