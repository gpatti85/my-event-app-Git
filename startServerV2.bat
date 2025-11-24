@echo off
echo Il path del file batch in esecuzione è:
echo %~dp0
cd %~dp0
vercel dev
pause