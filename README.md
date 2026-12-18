# Notes par photo → Massar

**Site : https://proabderrazak.github.io/notes-massar/**

Outil pour remplir le **livret de compétences Massar** à partir de la photo d'une fiche de notes papier.

1. Chargez le modèle **LivretsDeCompetences** exporté de Massar (.xlsx).
2. *(Facultatif)* Cliquez sur **Créer une fiche à remplir** pour obtenir une fiche PDF vierge, avec les élèves dans l'ordre Massar. Imprimez-la en A4.
3. Ajoutez les **photos** de la fiche remplie, puis cliquez sur **Lire les notes avec Claude**. Il faut saisir votre code dans **Mon code d'accès**.
4. **Vérifiez** le tableau. Une case orange est incertaine, une case rouge contient une note invalide.
5. Téléchargez le **fichier Excel rempli** et importez-le dans Massar.

Profils et règles :
- Le **profil** (Arabe ou Français) est choisi automatiquement d'après la matière inscrite dans le modèle Massar.
- Les colonnes de la fiche sont reconnues par leur **code de compétence**, même si leur ordre diffère du modèle.
- Les noms peuvent être écrits en arabe ou en français. Si l'écriture de la fiche diffère de celle de Massar, l'élève est associé seulement si le numéro de ligne concorde ; sinon, l'outil vous demande de confirmer.
- **Règle de calcul** : au premier modèle de chaque profil, l'outil demande s'il faut calculer une moyenne de plusieurs colonnes (par exemple LF = moyenne de LF1 et LF2), et quoi faire si une note manque. Sinon, les notes sont envoyées telles quelles. Le choix est mémorisé par profil et reste modifiable.
- Profil Arabe : la colonne « LC3 » des anciennes fiches est lue comme **LF1**.
- Notes sur 10, décimales acceptées, sans arrondi.
- Après chaque lecture, l'outil affiche la **consommation** (tokens et coût estimé en $), ainsi que le total du mois pour votre code.

Le fichier exporté garde intactes la protection, les lignes masquées et les codes élèves. Seules les cases de notes sont écrites.

Sans code d'accès ou sans Internet, la fiche PDF, la saisie manuelle et l'export Excel fonctionnent quand même.

## Fiches des compétences des élèves (page des notes, étape 3)

Après la vérification des notes, l'étape 3 propose une fiche par élève destinée à la famille (A4 portrait, en arabe ou en français) :

- numéro, nom (facultatif), moyenne de l'élève, moyenne de la classe, rang et appréciation générale ;
- pour chaque compétence : note, moyenne de la classe, écart, appréciation (faible sous 5, moyen de 5 à 7,5, bien à partir de 7,5) et un conseil à la famille ;
- profil des compétences et comparaison avec la moyenne de la classe (graphiques) ;
- les trois compétences à accompagner en priorité, les points forts (8 et plus) et un message aux parents adapté au niveau de l'élève.

Téléchargez la fiche de l'élève choisi ou toutes les fiches de la classe en un seul PDF. Tout est calculé dans le navigateur, sans appel à Claude.

## Fiches de cours (page « Fiches de cours »)

**https://proabderrazak.github.io/notes-massar/fiches.html**

