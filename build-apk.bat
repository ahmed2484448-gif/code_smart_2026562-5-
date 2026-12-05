@echo off
title Alwasit - Build Android APK
cd /d "%~dp0android"
if not defined JAVA_HOME if exist "C:\Program Files\Android\Android Studio\jbr\bin\java.exe" set "JAVA_HOME=C:\Program Files\Android\Android Studio\jbr"
echo JAVA_HOME=%JAVA_HOME% > "%~dp0build-log.txt"
echo.
echo  Building Alwasit APK (release)... please wait, this can take a few minutes.
echo.
call gradlew.bat assembleRelease --console=plain >> "%~dp0build-log.txt" 2>&1
echo EXIT=%ERRORLEVEL% >> "%~dp0build-log.txt"
echo.
if exist "app\build\outputs\apk\release\app-release.apk" (
  copy /y "app\build\outputs\apk\release\app-release.apk" "%~dp0Alwasit-1.7.apk" >nul
  echo  DONE - APK is ready: Alwasit-1.7.apk
) else (
  echo  Build failed - see build-log.txt
)
echo.
pause
