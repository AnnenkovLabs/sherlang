# Contributing

Data lives in `src/data/`: `countries.js` (language mixes per country), `diaspora.js` (who lives where, thousands), `networks.js` (ASNs), `hints.js` (apps, referrers, sensitive pairs). Add a case to `test/scenarios.test.js` for every rule you change, then run `npm test` and `npm run build`. Sources in the PR description, please.

README illustrations are drawn by `scripts/readme-art.py`: dark glass cards in one house style for GitHub Light and Dark, English and Russian, fonts embedded so GitHub renders them as designed. If a rule changes the numbers on a card, update them there and run `pip install fonttools brotli pillow && FONT_DIR=/path/to/google/fonts python3 scripts/readme-art.py`.
