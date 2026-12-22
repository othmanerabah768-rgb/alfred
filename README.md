# Alfred 🎩

Assistant personnel (application web installable). Les données sont chiffrées avec le code de l’utilisateur ; ce dépôt ne contient que le programme.

- Pas de construction : `index.html` charge `base.css`, `app.css` et `js/01…20` (`13-demarrage.js` en dernier).
- Après toute modification : `node tools/version.mjs` (met à jour la version dans `sw.js`), puis `node tests/run.mjs`.
- `node tools/icons.cjs` redessine les icônes à partir de `js/09-visage.js`.
- À servir sur la même adresse qu’OSS (`…github.io/alfred/` à côté de `…github.io/hse/`) : c’est ce qui permet de lire l’ancienne salle privée du téléphone (lecture seule, `js/12-demenagement.js`) et de partager la session cloud et les clés IA.
- Agent (`js/16-agent.js`) : l’IA travaille avec deux outils, `lire` et `chercher_web`. `lire` demande une permission par catégorie et n’envoie les données qu’à Groq, jamais à Gemini. Aucune écriture sans « سجل ».
- Professeur d’échecs (`js/20-echecs-prof.js`) : Stockfish calcule sur le téléphone, l’IA explique ; une réponse qui cite un coup absent des lignes calculées est refusée.
- Stockage : IndexedDB `alfred` ; cloud : ligne `ws_state` `__alf`, fichiers `photos/<uid>/alf/`.
- `chess/` : Stockfish.js 10.0.2 (GPL v3, voir `chess/Copying.txt`) et problèmes Lichess (CC0).
- Les tests de déménagement utilisent la dernière version d’OSS qui contenait la salle (v252, commit fixé dans le workflow). En local : `HSE_DIR` = une copie de ce commit.
