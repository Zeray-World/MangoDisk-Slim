@echo off
chcp 65001 >nul
setlocal
set "PYTHONUTF8=1"
set "PYTHONIOENCODING=utf-8"

set "SCRIPT=%~dp0check_rules.py"
if not exist "%SCRIPT%" (
  echo [ERROR] check_rules.py not found next to this bat file.
  pause
  exit /b 1
)

where python >nul 2>nul
if not errorlevel 1 (
  python "%SCRIPT%"
  goto done
)

where py >nul 2>nul
if not errorlevel 1 (
  py -3 "%SCRIPT%"
  goto done
)

echo [ERROR] Python not found. Please install Python 3.11+ from python.org and check "Add to PATH".
pause
exit /b 1

:done
echo.
pause
exit /b %errorlevel%
