@echo off
chcp 65001 >nul
title Apagar el portal
node "%~dp0consola\ene.mjs" portal apagar
timeout /t 3 >nul
