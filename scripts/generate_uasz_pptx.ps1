$ErrorActionPreference = "Stop"

function RGB([int]$r, [int]$g, [int]$b) { return [int]($r + ($g * 256) + ($b * 65536)) }

$C_NAVY = RGB 20 39 71
$C_BLUE = RGB 30 58 138
$C_GREEN = RGB 20 83 45
$C_UASZ_GR = RGB 0 176 80
$C_ROSE = RGB 190 24 93
$C_WHITE = RGB 255 255 255
$C_BG = RGB 248 250 252
$C_BORDER = RGB 203 213 225
$C_TEXT = RGB 15 23 42
$C_MUTED = RGB 71 85 105
$C_SOFT_BL = RGB 239 246 255
$C_SOFT_GR = RGB 220 252 231

$CAP_DIR = "C:\Users\user\.gemini\antigravity\brain\cb530461-57ab-4f21-a95a-a1bdd799d3dd\captures"
$LOGO_JPG = "C:\Users\user\.gemini\antigravity\scratch\stockpro-ziguinchor\backend\scripts\temp_docx_extract\word\media\image1.jpeg"
$DESK_SP = "C:\Users\user\Desktop\stockpro"
New-Item -ItemType Directory -Force -Path "$DESK_SP\docs" | Out-Null

Get-Process POWERPNT -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Milliseconds 300
$ppt = New-Object -ComObject PowerPoint.Application
$pres = $ppt.Presentations.Add(0)
$pres.PageSetup.SlideWidth = 960
$pres.PageSetup.SlideHeight = 540
$TOTAL_SLIDES = 22

function Add-BlankSlide($idx, $bgColor) {
  $slide = $pres.Slides.Add($idx, 12)
  $slide.FollowMasterBackground = 0
  $slide.Background.Fill.ForeColor.RGB = [int]$bgColor
  $slide.Background.Fill.Solid()
  return $slide
}

function Add-Notes($slide, [string]$notesText) {
  try { $slide.NotesPage.Shapes.Placeholders.Item(2).TextFrame.TextRange.Text = $notesText } catch {}
}

function Add-Box($slide, $left, $top, $w, $h, $fillRGB, $borderRGB = -1, $rounded = $true) {
  $shapeType = if ($rounded) { 5 } else { 1 }
  if ($borderRGB -ge 0) {
    $bsh = $slide.Shapes.AddShape($shapeType, [float]($left - 1.2), [float]($top - 1.2), [float]($w + 2.4), [float]($h + 2.4))
    $bsh.Fill.ForeColor.RGB = [int]$borderRGB
    $bsh.Fill.Solid()
    $bsh.Line.Visible = 0
    if ($rounded) { try { $bsh.Adjustments.Item(1) = 0.04 } catch {} }
  }
  $sh = $slide.Shapes.AddShape($shapeType, [float]$left, [float]$top, [float]$w, [float]$h)
  $sh.Fill.ForeColor.RGB = [int]$fillRGB
  $sh.Fill.Solid()
  $sh.Line.Visible = 0
  if ($rounded) { try { $sh.Adjustments.Item(1) = 0.04 } catch {} }
  return $sh
}

function Add-Text($slide, $left, $top, $w, $h, [string]$text, [int]$fontSize = 16, $colorRGB = $C_TEXT, $bold = $false, $align = 1, $fontName = "Segoe UI") {
  $tb = $slide.Shapes.AddTextbox(1, $left, $top, $w, $h)
  $tf = $tb.TextFrame
  $tf.WordWrap = -1
  $tf.MarginLeft = 6; $tf.MarginRight = 6; $tf.MarginTop = 4; $tf.MarginBottom = 4
  $tr = $tf.TextRange
  $tr.Text = $text
  $tr.Font.Name = $fontName
  $tr.Font.Size = $fontSize
  $tr.Font.Color.RGB = [int]$colorRGB
  $tr.Font.Bold = if ($bold) { -1 } else { 0 }
  $tr.ParagraphFormat.Alignment = $align
  return $tb
}

function Add-HeaderAndFooter($slide, [int]$num, [string]$sectionBadge, [string]$titleText) {
  Add-Box $slide 0 0 960 6 $C_GREEN -1 $false | Out-Null
  Add-Box $slide 0 6 960 66 $C_WHITE $C_BORDER $false | Out-Null
  Add-Box $slide 34 17 220 20 $C_SOFT_GR -1 $true | Out-Null
  Add-Text $slide 34 15 220 22 $sectionBadge 10 $C_GREEN $true 2 | Out-Null
  Add-Text $slide 30 37 840 34 $titleText 21 $C_NAVY $true 1 | Out-Null
  if (Test-Path $LOGO_JPG) { $slide.Shapes.AddPicture($LOGO_JPG, 0, -1, 900, 14, 44, 42) | Out-Null }
  Add-Box $slide 0 512 960 28 $C_NAVY -1 $false | Out-Null
  Add-Text $slide 30 515 760 22 "UASZ — Licence Ingénierie Informatique | M. D. NDIAYE & M. F. DIOP — Encadrant : M. NIANG" 10 $C_WHITE $false 1 | Out-Null
  Add-Text $slide 800 514 135 22 ("Diapositive $num / $TOTAL_SLIDES") 11 $C_WHITE $true 3 | Out-Null
}