Prépare d'un coup les fiches de toute la semaine (A4 paysage, une page par jour) à partir de l'emploi du temps et des modules officiels de français (.pptx, une séance par fichier) :
1. Importez une fois l'**emploi du temps** (.xlsx : une ligne « Lundi, Mardi… », une colonne d'horaires « 8H00 - 9H05 », les classes « CE2/A » dans les cases). Choisissez la feuille et cochez les jours travaillés.
2. Chaque semaine, saisissez le **lundi**, la période et la semaine, puis ajoutez **tous les modules de la semaine** d'un coup. Le niveau (N3 → CE2, N4 → CM1) et la séance (S1 → jour J1, S2 → J2…) sont lus dans le nom du fichier et restent modifiables.
3. « Générer toutes les fiches de la semaine » analyse les modules (deux à la fois) et crée une fiche par jour : date, horaires et classes de l'emploi du temps (répartis entre les niveaux dans l'ordre de la journée ; un niveau qui n'a qu'une séance ce jour-là, par exemple « CE1 60 », a son propre bloc), ligne « Récréation » calculée d'après la pause, thème, sous-thème, activités, contenus et durées (lues sur les chronomètres du plan de la séance).
4. Choisissez un jour pour voir sa fiche, puis téléchargez-la ou toute la semaine en **PDF** ou en **PowerPoint**. Le PowerPoint (A4 paysage, une diapositive par jour) reste modifiable : textes, cadres, horaires et minuteurs sont des éléments séparés. Pour avoir la même écriture que le PDF, installez une fois les polices de la fiche sur l'ordinateur : bouton « Polices pour PowerPoint », puis clic droit sur les fichiers .ttf, « Installer ».
5. **Vocabulaire de la semaine** (en bas de la page) : pour chaque niveau, une seule liste pour toute la semaine, avec les mots relevés dans ses modules, sans doublon et rangés par séance, avec les lettres du son étudié en rouge. Téléchargez-les en étiquettes à afficher (PDF ou PowerPoint, A4 paysage, 3 étiquettes par page). « Corriger les mots » permet de modifier la liste : un mot par ligne sous « Séance 1 », « Séance 2 »…, les lettres en rouge entre crochets (ex. `go[mm]e`).

L'analyse d'un module compte comme une photo dans la limite quotidienne du code d'accès. Les fiches sont enregistrées dans le navigateur.

## Carte mentale en arabe (page « Carte mentale »)

**https://proabderrazak.github.io/notes-massar/carte.html**

Transforme le module d'une séance (.pptx, par exemple NE_AR_N3_P2_SEM5_S2) en « خطاطة ذهنية » sur une page A4 portrait :
1. Chargez le module : Claude lit la couverture (niveau, unité, semaine, séance) et les diapositives, puis propose les rubriques « افتتاح الحصة », une rubrique par activité avec sa durée, et « اختتام الحصة ».
2. Vérifiez et modifiez la date, l'en-tête et chaque rubrique (une ligne par point ; une ligne qui commence par « - » devient une étape).
3. Téléchargez la carte en PDF. La taille du texte s'ajuste pour tout faire tenir sur une page.

L'analyse compte comme une photo dans la limite quotidienne du code d'accès. La carte en cours est enregistrée dans le navigateur.

## Pour le responsable

La lecture des photos passe par un petit relais (Cloudflare Worker) qui garde la clé API Anthropic. Les enseignants n'ont besoin que d'un code d'accès. Mise en place : **[DEPLOIEMENT.md](DEPLOIEMENT.md)**.

## Contenu

| Fichier | Rôle |
|---|---|
| `index.html` | l'application des notes, entièrement dans le navigateur |
| `fiches.html` | les fiches de cours |
| `carte.html` | la carte mentale en arabe |
| `config.js` | adresse du relais |
| `lib/` | lecture/écriture Excel (JSZip), création de PDF (html2canvas, jsPDF), création de PowerPoint (PptxGenJS) |
| `fonts/` | polices de la fiche à installer pour PowerPoint (voir `fonts/LICENCES.md`) |
| `img/` | logo de la plateforme (`logo.svg`, `icon-512.png`), icônes d'onglet et d'iPhone, icônes des trois outils (`notes.svg`, `fiches.svg`, `carte.svg`) |
| `relais/worker.js` | relais à coller dans Cloudflare (version groupée) |
| `relais/src/worker.js` | code source lisible du relais |
| `.github/workflows/pages.yml` | publication automatique sur GitHub Pages |

## Confidentialité

Les photos et les noms d'élèves ne sont envoyés qu'au relais puis à Claude (Anthropic) pour la lecture, et ne sont pas conservés par le site. Le fichier Massar ne quitte pas le navigateur. Ce que l'enseignant saisit est enregistré uniquement dans son navigateur, pour reprendre une saisie interrompue.

## Limites

- Les photos HEIC d'iPhone doivent d'abord être converties en JPG (ou réglez l'appareil photo sur « Le plus compatible »).
- La photo et le modèle doivent concerner **la même classe**. Un bandeau rouge signale le cas contraire.
- Vérifiez toujours les notes avant l'import : la lecture de l'écriture manuscrite n'est jamais parfaite à 100 %.
