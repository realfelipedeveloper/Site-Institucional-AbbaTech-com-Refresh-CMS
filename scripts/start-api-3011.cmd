@echo off
setlocal
cd /d D:\DNA\ichc\refresh\apps\api
set DATABASE_URL=postgresql://postgres:postgres@localhost:5432/refresh_portal_cms?schema=public
set PORT=3011
set JWT_SECRET=change-me-in-local
node dist\main.js >> D:\DNA\ichc\refresh\logs\api-3011.log 2>&1
