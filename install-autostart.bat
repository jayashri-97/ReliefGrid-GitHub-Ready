@echo off
set SCRIPT_DIR=%~dp0
set TARGET=%SCRIPT_DIR%start-silent.vbs
set SHORTCUT=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\ReliefGrid.lnk

powershell -Command "$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut('%SHORTCUT%'); $s.TargetPath = 'wscript.exe'; $s.Arguments = '\"%TARGET%\"'; $s.WorkingDirectory = '%SCRIPT_DIR%'; $s.Save()"
echo.
echo ==========================================================
echo  ReliefGrid will now start automatically every time you
echo  turn on your computer!
echo ==========================================================
echo.
pause
