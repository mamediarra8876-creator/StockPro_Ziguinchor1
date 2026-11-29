$ErrorActionPreference = "Stop"
$node = 'C:\Users\user\AppData\Local\JetBrains\IntelliJIdea2026.2\acp-agents\.runtimes\node\24.13.0\node.exe'
$srcBe = 'C:\Users\user\.gemini\antigravity\scratch\stockpro-ziguinchor\backend'
$dstSp = 'C:\Users\user\Desktop\stockpro'
$capDir = 'C:\Users\user\.gemini\antigravity\brain\cb530461-57ab-4f21-a95a-a1bdd799d3dd\captures'

# 1. Build TypeScript backend
Set-Location $srcBe
& $node node_modules\typescript\bin\tsc

# 2. Sync modified backend files to Desktop\stockpro
Copy-Item -Force "$srcBe\prisma\schema.prisma" "$dstSp\backend\prisma\schema.prisma"
Copy-Item -Force "$srcBe\prisma\dev.db" "$dstSp\backend\prisma\dev.db"
Copy-Item -Force "$srcBe\src\routes\mouvements.ts" "$dstSp\backend\src\routes\mouvements.ts"
Copy-Item -Force "$srcBe\src\routes\commandesClient.ts" "$dstSp\backend\src\routes\commandesClient.ts"
Copy-Item -Force "$srcBe\src\routes\index.ts" "$dstSp\backend\src\routes\index.ts"
Copy-Item -Force "$srcBe\src\middlewares\auth.ts" "$dstSp\backend\src\middlewares\auth.ts"
Copy-Item -Force "$srcBe\tests\integration\securite.test.ts" "$dstSp\backend\tests\integration\securite.test.ts"
Copy-Item -Force "$srcBe\tests\integration\ventes_reelles.test.ts" "$dstSp\backend\tests\integration\ventes_reelles.test.ts"
Copy-Item -Recurse -Force "$srcBe\dist\*" "$dstSp\backend\dist\"

# 3. Sync updated diagrams and Vitest capture to Desktop\stockpro\docs
Copy-Item -Force "$capDir\uasz_diag_06_seq_vente_caisse.png" "$dstSp\docs\diagrammes_uml\"
Copy-Item -Force "$capDir\uasz_diag_12_classes.png" "$dstSp\docs\diagrammes_uml\"
Copy-Item -Force "$capDir\uasz_diag_12b_classes_ventes.png" "$dstSp\docs\diagrammes_uml\"
Copy-Item -Force "$capDir\uasz_hd_27_vitest_console.png" "$dstSp\docs\captures_interfaces\"

# 4. Cleanup temporary helper files
Remove-Item -Force "$srcBe\prisma\dev.db.bak" -ErrorAction SilentlyContinue
@('apply_vente.ps1','vente_tail.txt','dbpush.ps1','runtests.ps1','runtests2.ps1','render2.ps1','run_check.ps1','check_accounts.js','list_routes.ps1','grep.ps1') | ForEach-Object {
  Remove-Item -Force "$srcBe\scripts\$_" -ErrorAction SilentlyContinue
}

# 5. Summary check
Get-Item "C:\Users\user\Desktop\Rapport_Stage_UASZ_StockPro_10sur10_Verifie.*", "$dstSp\docs\Rapport_Stage_UASZ_StockPro_Final.*" | Select-Object FullName, @{N='KB';E={[math]::Round($_.Length/1KB)}}, LastWriteTime
Write-Host "FreeMB:" ([math]::Round((Get-PSDrive C).Free / 1MB, 1))
