---
name: muw · marvel ultimate war
description: A turn-based 5x5 tactics port played on an arcade cabinet's CRT, from attract mode to K.O.
colors:
  screen: "#07080d"
  panel: "#111522"
  panel-2: "#1a2033"
  panel-line: "#2c3550"
  panel-hi: "#3a4566"
  tile: "#0d1120"
  fg: "#f2efe6"
  fg-2: "#aab1c4"
  fg-3: "#7a8399"
  gold: "#f2c14e"
  gold-deep: "#9a6d10"
  red: "#b3001b"
  friend: "#3d8bff"
  foe: "#ff4057"
  heal: "#3ddc84"
  cc: "#b07cff"
  amber: "#ffa62b"
  damage: "#ff5a5a"
  kind-hero: "#38d6e8"
  kind-villain: "#e85ac8"
  kind-antihero: "#a6e04a"
typography:
  display:
    fontFamily: "'Press Start 2P', monospace"
    fontSize: "clamp(1.5rem, 7cqw, 3.5rem)"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "0"
  headline:
    fontFamily: "'Press Start 2P', monospace"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0"
  title:
    fontFamily: "'Press Start 2P', monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0"
  label:
    fontFamily: "'Press Start 2P', monospace"
    fontSize: "0.5rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "0.02em"
  body:
    fontFamily: "VT323, monospace"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "0.02em"
    fontFeature: "tnum"
  field:
    fontFamily: "VT323, monospace"
    fontSize: "1.5rem"
    fontWeight: 400
    lineHeight: 1.1
rounded:
  none: "0px"
spacing:
  edge: "2px"
  lip: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  target: "44px"
components:
  button:
    backgroundColor: "{colors.panel-2}"
    textColor: "{colors.fg}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-primary:
    backgroundColor: "{colors.gold}"
    textColor: "{colors.screen}"
    typography: "{typography.title}"
    rounded: "{rounded.none}"
    padding: "0 16px"
    height: "44px"
  button-danger:
    backgroundColor: "{colors.red}"
    textColor: "{colors.fg}"
    rounded: "{rounded.none}"
    height: "44px"
  button-ghost:
    textColor: "{colors.fg}"
    rounded: "{rounded.none}"
    height: "44px"
  button-sm:
    typography: "{typography.label}"
    padding: "0 12px"
    height: "36px"
  field:
    backgroundColor: "{colors.screen}"
    textColor: "{colors.fg}"
    typography: "{typography.field}"
    rounded: "{rounded.none}"
    height: "44px"
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.fg}"
    rounded: "{rounded.none}"
  chit-friend:
    backgroundColor: "{colors.friend}"
    textColor: "{colors.fg}"
  chit-foe:
    backgroundColor: "{colors.foe}"
    textColor: "{colors.fg}"
  kind-tag:
    textColor: "{colors.screen}"
    typography: "{typography.label}"
    padding: "4px 6px"
---

# Design System: muw · marvel ultimate war

## Overview

**Creative North Star: "The Cabinet"**

Every screen is the arcade cabinet's CRT: the menu is attract mode, the draft is character select, the match is the fight. A black tube with a faint blue phosphor bloom, chunky 2px black-edged bevelled panels, a gold marquee voice with a hard red drop, and pixel-crisp chibi sprites as the content. Density is high and game-like; nothing floats, everything sits in a framed panel, well, or tile.

The world refuses both the flat web-app dashboard and a lazy pixel-font reskin. Pixel type is rationed to short labels; anything read runs in a CRT terminal face. Side identity (blue for the viewer, red for the opponent) is the strongest colour signal and nothing else may borrow it.

Motion is cabinet motion: stepped blinks, hard pops, push-button presses, units that slide and retarget, and one READY? / FIGHT! per match. All of it uses three Emil Kowalski curves and collapses to fades under reduced motion.

**Key Characteristics:**
- CRT screen: scanline + vignette overlay above everything, input-transparent.
- Two faces with strict jobs: Press Start 2P labels, VT323 reading.
- Gold-with-red-drop marquee voice for titles, K.O. and FIGHT!.
- Viewer is always blue, opponent always red.
- Square corners, 2px black edges, bevels and a 4px black lip.
- Pixelated sprites at every size.

