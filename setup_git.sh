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

echo ""
echo "=== Dépôt Git initialisé avec succès ==="
echo "Branches créées :"
echo "  - main"
echo "  - develop"
echo "  - feature/gestion-stock-wave-alertes"
echo ""
echo "Pour lier votre dépôt distant (GitHub / GitLab) :"
echo "  git remote add origin https://github.com/<votre-organisation>/stockpro-ziguinchor.git"
echo "  git push -u origin --all"
