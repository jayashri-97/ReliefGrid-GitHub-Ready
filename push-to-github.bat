@echo off
echo ===================================================
echo         Upload ReliefGrid to GitHub
echo ===================================================
echo.
set /p REPO_URL="Paste your GitHub Repository URL: "
if "%REPO_URL%"=="" (
    echo Error: No repository URL provided.
    pause
    exit /b
)
echo.
echo Adding remote and pushing to GitHub...
git remote remove origin 2>nul
git remote add origin %REPO_URL%
git branch -M main
git push -u origin main
echo.
echo ===================================================
echo  Done! Your project is now on GitHub.
echo ===================================================
pause
