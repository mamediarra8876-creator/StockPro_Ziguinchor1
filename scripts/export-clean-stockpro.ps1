$ErrorActionPreference = "Continue"

$SRC = "C:\Users\user\.gemini\antigravity\scratch\stockpro-ziguinchor"
$CAP = "C:\Users\user\.gemini\antigravity\brain\cb530461-57ab-4f21-a95a-a1bdd799d3dd\captures"
$NODE_DIR = "C:\Users\user\AppData\Local\JetBrains\IntelliJIdea2026.2\acp-agents\.runtimes\node\24.13.0"

$TARGETS = @(
  "C:\Users\user\Desktop\stockpro",
  "C:\Users\user\Documents\Stock pro\stockpro"
)

foreach ($DST in $TARGETS) {
  Write-Host "=== Assemblage propre vers $DST ==="
  New-Item -ItemType Directory -Force -Path $DST | Out-Null

  # 1. Fichiers racine essentiels uniquement
  foreach ($f in @("README.md", "Dockerfile", "render.yaml", "package.json", ".gitignore")) {
    if (Test-Path "$SRC\$f") {
      Copy-Item -Force "$SRC\$f" "$DST\$f"
    }
  }

  # 2. Script build cloud
  New-Item -ItemType Directory -Force -Path "$DST\scripts" | Out-Null
  if (Test-Path "$SRC\scripts\build-vercel-output.js") {
    Copy-Item -Force "$SRC\scripts\build-vercel-output.js" "$DST\scripts\build-vercel-output.js"
  }

  # 3. Frontend complet (avec dist et node_modules pour fonctionnement 100% hors-ligne le jour J)
  robocopy "$SRC\frontend" "$DST\frontend" /MIR /XD ".git" /NFL /NDL /NJH /NJS /NP | Out-Null

  # 4. Backend complet (sans les scripts temporaires de generation Word)
  robocopy "$SRC\backend" "$DST\backend" /MIR /XD "scripts" ".git" /XF "temp_*" "*.docx" "*.pdf" /NFL /NDL /NJH /NJS /NP | Out-Null

  # 5. Dossier docs complet (Rapport Word + PDF + 14 Diagrammes UML + 27 Captures HD)
  New-Item -ItemType Directory -Force -Path "$DST\docs\diagrammes_uml" | Out-Null
  New-Item -ItemType Directory -Force -Path "$DST\docs\captures_interfaces" | Out-Null

  if (Test-Path "C:\Users\user\Desktop\Rapport_Stage_UASZ_StockPro_10sur10_Verifie.docx") {
    Copy-Item -Force "C:\Users\user\Desktop\Rapport_Stage_UASZ_StockPro_10sur10_Verifie.docx" "$DST\docs\Rapport_Stage_UASZ_StockPro_Final.docx"
  }
  if (Test-Path "C:\Users\user\Desktop\Rapport_Stage_UASZ_StockPro_10sur10_Verifie.pdf") {
    Copy-Item -Force "C:\Users\user\Desktop\Rapport_Stage_UASZ_StockPro_10sur10_Verifie.pdf" "$DST\docs\Rapport_Stage_UASZ_StockPro_Final.pdf"
  }

  Get-ChildItem "$CAP\uasz_diag_*.png" -ErrorAction SilentlyContinue | Copy-Item -Destination "$DST\docs\diagrammes_uml\" -Force
  Get-ChildItem "$CAP\uasz_hd_*.png" -ErrorAction SilentlyContinue | Copy-Item -Destination "$DST\docs\captures_interfaces\" -Force

  # 6. Configuration automatique du terminal VS Code pour reconnaitre Node.js 24 immediatement
  New-Item -ItemType Directory -Force -Path "$DST\.vscode" | Out-Null
  $vscodeSettings = @'
{
  "terminal.integrated.env.windows": {
    "PATH": "C:\\Users\\user\\AppData\\Local\\JetBrains\\IntelliJIdea2026.2\\acp-agents\\.runtimes\\node\\24.13.0;${env:PATH}"
  }
}
'@
  Set-Content -Path "$DST\.vscode\settings.json" -Value $vscodeSettings -Encoding UTF8

  # 7. Lanceur 1-clic de l'application complete (Backend + Frontend + Navigateur)
  $launcherBat = @'
@echo off
chcp 65001 >nul
title StockPro Ziguinchor - Demarrage Soutenance UASZ
set "PATH=C:\Users\user\AppData\Local\JetBrains\IntelliJIdea2026.2\acp-agents\.runtimes\node\24.13.0;%PATH%"

echo ====================================================================
echo   STOCKPRO ZIGUINCHOR - PLATEFORME MULTI-DEPOTS (UASZ L3)
echo   Mame Diarra NDIAYE (202300449) ^& Mame Faty DIOP (202101544)
echo ====================================================================
echo.
echo [1/3] Demarrage du serveur API Backend + Swagger sur http://localhost:3001 ...
start "StockPro Backend API (Port 3001)" cmd /k "set PATH=C:\Users\user\AppData\Local\JetBrains\IntelliJIdea2026.2\acp-agents\.runtimes\node\24.13.0;%%PATH%% && cd /d "%~dp0backend" && node dist\index.js"

timeout /t 3 /nobreak >nul

echo [2/3] Demarrage de l'interface React 18 sur http://localhost:5173 ...
start "StockPro Frontend React (Port 5173)" cmd /k "set PATH=C:\Users\user\AppData\Local\JetBrains\IntelliJIdea2026.2\acp-agents\.runtimes\node\24.13.0;%%PATH%% && cd /d "%~dp0frontend" && node node_modules\vite\bin\vite.js --port 5173"

timeout /t 3 /nobreak >nul

echo [3/3] Ouverture automatique dans le navigateur...
start http://localhost:5173/login
start http://localhost:3001/api-docs/
echo.
echo Application prete ! Gardez les deux fenetres ouvertes pendant la demonstration.
pause
'@
  Set-Content -Path "$DST\LANCER_APPLICATION.bat" -Value $launcherBat -Encoding UTF8

  # 8. Lanceur 1-clic des 26 tests Vitest devant le jury
  $testsBat = @'
@echo off
chcp 65001 >nul
title StockPro Ziguinchor - Execution des 26 Tests Vitest
set "PATH=C:\Users\user\AppData\Local\JetBrains\IntelliJIdea2026.2\acp-agents\.runtimes\node\24.13.0;%PATH%"

echo ====================================================================
echo   EXECUTION EN DIRECT DES 26 TESTS AUTOMATISES (VITEST ^& SUPERTEST)
echo ====================================================================
echo.
cd /d "%~dp0backend"
node node_modules\vitest\vitest.mjs run --reporter=verbose
echo.
pause
'@
  Set-Content -Path "$DST\EXECUTER_LES_26_TESTS.bat" -Value $testsBat -Encoding UTF8
}

Write-Host "EXPORT PROPRE TERMINE AVEC SUCCES !"