# $totalH = hauteur totale de la carte, légende comprise
function Add-FramedImage($slide, [string]$fileName, $left, $top, $boxW, $totalH, [string]$caption = "") {
  Add-Box $slide $left $top $boxW $totalH $C_WHITE $C_BORDER $true | Out-Null
  $capH = if ($caption -ne "") { 28 } else { 0 }
  $availW = $boxW - 12
  $availH = $totalH - 12 - $capH
  $fp = Join-Path $CAP_DIR $fileName
  if (Test-Path $fp) {
    $pic = $slide.Shapes.AddPicture($fp, 0, -1, ($left + 6), ($top + 6), -1, -1)
    $pic.LockAspectRatio = -1
    $scale = [Math]::Min($availW / $pic.Width, $availH / $pic.Height)
    $pic.Width = [float]($pic.Width * $scale)
    $pic.Left = [float]($left + ($boxW - $pic.Width) / 2)
    $pic.Top = [float]($top + 6 + ($availH - $pic.Height) / 2)
  }
  if ($caption -ne "") {
    Add-Text $slide ($left + 6) ($top + $totalH - 28) ($boxW - 12) 24 $caption 11 $C_BLUE $true 2 | Out-Null
  }
}

function Add-BulletCard($slide, $left, $top, $w, $h, [string]$heading, [string[]]$items, $accentRGB = $C_BLUE, [int]$bodySize = 14) {
  Add-Box $slide $left $top $w $h $C_WHITE $C_BORDER $true | Out-Null
  Add-Box $slide $left $top 6 $h $accentRGB -1 $false | Out-Null
  Add-Text $slide ($left + 16) ($top + 10) ($w - 26) 28 $heading 16 $accentRGB $true 1 | Out-Null
  $joined = ($items | ForEach-Object { "•  $_" }) -join "`r`n"
  $tb = Add-Text $slide ($left + 16) ($top + 42) ($w - 26) ($h - 50) $joined $bodySize $C_TEXT $false 1
  $tb.TextFrame.TextRange.ParagraphFormat.SpaceAfter = 8
}

function Add-NoteBox($slide, $left, $top, $w, $h, [string]$text, $fillRGB, $borderRGB, [int]$size = 13, $bold = $true) {
  Add-Box $slide $left $top $w $h $fillRGB $borderRGB $true | Out-Null
  Add-Text $slide ($left + 14) ($top + 8) ($w - 28) ($h - 14) $text $size $C_TEXT $bold 1 | Out-Null
}

function New-ImgSlide($n, $badge, $title, $notes) {
  $s = Add-BlankSlide $n $C_BG
  Add-HeaderAndFooter $s $n $badge $title
  return $s
}

# ── SLIDE 1
$s1 = Add-BlankSlide 1 $C_WHITE
Add-Box $s1 0 0 960 12 $C_GREEN -1 $false | Out-Null
Add-Box $s1 0 528 960 12 $C_NAVY -1 $false | Out-Null
if (Test-Path $LOGO_JPG) { $s1.Shapes.AddPicture($LOGO_JPG, 0, -1, 434, 24, 92, 88) | Out-Null }
Add-Text $s1 60 116 840 30 "UNIVERSITÉ ASSANE SECK DE ZIGUINCHOR" 22 $C_UASZ_GR $true 2 "Times New Roman" | Out-Null
Add-Text $s1 60 146 840 26 "UFR des Sciences et Technologies  •  Département Informatique" 16 $C_TEXT $true 2 | Out-Null
Add-Text $s1 60 172 840 24 "Licence en Ingénierie Informatique — Soutenance de Projet Opérationnel" 14 $C_BLUE $true 2 | Out-Null
Add-Box $s1 65 206 830 128 $C_SOFT_BL $C_BLUE $true | Out-Null
Add-Text $s1 85 218 790 106 "Conception et implémentation d’une plateforme web intelligente multi-dépôts de gestion des stocks de quincaillerie :`r`n« StockPro Ziguinchor »" 22 $C_NAVY $true 2 | Out-Null
Add-Box $s1 65 352 495 135 $C_WHITE $C_BORDER $true | Out-Null
Add-Box $s1 65 352 6 135 $C_GREEN -1 $false | Out-Null
Add-Text $s1 85 362 460 26 "Présenté et soutenu par :" 14 $C_GREEN $true 1 | Out-Null
Add-Text $s1 85 394 460 36 "•  Mame Diarra NDIAYE   —   Matricule : 202300449" 16 $C_TEXT $true 1 | Out-Null
Add-Text $s1 85 434 460 36 "•  Mame Faty DIOP          —   Matricule : 202101544" 16 $C_TEXT $true 1 | Out-Null
Add-Box $s1 580 352 315 135 $C_WHITE $C_BORDER $true | Out-Null
Add-Box $s1 580 352 6 135 $C_BLUE -1 $false | Out-Null
Add-Text $s1 600 362 280 26 "Encadrant / Maître de stage :" 14 $C_BLUE $true 1 | Out-Null
Add-Text $s1 600 398 280 36 "Monsieur NIANG" 20 $C_NAVY $true 1 | Out-Null
Add-Text $s1 600 436 280 36 "Enseignant-Chercheur — UASZ`r`nAnnée universitaire : 2025-2026" 13 $C_MUTED $true 1 | Out-Null
Add-Notes $s1 "Bonjour Monsieur le Président et honorables membres du jury. Nous avons l'honneur de vous présenter notre projet opérationnel de fin de Licence en Ingénierie Informatique intitulé StockPro Ziguinchor, réalisé par Mame Diarra Ndiaye et Mame Faty Diop sous l'encadrement de Monsieur NIANG."

