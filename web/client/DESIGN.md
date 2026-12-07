---
name: Marvel Ultimate War (muw client)
description: Turn-based tactics on a 5x5 map, run as an operation from a field dossier on a dark desk.
colors:
  desk: "#0e1113"
  desk-2: "#171b1e"
  desk-3: "#20262a"
  desk-line: "#2b3236"
  manila: "#d4a955"
  manila-deep: "#b48a3c"
  manila-ink: "#3a2a10"
  paper: "#e9e4d6"
  paper-2: "#ddd6c4"
  paper-line: "#c4bba5"
  ink: "#1c1d20"
  ink-2: "#4a4840"
  ink-3: "#625e53"
  chalk: "#e8e4d8"
  chalk-2: "#a39f92"
  chalk-3: "#7d796e"
  map: "#d7dbc9"
  map-line: "#a9b19c"
  map-strong: "#7e8a73"
  friend: "#2b59c3"
  friend-soft: "#c9d5f0"
  foe: "#c0342b"
  foe-soft: "#f1cfc9"
  heal: "#2c7a4b"
  cc: "#6a44ae"
  gold: "#e0ac2e"
  kind-hero: "#1f6f78"
  kind-villain: "#6b2a5c"
  kind-antihero: "#8a5a12"
typography:
  display:
    fontFamily: "'Big Shoulders Stencil Display', Impact, sans-serif"
    fontSize: "clamp(3.2rem, min(9.5vw, 11vh), 6.5rem)"
    fontWeight: 800
    lineHeight: 0.86
    letterSpacing: "0.01em"
  headline:
    fontFamily: "'Big Shoulders Stencil Display', Impact, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "0.01em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "'Courier Prime', 'Courier New', monospace"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.375
  ui:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 650
    letterSpacing: "0.08em"
    fontVariation: "'wdth' 75"
  numeral:
    fontFamily: "'Big Shoulders Stencil Display', Impact, sans-serif"
    fontWeight: 800
    lineHeight: 1
    fontFeature: "'tnum'"
rounded:
  map: "2px"
  paper: "3px"
  control: "4px"
  plate: "6px"
  sheet: "10px"
spacing:
  tap: "44px"
  tap-sm: "36px"
  gap: "12px"
  pad: "16px"
components:
  button-primary:
    backgroundColor: "{colors.manila}"
    textColor: "{colors.manila-ink}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 16px"
    typography: "{typography.label}"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 16px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.chalk}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 16px"
  button-paper:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 16px"
  button-danger:
    backgroundColor: "{colors.foe}"
    textColor: "#ffffff"
    rounded: "{rounded.control}"
    height: "44px"
    padding: "0 16px"
  button-armed:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
  field:
    backgroundColor: "transparent"
    textColor: "{colors.manila-ink}"
    typography: "{typography.body}"
    height: "44px"
    padding: "8px 4px"
  surface-manila:
    backgroundColor: "{colors.manila}"
    textColor: "{colors.manila-ink}"
    rounded: "{rounded.control}"
  surface-paper:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.paper}"
  surface-plate:
    backgroundColor: "{colors.desk-2}"
    textColor: "{colors.chalk}"
    rounded: "{rounded.plate}"
  kind-tab:
    textColor: "#ffffff"
    typography: "{typography.label}"
    rounded: "{rounded.map}"
    padding: "3px 6px"
  sheet:
    backgroundColor: "{colors.desk-2}"
    rounded: "{rounded.sheet}"
---

# Design System: Marvel Ultimate War (muw client)

## Overview

**Creative North Star: "The Field Dossier"**

Every match is an operation run from a file on a dark desk. The desk is the ground (charcoal blotter with one pool of lamp light); documents sit on it: manila folder stock for the things you act on, typed paper for the things you read, a gridded map sheet for the board, and rubber-stamp ink for state. Chrome that is not a document (top bar, action tray, sheets) is a plain raised plate on the desk.

Density is operational: the match screen shows board, both squads, turn order, log and the active file at once on desktop, and folds the side columns into a bottom sheet on narrow screens. Sprites are the only raster content and stay pixel-crisp. The thesis rejects the dark-neon esports panel: no glow, no gradients on controls, no neon accents.

**Key Characteristics:**
- Three materials over one ground: manila, paper, map sheet on the desk; plates for non-document chrome.
- Stencil for names and verdicts, typewriter for data and prose, condensed Archivo for UI labels and buttons.
- Sides own blue and red; red is also the stamp ink and always means harm or a hostile.
- Paper is lifted by soft contact shadows; nothing glows.
- Motion is short, interruptible, and tied to game events.

## Colors

A warm document palette on a cold dark desk, with map-convention force colours as the only saturated hues.

### Primary
- **Folder Manila** (manila): primary action fill, the menu cover, the leader-power file, the "Your turn" tag, the active-chit ring and every focus outline. Manila Ink (manila-ink) is the text that sits on it; Manila Deep is its pressed/shaded edge.

