@echo off
rem ============================================================
rem  Jothida Malar - portable launcher (no installation needed)
rem  Opens the app in its own window using Microsoft Edge or
rem  Google Chrome; falls back to your default browser.
rem ============================================================
chcp 65001 >nul
setlocal
set "APP=%~dp0app\JothidaMalar.html"
if not exist "%APP%" (
  echo Cannot find "%APP%".
  echo Please extract the whole ZIP folder first, then run this file again.
  pause
  exit /b 1
)
set "URL=file:///%APP:\=/%"

set "BROWSER="
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%LocalAppData%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%LocalAppData%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "BROWSER=%LocalAppData%\Google\Chrome\Application\chrome.exe"

if defined BROWSER (
  start "" "%BROWSER%" --app="%URL%" --window-size=1000,820
) else (
  start "" "%APP%"
)
endlocal
exit /b 0
