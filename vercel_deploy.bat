@echo off
color 0B
echo ========================================================
echo     Starting Automatic Vercel Deploy (Bypass GitHub)
echo ========================================================
echo.
echo * Since your GitHub terminal is permanently frozen, this script completely 
echo   BYPASSES GitHub and pushes your website directly to Vercel servers!
echo.
echo Moving to the Frontend directory...
cd "Futuristic Cybersecurity SaaS UI"
echo.
echo Initiating Vercel CLI...
echo A prompt will appear asking you to log in to Vercel. 
echo Follow the instructions on the screen (Say "Y" to everything!).
echo.

call npx vercel --prod

echo.
echo ========================================================
echo     Finish!
echo ========================================================
pause
