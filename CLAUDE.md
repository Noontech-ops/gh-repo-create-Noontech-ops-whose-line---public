# whose-line

A browser game: guess if a quote is from a human or an AI. Difficulty auto-calibrates to your discrimination boundary.

## Stack
- Vanilla HTML/CSS/JS, no framework
- Static site deployed to GitHub Pages
- All quotes bundled in a JSON file

## Architecture
- `index.html` — single page app
- `quotes.json` — array of {text, source, isHuman, difficulty, topic}
- `game.js` — game logic, Elo-style difficulty selection, score tracking
- `style.css` — responsive, dark-mode-first design

## Rules
- No build step. No dependencies. Opens from file system.
- Quotes must be real (attributed humans) or genuinely model-generated.
- Difficulty is a float 0-1; the selector picks quotes near the player's current boundary.