## Colors

A black-tube palette: dark navy panels, warm off-white text, one gold voice, and a fixed set of semantic neons that each own exactly one meaning.

### Primary
- **Marquee Gold** (gold): the voice. Titles, primary push buttons, the lit panel frame, focus rings, selection, the active unit's ring, target cells, the queued-intent glow, the caret.
- **Marquee Red Drop** (red): the hard drop under gold text and the outer ring of the lit panel; also the danger button. Never body text.
- **Gold Deep** (gold-deep): darker gold for pressed/secondary gold surfaces.

### Secondary
- **P1 Blue** (friend): the viewer's side. Chit bands and rings, HP fill, "1P" labels, turn badge.
- **P2 Red** (foe): the opponent's side. Chit bands and rings, HP fill, "CPU"/"2P" labels, OFFLINE / TAKEN stamps.

### Tertiary
- **Heal Green** (heal), **Control Violet** (cc), **Damage Red** (damage): ability kind ink in lists, deck buttons and the battle log.
- **Low-HP Amber** (amber): replaces the side colour in any HP bar at low health.
- **Type Cyan / Magenta / Lime** (kind-hero, kind-villain, kind-antihero): champion type tags only, black text on the colour, 2px black ring.

### Neutral
- **Tube Black** (screen): page background and field wells.
- **Panel Navy** (panel), **Panel Raised** (panel-2), **Tile** (tile): panel faces, button faces, arena cells.
- **Panel Line** (panel-line), **Panel Bevel** (panel-hi): dotted rules, well rings, bevel highlights, scrollbar thumb.
- **Phosphor White / Dim / Faint** (fg, fg-2, fg-3): primary text, secondary text, captions and placeholders.

### Named Rules
**The Viewer Is Blue Rule.** In online and AI matches the viewer's team is blue and the opponent red. Hotseat is the exception: both players share one screen, so colour follows the seat (P1 always blue, P2 always red, via `fixedSides`) on the board, strips, turn pill, handoff banner, files and the pass screen, while the board still flips so the player in control sits at the bottom.

**The Sides Own Blue And Red Rule.** Blue and red mean side and nothing else. That is why type tags are cyan, magenta and lime; any new category colour must avoid both hues.

**The One Meaning Per Neon Rule.** Green heals, violet controls, damage red harms, amber warns low HP. Do not reuse a neon decoratively.

## Typography

**Display / Label Font:** Press Start 2P (with monospace)
**Body Font:** VT323 (with monospace)

**Character:** A blocky arcade label face over a tall, narrow CRT terminal face. Body text is tabular throughout so HP, AP and mana columns hold still.

### Hierarchy
- **Display** (400, clamp(1.5rem, 7cqw, 3.5rem), 1.3): READY? / FIGHT! and the verdict; the menu wordmark runs larger (clamp(2.5rem, 7.4vw, 5rem), 1.05). Usually marquee gold.
- **Headline** (400, 14 to 24px, 1.4): route titles ("1P VS CPU"), menu mode names, champion names in the detail panel.
- **Title** (400, 10 to 12px, 1.3): push-button labels, section titles in panels.
- **Label** (400, 8px, 0.02em, uppercase): type tags, stat labels (HP, AP, MANA), status chips. kbd hints are 7px.
- **Body** (400, 20px, 1.1, tnum): every sentence a player reads: descriptions, ability lines, log, prompts, names on chits and cards. Reading sizes run 16 to 24px.

### Named Rules
**The Short Label Rule.** Press Start 2P is for short uppercase labels and numbers only, never a sentence. If it wraps past two lines, it belongs in VT323.

**The Pixel Grid Rule.** Press Start 2P sizes stay small and stepped (7, 8, 10, 12, 14, 16, 18, 24px at fixed breakpoints; fluid clamps only for display words). The face is drawn on 8px: prefer 8 / 16 / 24px for new labels.