# ── SLIDE 2
$s2 = New-ImgSlide 2 "SOMMAIRE" "Plan de la Présentation"
$steps = @(
  @("01", "Contexte & Problématique", "Réalités des quincailleries multi-dépôts à Ziguinchor, limites du suivi papier et objectifs Génie Logiciel."),
  @("02", "Gestion de Projet & Choix Techniques", "Méthode Agile Scrum/Kanban (4 Sprints), évolution vers la stack TypeScript Full-Stack et rôles du binôme."),
  @("03", "Analyse & Spécification UML", "Les 6 acteurs métiers, ajout produit Vendeur, cas d'utilisation, séquences ACID et états-transitions."),
  @("04", "Conception Génie Logiciel", "Architecture 3-Tiers, Design Patterns, diagramme de classes UML, MLD (3FN) et architecture de déploiement."),
  @("05", "Réalisation & Démonstration Visuelle", "Présentation des 6 interfaces dédiées par rôle, du Centre des Alertes refondu et du périmètre réel vs Sandbox."),
  @("06", "Tests Automatisés & Conclusion", "Preuve d'exécution réelle des 39 tests Vitest/Supertest (7 suites, 100 %), déploiement Vercel et perspectives.")
)
for ($i = 0; $i -lt 6; $i++) {
  $col = $i % 2
  $row = [Math]::Floor($i / 2)
  $lx = 34 + ($col * 454)
  $ty = 92 + ($row * 134)
  Add-Box $s2 $lx $ty 438 118 $C_WHITE $C_BORDER $true | Out-Null
  Add-Box $s2 ($lx + 14) ($ty + 18) 54 54 $C_BLUE -1 $true | Out-Null
  Add-Text $s2 ($lx + 14) ($ty + 26) 54 38 $steps[$i][0] 20 $C_WHITE $true 2 | Out-Null
  Add-Text $s2 ($lx + 80) ($ty + 14) 344 28 $steps[$i][1] 16 $C_NAVY $true 1 | Out-Null
  Add-Text $s2 ($lx + 80) ($ty + 44) 344 66 $steps[$i][2] 13 $C_MUTED $false 1 | Out-Null
}
Add-Notes $s2 "Notre exposé s'articulera autour de six parties complémentaires : du contexte terrain à Ziguinchor jusqu'à la démonstration de nos six espaces métiers, la validation par 39 tests automatisés et le déploiement en ligne sur Vercel."

# ── SLIDE 3
$s3 = New-ImgSlide 3 "1. INTRODUCTION" "Contexte Casamançais & Constat sur le Terrain"
Add-BulletCard $s3 34 90 435 404 "Organisation réelle des quincailleries à Ziguinchor" @(
  "Forte croissance des chantiers de BTP et d’infrastructures en Casamance.",
  "Éclatement géographique multi-sites : un Magasin Principal de vente au comptoir (ex. Escale) et des Entrepôts de gros en périphérie (Boutout, Tilène).",
  "Catalogue hétérogène : ciment SOCOCIM, fers à béton, tuyaux PVC, outillage et produits périssables (peintures, colles, adjuvants).",
  "Usage prédominant des règlements mobiles locaux (Wave, Orange Money) aux côtés des espèces."
) $C_GREEN 14
Add-BulletCard $s3 490 90 436 404 "Dysfonctionnements majeurs de la gestion manuelle" @(
  "Ruptures de stock silencieuses entre le comptoir de vente et l’entrepôt central.",
  "Écarts fréquents entre le stock supposé sur cahier et le stock physique réel.",
  "Pertes financières sèches dues au dépassement des dates de péremption.",
  "Lenteur au comptoir : impossibilité pour le vendeur de référencer rapidement un nouvel arrivage.",
  "Absence totale de cloisonnement informatique des droits selon les fonctions."
) $C_ROSE 14
Add-Notes $s3 "Lors de nos observations à Ziguinchor dans les quartiers Escale, Tilène et Boutout, nous avons constaté que la gestion sur cahiers ou tableurs isolés ne permet pas de synchroniser le comptoir et les dépôts."

