# Actualizacion mensual de los atlas (Atlas UTI): barrido de PubMed de los ultimos 35 dias.
# Para cada atlas/*/atlas.config.json con pubmed.consulta no vacia corre
#   node motor/web/scripts/barrido-pubmed.mjs --atlas <id> --dias 35 --indice <_indice.md de la boveda>
# y anota en actualizaciones.log (raiz del repo): fecha, atlas, candidatos nuevos, cola total y codigo de salida.
# No commitea ni publica nada: la cola de candidatos es privada (esta en .gitignore).
#
# Se corre a mano:  powershell -NoProfile -ExecutionPolicy Bypass -File scripts\actualizar_mensual.ps1
# La tarea programada de Windows NO esta registrada: ver README, seccion "Actualizacion mensual".
#
# Cuentas: salen de atlas/<id>/evidencia/candidatos.json (resumen.nuevos y largo de candidatos),
# que el barrido escribe solo si termina bien. No se parsea el texto de la consola porque es
# un formato pensado para leer, no para leer con codigo. Si falta el JSON, se anota "?".
# Exito = codigo de salida de node (0), nunca lo que salga por stderr.
#
# Este archivo es ASCII a proposito: PowerShell 5.1 lee mal los .ps1 UTF-8 sin BOM.
param(
    # Solo para pruebas: ruta a un ejecutable que reemplaza a node.exe.
    [string]$NodePath = ''
)

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$web = Join-Path $repo 'motor\web'
$log = Join-Path $repo 'actualizaciones.log'
# La boveda es dos niveles arriba del repo (boveda\03-Proyectos\Atlas-UTI).
$boveda = Split-Path -Parent (Split-Path -Parent $repo)
$indice = Join-Path $boveda '04-Recursos\Papers\_indice.md'

function Write-Log([string]$texto) {
    $linea = "{0}  {1}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm'), $texto
    Add-Content -Path $log -Value $linea -Encoding UTF8
    Write-Output $linea
}

function Find-Node {
    if ($NodePath) { return $NodePath }
    # En una tarea programada el PATH puede no incluir Node.
    $cmd = Get-Command node -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    foreach ($base in @($env:ProgramFiles, ${env:ProgramFiles(x86)}, (Join-Path $env:LOCALAPPDATA 'Programs'))) {
        if (-not $base) { continue }
        $p = Join-Path $base 'nodejs\node.exe'
        if (Test-Path $p) { return $p }
    }
    return $null
}

$fallos = 0
try {
    Write-Log '--- Inicio de actualizacion mensual de atlas ---'

    $node = Find-Node
    if (-not $node -or -not (Test-Path $node)) { throw 'No se encontro node.exe (ni en el PATH ni en Program Files).' }
    if (-not (Test-Path $indice)) {
        Write-Log 'Aviso: no existe el indice de papers de la boveda. El barrido sigue sin el.'
        $indice = $null
    }

    $configs = Get-ChildItem -Path (Join-Path $repo 'atlas') -Directory |
        ForEach-Object { Join-Path $_.FullName 'atlas.config.json' } |
        Where-Object { Test-Path $_ }

    Set-Location $web
    foreach ($cfgRuta in $configs) {
        $dir = Split-Path -Parent $cfgRuta
        $id = Split-Path -Leaf $dir
        try {
            $cfg = Get-Content $cfgRuta -Raw -Encoding UTF8 | ConvertFrom-Json
        } catch {
            Write-Log ("{0}: FALLO leyendo atlas.config.json ({1})" -f $id, $_.Exception.Message)
            $fallos++
            continue
        }
        if (-not $cfg.pubmed -or -not ([string]$cfg.pubmed.consulta).Trim()) {
            Write-Log "$id : sin consulta de PubMed, se omite."
            continue
        }

        $argumentos = @('scripts/barrido-pubmed.mjs', '--atlas', $id, '--dias', '35')
        if ($indice) { $argumentos += @('--indice', $indice) }

        # Con 'Stop', una linea en stderr de un programa cortaria el script aunque termine bien.
        $ErrorActionPreference = 'Continue'
        try {
            $salida = & $node @argumentos 2>&1 | Out-String
            $codigo = $LASTEXITCODE
        } finally {
            $ErrorActionPreference = 'Stop'
        }

        if ($codigo -ne 0) {
            $fallos++
            Write-Log ("{0}: FALLO barrido (codigo {1})" -f $id, $codigo)
            # Solo hasta 3 lineas de error (ERROR:/Error), nunca la salida completa: puede traer titulos o PMID de la cola.
            $errores = @($salida -split "`r?`n" | Where-Object { $_ -match '^\s*(ERROR|Error)' } | Select-Object -First 3)
            foreach ($e in $errores) { Add-Content -Path $log -Value ("    " + $e.Trim()) -Encoding UTF8 }
            continue
        }

        $nuevos = '?'
        $cola = '?'
        $jsonRuta = Join-Path $dir 'evidencia\candidatos.json'
        if (Test-Path $jsonRuta) {
            $j = Get-Content $jsonRuta -Raw -Encoding UTF8 | ConvertFrom-Json
            $nuevos = $j.resumen.nuevos
            $cola = @($j.candidatos).Count
        }
        Write-Log ("{0}: OK barrido 35 dias, {1} candidatos nuevos, {2} en la cola (codigo {3})" -f $id, $nuevos, $cola, $codigo)
    }

    if ($fallos -gt 0) { Write-Log "--- Fin con $fallos fallo(s) ---"; exit 1 }
    Write-Log '--- Fin OK ---'
    exit 0
} catch {
    Write-Log ("--- Fin con error: " + $_.Exception.Message + " ---")
    exit 1
}
