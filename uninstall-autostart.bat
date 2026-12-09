@echo off
set SHORTCUT=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\ReliefGrid.lnk
if exist "%SHORTCUT%" (
    del "%SHORTCUT%"
    echo.
    echo ReliefGrid removed from Windows automatic startup.
) else (
    echo.
    echo ReliefGrid is not currently registered in Windows startup.
)
echo.
pause
