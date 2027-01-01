---
name: design-principles
description: Shared taste and trade-off rules for this game. Use before any product, UI, art, history, text or game logic decision, and when writing or reviewing a feature.
---

# Design principles

Use these rules to decide without asking John. Ask only when they don't settle the question. An approved spec wins over this page.

## 1. Retro soul, modern frictionless UX
- Preserve the strategic depth, hex/grid tactics and 16-bit pixel/portrait charm of 90s Koei classics.
- Eliminate menu bloat and repetitive clicks.
- The look is full 16-bit: pixel map, castles and portraits, with blue and gold menu frames. It replaces today's look through its own approved specs, so don't add parts of it to other work.
- Battles stay simple for now, played in rounds. A hex board comes after the other core features. Don't build or prepare for it until John asks.

## 2. Touch-first, desktop-native
- Design every screen for phones and tablets first, with tap targets of at least 44 px.
- Then expand it for desktop with keyboard shortcuts and hover tooltips.
- Never shrink a dense desktop table onto a phone.

## 3. Historical authenticity over fantasy tropes
- Ground officer stats, alliances, city geography and events in the *Records of the Three Kingdoms* and the novel.
- Avoid modern anime or arcade exaggerations.

## 4. Localization parity from day one
- English and Traditional Chinese (`zh-Hant`) are equal. Neither is added later.
- Layouts must fit short Chinese text and longer English text, with no overflow or awkward wrapping.

## 5. Deterministic game state
- Keep turn calculations, combat math and AI diplomacy strictly separate from the UI.
- The same state, seed and player actions must always give the same result, so every turn can be replayed, tested and debugged.