### Secondary
- **Blue Force** (friend): your side. Chit border and band, "You" labels, blue stamps. Friend Soft is its tint.
- **Red Force / Stamp Ink** (foe): the other side, and the stamp colour. Also the target dashes on the map, armed attack buttons, low-health bars, damage ink, the focused field underline, offline status. Foe Soft is its tint.

### Tertiary
- **Field Green** (heal): healing ink and "server up".
- **Control Violet** (cc): crowd-control ability ink.
- **Leader Gold** (gold): leader star.
- **Kind tabs**: Hero teal (kind-hero), Villain plum (kind-villain), Anti-Hero ochre (kind-antihero). Small white-text file tabs on chits, cards and draft files. Defined in `KIND_TAB` (src/components/dossier/copy.ts).

### Neutral
- **Desk** (desk, desk-2, desk-3, desk-line): app ground, plates and sheets, resting button fill, hairlines on the desk.
- **Typed Paper** (paper, paper-2, paper-line): document surfaces, hover tint on paper rows, dashed form rules.
- **Ink** (ink, ink-2, ink-3): text on paper and map; ink-3 is the quietest legible label on paper.
- **Chalk** (chalk, chalk-2, chalk-3): text on the desk; chalk-3 for labels and footers.
- **Map Sheet** (map, map-line, map-strong): board ground, cell lines, quarter-grid ticks.

### Named Rules
**The Map Convention Rule.** Blue is friendly, red is hostile, always relative to the viewer. No other element may use blue or red as a decorative or categorical colour.

**The Red Means Harm Rule.** Red ink appears only for hostiles, damage, targeting, danger actions, failure stamps and errors. If it is red, it hurts or it is the enemy.

**The Kind Tab Deviation Rule.** Champion type uses teal / plum / ochre, not the contract's cobalt / red / violet, because blue and red were already owned by sides. Keep type colours out of the blue and red families.

## Typography

**Display Font:** Big Shoulders Stencil Display (Impact fallback), weights 600/800/900
**Body Font:** Courier Prime (Courier New fallback), 400/700
**Label/UI Font:** Archivo variable (width 62–125, weight 400–800), system-ui fallback

**Character:** Stencilled crate lettering for names, a typewriter for anything read as data, and a narrow grotesque for controls. All numbers are tabular.

### Hierarchy
- **Display** (800, clamp(3.2rem, min(9.5vw, 11vh), 6.5rem), 0.86): menu cover title only.
- **Headline** (800, 1.7–2.6rem, 0.92, uppercase stencil): mode names, champion names on files, leader power names, verdict stamps.
- **Numeral** (stencil 800, tabular, 1): stat values (health, mana, AP), floating hit numbers.
- **Title** (Archivo 700, ~0.9375rem): champion names in the top bar and file rows, ability names.
- **Body** (Courier Prime, 0.9–1.1rem, ~1.375): descriptions, hints, log lines, ability costs; max ~34–44ch in prose blocks.
- **Label** (Archivo 650, 0.6875rem, width 75%, 0.08em, uppercase): section headings (Turn order, Operations log, Abilities), stat captions, status tags. Buttons use the same voice at 0.8125rem, width 80%, 700, 0.06em.

### Named Rules
**The Three Voices Rule.** Stencil names things, typewriter reports things, Archivo operates things. Do not set prose in stencil or buttons in typewriter.

## Layout

Full-viewport app shell: every route is `100dvh` with safe-area padding on all edges (`max(0.75rem, env(safe-area-inset-*))`), body never scrolls; inner regions scroll with `overscroll-behavior: contain`.

- **Menu:** two columns at lg (1.25fr cover / 1fr mode index, max 1180px), stacked below.
- **Match:** header bar (min 44px), then at lg a 208px left column (turn order, operations log), centre board flanked by opponent strip above and your strip below, and a 300px right column (active file, leader power). Below lg both side columns collapse into one bottom sheet opened from a header button. The action tray is a plate along the bottom: a single row at lg, a 3-up ability grid over a 4-up action row on narrow.
- **Draft:** grid with a 320px (md) / 340px (lg) file column.
- **Board:** square 5x5 map grid with A–E / 1–5 rulers; units are 20% squares placed by transform.
- Gaps run 8px on narrow, 12px at lg. Breakpoints follow Tailwind defaults (sm 640, md 768, lg 1024).

