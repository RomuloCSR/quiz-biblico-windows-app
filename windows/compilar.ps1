# compilar.ps1 - gera o QuizBiblico.exe (Quiz Bíblico para Windows) em windows\build\
# Precisa do compilador MinGW-w64 (g++ e windres) no PATH.
# Uso (na raiz do repositório): powershell -ExecutionPolicy Bypass -File windows\compilar.ps1

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force "build" | Out-Null

# 1. Ícone (gerado por ferramentas\gerar-icone-windows.ps1)
windres "src\icone.rc" -O coff -o "build\icone.o"
if ($LASTEXITCODE -ne 0) { throw "Erro ao compilar o ícone." }

# 2. Janela do aplicativo
g++ -O2 -std=c++17 -Wall -Ikit -c "src\app.cpp" -o "build\app.o"
if ($LASTEXITCODE -ne 0) { throw "Erro ao compilar o aplicativo." }

# 3. Um .exe sem depender de DLLs do compilador
g++ -o "build\QuizBiblico.exe" "build\app.o" "build\icone.o" -mwindows -municode -static -static-libgcc -static-libstdc++ -lole32 -lshell32 -luser32 -lgdi32
if ($LASTEXITCODE -ne 0) { throw "Erro ao gerar o QuizBiblico.exe." }

Write-Host "Pronto: $PSScriptRoot\build\QuizBiblico.exe"
