---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/components/Match/MatchView.tsx","src/routes/Menu.tsx"]
---

# Surface brief: muw game client (all routes)

Scope: menu, lobby, draft, match (online / hotseat / AI), game over. Mode: Operate.
Task: start a match fast, read state every turn, act by touch or keyboard. Online is unavailable while the API host moves; say so, offer AI and hotseat.
Decision: the user reviewed the Field Dossier build and pinned the world: "muw needs to keep retro arcade design." A user-pinned direction beats the roll (re-roll 1 of seed 51cc8d6c was run and overridden by the pin). Field Dossier is retired.

## Direction contract

THESIS: The game is an arcade cabinet: every screen is the attract mode, character select, or a fight on the CRT; refuses both the flat web-app dashboard and a lazy pixel-font reskin.
OWN-WORLD: CRT black screen with faint scanlines; chunky 2px black-edged bevelled panels; Press Start 2P for short labels, VT323 for reading; muwGold #f2c14e with #b3001b drop shadow; P1 blue / P2 red; neon heal green and control violet; sprites pixel-crisp.
STORY: PRESS START, pick 3 fighters on the select grid, READY? FIGHT!, score-style hits and K.O., then YOU WIN or GAME OVER.
FIRST VIEWPORT: Menu: gold MARVEL logo with red shadow, blinking PRESS START, arcade mode list (1 PLAYER VS CPU first), roster sprite row. Match: neon-grid arena centre, CPU/P2 bar above, P1 bar and button deck below.
FORM: Retro arcade cabinet (user-pinned), overriding roll 51cc8d6c reroll 1.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
