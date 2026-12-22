; Jothida Malar - Windows installer (NSIS 3). Per-user install, no admin rights needed.
Unicode true
!include "MUI2.nsh"
!include "LogicLib.nsh"

!define APPNAME "Jothida Malar"
!define APPVER "1.6.1"
!define REGKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\JothidaMalar"

Name "${APPNAME}"
OutFile "..\release\JothidaMalar-Setup-${APPVER}.exe"
InstallDir "$LOCALAPPDATA\Programs\JothidaMalar"
InstallDirRegKey HKCU "Software\JothidaMalar" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "${APPNAME} ${APPVER}"
VIProductVersion "${APPVER}.0"
VIAddVersionKey "ProductName" "${APPNAME}"
VIAddVersionKey "FileDescription" "${APPNAME} Setup"
VIAddVersionKey "FileVersion" "${APPVER}"
VIAddVersionKey "LegalCopyright" ""

!define MUI_ICON "JothidaMalar.ico"
!define MUI_UNICON "JothidaMalar.ico"
!define MUI_WELCOMEPAGE_TEXT "This will install Jothida Malar (ஜோதிட மலர்) on your computer.$\r$\n$\r$\nBirth chart, dasa-bhukti, life predictions, transits, porutham and full-life PDF reports in Tamil and English. Works offline.$\r$\n$\r$\nNo administrator rights are needed."
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_TEXT "Open Jothida Malar now"
!define MUI_FINISHPAGE_RUN_FUNCTION LaunchApp

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"

Var Browser

Function FindBrowser
  StrCpy $Browser ""
  ReadRegStr $Browser HKCU "Software\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  ${If} $Browser == ""
    ReadRegStr $Browser HKLM "Software\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  ${EndIf}
  ${If} $Browser == ""
    ReadRegStr $Browser HKLM "Software\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" ""
  ${EndIf}
  ${If} $Browser == ""
    ReadRegStr $Browser HKCU "Software\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" ""
  ${EndIf}
  ${If} $Browser != ""
  ${AndIfNot} ${FileExists} "$Browser"
    StrCpy $Browser ""
  ${EndIf}
FunctionEnd

!macro MakeShortcut LNK
  ${If} $Browser != ""
    CreateShortCut "${LNK}" "$Browser" '--app="file:///$INSTDIR\app\JothidaMalar.html" --window-size=1000,820' "$INSTDIR\JothidaMalar.ico" 0
  ${Else}
    CreateShortCut "${LNK}" "$INSTDIR\app\JothidaMalar.html" "" "$INSTDIR\JothidaMalar.ico" 0
  ${EndIf}
!macroend

Function LaunchApp
  ${If} $Browser != ""
    Exec '"$Browser" --app="file:///$INSTDIR\app\JothidaMalar.html" --window-size=1000,820'
  ${Else}
    ExecShell "open" "$INSTDIR\app\JothidaMalar.html"
  ${EndIf}
FunctionEnd

Section "Install"
  SetOutPath "$INSTDIR\app"
  File "..\dist\JothidaMalar.html"
  SetOutPath "$INSTDIR"
  File "JothidaMalar.ico"
  File "Start-JothidaMalar.bat"
  File "README.txt"
  Call FindBrowser
  CreateDirectory "$SMPROGRAMS\${APPNAME}"
  !insertmacro MakeShortcut "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk"
  !insertmacro MakeShortcut "$DESKTOP\${APPNAME}.lnk"
  CreateShortCut "$SMPROGRAMS\${APPNAME}\Uninstall ${APPNAME}.lnk" "$INSTDIR\Uninstall.exe"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\JothidaMalar" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${REGKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${REGKEY}" "DisplayVersion" "${APPVER}"
  WriteRegStr HKCU "${REGKEY}" "DisplayIcon" "$INSTDIR\JothidaMalar.ico"
  WriteRegStr HKCU "${REGKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegStr HKCU "${REGKEY}" "InstallLocation" "$INSTDIR"
  WriteRegDWORD HKCU "${REGKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${REGKEY}" "NoRepair" 1
SectionEnd

Section "Uninstall"
  Delete "$DESKTOP\${APPNAME}.lnk"
  RMDir /r "$SMPROGRAMS\${APPNAME}"
  RMDir /r "$INSTDIR\app"
  Delete "$INSTDIR\JothidaMalar.ico"
  Delete "$INSTDIR\Start-JothidaMalar.bat"
  Delete "$INSTDIR\README.txt"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${REGKEY}"
  DeleteRegKey HKCU "Software\JothidaMalar"
SectionEnd
