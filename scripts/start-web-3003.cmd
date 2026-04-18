@echo off
setlocal
cd /d D:\DNA\ichc\refresh\apps\web
set NEXT_PUBLIC_API_BASE_URL=http://localhost:3011/api
set NEXT_PUBLIC_APP_NAME=Refresh Portal CMS
node D:\DNA\ichc\refresh\apps\web\node_modules\next\dist\bin\next start -p 3003 >> D:\DNA\ichc\refresh\logs\web-3003.log 2>&1