**The Marquee Voice Rule.** Gold text with a hard red drop (0.12em large, 2px small, plus a soft gold glow on large) is reserved for titles, K.O., FIGHT! and the logo.

## Layout

Full-viewport app shell at 100dvh with safe-area padding on all sides; the page itself never scrolls during a match. Desktop match: turn order and battle log rail left, arena centre with the opponent's roster bar above and the viewer's below, champion detail and leader power panel right, a full-width button deck at the bottom. Draft: select grid of sprite cards with a sticky detail panel and a bottom squad tray. Menu: logo and roster sprite row left, stacked mode panels right (1 PLAYER VS CPU first, lit).

Mobile (390px): arena first with roster bars above and below, deck of ability and action buttons in a bezel tray at the bottom, secondary info in bottom sheets. Every tap target is at least 44px (small buttons 36px only in dense desktop chrome). Nothing is hover-only; keyboard hints hide on coarse pointers and under 1024px. Nothing truncates at 390px; names wrap.

Spacing is chunky and even: 2px edges, 4px lips, 8 / 12 / 16px gaps and padding.

## Elevation & Depth

Depth is physical, not ambient: bevels (light top-left inset, dark bottom-right inset), a 2px black outline, and a hard 4px black lip under raised objects. Wells invert it with an inset ring. Glows are reserved for gold state (active unit, queued intent, targets) and the arena's faint blue bloom.

### Shadow Vocabulary
- **Panel bevel** (`inset 2px 2px 0 #3a4566, inset -2px -2px 0 #05070d, 0 4px 0 #000`): standard cabinet panel.
- **Lit panel ring** (`inset 0 0 0 2px #000, 0 0 0 2px #000, 0 0 0 4px #b3001b, 0 0 0 6px #000` with a 2px gold border): the one featured panel per view (primary mode, leader power).
- **Bezel well** (`inset 0 0 0 2px #2c3550`): trays and rails that are chrome, not cards.
- **Push-button lip** (`inset 2px 2px 0 rgba(255,255,255,.16), inset -2px -2px 0 rgba(0,0,0,.35), 0 4px 0 #000`): collapses to `0 1px 0 #000` on press.
- **Gold state glow** (`0 0 14 to 16px rgba(242,193,78,.45 to .55)`): active, pressed, targeted.

### Named Rules
**The Lip Is Travel Rule.** The black bottom lip exists so the press can consume it: buttons translate down 3px (2px for direction buttons) as the lip shrinks. A lip on something that cannot be pressed or is not a raised panel is wrong.

**The One Lit Panel Rule.** At most one gold-framed, red-ringed panel per view.

**The CRT Overlay Rule.** Scanlines (1px dark every 3px) and vignette sit above all content with no pointer events, and are removed under prefers-reduced-transparency and prefers-contrast: more.

## Shapes

Square everything: zero radius on panels, buttons, fields, chits, tags and wells. Borders are 2px (1px only inside tiny HP bars and grid cells). Rules are 2px dotted. Icons are drawn SVG on a 24-unit grid, 2.5px square-capped stroke, currentColor. Sprites render with image-rendering: pixelated and are never dragged or selected.

## Components

### Buttons
Arcade push buttons: chunky, square, pressed rather than hovered.
- **Shape:** square, 2px black edge, 44px min height, bevel plus 4px lip.
- **Primary:** gold face, near-black label (END TURN, START MATCH, the menu arrow).
- **Default / Danger / Ghost:** raised navy face; red face for destructive; ghost is a transparent face with a panel-line inset ring and no lip.
- **States:** press translates 3px down (100ms, ease-out) and shrinks the lip; hover is a brightness lift on fine pointers only; disabled is 35% opacity; a queued intent (Move, Attack, aimed ability) stays lit: gold edge and text, dark gold face, gold glow, sunk 2px.
- **Focus:** 2px gold outline, 2px offset.

### Chips
- **Type tag:** 8px pixel label, black text on cyan / magenta / lime, 2px black ring; short form shows H / V / A.
- **Pixel stamp:** 2px currentColor border, pixel face, black-glass fill, hard 2px shadow (OFFLINE, TAKEN, K.O.); default colour is foe red.

