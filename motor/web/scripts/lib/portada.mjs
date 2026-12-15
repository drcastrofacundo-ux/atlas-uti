const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function renderPortada(atlas) {
  const tarjetas = atlas
    .map(
      (a) => `
    <a class="tarjeta" href="./${esc(a.id)}/" style="border-top-color:${esc(a.colorPrincipal)}">
      <h2>${esc(a.nombre)}</h2>
      <p>${esc(a.descripcion)}</p>
      <span>${a.modulosPublicados} de ${a.modulosTotales} módulos</span>
    </a>`
    )
    .join('');
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Atlas UTI</title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; background: #0b1220; color: #e6edf6; }
    main { max-width: 960px; margin: 0 auto; padding: 48px 20px; }
    h1 { font-size: 2.2rem; margin: 0 0 8px; }
    .grilla { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; margin-top: 32px; }
    .tarjeta { display: block; padding: 20px; border-radius: 12px; background: #131c2e; border-top: 4px solid; color: inherit; text-decoration: none; }
    .tarjeta:hover { background: #1a2540; }
    .tarjeta h2 { margin: 0 0 8px; font-size: 1.2rem; }
    .tarjeta p { margin: 0 0 12px; color: #b5c0d0; line-height: 1.4; }
    .tarjeta span { font-size: 0.85rem; color: #8a96a8; }
  </style>
</head>
<body>
  <main>
    <h1>Atlas UTI</h1>
    <p>Patologías críticas de las bases a la frontera de la evidencia, con práctica para residentes.</p>
    <div class="grilla">${tarjetas}
    </div>
  </main>
</body>
</html>
`;
}
