@echo off
setlocal
title Midad - GitHub sync and Android update check
pushd "%~dp0" || exit /b 1
node tools\sync-repo.cjs
set "result=%errorlevel%"
if not "%result%"=="0" echo Sync stopped. Check the message above before trying again.
popd
echo.
pause
exit /b %result%
