@echo off
rem Hollowdeep: bring this folder up to date with GitHub (main) and tag new versions.
rem Double-click it. It never deletes or overwrites your own changes: with any local change it stops.
setlocal EnableDelayedExpansion
rem Run from a copy in %TEMP%: git pull may replace this file, and cmd reads a running .bat line by line from the disk.
if /i not "%~1"=="--copy" (
  copy /y "%~f0" "%TEMP%\hollowdeep-aktualizuj.bat" >nul
  call "%TEMP%\hollowdeep-aktualizuj.bat" --copy "%~dp0"
  exit /b
)
cd /d "%~2"
title Hollowdeep - aktualizacja
echo.
echo  == Hollowdeep: aktualizacja z GitHuba ==
echo.
rem git is often missing from PATH when the file is double-clicked (Git Bash adds it itself): try the usual install folders
where git >nul 2>nul
if errorlevel 1 (
  for %%D in ("%ProgramFiles%\Git\cmd" "%ProgramFiles(x86)%\Git\cmd" "%LocalAppData%\Programs\Git\cmd" "%ProgramW6432%\Git\cmd" "%SystemDrive%\msys64\ucrt64\bin" "%SystemDrive%\msys64\mingw64\bin" "%SystemDrive%\msys64\usr\bin") do (
    if exist "%%~D\git.exe" set "PATH=%%~D;!PATH!"
  )
)
rem MSYS2 git keeps its settings (safe.directory, login) in the MSYS2 home; use it when cmd has no HOME of its own
if not defined HOME if exist "%SystemDrive%\msys64\home\%USERNAME%\.gitconfig" set "HOME=%SystemDrive%\msys64\home\%USERNAME%"
where git >nul 2>nul
if errorlevel 1 (
  echo  Nie widze programu git. Uruchom ten plik po instalacji Git for Windows
  echo  albo wpisz w Git Bash:  cd /c/Users/Runpecik/Hollowdeep  i  git pull
  goto :end
)
rem 1. stop on any local change (nothing gets lost)
set "DIRTY="
for /f "delims=" %%L in ('git status --porcelain') do set "DIRTY=1"
if defined DIRTY (
  echo  STOP: w folderze sa zmiany, ktorych nie ma na GitHubie:
  echo.
  git status --short
  echo.
  echo  Nic nie zmienilem. Wklej Claude'owi powyzsza liste.
  goto :end
)
rem 2. main, then fast-forward only (no merge commits, no conflicts)
for /f "delims=" %%B in ('git rev-parse --abbrev-ref HEAD') do set "BR=%%B"
if not "!BR!"=="main" (
  echo  Przelaczam z galezi !BR! na main...
  git checkout main || goto :fail
)
for /f "delims=" %%H in ('git rev-parse --short HEAD') do set "OLD=%%H"
git pull --ff-only origin main || goto :fail
for /f "delims=" %%H in ('git rev-parse --short HEAD') do set "NEW=%%H"
echo.
if "!OLD!"=="!NEW!" (echo  Bez zmian: juz aktualne.) else (echo  Zaktualizowano: !OLD! -^> !NEW!)
rem 3. tags: every commit whose message starts with vX.YY.ZZ: gets that tag (the cloud session cannot push tags)
set "TAGGED="
for /f "tokens=1,2" %%a in ('git log -n 300 "--format=%%h %%s" main') do (
  set "T=%%b"
  set "T=!T::=!"
  set "OK="
  if "!T:~0,1!"=="v" if "!T:~2,1!"=="." if "!T:~5,1!"=="." if not "!T:~7,1!"=="" if "!T:~8!"=="" set "OK=1"
  if defined OK (
    git rev-parse -q --verify "refs/tags/!T!" >nul 2>nul
    if errorlevel 1 (
      git tag "!T!" %%a && echo  Nowy tag: !T! ^(%%a^)
      set "TAGGED=1"
    )
  )
)
if defined TAGGED (
  git push -q origin --tags && echo  Tagi wyslane na GitHuba.
)
rem 4. what you have now
echo.
for /f "tokens=2 delims='" %%v in ('findstr /c:"const VERSION" src\00_header.js') do set "VER=%%v"
echo  Wersja w folderze: !VER!
echo  Gra:   dist\hollowdeep.html
echo  Codex: dist\hollowdeep-wiki.html
echo  Co nowego: patchnotes\v!VER!.md
goto :end
:fail
echo.
echo  BLAD: git nie dokonczyl aktualizacji. Nic nie zostalo nadpisane.
echo  Wklej Claude'owi to, co jest powyzej.
:end
echo.
pause
