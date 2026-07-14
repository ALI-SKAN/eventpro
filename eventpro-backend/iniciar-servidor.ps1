# ============================================================
#  EventPro Backend - Iniciar servidor Spring Boot
#  Uso:  click derecho > "Ejecutar con PowerShell"
#        o en la terminal:  .\iniciar-servidor.ps1
# ============================================================

$ErrorActionPreference = "Stop"

# Carpeta donde esta este script (el backend)
$proyecto = $PSScriptRoot
Set-Location $proyecto

# Ruta a Maven (instalado en la carpeta del usuario)
$mvn = "$env:USERPROFILE\maven-3.9.9\bin\mvn.cmd"

if (-not (Test-Path $mvn)) {
    Write-Host "[ERROR] No se encontro Maven en: $mvn" -ForegroundColor Red
    Write-Host "Revisa que la carpeta maven-3.9.9 exista en tu carpeta de usuario." -ForegroundColor Yellow
    Read-Host "Presiona Enter para salir"
    exit 1
}

Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  EventPro Backend - Iniciando servidor..." -ForegroundColor Cyan
Write-Host "  URL:  http://localhost:8080" -ForegroundColor Cyan
Write-Host "  Detener:  Ctrl + C" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

& $mvn spring-boot:run
