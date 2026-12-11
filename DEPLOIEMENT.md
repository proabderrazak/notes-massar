# Mise en place du service de lecture (responsable uniquement)

Ce guide s'adresse **à la personne qui gère l'outil** (vous). Les enseignants n'ont rien de tout cela à faire : ils reçoivent seulement l'adresse du site et un **code d'accès**.

Principe :

```
Enseignant (navigateur) ──photo + code d'accès──▶ Relais Cloudflare ──clé API──▶ Claude
                        ◀──────── notes lues ─────                   ◀──────────
```

La clé API Anthropic reste sur le relais. Elle n'apparaît jamais dans le site ni chez les enseignants.

Durée : environ 20 minutes, une seule fois.

---

## Étape 1 — Clé API Anthropic

1. Créez un compte sur **https://platform.claude.com**. C'est un compte distinct de claude.ai.
2. Dans **Billing**, ajoutez des crédits prépayés. Pour éviter les surprises, laissez la recharge automatique désactivée.
3. Dans **API keys**, cliquez sur **Create key**, nommez-la `notes-massar` et copiez la clé (`sk-ant-…`). Gardez-la de côté : elle ne s'affiche qu'une fois.

Coût indicatif : environ 0,10 à 0,50 $ par photo de fiche. Vérifiez la consommation réelle dans **Usage**.

## Étape 2 — Créer le relais sur Cloudflare (gratuit)

1. Créez un compte gratuit sur **https://dash.cloudflare.com**.
2. Menu **Workers & Pages** → **Create** → **Create Worker**.
3. Nommez-le `notes-massar-relais`, puis cliquez sur **Deploy** (il déploie un exemple, c'est normal).
4. Cliquez sur **Edit code**. Effacez tout le contenu de l'éditeur et collez à la place **tout** le contenu du fichier [`relais/worker.js`](relais/worker.js) de ce dépôt. Sur GitHub, ouvrez le fichier puis cliquez sur le bouton « Copy raw file ».
5. Cliquez sur **Deploy**.

## Étape 3 — Réglages du relais

Dans le Worker → **Settings** → **Variables and Secrets** → **Add** :

| Nom | Type | Valeur |
|---|---|---|
| `ANTHROPIC_API_KEY` | **Secret** | la clé `sk-ant-…` de l'étape 1 |
| `ACCESS_CODES` | **Secret** | le ou les codes d'accès, séparés par des virgules, ex. `IBNROCHD-7K4P,DIRECTION-Q9M2` |
| `ALLOWED_ORIGINS` | Text | `https://proabderrazak.github.io` |
| `DAILY_LIMIT` | Text | nombre de photos par code et par jour, ex. `60` |

Choisissez des codes difficiles à deviner, avec lettres et chiffres. Vous pouvez donner un code différent par école ou par groupe d'enseignants : chacun a alors son propre quota.

### Quota journalier (recommandé)

Sans cette étape, `DAILY_LIMIT` n'a aucun effet.

1. Menu **Storage & Databases** → **KV** → **Create** → nommez l'espace `notes-massar-quota`.
2. Revenez au Worker → **Settings** → **Bindings** → **Add** → **KV namespace**.
3. Remplissez **Variable name** = `QUOTA` et **KV namespace** = `notes-massar-quota`, puis cliquez sur **Deploy**.

Cet espace sert aussi au **compteur de consommation** : pour chaque code, le relais additionne chaque mois le nombre de photos, les tokens et le coût estimé en $ (prix publics d'Anthropic, inscrits dans le relais). L'enseignant voit le total de son code dans « Mon code d'accès ». Le coût exact reste celui de **Usage** sur platform.claude.com.

Le plan gratuit de Cloudflare permet 1 000 écritures KV par jour. Le relais en fait deux par photo, soit environ 500 photos par jour pour l'ensemble des codes. Au-delà, le quota et le compteur cessent de s'incrémenter jusqu'au lendemain, mais la lecture continue de fonctionner.

## Étape 4 — Relier le site au relais

1. Copiez l'adresse du Worker, affichée en haut de sa page, par exemple `https://notes-massar-relais.votre-nom.workers.dev`.
2. Sur GitHub, ouvrez le fichier [`config.js`](config.js) et cliquez sur le crayon pour le modifier. Collez l'adresse :
   ```js
   window.NOTES_CONFIG = {
     relayUrl: 'https://notes-massar-relais.votre-nom.workers.dev'
   };
   ```
3. Cliquez sur **Commit changes**. Le site se met à jour tout seul en une minute environ.

## Étape 5 — Tester

1. Ouvrez **https://proabderrazak.github.io/notes-massar/**.
2. Dans « Mon code d'accès », saisissez un de vos codes et cliquez sur **Vérifier le code**. Le message attendu est « Code valide. Photos restantes aujourd'hui : … ».
3. Chargez un modèle Massar et une photo, puis lancez la lecture.

## Communiquer aux enseignants

Envoyez seulement :
- l'adresse **https://proabderrazak.github.io/notes-massar/** ;
- leur **code d'accès**.

Ne transmettez jamais la clé API.

## Gestion courante

- **Mettre à jour le relais** (après une nouvelle version, par exemple le compteur de consommation) : ouvrez le Worker → **Edit code**, remplacez tout par le contenu de [`relais/worker.js`](relais/worker.js), puis cliquez sur **Deploy**. Vos variables et secrets sont conservés.

- **Changer ou retirer un code** : modifiez le secret `ACCESS_CODES`. L'effet est immédiat.
- **Clé compromise** : révoquez-la dans platform.claude.com → API keys, créez-en une nouvelle et remplacez le secret `ANTHROPIC_API_KEY`.
- **Changer de modèle** : ajoutez une variable `MODEL` (type Text). Sans elle, le relais utilise `claude-opus-5-5`, le plus précis sur l'écriture manuscrite. Valeurs possibles :
  - `claude-sonnet-5-5` : environ deux fois moins cher, un peu moins précis ;
  - `claude-haiku-5-5` : de loin le moins cher et le plus rapide, mais le moins précis sur les chiffres difficiles. Vérifiez soigneusement les premières lectures.
- **Tester le site sur votre ordinateur** (fichier ouvert en local) : ajoutez temporairement `null` à `ALLOWED_ORIGINS`, par exemple `https://proabderrazak.github.io,null`, puis retirez-le ensuite.

## Messages d'erreur fréquents

| Message dans le site | Cause | Solution |
|---|---|---|
| « code d'accès invalide » | code mal saisi ou retiré | vérifier `ACCESS_CODES` |
| « site non autorisé par le service » / « origine non autorisée » | `ALLOWED_ORIGINS` incorrect | mettre exactement `https://proabderrazak.github.io`, sans `/` final |
| « clé API du relais invalide » | clé révoquée ou mal copiée | refaire le secret `ANTHROPIC_API_KEY` |
| « limite de N photos par jour atteinte » | quota du code épuisé | attendre le lendemain ou augmenter `DAILY_LIMIT` |
| « le service de lecture n'est pas encore configuré » | `config.js` vide | étape 4 |
| « erreur du service Claude (…) » avec un problème de crédit | plus de crédits | recharger dans Billing |

## Pour les développeurs

Le code lisible du relais se trouve dans `relais/src/worker.js`. Le fichier `relais/worker.js` est la version groupée (avec le SDK officiel Anthropic) prête à coller. Pour la régénérer :

```bash
cd relais
```

```bash
npm install
```

```bash
npm run build
```
