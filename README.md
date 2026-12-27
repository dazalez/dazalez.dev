# dazalez.dev

Portfolio y blog, en español (`/es/`) e inglés (`/en/`), hechos con [Astro](https://astro.build).

```sh
npm install
npm run dev      # http://localhost:4321, muestra también los borradores
npm run build    # genera dist/
```

## Dónde se edita cada cosa

| Qué | Dónde |
|---|---|
| Nombre, GitHub y correo de contacto | `src/data/site.ts` |
| Experiencia laboral | `src/data/experience.ts` |
| Textos en los dos idiomas | `src/i18n.ts` |
| Entradas del blog | `src/content/blog/es/` y `src/content/blog/en/` |

## Idiomas

`/` redirige a `/es/` o `/en/` según el idioma del navegador, y a `/en/` si no es ninguno de los dos.
Lo hace `nginx.conf`; sin nginx (en desarrollo) lo hace `src/pages/index.astro`.

## Escribir en el blog

Crea `src/content/blog/es/mi-entrada.md`; se publicará en `/es/blog/mi-entrada/`:

```md
---
title: Título
description: Resumen de una frase.
category: Redes
pubDate: 2026-12-23
draft: true
---
```

Con `draft: true` solo se ve en desarrollo. Para enlazar la traducción, usa el mismo nombre de archivo en `en/`
o, si quieres una URL distinta en cada idioma, pon la misma `translationKey` en los dos archivos.

Toda entrada publicada debe tener su traducción publicada: si falta, `npm run build` falla e indica cuál es.