# ── SLIDE 4
$s4 = New-ImgSlide 4 "1. PROBLÉMATIQUE" "Problématique Technique & Objectifs de StockPro"
Add-Box $s4 34 88 892 108 $C_SOFT_BL $C_BLUE $true | Out-Null
Add-Text $s4 50 96 860 26 "PROBLÉMATIQUE TECHNIQUE CENTRALE" 13 $C_BLUE $true 1 | Out-Null
Add-Text $s4 50 122 860 66 "« Comment concevoir, sécuriser et valider une plateforme web multi-dépôts offrant à chaque acteur métier sa propre interface dédiée, tout en garantissant l’atomicité temps réel des stocks (ACID), l’ajout collaboratif de produits et la détection proactive des alertes ? »" 16 $C_NAVY $true 1 | Out-Null
$objs = @(
  @("6 Interfaces Dédiées (RBAC)", "Un espace visuel, une barre latérale et des routes propres pour chacun des 6 rôles métiers.", $C_BLUE),
  @("Transactions Atomiques ACID", "Zéro stock négatif : déduction simultanée du dépôt et traçabilité immuable des mouvements.", $C_GREEN),
  @("Catalogue Collaboratif Vendeur", "Autorisation sécurisée pour le Vendeur d’ajouter de nouveaux articles dès leur arrivée au rayon.", $C_NAVY),
  @("Alertes Proactives & Paiements", "Surveillance temps réel des seuils et péremptions + intégration Sandbox Wave & Orange Money.", $C_ROSE)
)
for ($k = 0; $k -lt 4; $k++) {
  $lx = 34 + (($k % 2) * 454)
  $ty = 214 + ([Math]::Floor($k / 2) * 140)
  Add-Box $s4 $lx $ty 438 124 $C_WHITE $C_BORDER $true | Out-Null
  Add-Box $s4 $lx $ty 8 124 $objs[$k][2] -1 $false | Out-Null
  Add-Text $s4 ($lx + 20) ($ty + 14) 400 28 $objs[$k][0] 17 $objs[$k][2] $true 1 | Out-Null
  Add-Text $s4 ($lx + 20) ($ty + 48) 400 66 $objs[$k][1] 14 $C_TEXT $false 1 | Out-Null
}
Add-Notes $s4 "Pour répondre à cette problématique, nous avons fixé quatre objectifs d'ingénierie majeurs : l'isolation stricte de 6 espaces par rôle, les transactions ACID, l'ouverture maîtrisée de l'ajout produit au Vendeur et un Centre des Alertes proactif."

# ── SLIDE 5
$s5 = New-ImgSlide 5 "2. MÉTHODOLOGIE" "Conduite Agile Scrum / Kanban & Répartition des Rôles"
Add-FramedImage $s5 "uasz_diag_01_scrum_kanban.png" 34 86 892 212 "Planification itérative en 4 Sprints de 2 semaines (8 semaines)"
Add-BulletCard $s5 34 310 438 188 "Mame Diarra NDIAYE (202300449)" @(
  "Architecture Backend Node.js / Express & TypeScript",
  "Modélisation Prisma ORM & Transactions ACID (`$transaction)",
  "Sécurité JWT, Bcrypt & Middlewares RBAC des 6 rôles",
  "AlerteService, Swagger OpenAPI 3.0 & Tests Supertest"
) $C_GREEN 13
Add-BulletCard $s5 488 310 438 188 "Mame Faty DIOP (202101544)" @(
  "Architecture Frontend React 18 / TypeScript & Vite 5",
  "Conception des 6 interfaces métiers dédiées par profil",
  "Refonte ergonomique du Centre des Alertes & Caisse Vendeur",
  "Intégration Wave/OM, QR Codes, Responsive & Tests unitaires"
) $C_BLUE 13
Add-Notes $s5 "Le projet a été mené en Agile Scrum sur 4 sprints de deux semaines avec revues régulières auprès de M. NIANG, et une répartition équilibrée et complémentaire entre Backend/Persistance et Frontend/Expérience multi-rôles."

# ── SLIDE 6
$s6 = New-ImgSlide 6 "2. STACK TECHNIQUE" "Justification des Choix & Évolution Technologique"
Add-Box $s6 34 86 892 78 $C_SOFT_GR $C_GREEN $true | Out-Null
Add-Text $s6 50 96 860 58 "Évolution architecturale : Après étude initiale d’une piste Angular + Spring Boot, nous avons retenu et implémenté une stack unifiée TypeScript Full-Stack (React 18 + Node.js/Express + Prisma), réduisant l’empreinte mémoire locale et accélérant les livraisons Agile." 14 $C_TEXT $true 1 | Out-Null
$techCards = @(
  @("Frontend SPA", "React 18 + TypeScript + Vite 5", "TanStack Query v5, Recharts, Lucide React — 6 espaces modulaires réactifs et compilation instantanée.", $C_BLUE),
  @("Backend API REST", "Node.js 22 + Express 4.18", "Validation stricte Zod, sécurité Helmet/CORS/JWT/Bcrypt et documentation interactive Swagger (/api-docs).", $C_GREEN),
  @("Persistance ACID", "Prisma ORM + SQLite / PG", "Schéma déclaratif 3FN, client typé auto-généré et transactions atomiques prisma.`$transaction.", $C_NAVY),
  @("Qualité & Cloud", "Vitest 1.6 + Supertest + Vercel", "Suite réelle de 39 tests automatisés (7 suites), PDFKit, ExcelJS et déploiement production Vercel + Blob.", $C_ROSE)
)
for ($k = 0; $k -lt 4; $k++) {
  $lx = 34 + (($k % 2) * 454)
  $ty = 178 + ([Math]::Floor($k / 2) * 156)
  Add-Box $s6 $lx $ty 438 142 $C_WHITE $C_BORDER $true | Out-Null
  Add-Box $s6 $lx $ty 438 34 $techCards[$k][3] -1 $false | Out-Null
  Add-Text $s6 ($lx + 14) ($ty + 6) 410 24 ($techCards[$k][0] + "  —  " + $techCards[$k][1]) 14 $C_WHITE $true 1 | Out-Null
  Add-Text $s6 ($lx + 14) ($ty + 46) 410 86 $techCards[$k][2] 14 $C_TEXT $false 1 | Out-Null
}
Add-Notes $s6 "Cette diapositive justifie nos choix techniques réellement implémentés dans le code source : React 18, TypeScript, Express, Prisma ORM et Vitest."

