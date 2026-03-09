@echo off
cd /d "C:\Users\rebra\OneDrive\Documentos\2026\04_Projetos\Usei Gostei\00_Sistema"
echo Initializing Git...
git init
if %ERRORLEVEL% NEQ 0 (
    echo Git init failed!
    exit /b %ERRORLEVEL%
)
git checkout -b main
git add .
git commit -m "Initial commit - UseiGostei system"
git remote add origin https://github.com/renatabragamkt-a11y/useigostei.git
echo Git initialized and committed successfully.
