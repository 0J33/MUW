# Product

<!-- impeccable:product-schema 1 -->

> Written during an unattended redesign run (2026-12-07). No question tool was available, so every
> fact below is inferred from the repository (README.md, web/README.md, client source, engine CSVs)
> and the operator's brief. Items marked _(inferred)_ were not confirmed by the owner.

## Platform

web

## Users

- The owner (0J33) and friends: people who played or built the original Java Swing "Marvel Ultimate
  War" uni project (CSEN401) and now open muw.ojee.net to play it in a browser. _(inferred)_
- Casual players arriving from a shared link (OG card on ojee.net) who want a quick match on a laptop
  or a phone, alone against the computer or passing one device between two people. _(inferred)_

## Product Purpose

A browser port of a turn-based 5×5 tactical game: each side drafts three champions, marks one as
leader, and fights until one team has no champions left. Success is a match that is easy to start,
readable at every turn (whose turn, what each action costs, what just happened), and fun to finish on
desktop or phone.

## Positioning

A faithful, behaviour-preserving port of a specific student game with its own rules (action points,
cross-type +50 % damage, five cast areas, ten effects, one-shot leader powers) and its own chibi
pixel-sprite roster. It is a small personal project in the ojee.net family, not a commercial product.

## Operating Context

- Three modes: online 1v1 by room code (needs the API at muw-api.ojee.net), local hotseat with a
  "pass the device" handoff, and single-player vs a heuristic AI that paces its actions (3.5 s first,
  1.8 s after) so the player can read them.
- Played with mouse + keyboard shortcuts (M move, F attack, 1–3 abilities, L leader, E end turn,
  WASD/arrows for direction, Esc cancel) or by touch on a phone.
- The API host was unplugged on 2026-12-05 while it moves; online play is unavailable until it
  returns. Hotseat and AI run fully client-side.

## Capabilities and Constraints

- Rules live in `web/shared` and must not change. Routes: `/`, `/r/:code`, `/r/:code/play`, `/local`,
  `/ai`.
- Roster: 15 champions (Hero / Villain / Anti-Hero) from `public/assets/Champions.csv` and
  `Abilities.csv`; portraits are small pixel sprites (~95×90) with an alt pose (`<name> 2.png`), plus
  a cover sprite (`metal box 3.png`).
- Sound: original WAV sfx and theme music via `useSfx`, with a settings panel for volume and mute.
- Deploy: Cloudflare Pages builds `web/client` from `main` with `VITE_SERVER_URL`.

## Brand Commitments

- Name and title: "muw · marvel ultimate war"; OG card, favicon and app icons (gold grid) are fixed
  and must be kept.
- Credit line: based on Marvel Ultimate War by 0J33; Marvel names and likenesses belong to their
  owners. No Marvel logos or official branding.

## Evidence on Hand

- Champion sprites, cover sprite, background images and sfx in `web/client/public/assets/`.
- Champion and ability data in the CSVs. No player counts, reviews or press; none may be invented.

## Product Principles

1. The board is the game: every screen exists to get to it fast and keep it legible.
2. Never hide state: costs, cooldowns, effects, turn order and what just happened are always
   reachable, on touch as well as hover.
3. Feedback must be earned and fast: every move, hit, heal and handoff is shown, never padded.
4. Degrade honestly: when a mode is unavailable, say so plainly and offer the modes that work.

## Accessibility & Inclusion

- Must work by keyboard and by touch; respect `prefers-reduced-motion`. _(inferred, from the brief)_
