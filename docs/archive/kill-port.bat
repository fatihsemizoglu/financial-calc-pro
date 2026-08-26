@echo off
echo Finding and killing process on port 5555...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5555" ^| findstr "LISTENING"') do (
    echo Killing PID: %%a
    taskkill /F /PID %%a
)
echo Done!
