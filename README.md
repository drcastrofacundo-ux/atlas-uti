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

## Visuales en los módulos

Un visual se inserta en el texto de un módulo con un bloque de código `visual` y un JSON:

```visual
{ "tipo": "ecg", "ritmo": "fa", "calibres": true, "titulo": "Estrecho e irregular" }
```

- `ecg` es del motor: tira de ritmo en papel milimetrado (25 mm/s, 10 mm/mV) dibujada por código. Ritmos: `sinusal`, `taquicardia-sinusal`, `bradicardia-sinusal`, `fa`, `aleteo-2-1`, `trnav`, `tv-monomorfa`, `fa-preexcitada`, `torsades`, `fv`, `asistolia`, `artefacto-tv`. Opciones: `titulo`, `segundos` (2 a 12), `semilla`, `animar`, `calibres`.
- Los demás tipos son del atlas: se declaran en `"visuales"` de `atlas.config.json` y se registran en `atlas/<id>/visuales/index.ts`.
- Recuadros: un blockquote que empieza con `[!PERLA]`, `[!NUNCA]` u `[!OJO]`.
- Un bloque roto o un tipo desconocido corta el build. Los trazados nunca se hacen con IA.
- El simulador de un módulo se declara en `"simulador"` de `atlas.config.json` y se registra en `atlas/<id>/simuladores/index.ts`; un test controla que coincidan.
````


## Comandos (desde `motor/web`)

- `npm test`: tests del motor, el parser y la validación.
- `npm run build:all`: compila cada atlas en `dist/<id>/` y la portada en `dist/index.html`.

## Barrido de PubMed (cola privada de candidatos)

```bash
node scripts/barrido-pubmed.mjs --atlas arritmias --dias 35 [--indice "<ruta al _indice.md de papers de la bóveda>"]
```

- La búsqueda, los patrones de exclusión por título, las reglas de módulo y las revistas de tier 1–2 están en `"pubmed"` de `atlas.config.json` (no van a la web). El rango usa la fecha de ingreso a PubMed (`[edat]`).
- Los PMID del índice de la bóveda pasan por el mismo filtro de tema y se marcan "visto en tu correo/índice" solo en la cola.
- Se descarta lo ya citado en las referencias de un módulo, lo ya aprobado en `evidencia/entradas/` y lo ya descartado.
- Escribe `atlas/<id>/evidencia/candidatos.md` (por módulo, primero tier 1–2) y `candidatos.json`. La cola se acumula entre corridas; una casilla tildada (`- [x]`) pasa a `descartados.json` en la corrida siguiente y no vuelve. Los tres archivos están en `.gitignore`.
- Alcance de las reglas de arritmias (criterio clínico, a confirmar por Pitu): la ablación queda afuera salvo en tormenta o TV incesante (la ablación de TV contra drogas es manejo crónico), y en el paro quedan afuera la vía aérea y la intubación (no son arritmia). Una regla puede llevar `requiere` (además tiene que coincidir alguno) y `excluye` (si coincide alguno, la regla no aplica); un módulo puede tener varias reglas. Si cambian las reglas, la corrida siguiente vuelve a filtrar la cola previa.
- Promover un candidato es manual: se escribe la entrada en `evidencia/entradas/<pmid>-<slug>.md` solo desde el abstract de PubMed.

## Actualización mensual

`scripts/actualizar_mensual.ps1` corre el barrido de PubMed (últimos 35 días, con el índice de papers de la bóveda) para cada `atlas/*/atlas.config.json` con `pubmed.consulta` no vacía. Anota en `actualizaciones.log` (raíz del repo, en `.gitignore`) fecha, atlas, candidatos nuevos, tamaño de la cola y código de salida. No commitea ni publica nada: la cola es privada. Si un atlas falla, sigue con los demás y termina con código 1.

A mano: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts\actualizar_mensual.ps1`

La tarea de Windows `AtlasUTIActualizacionMensual` está registrada desde el 2026-12-22: corre el día 1 de cada mes a las 08:00 y, si la compu estaba apagada, cuando se prende. Para volver a crearla en otra máquina (ajustá la ruta al repo; este comando no incluye la recuperación si estaba apagada):

```
schtasks /Create /TN "AtlasUTIActualizacionMensual" /SC MONTHLY /D 1 /ST 08:00 /TR "powershell -NoProfile -ExecutionPolicy Bypass -File \"<RUTA AL REPO>\scripts\actualizar_mensual.ps1\""
```

Para quitarla: `schtasks /Delete /TN "AtlasUTIActualizacionMensual" /F`.

## Qué se publica

Se publican el motor, los módulos marcados como publicados, las preguntas y los casos propios, y las referencias con PMID/DOI. No se publican PDFs, figuras copiadas ni texto textual de terceros, ni rutas locales, ni datos de pacientes. Cada referencia lleva `[verificada]` o `[pendiente]`, y todas las páginas llevan `noindex, nofollow`.

## Sitio

Publicado en GitHub Pages: https://drcastrofacundo-ux.github.io/atlas-uti/ (cada push a `main` vuelve a desplegar).

Estado: arritmias con A01 publicado; A02 a A13 en preparación.
