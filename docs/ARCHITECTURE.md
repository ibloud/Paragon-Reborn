# Architecture

## Status

This document describes the proposed system boundary. Components are planned unless linked to working code and tests. The [isolated browser rehearsal](BROWSER_PROOF_HANDOFF.md) now demonstrates a single hero and scenario using separately versioned data; no shared engine integration or production UE implementation is shown.

## First-slice evidence boundary

Keep the rule calculation independent of input, animation and UI. In the proposed adapter, validate ability data before play, send a cast request to the rules layer and update the display from the accepted state. A rejected cast must leave resource and cooldown unchanged. Replay the [v1 fixture](rules/fixtures/first-slice-v1.json) before comparing any rendered result.

[Project Orion](https://github.com/tomlooman/ActionRoguelike) offers examples of input, event-driven UI, save/resume, AI and replication. Its custom actions resemble the Gameplay Ability System (GAS). Experimental main-branch features may lack multiplayer support. For actual GAS, compare how [ParagonGAS](https://github.com/realchrisparker/ParagonGAS) connects tags and animation in a UE 5.6.1 teaching sample. Neither establishes local compatibility. Review engine fit and source rights before choosing an implementation.

## Responsibilities

| Component | Owns | Does not own |
|---|---|---|
| Paragon-Reborn | Roadmap, public site, isolated first browser proof, architecture contracts, future Unreal implementation | Redistributing Epic assets |
| veiled-dominion-engine | Browser prototypes, deck/rule experiments, lightweight visualization | Production Unreal rendering or authoritative game servers |
| training | Contributor preparation and scored exercises | Production runtime code |

## Shared rules contract

Engine-independent schemas should describe heroes, cards, abilities, costs, cooldowns, and status effects. Fixtures should contain expected outcomes. Browser and Unreal implementations may differ internally, but both must satisfy the same behavioral examples.

For the new hero-card experiment, see
[Original hero cards and consequential stories](ORIGINAL_HERO_CARD_DIRECTION.md) and
[original-content rights boundary](ORIGINAL_CONTENT_RIGHTS.md).
The [historical tarot research](paragon-tarot-research.md) is provenance, not a production roster.
This direction does not alter the v1 contract or canonical four-player Veiled Dominion rules.

## Runtime boundary

The browser layer is a design and companion surface. Unreal Engine 5 is the proposed production client/runtime for high-fidelity assets, Gameplay Ability System integration, physics, and replication. Server authority must be explicit for gameplay-affecting state.

## Asset integration boundary

The next proof uses original characters/placeholders under the [October 8 decision](decisions/2026-10-08-original-tarot-direction.md). The optional [Paragon Asset Integration Contract](PARAGON_ASSET_INTEGRATION.md) is a proposal in PR #13, not merged authority or import permission.

That proposed contract describes production/compliance checks, not gameplay or constitutional rules. It requires current listing/license verification, provenance tracking, separation of third-party assets from original project IP, and release checks before distribution.

The public repository must not become a redistribution channel for Epic/Fab assets. The exact applicable listing and license control any particular asset.

## Decision rules

- Prefer a small verified behavior over an untested abstraction.
- Treat networking and persistence as trust boundaries.
- Do not claim cross-engine parity without shared fixtures and test results.
- Keep proprietary or restricted assets outside source control.
- Record consequential architecture changes as short decision documents under `docs/decisions/`.
- Any optional Paragon-derived asset path requires a separate approved decision, acquisition-specific rights review and reconciliation of the proposed integration contract before import or release.
