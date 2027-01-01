---
name: project-goals
description: Measurable success criteria for this game. Use to scope a milestone or feature, and as the acceptance checklist when testing or reviewing a pull request before merging.
---

# Project goals

**PM and Architect:** use these to scope milestones. Say which goal the work moves forward.

**QA and Reviewer:** before merging, check every goal the change touches. Goals 1, 2, 4 and 5 must hold for what changed. If one was already missed on `main`, the change must not make it worse. Goal 3 is reached feature by feature, so a change only has to keep the working parts working.

## 1. Responsive cross-device play
- No horizontal scrolling and no clipped modals at 375 px (phone, portrait), 768 px (tablet) and 1440 px (desktop).
- Check: `node tests/run.js screens`. A new panel or dialog must be opened there too.

## 2. Snappy turn and load performance
- The first playable map loads in under 2.5 seconds on a throttled mobile connection.
- All AI faction turns together take under 1.5 seconds in a full-map scenario.

## 3. Complete core strategy loop
A player can:
- start a scenario
- manage city stats (farming, commerce, order)
- recruit and assign officers
- carry out diplomacy
- fight a battle to victory or defeat. For now it is played in rounds. Commanding several units on a hex board comes after the other core features

## 4. Zero hardcoded strings
- All UI text, officer bios and event dialogues load from the locale files, `en` and `zh-Hant`.
- No missing keys, and no Simplified Chinese characters in `zh-Hant`.

## 5. Verified historical baseline
- Every playable scenario's starting map, rulers and top officers are checked against the History Researcher's canonical dataset.
