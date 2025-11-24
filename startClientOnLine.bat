@echo off
echo Il path del file batch in esecuzione è:
echo %~dp0
npx vercel --prod --debug
pause