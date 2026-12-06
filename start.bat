@echo off
cd /d "%~dp0"
echo Starting Scanly QR Menu Platform...
start "" http://localhost:3500
node --no-warnings server/server.js
