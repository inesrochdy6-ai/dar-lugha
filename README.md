# DAR LUGHA — دار اللغة

Académie web de darija marocaine, pensée mobile-first. Le site est une expérience web statique : aucune installation n'est nécessaire.

## Ouvrir le site

https://inesrochdy6-ai.github.io/dar-lugha/

## Fonctionnalités présentes

- Interface responsive mobile et ordinateur.
- Identité marocaine contemporaine bleu Majorelle, zellige et accents dorés.
- Introduction cinématique en 3D avec Three.js : porte à deux battants, caméra qui avance, titre révélé ensuite et bouton « Passer ».
- Mode clair / mode nuit, préférence mémorisée localement.
- Réduction des animations et respect de la préférence système.
- Cinq environnements d'étude.
- Parcours A1, A2, A2+, B1, B1+, B2 et C1 avec statut transparent.
- Cursus A1 de 4 chapitres et 12 leçons.
- Leçons avec objectifs, rappel, dialogue, vocabulaire arabe/latin, grammaire, lecture, exercice, expression écrite/orale et bilan.
- Vocabulaire filtrable, traduction masquable et lecture vocale de synthèse si le navigateur le permet.
- Exercices guidés et quiz sans conséquence.
- Révisions avec minuteur et répétition espacée locale.
- Lecteur Spotify intégrable par lien.
- Entraînement oral par reconnaissance vocale du navigateur lorsque disponible.

## Limites clairement identifiées

Cette version est un prototype pédagogique fonctionnel côté navigateur, pas encore une plateforme SaaS complète.

- Les profils et la progression sont enregistrés uniquement dans le navigateur (localStorage). Il n'y a pas encore de compte sécurisé, de hachage de mot de passe côté serveur, ni de synchronisation multi-appareils.
- Le professeur conversationnel IA vocal n'est pas connecté. La reconnaissance vocale du navigateur peut être imprécise pour la darija et n'évalue pas la prononciation.
- Les voix disponibles sont des voix de synthèse du navigateur, pas des enregistrements natifs marocains garantis.
- Les évaluations présentes sont des quiz d'entraînement. Les contrôles officiels, examens d'étape avec barèmes par compétence et rattrapages ne sont pas encore activés.
- Le cursus A2 à C1 est structuré comme feuille de route, mais ses leçons complètes ne sont pas encore rédigées.
- Les formulations et transcriptions portent la mention « À vérifier » et doivent être validées par des locuteurs natifs avant d'être considérées comme référence.

## Fichiers

- index.html : structure des pages.
- styles.css : design responsive, thèmes et animations.
- app.js : navigation, leçons, quiz, révisions, paramètres et intro Three.js.
- curriculum.js : programme et contenu A1.

## Développement

Le site utilise Three.js via CDN pour l'introduction 3D et Google Fonts pour la typographie. Il peut être hébergé sur GitHub Pages comme site statique.
