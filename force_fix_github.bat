@echo off
echo ========================================================
echo     Wiping Old GitHub Credentials from Windows          
echo ========================================================
echo.

:: Tell Git credential manager to erase github.com passwords
echo url=https://github.com| git credential reject
echo url=https://ATHARVA-B484271@github.com| git credential reject
echo url=https://kartikuparkar4-cmy@github.com| git credential reject

:: Sometimes Windows stores it in CMDkey, wiping that too just in case
cmdkey /delete:git:https://github.com >nul 2>&1
cmdkey /delete:LegacyGeneric:target=git:https://github.com >nul 2>&1

echo Old credentials wiped!
echo.
echo ========================================================
echo     Attempting to push... (Please log in on the popup)
echo ========================================================
git push -u origin main
pause
