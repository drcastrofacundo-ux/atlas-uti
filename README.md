# Atlas UTI

Plataforma de atlas por patología crítica (de las bases a la frontera de la evidencia, con práctica para residentes) sobre un motor web común. Cada atlas es una carpeta con su configuración, sus módulos en Markdown, su glosario y su evidencia; el motor los compila a un sitio estático y una portada los lista.

## Estructura

```text
Atlas-UTI/
├── .github/workflows/pages.yml     publica en GitHub Pages
├── atlas/
│   └── arritmias/                  un atlas
│       ├── atlas.config.json
│       ├── glosario.ts
│       ├── simuladores/index.ts
│       ├── evidencia/evidencia-viva.json  (opcional)
│       └── modulos/A01-electrofisiologia-lectura-ritmo.md
└── motor/web/                      el motor (Vite + React)
    ├── scripts/                    sync-data, build-all, validación y portada
    └── src/                        la interfaz
```

Las carpetas de `atlas/` que empiezan con `_` son pruebas locales y no se compilan.

## Agregar un atlas

1. Copiar `atlas/arritmias` como molde a `atlas/<id>`.
2. Cambiar `atlas.config.json` (nombre, descripción, color, módulos), el glosario y los módulos.
3. Probar en local desde `motor/web`: `ATLAS_ID=<id> npm run dev` (bash) o `$env:ATLAS_ID='<id>'; npm run dev` (PowerShell).

## Comandos (desde `motor/web`)

- `npm test`: tests del motor, el parser y la validación.
- `npm run build:all`: compila cada atlas en `dist/<id>/` y la portada en `dist/index.html`.

## Qué se publica

Se publican el motor, los módulos marcados como publicados, las preguntas y los casos propios, y las referencias con PMID/DOI. No se publican PDFs, figuras copiadas ni texto textual de terceros, ni rutas locales, ni datos de pacientes. Cada referencia lleva `[verificada]` o `[pendiente]`, y todas las páginas llevan `noindex, nofollow`.

## Sitio

Todavía no está publicado. Se publicará en GitHub Pages (`drcastrofacundo-ux.github.io/atlas-uti`) después del OK explícito del autor.

Estado: arritmias con A01 publicado; A02 a A13 en preparación.
