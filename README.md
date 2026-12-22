# Alfred 🎩

Assistant personnel (application web installable). Les données sont chiffrées avec le code de l’utilisateur ; ce dépôt ne contient que le programme.

- Pas de construction : `index.html` charge `base.css`, `app.css`, `icones.css`, `design.css`, `journal.css` et `js/01…29` (`13-demarrage.js` en dernier).
- Après toute modification : `node tools/version.mjs` (met à jour la version dans `sw.js`), puis `node tests/run.mjs`.
- `node tools/icons.cjs` redessine les icônes à partir de `js/09-visage.js`.
- À servir sur la même adresse qu’OSS (`…github.io/alfred/` à côté de `…github.io/hse/`) : c’est ce qui permet de lire l’ancienne salle privée du téléphone (lecture seule, `js/12-demenagement.js`) et de partager la session cloud et les clés IA.
- Agent (`js/16-agent.js`) : l’IA travaille avec deux outils, `lire` et `chercher_web`. `lire` demande une permission par catégorie et n’envoie les données qu’à Groq, jamais à Gemini. Aucune écriture sans « سجل ».
- Conversation (`js/22-hedra.js`) : le bavardage passe par les modèles légers (quota séparé) ; ils réfléchissent (`thinkingLevel` MEDIUM, sinon les Flash-Lite répondent presque sans réfléchir), écrivent d’abord ce qu’ils ont compris (`m`) puis la réponse (`r`), et rendent la main à l’agent par `k=talab` pour toute demande. `HD_EX` = échanges modèles dans sa façon d’écrire (en ajouter quand une réponse est ratée, sans rien de personnel) ; `hdFaute` relit la réponse sur le téléphone et la fait refaire une seule fois.
- Heure (`alHeure`, début de `js/01-base.js`) : si l’horloge du téléphone est fausse, l’écart avec l’en-tête `Date` du site est ajouté à tout `new Date()` / `Date.now()`. `Date.brut()` = horloge du téléphone, réservée à la session partagée avec OSS.
- Mémoire des conversations (`js/23-resumes.js`) : un résumé par jour passé (`PV.d.oz.res`, 60 jours), sans les réponses privées, visible et effaçable dans 🧠.
- Sans connexion (`js/24-hors-ligne.js`) : dépenses, rappels et affichages simples compris sans IA, et recherche dans tout ce que contient le téléphone.
- Comptes de jeu (`js/25-comptes.js`) : rang et statistiques lus dans une capture (Riot n’a pas d’API Wild Rift), vérifiés avant d’être enregistrés, avec l’évolution (`PV.d.acc`).
- Chess.com (`js/26-chesscom.js`) : Elo par cadence et bilan, lus par l’API publique (une requête légère, 12 h entre deux) et gardés par jour (`PV.d.cxc.s`).
- Emploi (`js/19-candidature.js`, `js/21-emploi.js`) : mail et CV, suivi des candidatures (`PV.d.cand`, notées seulement après confirmation de l’envoi), deux relances au plus, entretien d’essai corrigé par l’IA (`PV.d.itv`).
- Professeur d’échecs (`js/20-echecs-prof.js`) : Stockfish calcule sur le téléphone, l’IA explique ; une réponse qui cite un coup absent des lignes calculées est refusée.
- Apparence (`design.css`, `js/27-apparence.js`, `icones.css`, `polices/`) : une couleur par section (`data-s` → `--g1`, `--g2`), un ciel qui suit l’heure, des icônes Lucide (ISC) posées sur les symboles sans changer le texte, polices El Messiri et Readex Pro (SIL OFL 1.1, `polices/LICENCE.txt`).
- Journal (`js/28-journal.js`, `journal.css`, `journal/`) : carnet de cuir, une journée = un seul texte (`jr[].t`), posé à l’affichage sur des feuilles de taille fixe (`jrCoupe` mesure les lignes dans un miroir caché ; la saisie, la lecture et le miroir doivent garder la même écriture). Croquis au crayon dessinés en SVG et choisis sur le téléphone d’après les mots de la page (`JR_MOTS`), sinon d’après l’humeur (`JR_PAR`), ou à la main (`jr[].c`) ; les anciens dessins au doigt (`jr[].s`) restent affichés. Polices Homemade Apple (Apache 2.0) et Aref Ruqaa (SIL OFL 1.1). Aucune image de jeu.
- Images de League of Legends et Wild Rift : `lol/*.json`, faites par `python3 tools/images-lol.py` et gardées sur le téléphone (cache `img-alfred`) ; en changer = refaire les fichiers puis `PVG_PK`. Riot, puis le wiki, ne servent que pour ce qui manque. Alfred n’est pas approuvé par Riot Games ; ces images appartiennent à Riot Games.
- Stockage : IndexedDB `alfred` ; cloud : ligne `ws_state` `__alf`, fichiers `photos/<uid>/alf/`.
- Secours (`js/29-secours.js`) : code de secours (redonne le code oublié ; le cloud ne garde que le code chiffré avec lui), une copie chiffrée par jour (`photos/<uid>/alf/sv-<date>`, 10 jours puis une par mois), vérification réelle de la copie du cloud, alerte à l’accueil si rien n’est sauvegardé. `pvMerge` réunit deux coffres sans perte ; ce qui est remplacé est d’abord mis de côté (clé `avant`).
- `chess/` : Stockfish.js 10.0.2 (GPL v3, voir `chess/Copying.txt`) et problèmes Lichess (CC0).
- Les tests de déménagement utilisent la dernière version d’OSS qui contenait la salle (v252, commit fixé dans le workflow). En local : `HSE_DIR` = une copie de ce commit.