### Cards / Containers
- **Corner Style:** square.
- **Background:** panel navy; the lit variant uses a dark warm face with gold border and red ring.
- **Border:** 2px black, bevel insets; bezel wells for trays.
- **Internal Padding:** 12 to 16px.

### Inputs / Fields
- **Style:** 44px, tube-black well, 2px panel-line border, VT323 at 24px, gold caret.
- **Focus:** border turns gold, no outline.

### Arena and Unit Chits (signature)
5x5 grid of tile cells (alternating tile shades, 1px inner line). A unit is a square chit: side-coloured top band (type tag, AP), sprite centre, segmented 10-step HP bar in the side colour (amber when low). The active unit gets a gold ring and glow and lifts 4%. Target cells show a gold inset square that fades in over 140ms. Units travel by an interruptible CSS transform transition (220ms, ease-in-out), so a second move mid-slide retargets.

### Match Feedback (signature)
- **Hit:** chit shake (240ms), colour wash fading over 380ms, and a score-style floating number (pixel face, 4-way black outline, rises and fades over 820ms).
- **K.O.:** a gold marquee "K.O." pops in (260ms scale overshoot) over a ghost chit drawn one last time.
- **READY? / FIGHT!:** once at match start, 700ms each; READY? in white with black drop, FIGHT! in marquee gold.
- **Side handoff:** a banner strip in the incoming side's colour (blue when control comes to you, red when it leaves), black edge and lip, slides through in 900ms whenever control changes sides. Banners never block input.
- **Attract blink:** PRESS START and CONTINUE? blink in hard steps (1.1s, steps(1)).
- **Direction picker:** square gold push buttons around the active unit, black cancel button.

### Turn Order
A ruled vertical line of 32px square stops in side colour; the current stop scales 1.12 with a gold ring.

### Sheets
Bottom sheets (max 88dvh) slide up on the drawer curve and dismiss by dragging the handle (a flick is enough); 60% black scrim; content scrolls with contained overscroll.

### Motion Tokens
--ease-out cubic-bezier(0.23, 1, 0.32, 1) for presses, pops, floaters; --ease-in-out cubic-bezier(0.77, 0, 0.175, 1) for unit travel; --ease-drawer cubic-bezier(0.32, 0.72, 0, 1) for sheets. Under prefers-reduced-motion: no travel, shake, blink, lift or pops; floaters, banners, READY?/FIGHT!, targets and the direction picker keep fades only.

## Do's and Don'ts

### Do:
- **Do** set every sentence in VT323 and keep Press Start 2P to short uppercase labels and numbers.
- **Do** colour the viewer's side blue and the opponent red online and vs CPU; in hotseat colour by seat (P1 blue, P2 red).
- **Do** give every raised object a 2px black edge, square corners and a bevel; give pressable ones the 4px lip and a translateY press.
- **Do** keep sprites pixelated at every size.
- **Do** keep all targets at 44px or more on touch, all state reachable without hover, and names wrapping rather than truncating at 390px.
- **Do** use only the three motion curves, and make every animation degrade to a fade under reduced motion.
- **Do** remove the CRT overlay under reduced transparency and increased contrast.

### Don't:
- **Don't** use blue or red for anything but sides (type tags, categories, decoration).
- **Don't** set paragraphs, descriptions or log lines in Press Start 2P.
- **Don't** round corners or use soft ambient drop shadows; depth is bevel, edge and lip.
- **Don't** light more than one gold-and-red panel per view or use the marquee voice for body text.
- **Don't** smooth or scale sprites with interpolation.
- **Don't** block input with banners, pops or READY? / FIGHT!, or replay the intro mid-match.
- **Don't** use Marvel logos or official branding; the gold MARVEL wordmark is pixel type, not a logo asset.

## Fonts

Press Start 2P and VT323 are self-hosted through `@fontsource/press-start-2p` and `@fontsource/vt323` (latin subset, imported in `src/main.tsx`), so offline AI and hotseat play keep the pixel faces.
