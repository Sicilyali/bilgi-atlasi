@echo off
chcp 65001 >nul
title Bilgi Atlasi
cd /d "%~dp0"
set "PY=..\.venv\Scripts\python.exe"
if not exist "%PY%" set "PY=.venv\Scripts\python.exe"
if not exist "%PY%" set "PY=python"
"%PY%" -I -X utf8 ac.py %*
if errorlevel 1 pause
