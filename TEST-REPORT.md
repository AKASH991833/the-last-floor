# Test report: THE LAST FLOOR

## Self test (?test=1)
28 of 28 checks pass in the browser, driven by the game's own harness.

| Check | Result |
| --- | --- |
| world builds two maps | pass |
| floor has walls and props (55 walls, 22 props) | pass |
| spawn is walkable | pass |
| wall blocks the player | pass |
| doorway is open | pass |
| line of sight blocked by a wall | pass |
| line of sight through a doorway | pass |
| helmet is in reach | pass |
| clue one recorded | pass |
| taking a clue wakes the hunter | pass |
| watchman is in reach | pass |
| dialogue opens | pass |
| first node offers choices | pass |
| honest branch raises trust | pass |
| key granted | pass |
| terrace door needs the key | pass |
| key opens the way up | pass |
| hiding place in reach | pass |
| player can hide | pass |
| hidden player is not caught | pass |
| player can come back out | pass |
| hunter sees the player | pass |
| caught resets the run | pass |
| ending one renders | pass |
| ending one title | pass |
| ending two renders | pass |
| renders at every viewport (907x510 z1.02, 800x450 z0.95, 1366x768 z1.54, 1920x1080 z1.85, 1080x607 z1.21, 390x844 z0.95) | pass |
| no external requests in the build | pass |

## Bugs found by the tests and fixed
1. Examining any readable object (chair, lift, terrace door) threw inside the dialogue typewriter, because the whole record was passed instead of its text. Fixed in game.js and hardened in ui.js.
2. Being caught by Salim never reset the run: hunt.js calls onCaught and onChaseStart on the state object, which the game never wired up. Fixed in game.js.

## Viewports exercised
Desktop 1600x900 and 1920x1080, CrazyGames iframe sizes 907x510 and 800x450, phone portrait 390x844.
