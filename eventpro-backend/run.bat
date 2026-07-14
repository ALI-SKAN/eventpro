@echo off
title EventPro Backend - Servidor Spring Boot
echo ============================================
echo   EventPro Backend - Iniciando servidor...
echo ============================================
echo.

REM ── Buscar Java 17 en todas las ubicaciones comunes ──────────────────────────
set JAVA_HOME=

for /d %%D in ("C:\Program Files\Eclipse Adoptium\jdk-17*") do set JAVA_HOME=%%D
for /d %%D in ("C:\Program Files\Microsoft\jdk-17*")        do set JAVA_HOME=%%D
for /d %%D in ("C:\Program Files\Java\jdk-17*")             do set JAVA_HOME=%%D
for /d %%D in ("C:\Program Files\Eclipse Adoptium\jdk-21*") do if "%JAVA_HOME%"=="" set JAVA_HOME=%%D
for /d %%D in ("C:\Program Files\Microsoft\jdk-21*")        do if "%JAVA_HOME%"=="" set JAVA_HOME=%%D
for /d %%D in ("C:\Program Files\Eclipse Adoptium\jdk-25*") do if "%JAVA_HOME%"=="" set JAVA_HOME=%%D

if "%JAVA_HOME%"=="" (
  echo [ERROR] No se encontro Java instalado.
  echo.
  echo Instala JDK 17 desde: https://adoptium.net
  echo Elige Temurin 17 para Windows x64.
  echo.
  pause
  exit /b 1
)

if not exist "%JAVA_HOME%\bin\java.exe" (
  echo [ERROR] JAVA_HOME apunta a una ruta invalida: %JAVA_HOME%
  pause
  exit /b 1
)

echo [OK] Java encontrado: %JAVA_HOME%

REM ── Buscar Maven ─────────────────────────────────────────────────────────────
set MVN_CMD=

if exist "%USERPROFILE%\maven\bin\mvn.cmd"   set MVN_CMD=%USERPROFILE%\maven\bin\mvn.cmd
if exist "%USERPROFILE%\scoop\shims\mvn.cmd" set MVN_CMD=%USERPROFILE%\scoop\shims\mvn.cmd
where mvn >nul 2>&1 && set MVN_CMD=mvn

if "%MVN_CMD%"=="" (
  echo [ERROR] Maven no encontrado.
  echo.
  echo Abre PowerShell y ejecuta:
  echo   Set-ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
  echo   Invoke-RestMethod get.scoop.sh ^| Invoke-Expression
  echo   scoop install maven
  echo.
  pause
  exit /b 1
)

echo [OK] Maven encontrado.
echo.
echo Servidor iniciando en http://localhost:8080
echo Presiona Ctrl+C para detener.
echo.

set PATH=%JAVA_HOME%\bin;%PATH%
"%MVN_CMD%" spring-boot:run

pause
