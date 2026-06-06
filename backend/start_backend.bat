@echo off
echo ================================================================
echo  TrafficSense 2.0 - Backend Startup Script
echo ================================================================

REM Try to find Python in common locations
set PYTHON_EXE=
if exist "C:\Python313\python.exe" set PYTHON_EXE=C:\Python313\python.exe
if exist "C:\Python312\python.exe" set PYTHON_EXE=C:\Python312\python.exe
if exist "C:\Python311\python.exe" set PYTHON_EXE=C:\Python311\python.exe
if exist "C:\Python310\python.exe" set PYTHON_EXE=C:\Python310\python.exe
if exist "%LOCALAPPDATA%\Programs\Python\Python313\python.exe" set PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python313\python.exe
if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" set PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python312\python.exe
if exist "%LOCALAPPDATA%\Programs\Python\Python311\python.exe" set PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python311\python.exe
if exist "%LOCALAPPDATA%\Programs\Python\Python310\python.exe" set PYTHON_EXE=%LOCALAPPDATA%\Programs\Python\Python310\python.exe

REM Try conda
if exist "%USERPROFILE%\anaconda3\python.exe" set PYTHON_EXE=%USERPROFILE%\anaconda3\python.exe
if exist "%USERPROFILE%\miniconda3\python.exe" set PYTHON_EXE=%USERPROFILE%\miniconda3\python.exe
if exist "C:\ProgramData\anaconda3\python.exe" set PYTHON_EXE=C:\ProgramData\anaconda3\python.exe

REM If not found, ask user
if "%PYTHON_EXE%"=="" (
    echo.
    echo [ERROR] Python not found in common locations.
    echo.
    echo Please install Python 3.10+ from: https://python.org/downloads
    echo   - Check "Add Python to PATH" during installation
    echo   - Then run this script again
    echo.
    echo Or, if Python is installed elsewhere, run:
    echo   YOUR_PYTHON_PATH\python.exe -m pip install -r requirements.txt
    echo   YOUR_PYTHON_PATH\python.exe -m uvicorn app.main:app --reload --port 8000
    echo.
    pause
    exit /b 1
)

echo [OK] Found Python: %PYTHON_EXE%
echo.

cd /d "%~dp0"
echo [Step 1] Installing dependencies...
"%PYTHON_EXE%" -m pip install -r requirements.txt --quiet
if errorlevel 1 (
    echo [WARN] pip install had errors - trying to continue anyway
)

echo.
echo [Step 2] Starting TrafficSense Backend on port 8000...
echo   Swagger UI: http://localhost:8000/docs
echo   API Base:   http://localhost:8000/api/v1/
echo   WebSocket:  ws://localhost:8000/ws/traffic
echo.
"%PYTHON_EXE%" -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

pause
