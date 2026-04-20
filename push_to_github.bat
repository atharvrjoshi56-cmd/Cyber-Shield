@echo off
echo ========================================================
echo     Starting Automatic GitHub Push for CyberShield.AI   
echo ========================================================
echo.

:: Initialize Git
echo [1/6] Initializing Git repository...
git init

:: Add files
echo [2/6] Adding files...
git add .

:: Commit
echo [3/6] Committing changes...
git commit -m "Initial commit for CyberShield.AI"

:: Set branch
echo [4/6] Setting main branch...
git branch -M main

:: Add remote
echo [5/6] Linking to GitHub (ATHARVA-B484271/CyberShield.AI)...
git remote add origin https://github.com/ATHARVA-B484271/CyberShield.AI.git

:: Push
echo [6/6] Pushing code to GitHub...
echo A browser window may open asking you to authenticate with GitHub.
git push -u origin main

echo.
echo ========================================================
echo                 Process Complete!                       
echo ========================================================
pause
