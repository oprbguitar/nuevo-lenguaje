@echo off
chcp 65001 >nul
title Encender el portal
where node >nul 2>nul || (echo Falta Node.js 22.13 o superior. Descargalo de https://nodejs.org & pause & exit /b 1)
node "%~dp0consola\ene.mjs" portal encender
if errorlevel 1 pause
