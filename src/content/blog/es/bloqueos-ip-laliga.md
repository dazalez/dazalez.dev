---
title: Los bloqueos de IP de LaLiga y por qué creé dienes
description: Con cada partido dejan de cargar en España miles de webs ajenas al fútbol. Cómo funciona dienes, el servidor DNS que creé para evitarlo, y cómo instalarlo.
category: Redes
pubDate: 2026-12-26
translationKey: laliga-ip-blocks
---

Es fin de semana, hay partido y una web que funcionaba hace una hora deja de cargar. No está caída: desde los datos del móvil con otro operador, o desde otro país, abre sin problema. Lo que ocurre es que tu operador ha bloqueado su dirección IP.

## Qué está pasando

En diciembre de 2024, el Juzgado de lo Mercantil n.º 6 de Barcelona autorizó a LaLiga y Telefónica a pedir a los operadores que bloqueen direcciones IP desde las que se emiten partidos sin permiso. La lista no es fija: [pueden añadir IP nuevas antes y durante cada partido](https://bandaancha.eu/articulos/ya-puedes-leer-sentencia-autoriza-11314), y la sentencia cubre hasta el final de la temporada 2026/27.

El problema es que una IP no equivale a una web. Servicios como Cloudflare usan la misma dirección para miles de clientes, así que al bloquear una por culpa de una emisión pirata caen también todas las demás webs que la comparten.

El observatorio OONI [midió el efecto](https://ooni.org/post/2026-laliga-collateral) entre enero y junio de 2026:

- **7441 IP bloqueadas**, de 36 proveedores de infraestructura.
- **Más de 554 000 dominios afectados** en algún momento.
- **Entre 4 y 20 IP bloqueadas en una hora** bastaron para afectar a más de 400 000 dominios.

LaLiga defiende que los bloqueos no son indiscriminados y responsabiliza a los proveedores que alojan esas emisiones en IP compartidas. Cloudflare y la asociación RootedCON llevaron el caso al Tribunal Constitucional, que en diciembre de 2026 [rechazó tramitar los recursos](https://bandaancha.eu/articulos/constitucional-rechaza-recursos-amparo-12013) sin valorar si los bloqueos son proporcionados. De momento, todo sigue igual.

## Por qué creé dienes

Lo primero que se suele recomendar es cambiar de DNS, pero aquí no sirve. Cloudflare o Quad9 te darán la IP correcta, y el operador descartará igualmente el tráfico hacia ella.

Una VPN sí funciona, pero obliga a elegir entre instalarla en cada dispositivo o enviar por ella todo el tráfico de casa, también el que no está bloqueado.

Yo quería algo intermedio: que solo se desviara lo bloqueado, solo mientras lo esté, y para toda la red sin tocar cada dispositivo. Como todos ellos ya preguntan a un servidor DNS antes de conectarse, ese era el sitio donde decidirlo. Así nació [dienes](https://github.com/dazalez/dienes), un servidor DNS escrito en Rust y de código abierto.

## Cómo funciona

Cuando un dispositivo pregunta por un dominio, dienes lo resuelve mediante DNS cifrado (DoH) y comprueba si las IP de la respuesta están bloqueadas en tu conexión. Para saberlo combina dos fuentes:

- **Listas públicas de IP bloqueadas**, como las que publica [hayahora.futbol](https://hayahora.futbol) para cada operador.
- **Pruebas de conexión propias** a las IP de los rangos que suelen verse afectados; por defecto, los de Cloudflare.

Según el resultado, responde una cosa u otra:

- **La IP funciona:** devuelve la IP real y no interviene más. Es lo habitual, y el tráfico va directo.
- **Está bloqueada:** devuelve su propia IP. El dispositivo se conecta a dienes, que lee el dominio al inicio de la conexión y la reenvía por un proxy con salida por una VPN.

```text
                 ┌─ IP accesible ──> conexión directa a la web
dispositivo ──> dienes
                 └─ IP bloqueada ──> dienes ──> proxy ──> VPN ──> web
```

dienes **no descifra el tráfico**. El dominio viaja en claro en el saludo TLS (el campo SNI), y con eso le basta para saber adónde enviarlo. El certificado que ve tu navegador sigue siendo el de la web original.

Estas respuestas caducan al minuto, así que cuando el bloqueo termina, el tráfico vuelve a ir directo.

## Cómo instalarlo

La forma más sencilla es Docker Compose, con dienes junto a [gluetun](https://github.com/qdm12/gluetun), que se conecta a tu VPN y ofrece el proxy. Necesitas:

- Un equipo Linux siempre encendido, con Docker.
- Una IP de tu red local con los puertos 53, 80 y 443 libres. En los ejemplos uso `192.168.1.53`.
- Una VPN compatible con gluetun, con salida fuera de los operadores que bloquean.

El equipo no debe salir a Internet por la VPN: dienes tiene que ver los mismos bloqueos que tus dispositivos.

Descarga los dos archivos de ejemplo:

```sh
mkdir dienes && cd dienes
curl -O https://raw.githubusercontent.com/dazalez/dienes/main/deploy/docker-compose.yml
curl -O https://raw.githubusercontent.com/dazalez/dienes/main/deploy/config.toml
```

En `docker-compose.yml`, cambia `192.0.2.53` por tu IP en los cuatro puertos y completa los datos de la VPN. Las variables de cada proveedor están en la [wiki de gluetun](https://github.com/qdm12/gluetun-wiki):

```yaml
environment:
  VPN_SERVICE_PROVIDER: tu-proveedor
  HTTPPROXY: "on"
```

## Cómo configurarlo

En `config.toml` solo hay que cambiar dos valores, la IP y la lista de tu operador:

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

Hay listas para `digi`, `masmovil`, `movistar` (también para O2), `orange` y `vodafone`. Si no sabes cuál usar, `blocked-any.txt` las reúne todas, aunque desviará más de lo necesario.

El resto de las opciones tienen valores por defecto y están explicadas en [`config.example.toml`](https://github.com/dazalez/dienes/blob/main/config.example.toml).

### Arrancarlo y probarlo

El contenedor no se ejecuta como root, así que antes hay que darle permiso para editar su configuración:

```sh
sudo chown 65532 config.toml
docker compose up -d
dig @192.168.1.53 example.com
```

Si `dig` devuelve direcciones, dienes está respondiendo. Para probar el desvío sin esperar a que haya partido, fuerza un dominio añadiendo esta línea a la sección `[reroute]`:

```toml
domains = ["example.com"]
```

dienes aplica el cambio sin reiniciar. Al repetir la consulta debería responder `192.168.1.53`, y la web debería seguir abriendo desde un dispositivo que ya use dienes. Después, quita la línea.

### Usarlo en toda la red

Tienes dos opciones:

- **Con AdGuard Home o Pi-hole (recomendado):** pon dienes como único servidor DNS de origen y, si tu servidor lo permite, uno público como reserva. Desactiva su caché para que los bloqueos se noten enseguida. Si dienes se cae, la red sigue funcionando.
- **Sin otro servidor DNS:** configura el DHCP del router para que reparta la IP de dienes como único DNS. Si añades otro, los dispositivos podrían saltarse dienes; y si dienes se cae, te quedas sin DNS.

### El panel web

dienes incluye un panel opcional donde se ve qué se ha desviado y por qué. Para activarlo, añade esto a `config.toml`:

```toml
[web]
enabled = true
```

Define también `DIENES_ADMIN_USERNAME` y `DIENES_ADMIN_PASSWORD` en `docker-compose.yml`, donde vienen comentadas, y ejecuta `docker compose up -d` de nuevo. Lo tendrás en el puerto 9153. Funciona por HTTP, así que no lo expongas a Internet.

## Qué no resuelve

- Solo desvía tráfico web (HTTP y HTTPS), y solo por IPv4.
- No ve las conexiones que van directamente a una IP, porque no hay consulta DNS.
- No actúa en los dispositivos que usan su propio DNS cifrado, como el DNS privado de Android o el Relay privado de iCloud. Tendrás que desactivarlo en ellos.

El código, la documentación completa y un ejemplo para Kubernetes están en [GitHub](https://github.com/dazalez/dienes).
