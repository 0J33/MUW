---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/components/Match/MatchView.tsx","src/routes/Menu.tsx"]
---

# Surface brief: muw game client (all routes)

Scope: menu, lobby, draft, match (online / hotseat / AI), game over. Mode: Operate.
Task: start a match fast, read state every turn, act by touch or keyboard. Online is unavailable while the API host moves; say so, offer AI and hotseat.
Decision: unattended run; serve-question page timed out with no answer, assigned direction taken.

## Direction contract

THESIS: Each match is an operation run from a field dossier on a dark desk; refuses the dark-neon esports panel layout.
OWN-WORLD: Charcoal desk ground; manila folder stock, stencil headings, typewritten data, rubber-stamp red for state, cobalt/red/violet file tabs for Hero/Villain/Anti-Hero, gridded map paper for the board.
STORY: Player sees whose turn, what each action costs, what just happened; picks three files, fights, gets a stamped verdict.
FIRST VIEWPORT: Menu: folder cover with stencilled title left, mode index tabs right (Versus Computer primary). Match: map board centre, opponent strip above fold line, your files and tab tray below.
FORM: Field Dossier, #4 of 7, seed 51cc8d6c.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
