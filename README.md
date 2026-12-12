# THE LAST FLOOR

A short 2D mystery-survival game set on the seventh floor of an abandoned apartment block in Dadar West, Mumbai.

You wake on the floor of a flat that is not yours. The power has been out for three weeks. You remember your name and nothing else about the night. Five things on this floor do not belong here. Somewhere past the stairwell a man with a broken leg is waiting, and somebody else is awake with a torch and a bolt cutter.

**Play:** https://akash991833.github.io/the-last-floor/

- 10 to 15 minutes, one sitting, two endings
- HTML5 canvas and vanilla JavaScript. No dependencies, no network calls, no build step
- Keyboard and mouse on desktop, touch on phones, portrait and landscape
- Original work: original story, original art drawn procedurally at runtime, original sound synthesised in the browser
- PEGI 12: threat and atmosphere, no gore, no violence on screen

## How to play

| Action | Desktop | Phone |
| --- | --- | --- |
| Move | WASD or arrow keys | drag on the left half of the screen |
| Examine, talk, hide | E or Space | E button |
| Sneak (quiet) | hold Shift | SNEAK toggle |
| Torch on/off | F | LIGHT |
| Journal | J | JOURNAL |
| Pause | Esc | II |

Your torch is the only light. Walking is loud and the man on this floor listens; sneaking is slow and quiet. If he sees you, break line of sight, kill the torch and get into a cupboard. He drags you back to where you started, but your clues stay found.

## What is in this repository

```
index.html          entry point
style.css           interface
js/audio.js         procedural WebAudio: room tone, footsteps, stings
js/content.js       story: clues, dialogue tree, endings
js/world.js         floor plan, props, collision, line of sight
js/render.js        renderer, lighting, dust, roof skyline
js/hunt.js          the other man on the floor: patrol, hearing, chase, search
js/ui.js            screens, dialogue typewriter, journal, touch controls
js/game.js          fixed 120 Hz game loop and state
js/tests.js         in-page self test (?test=1)
img/                screenshots
```

## Run it locally

Any static server works, for example:

```
python3 -m http.server 8000
```

Then open http://localhost:8000/. There is nothing to install and nothing to build.

## Tests

Open `?test=1` for the built-in self test. It drives the game with synthetic input and reports pass or fail for: world build and collision, clue pick-up, dialogue branching, trust, key gating, hiding, chase and capture, both endings, and layout at the CrazyGames iframe sizes.

## Credits

Written, drawn and composed for this project. No third-party assets, fonts, libraries or APIs.
