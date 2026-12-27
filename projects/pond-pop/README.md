# Pond Pop!

With three balls and two flippers, light every lily in a frog’s birthday pond. A completed trio resets the lamps, adds 500 points and showers the pond with confetti. Built for [ToadJam 2026](https://itch.io/jam/toadjam-2026) and its Physics Party theme.

[Play online](https://winterlabs.srv1165436.hstgr.cloud/pond-pop/) · [Watch the 26-second rally](https://winterlabs.srv1165436.hstgr.cloud/pond-pop/watch.html)

## Play

- Use Space or Launch to serve. Flip with A and D, left and right arrows, or opposite halves of the pond. The two phone buttons support simultaneous touches.
- A lily pays 100 points. A lit lily still pays for a new hit, but each of the three must light for a bonus. Slingshots pay 25 points.
- Tap just before contact to send the ball upward. Holding a flipper raises it, but only a moving flipper adds the extra kick.
- P pauses and resumes. The question mark gives instructions. R resets. The speaker toggles short sound effects. The game pauses when the tab is hidden.
- Reduced motion turns off the confetti, idle bob and impact flares. Ball and flipper motion remain necessary to play.

## Run locally

Open `index.html` or serve this folder with `python -m http.server 8080 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8080/). No package installation, account, online service or tracking required.

Run `node --test pinball.test.mjs` with Node 22 or newer.

## Under the glass

`pinball.js` advances a single ball at 240 steps per second. It resolves the curved wall, circular bumpers, slings and rotating flippers. The surface velocity at the contact point changes the collision impulse. A short contact cooldown prevents one overlap from paying repeatedly. The three launch vectors repeat by design. Gravity, damping and flipper timing determine each rally.

`cabinet.js` keeps the table art and moving parts on the same coordinate system as the solver. `play.js` handles input, the scoreboard, pause and short synthesized sounds. The film replays a deterministic flipper strategy through the same solver. Its score comes from the real collisions.

This is one arcade table with intentionally springy bumpers. There is no online ranking or persistent score.

## Production credits

OpenAI Codex designed, wrote and tested this game and made the video composition for Ayush Ojha. OpenAI ImageGen produced the frog wordmark, tabletop background and pinball sprites. The lettering uses Alfa Slab One under the [SIL Open Font License](assets/OFL-alfa-slab-one.txt). Original oscillator effects run in Web Audio. The separate short was made with [Motion Studio](https://github.com/sarupurisailalith/motion-studio), its synthesized effects and FFmpeg. Neither includes music. Existing Winter Labs tooling handles tests, packaging, hosting and video rendering.
