$ErrorActionPreference = "Stop"
$venvPython = Join-Path $PSScriptRoot ".venv\Scripts\python.exe"
if (-not (Test-Path $venvPython)) {
    throw "Python virtual environment not found at $venvPython"
}
& $venvPython -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