# ── SLIDE 7
$s7 = New-ImgSlide 7 "3. ANALYSE DES BESOINS" "Diagramme Global des Cas d’Utilisation (6 Acteurs & RBAC)"
Add-FramedImage $s7 "uasz_diag_02_cas_utilisation_global.png" 34 86 535 410 "Périmètre fonctionnel global des 6 acteurs"
Add-BulletCard $s7 585 86 341 410 "Cloisonnement des 6 Profils" @(
  "ADMIN : Supervision globale, validation des inscriptions, suppression produits.",
  "GESTIONNAIRE : Pilotage des 3 dépôts, entrées, inventaires, transferts, alertes.",
  "VENDEUR : Caisse comptoir (Wave/OM/Espèces), reçus ET ajout de nouveaux produits.",
  "GEST. COMMANDES : Cycle complet des bons de commande & PDF.",
  "FOURNISSEUR : Portail B2B isolé sur ses seuls articles.",
  "CLIENT BTP : Boutique en ligne & suivi d’achats."
) $C_BLUE 13
Add-Notes $s7 "Contrairement aux applications monolithiques où tout le monde voit les mêmes écrans, StockPro isole six acteurs métiers distincts contrôlés à la fois côté React et côté Express."

# ── SLIDE 8
$s8 = New-ImgSlide 8 "3. MODÉLISATION UML" "Focus Métier : Ajout Sécurisé de Produits par le Vendeur"
Add-FramedImage $s8 "uasz_diag_03_uc_vendeur_detail.png" 34 86 435 278 "Cas d’utilisation détaillé du Vendeur"
Add-FramedImage $s8 "uasz_diag_05_seq_ajout_produit_vendeur.png" 485 86 441 410 "Séquence : POST /api/produits (Vendeur 201 / Client 403)"
Add-NoteBox $s8 34 378 435 118 "Règle métier clé : Le Vendeur peut créer et mettre à jour des fiches produits (+ code EAN 604 et stocks initiaux multi-dépôts), mais la suppression définitive (DELETE) reste verrouillée pour l’Administrateur seul." $C_SOFT_GR $C_GREEN 13
Add-Notes $s8 "Pour fluidifier le travail au comptoir lorsqu'un nouvel article arrive en rayon, nous avons ouvert la création de produits au rôle VENDEUR tout en maintenant l'interdiction stricte pour les clients (HTTP 403)."

# ── SLIDE 9
$s9 = New-ImgSlide 9 "3. DYNAMIQUE MÉTIER" "Vente Comptoir Atomique ACID & Détection d’Alerte"
Add-FramedImage $s9 "uasz_diag_06_seq_vente_caisse.png" 34 86 555 410 "Séquence : transaction prisma.`$transaction & AlerteService"
Add-BulletCard $s9 605 86 321 410 "Garanties Transactionnelles" @(
  "1. Lecture préalable de la quantité réelle dans StockDepot.",
  "2. Si Quantité demandée > Stock : Rollback immédiat et rejet HTTP 400 (aucun stock négatif possible).",
  "3. Exécution atomique indivisible : Débit StockDepot + Insertion Mouvement SORTIE (REC-XXXX).",
  "4. Contrôle immédiat du seuil minimal (stockMin) déclenchant une alerte proactive."
) $C_GREEN 13
Add-Notes $s9 "Chaque vente comptoir s'exécute dans une transaction ACID Prisma : soit la déduction du stock et l'écriture du journal réussissent ensemble, soit tout est annulé."

# ── SLIDE 10
$s10 = New-ImgSlide 10 "3. ÉTATS-TRANSITIONS" "Cycle de Vie Complet d’un Bon de Commande Fournisseur"
Add-FramedImage $s10 "uasz_diag_08_etats_transitions.png" 34 86 892 264 "Diagramme d’États-Transitions UML (StatutCommande)"
Add-BulletCard $s10 34 362 892 136 "Règles d’automatisation liées aux changements d’état" @(
  "BROUILLON -> EN_ATTENTE -> VALIDE -> EN_PREPARATION : validation hiérarchique et édition du Bon officiel en PDF (PDFKit).",
  "Passage à RECU : incrémente automatiquement les quantités correspondantes dans le dépôt cible et génère les mouvements d’ENTREE.",
  "Passage à SOLDE ou LITIGE : trace le règlement fournisseur (Wave, Orange Money, Espèces) ou ouvre un dossier d’écart de livraison."
) $C_BLUE 12
Add-Notes $s10 "L'automate d'états-transitions régit la vie d'un bon de commande depuis le brouillon jusqu'au règlement soldé, avec entrée automatique en stock lors de la réception."

