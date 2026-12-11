# Notes par photo → Massar (version autonome)

Application web qui :
1. lit le modèle **LivretsDeCompetences** exporté de Massar (.xlsx) ;
2. crée une **fiche vierge à imprimer** (PDF) avec les élèves dans l'ordre Massar ;
3. lit les **photos** de la fiche remplie avec Claude (API Anthropic) ;
4. affiche un tableau modifiable pour **vérifier** les notes ;
5. produit le **fichier Massar rempli**, prêt à importer.

Règles appliquées : notes sur 10 avec décimales. La colonne « LC3 » de l'ancienne fiche est lue comme **LF1**, et la compétence **LF** envoyée à Massar est la **moyenne de LF1 et LF2**, sans arrondi.

Le fichier exporté garde tout le reste du modèle : protection de la feuille, codes élèves, lignes masquées et mise en forme. Seules les cases de notes sont écrites.

## Contenu du dossier

```
notes-massar/
├── index.html            ← l'application
├── lib/
│   ├── jszip.min.js      ← lecture/écriture du fichier Excel
│   ├── html2canvas.min.js, jspdf.umd.min.js  ← création de la fiche PDF
│   └── anthropic-sdk.js  ← SDK officiel Anthropic (appel à Claude)
└── LISEZMOI.md
```

Tout fonctionne dans le navigateur. Il n'y a pas de serveur et rien à installer.

## Utilisation sur un ordinateur

1. Décompressez le dossier.
2. Ouvrez `index.html` dans Chrome, Edge ou Firefox (double-clic).
3. Ouvrez l'encadré **« Connexion à Claude »** et collez votre clé API (voir ci-dessous). Cliquez sur **Vérifier la clé**.
4. Chargez le modèle Massar, puis :
   - **Créer une fiche à remplir** : télécharge le PDF à imprimer ;
   - ou ajoutez les photos de la fiche remplie et cliquez sur **Lire les notes avec Claude**.
5. Vérifiez le tableau. Les cases orange sont incertaines, les rouges invalides. Cliquez ensuite sur **Valider** puis **Télécharger le fichier Excel rempli**.
6. Importez ce fichier dans Massar.

La création de la fiche PDF, la saisie manuelle et l'export Excel fonctionnent **sans clé et hors ligne**. Seule la lecture des photos a besoin d'Internet et d'une clé.

## Obtenir une clé API Anthropic

1. Créez un compte sur **platform.claude.com** (Claude Console). C'est un compte distinct de claude.ai.
2. Ajoutez des crédits dans *Billing*.
3. Dans *API keys*, créez une clé (`sk-ant-…`) et collez-la dans l'application.

Coût indicatif (estimation, à confirmer dans *Usage* de la Console) : une photo de fiche (37 élèves × 12 colonnes) coûte de l'ordre de 0,10 à 0,50 $ avec Claude Opus 5.5, selon la longueur de la réflexion du modèle. Le modèle Claude Sonnet 5.5, proposé dans la liste, coûte environ deux fois moins cher. Il est en principe un peu moins précis sur l'écriture manuscrite.

## Sécurité de la clé

- La clé est envoyée **uniquement** à `api.anthropic.com`.
- Si « Mémoriser » est coché, la clé est enregistrée dans le navigateur (localStorage) de cet ordinateur. Décochez cette case sur un ordinateur partagé.
- **N'intégrez jamais une clé dans le code** de la page. Si vous mettez la page en ligne, chaque utilisateur saisit sa propre clé.
- En cas de doute, révoquez la clé dans la Console et créez-en une autre.

## Mettre l'application en ligne (facultatif)

C'est un site statique : copiez le dossier tel quel sur n'importe quel hébergement statique.
- **GitHub Pages** : créez un dépôt, déposez les fichiers, puis activez *Settings → Pages*.
- **Netlify** ou **Cloudflare Pages** : glissez-déposez le dossier.
- Vous pouvez aussi utiliser le serveur web de l'établissement.

Sur téléphone, la version en ligne permet de photographier la fiche directement.

## Limites connues

- Les photos HEIC d'iPhone doivent d'abord être converties en JPG (ou réglez l'iPhone sur « Le plus compatible »).
- La photo et le modèle doivent concerner **la même classe**. Un bandeau rouge signale le cas contraire.
- Une ligne n'est associée à un élève que si le nom **et** le prénom correspondent. Sinon, la ligne est proposée dans « Lignes non associées » pour un choix manuel.
- Vérifiez toujours les notes avant l'import : la lecture de l'écriture manuscrite n'est jamais parfaite à 100 %.
