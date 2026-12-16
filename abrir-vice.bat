@echo off
setlocal
cd /d "%~dp0"
set "PATH=%PATH%;C:\Program Files\nodejs;C:\Program Files\Git\cmd"
if not exist node_modules (
  echo Instalando dependencias por primera vez...
  call npm install
  if errorlevel 1 (
    echo Fallo npm install.
    pause
    exit /b 1
  )
)
echo Iniciando VICE en http://localhost:3000 (cerra esta ventana para detenerlo)
start "" http://localhost:3000
call npm run dev
pause