# ── SLIDE 11
$s11 = New-ImgSlide 11 "4. CONCEPTION GL" "Architecture 3-Tiers, Composants & Design Patterns"
Add-FramedImage $s11 "uasz_diag_09_architecture_3tiers.png" 34 86 440 222 "Architecture 3-Tiers & Pipeline Sécurité"
Add-FramedImage $s11 "uasz_diag_10_composants.png" 490 86 436 410 "Diagramme de Composants UML Full-Stack"
Add-BulletCard $s11 34 320 440 176 "Design Patterns Appliqués" @(
  "Layered Architecture (Présentation / Métier / ORM)",
  "Chain of Responsibility (Helmet -> JWT -> RBAC -> Zod)",
  "Singleton (Instance partagée PrismaClient)",
  "Strategy (Modes Wave/OM/Espèces & Email/SMS)"
) $C_NAVY 13
Add-Notes $s11 "Sur le plan du Génie Logiciel, la conception applique une séparation stricte en couches et des patrons de conception garantissant maintenabilité et sécurité."

# ── SLIDE 12
$s12 = New-ImgSlide 12 "4. MODÈLE DE DONNÉES" "Diagramme de Classes UML & Modèle Relationnel (3FN)"
Add-FramedImage $s12 "uasz_diag_12_classes.png" 34 86 555 410 "Diagramme de Classes Conceptuel"
Add-BulletCard $s12 605 86 321 410 "Points Clés du Schéma Prisma" @(
  "Tables normalisées en 3e Forme Normale (3FN).",
  "Table associative StockDepot résolvant la relation N:M entre Produit et Depot (UNIQUE produitId, depotId).",
  "3 dépôts réels à Ziguinchor : Magasin Escale, Entrepôt Boutout, Marché Tilène.",
  "Journal Mouvement immuable pour l’audit comptable.",
  "Intégrité référentielle et clés CUID."
) $C_BLUE 13
Add-Notes $s12 "La classe-association StockDepot est le coeur de notre gestion multi-dépôts : elle stocke la quantité exacte de chaque produit dans chacun des trois sites de Ziguinchor."

# ── SLIDE 13
$s13 = New-ImgSlide 13 "4. ARCHITECTURE & PÉRIMÈTRE" "Topologie de Déploiement & Périmètre Réel vs Sandbox"
Add-FramedImage $s13 "uasz_diag_14_deploiement.png" 34 86 465 272 "Diagramme de Déploiement UML"
Add-NoteBox $s13 34 370 465 126 "Infrastructure prête : Serveur unifié Express servant le build React + Swagger (/api-docs), exécutable en local en 1 clic et packagé avec Dockerfile." $C_SOFT_BL $C_BLUE 13
Add-BulletCard $s13 515 86 411 200 "100 % Réel & Opérationnel" @(
  "Auth JWT/Bcrypt & RBAC des 6 espaces métiers",
  "Transactions ACID ventes, entrées & transferts",
  "Ajout produit Vendeur, Alertes In-App & Cron",
  "Exports réels PDF (PDFKit), Excel (.xlsx) & QR"
) $C_GREEN 13
Add-BulletCard $s13 515 298 411 198 "Mode Sandbox Académique" @(
  "Wave & Orange Money : waveService.ts (WAVE-XXXX + simulateWebhook PAYE/LITIGE sans contrat marchand)",
  "Email & SMS (+221) : Nodemailer avec repli Mock console & API Sandbox Africa’s Talking"
) $C_NAVY 13
Add-Notes $s13 "Par rigueur d'ingénierie, nous distinguons clairement ce qui tourne à 100 % en local de manière autonome et les passerelles financières/SMS exécutées en mode Sandbox académique."

# ── SLIDES 14 à 18 (deux captures + texte)
function Add-DuoSlide($n, $badge, $title, $img1, $cap1, $img2, $cap2, $text, $fill, $border, $notes) {
  $s = New-ImgSlide $n $badge $title
  Add-FramedImage $s $img1 34 86 438 300 $cap1
  Add-FramedImage $s $img2 488 86 438 300 $cap2
  Add-NoteBox $s 34 398 892 100 $text $fill $border 13 $false
  Add-Notes $s $notes
}
Add-DuoSlide 14 "5. INTERFACES RÉALISÉES (1/6)" "Portail d’Authentification & Espace Administrateur" "uasz_hd_01_login.png" "Portail /login (Connexion JWT, 6 rôles)" "uasz_hd_02_admin_dashboard.png" "Espace Administrateur (Charte Rose Poudré)" "•  Sécurité à l’inscription : tout nouveau compte est créé avec actif = false et reçoit HTTP 403 tant que l’Administrateur ne l’a pas validé.`r`n•  Supervision Direction : vue analytique globale Recharts, contrôle intégral du catalogue (seul rôle autorisé à supprimer) et gouvernance des utilisateurs." $C_WHITE $C_BORDER "Voici d'abord le portail d'authentification et l'espace Administrateur reconnaissable à sa charte Rose Poudré et ses 15 rubriques complètes."

$s15 = New-ImgSlide 15 "5. INTERFACES RÉALISÉES (2/6)" "Centre des Alertes Proactif Refondu (/alertes)"
Add-FramedImage $s15 "uasz_hd_04_centre_alertes.png" 34 86 575 410 "Centre des Alertes temps réel (Seuils critiques & Péremptions)"
Add-BulletCard $s15 625 86 301 410 "Fonctionnalités Clés" @(
  "4 KPIs temps réel : Alertes actives, Stock faible, Ruptures, Péremptions proches.",
  "Cartes illustrées avec photos réelles et jauges de seuil.",
  "Actions directes : Voir produit, Réappro et Acquitter.",
  "Configuration des seuils et canaux (In-App, Email, SMS +221).",
  "Registre d’historique des incidents résolus."
) $C_ROSE 13
Add-Notes $s15 "Le Centre des Alertes a fait l'objet d'une refonte ergonomique complète sans espace perdu, réunissant détection de ruptures, péremptions proches et configuration de règles."