### Named Rules
**The Touch Parity Rule.** Every target is at least 44px (36px for the small button variant), nothing is hover-only (tap opens a champion's file in a sheet), and keyboard hints (`kbd`) are hidden on coarse pointers or below 1024px.

## Elevation & Depth

Hybrid: the desk is flat and tonal (desk / desk-2 / desk-3), and paper is physically lifted off it with a contact shadow plus a soft ambient. No glows, no coloured shadows. Manila also carries a 1px white top highlight inset.

### Shadow Vocabulary
- **Lift 1** (`0 1px 2px rgba(0,0,0,.45), 0 6px 16px -8px rgba(0,0,0,.6)`): typed paper sheets.
- **Lift 2** (`0 2px 4px rgba(0,0,0,.4), 0 18px 40px -14px rgba(0,0,0,.75)`): manila folders and the map sheet.
- **Chit** (`0 1px 1px rgba(0,0,0,.35), 0 4px 10px -4px rgba(0,0,0,.5)`): unit chits on the map; the active chit adds a 3px manila ring and lifts 3%.
- **Sheet** (`0 -12px 40px -10px rgba(0,0,0,.7)`): bottom sheets.

### Named Rules
**The Paper Lifts, Plates Sit Rule.** Documents get a lift shadow; plates (desk chrome) get only a 1px desk-line border.

## Shapes

Small, near-square corners that read as cut stock: map 2px, paper 3px, manila and controls 4px, plates 6px, sheets 10px on top corners only. Folder tabs are 4px top-rounded tabs on a surface's top edge. Circles are reserved for the direction picker, turn-order station dots and the menu's arrow disc. Stamps are 2.5px-bordered, rotated (default -6deg). Paper, manila and map surfaces carry a faint multiplied fractal-noise fibre texture. Rules on paper are 1px dashed paper-line, like a typed form.

## Components

### Buttons
Condensed, uppercase, tactile.
- **Shape:** 4px corners, min height 44px, 1px edge.
- **Primary (manila):** the one forward action per view (End turn, Ready).
- **Ink:** primary action on paper or manila (New match, Create room).
- **Ghost / Paper:** secondary actions on desk / on paper.
- **Danger (foe):** destructive or armed hostile actions.
- **Armed:** a queued intent (Move, Attack, aimed ability) shows paper fill, ink text and a 2px manila ring until resolved or cancelled.
- **States:** press scales to 0.97 (120ms ease-out); hover only on fine pointers (edge to chalk-3, primary lightens); disabled 38% opacity; focus is the global 2px manila outline, 2px offset.

### Inputs / Fields
- **Style:** typed onto a form line: no box, 1.5px manila-ink underline, Courier Prime 700 at 1.125rem (16px minimum on all inputs to prevent iOS zoom).
- **Focus:** underline turns foe red.

### Chit (signature)
A paper unit token on the map: 2px border and top band in the side colour, kind tab and AP in the band, sprite centred, a thin ink health bar at the base (turns red when low). Units travel by CSS transform (240ms ease-in-out), so a second move mid-slide retargets.

### Stamp (signature)
Rotated stencil text inside a bordered box, red by default (blue and ink variants). Slams in once (260ms, scale 1.35 to 1) for K.O., the hotseat handoff and the verdict. Rare by design.

### Kind Tab
Tiny white label on a teal, plum or ochre fill (2px corners) naming Hero, Villain or Anti-Hero, or its initial on chits.

### Bottom Sheet
Desk-2 panel, 10px top corners, max 88dvh, slides up from the bottom (320ms, drawer curve) over a 60% black scrim; drag the handle down to dismiss (flick > 500px/s or > 120px); Escape closes; focus returns to the opener.

### Navigation
The menu's mode index is one paper sheet with a ruled row per mode; the primary mode row is manila with an ink arrow disc. In a match, the stencil "MUW" mark returns to the menu.

### Motion grammar
Curves: `--ease-out` (0.23, 1, 0.32, 1) for entrances and feedback, `--ease-in-out` (0.77, 0, 0.175, 1) for travel, `--ease-drawer` (0.32, 0.72, 0, 1) for sheets.
- Hit: one-shot chit shake (260ms) + colour wash fade (420ms) + floating number rising (820ms, never blocks input).
- K.O.: a ghost chit with a K.O. stamp holds, then fades (500ms after 700ms).
- Turn handoff: the top-bar turn banner crossfades with a 4px blur (200ms).
- Targets: dashed red squares and direction buttons scale in (160ms).
- Reduced motion: travel, shake, lifts and scale-ins are dropped; fades are kept.

## Do's and Don'ts

### Do:
- **Do** put actionable things on manila, readable things on paper, the board on the map sheet, and chrome on desk plates.
- **Do** colour by side with friend blue and foe red, relative to the viewer.
- **Do** set data, costs and log lines in Courier Prime, and all numbers tabular.
- **Do** keep every target at 44px or more and give every hover reveal a tap equivalent.
- **Do** use the three ease tokens and keep event animations one-shot and under ~850ms.
- **Do** keep sprites `image-rendering: pixelated`.

### Don't:
- **Don't** use blue or red for champion type, categories or decoration; type uses teal, plum and ochre.
- **Don't** use red for anything that is not harm, a hostile, danger or failure.
- **Don't** add glows, neon accents, or gradient-filled controls (the esports panel the world rejects).
- **Don't** stamp routine states; stamps are for K.O., handoff and the verdict.
- **Don't** show keyboard hints on touch or narrow screens.
- **Don't** animate unit travel with keyframes or JS tweens that cannot be interrupted.
