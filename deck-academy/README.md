# GSX deck academy

A training game: 11 robots, 18 stations, a test at every station, a 50-question final and a certificate. The crew only builds the next piece of the 3D deck when the player passes.

- `python3 build.py` writes `gsx-deck-academy.html`. The 3D world comes from `../deck-build-3d/src`.
- `src/content/*.js` holds every lesson, question and challenge. In a multiple-choice question the first answer is the right one; the game shuffles them. Keep wrong answers believable and about as long as the right one.
- `src/figs.js` draws the detail drawings, `src/robots2d.js` the crew, `src/stage.js` drives the 3D, `src/engine.js` runs the game.
- Progress stays in the player's browser. A save code carries it to another phone and lets a lead check scores.