Add-DuoSlide 16 "5. INTERFACES RÉALISÉES (3/6)" "Espace Vendeur Comptoir & Ajout de Nouveau Produit" "uasz_hd_05_vendeur_dashboard.png" "Dashboard Vendeur (Charte Émeraude — 6 menus)" "uasz_hd_07_vendeur_modal_ajout.png" "Modale + Nouveau Produit ouverte par le Vendeur" "•  Interface dédiée Vendeur : menus d’administration masqués, accès direct à la Caisse (Wave / Orange Money / Espèces) et aux reçus REC-XXXX.`r`n•  Évolution majeure : bouton « + Nouveau Produit » permettant au vendeur d’enregistrer un nouvel arrivage avec code EAN 604 et photo." $C_SOFT_GR $C_GREEN "Lorsque le vendeur comptoir se connecte, toute l'interface passe en vert Émeraude avec 6 menus commerciaux, la caisse rapide et la modale d'ajout de produit."

Add-DuoSlide 17 "5. INTERFACES RÉALISÉES (4/6)" "Espace Gestionnaire de Stock & Transferts Inter-Dépôts" "uasz_hd_09_gestionnaire_dashboard.png" "Espace Gestionnaire Stock (Bleu Royal — 10 menus)" "uasz_hd_12_transferts.png" "Transferts entre Boutout, Tilène & Escale" "•  Pilotage multi-entrepôts : suivi en direct des stocks répartis entre Magasin Principal Escale, Entrepôt Central Boutout et Marché Tilène.`r`n•  Transferts sécurisés (TRF-2026-XXXX) : débit du dépôt source et crédit du dépôt destination au sein d’une seule transaction SQL." $C_WHITE $C_BORDER "Le Gestionnaire de Stock dispose de sa propre charte Bleu Royal centrée sur la logistique, les entrées fournisseurs et les transferts atomiques entre dépôts."

Add-DuoSlide 18 "5. INTERFACES RÉALISÉES (5/6)" "Centrale des Commandes & Portail Fournisseur B2B" "uasz_hd_16_commandes_dashboard.png" "Gestionnaire des Commandes (Charte Violette)" "uasz_hd_18_fournisseur_portail.png" "Portail Fournisseur (Charte Ambre — 4 menus B2B)" "•  Centrale Commandes : suivi des statuts, édition des Bons PDF officiels et déclenchement des règlements fournisseurs.`r`n•  Isolation B2B Fournisseur : chaque industriel partenaire ne visualise que ses propres produits et ses commandes reçues." $C_WHITE $C_BORDER "Voici les quatrième et cinquième espaces dédiés : la Centrale des Commandes en violet et le Portail Fournisseur B2B en ambre avec isolation stricte des données."

# ── SLIDE 19
$s19 = New-ImgSlide 19 "5. INTERFACES RÉALISÉES (6/6)" "Boutique Client BTP, Mobile Responsive & API Swagger"
Add-FramedImage $s19 "uasz_hd_19_client_dashboard.png" 34 86 330 410 "Boutique Client BTP (Bleu Océan)"
Add-FramedImage $s19 "uasz_hd_25_responsive_mobile.png" 380 86 200 410 "Smartphone 430 px"
Add-FramedImage $s19 "uasz_hd_26_swagger_openapi.png" 596 86 330 410 "Swagger OpenAPI 3.0 (/api-docs)"
Add-Notes $s19 "Enfin, le sixième espace dédié offre aux clients BTP une boutique claire, toute l'application s'adapte sur smartphone sans débordement, et l'API est documentée sous Swagger OpenAPI 3.0."

# ── SLIDE 20
$s20 = New-ImgSlide 20 "6. TESTS & VALIDATION" "Preuve d’Exécution Réelle : 39 / 39 Tests Automatisés (100 %)"
Add-FramedImage $s20 "uasz_hd_27_vitest_console.png" 34 86 565 410 "Exécution réelle : npx vitest run (7 suites | 39 tests réussis)"
Add-BulletCard $s20 615 86 311 410 "Détail des 7 Suites Réelles" @(
  "alerteService (3/3) & waveService (6/6) : Seuils, péremptions & Wave Sandbox.",
  "auth.test.ts (6/6) : Login JWT (200), rejet mot de passe (401) & inactif (403).",
  "produits.test.ts (6/6) : Ajout VENDEUR/ADMIN (201) & rejet USER (403).",
  "mouvements.test.ts (5/5) : Entrée/Sortie ACID (201) & stock insuffisant (400).",
  "securite.test.ts (9/9) : JWT expiré/falsifié (401) & RBAC strict (403).",
  "ventes_reelles.test.ts (4/4) : 2 ventes simultanées sans stock négatif + transferts."
) $C_GREEN 12
Add-Notes $s20 "Nos 39 tests unitaires, de sécurité RBAC et de concurrence sur base SQLite réelle existent dans backend/tests et passent à 100 % (7 suites sur 7)."

