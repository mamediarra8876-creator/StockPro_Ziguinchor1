# Initialisation du dépôt Git
git init

# Ajout de tous les fichiers
git add .
git commit -m "feat: initial commit - StockPro Ziguinchor full-stack (backend, frontend, docs, docker)"

# Branche principale (main)
git branch -M main

# Branche d'intégration (develop)
git checkout -b develop

# Branche de fonctionnalité (feature)
git checkout -b feature/gestion-stock-wave-alertes

Write-Host "`n=== Dépôt Git initialisé avec succès ===" -ForegroundColor Green
Write-Host "Branches créées :" -ForegroundColor Cyan
Write-Host "  - main"
Write-Host "  - develop"
Write-Host "  - feature/gestion-stock-wave-alertes"
Write-Host "`nPour lier votre dépôt distant (GitHub / GitLab) :" -ForegroundColor Yellow
Write-Host "  git remote add origin https://github.com/<votre-organisation>/stockpro-ziguinchor.git"
Write-Host "  git push -u origin --all"