# ── SLIDE 21
$s21 = New-ImgSlide 21 "6. CONCLUSION" "Bilan du Projet, Difficultés Surmontées & Perspectives"
Add-BulletCard $s21 34 90 286 404 "Bilan Technique & GL" @(
  "Plateforme Full-Stack déployée en production sur Vercel + Vercel Blob.",
  "6 interfaces réellement distinctes + catalogue public /catalogue & ajout Vendeur.",
  "15 diagrammes UML & 39 tests automatisés (100 %) validés."
) $C_GREEN 14
Add-BulletCard $s21 337 90 286 404 "Difficultés Résolues" @(
  "Concurrence multi-dépôts résolue par prisma.`$transaction (ACID).",
  "Isolation complète des menus et routes par rôle via useAuth.",
  "Adaptation responsive sans débordement (Desktop -> Mobile 430 px)."
) $C_NAVY 14
Add-BulletCard $s21 640 90 286 404 "Perspectives Futures" @(
  "Passage du mode Sandbox aux API marchandes Wave Business & Orange Money de production.",
  "Mode PWA Offline-First pour encaisser hors connexion internet.",
  "Prévision IA saisonnière des stocks (saison sèche vs hivernage)."
) $C_BLUE 14
Add-Notes $s21 "En bilan, ce projet a consolidé nos compétences sur tout le cycle du Génie Logiciel et ouvre des perspectives concrètes de déploiement commercial en Casamance."

# ── SLIDE 22
$s22 = Add-BlankSlide 22 $C_NAVY
Add-Box $s22 0 0 960 10 $C_UASZ_GR -1 $false | Out-Null
if (Test-Path $LOGO_JPG) { $s22.Shapes.AddPicture($LOGO_JPG, 0, -1, 434, 42, 92, 88) | Out-Null }
Add-Text $s22 60 150 840 54 "Merci de votre honorable attention !" 34 $C_WHITE $true 2 | Out-Null
Add-Text $s22 80 212 800 40 "Place à la démonstration en direct de StockPro Ziguinchor et aux questions du Jury" 18 $C_SOFT_GR $true 2 | Out-Null
Add-Box $s22 120 270 720 218 $C_WHITE -1 $true | Out-Null
Add-Text $s22 140 284 680 30 "UNIVERSITÉ ASSANE SECK DE ZIGUINCHOR — DÉPARTEMENT INFORMATIQUE" 14 $C_GREEN $true 2 | Out-Null
Add-Text $s22 140 318 680 32 "Mame Diarra NDIAYE (202300449)   &   Mame Faty DIOP (202101544)" 18 $C_NAVY $true 2 | Out-Null
Add-Text $s22 140 356 680 28 "Encadrant : Monsieur NIANG  •  Licence Ingénierie Informatique (2025-2026)" 14 $C_BLUE $true 2 | Out-Null
Add-Text $s22 140 392 680 26 "Application en ligne : https://stockpro-ziguinchor.vercel.app" 13 $C_GREEN $true 2 | Out-Null
Add-Text $s22 140 422 680 26 "Code source GitHub : https://github.com/mamediarra8876-creator/StockPro_Ziguinchor1" 12 $C_MUTED $true 2 | Out-Null
Add-Text $s22 140 450 680 24 "Documentation API Swagger : https://stockpro-ziguinchor.vercel.app/api-docs" 12 $C_MUTED $false 2 | Out-Null
Add-Notes $s22 "Monsieur le Président, Monsieur NIANG, honorables membres du jury, nous vous remercions pour votre attention et sommes prêtes pour la démonstration en direct ainsi que vos questions."

# ── SAUVEGARDE
$OUT_PPTX = "C:\Users\user\Desktop\Presentation_Soutenance_UASZ_StockPro.pptx"
$OUT_PDF = "C:\Users\user\Desktop\Presentation_Soutenance_UASZ_StockPro.pdf"
$pres.SaveAs($OUT_PPTX)
try { $pres.SaveAs($OUT_PDF, 32) } catch { Write-Host "Note PDF export: $($_.Exception.Message)" }
$PREVIEW_DIR = "C:\Users\user\.gemini\antigravity\brain\cb530461-57ab-4f21-a95a-a1bdd799d3dd\scratch\slides_preview"
New-Item -ItemType Directory -Force -Path $PREVIEW_DIR | Out-Null
foreach ($sn in @(5, 8, 10, 14, 19, 20)) {
  try { $pres.Slides.Item($sn).Export("$PREVIEW_DIR\v2_slide_$sn.png", "PNG", 1280, 720) } catch {}
}
$pres.Close()
$ppt.Quit()
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($pres) | Out-Null
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($ppt) | Out-Null

Copy-Item -Force $OUT_PPTX "C:\Users\user\Downloads\Presentation_Soutenance_UASZ_StockPro.pptx"
Copy-Item -Force $OUT_PPTX "$DESK_SP\docs\Presentation_Soutenance_UASZ_StockPro.pptx"
if (Test-Path $OUT_PDF) {
  Copy-Item -Force $OUT_PDF "C:\Users\user\Downloads\Presentation_Soutenance_UASZ_StockPro.pdf"
  Copy-Item -Force $OUT_PDF "$DESK_SP\docs\Presentation_Soutenance_UASZ_StockPro.pdf"
}
Write-Host "PRESENTATION POWERPOINT 22 SLIDES GENEREE AVEC SUCCES !"
Get-Item $OUT_PPTX | Select-Object FullName, Length
