# Temperance: The Heat Reserve — browser proof / Unreal handoff

Status: **isolated source-review candidate**. The original design was approved October 8; the owner requested the browser proof December 26, 2026. No Unreal project, third-party asset import, networked mode, commercial readiness, or production engine parity is implied. Owner approved the prototype-specific evaluation permission; review this exact source before acceptance/publication.

## Run the rehearsal

In the existing Paragon-Reborn repository, run `python3 -m http.server 8000 --bind 127.0.0.1` and open `http://127.0.0.1:8000/play/`. GitHub Pages will serve the same relative entry on approval. From the hub choose **Play the browser proof**. Use touch, mouse, or Tab/Enter. All text can be read before advancing. The existing 18px/22px relative reading preference is shared with the hub and grant page. No sign-in or media is required; no audio is used. No input leaves the tab; only the existing reading preference is saved on this browser. The game trace is transient, newest 100 actions, and clears on reload/reset. No persistent game save/export or remote data integration is implemented.

1. Select baseline or one Coins / Reserved Capacity card (equally available, no charge).
2. Move one adjacent station at a time, from supply station to pressure regulator.
3. Use Heat pulse. It lowers pressure by 120 (baseline) or 150 (equipped). Each success costs 20 energy and starts five simulated seconds of cooldown. Advance by 1 or 5 simulated seconds explicitly. Rejected actions leave state unchanged. The loadout locks at first success. Health stays fixed at 1000; opposing attacks are not modeled in this controlled arena.
4. Stabilize pressure to 0. Baseline takes five successes (0 energy remains); equipped takes four (20 energy remains). No energy regeneration, negative pressure, stacking or repeated success after empty target.
5. Read the authored decision, then choose to retain heat for sheltered residents or release reserves to emergency crews. The cost is stated before committing. The chosen objective is exposed and can be completed once; the branches have different endings. Neither branch changes combat stats, score or reward. No moral ranking.
6. Start a new rehearsal and compare the other path.

## Boundaries and versioning

- `docs/rules/fixtures/first-slice-v1.json` remains byte-for-byte independent and normative for v1. V2 is an original-label adaptation for this rehearsal; its source is `play/scenario-v2.json` with rulesVersion=2, contentVersion=1, seed=1701. The existing v1 IDs are not runtime roster IDs. The numeric fixture trace is preserved, not rebalanced.
- `play/rules.js` pure state reducer: validate static data, update combat state, select a single authored encounter using explicit eligibility, consume offered choice, complete objective. Rejected actions return the same state. Scenario selection has one candidate so no RNG or multi-encounter deck is needed; seed recorded for future extension, not used to infer personality. Safe fallback if eligibility fails. `play/app.js` adapts native buttons/radio controls, textual meters, live feedback, focus and trace. It fetches only local JSON. No hidden tick or asynchronous action mutation after setup.
- Combat and story records are separate. Scene selection is triggered by stabilized regulator without modifying combat through later narrative actions. Choice event ID is committed once, objective must match offered state, duplicate completion rejected. Tests cover snapshot/reducer replay; no persistent save/resume user feature yet.
- Existing four-player Veiled Dominion, PIXIE, DUET, historical tarot archive and production asset contracts are unmodified. No new backend or package dependency, no new service or hosted preview.
- The [prototype-specific evaluation permission](../LICENSE) covers the new original code in PR #21 only. Local noncommercial evaluation/testing and sharing findings are allowed; commercial rights are reserved, and public redistribution/fork publication is not granted by this permission. Existing CC BY 4.0 documentation/site terms and any independent permissions remain unchanged. This is not a general code license or legal clearance.

## Replay trace to compare in a future Unreal build

The supplied v1 expected trace is independently validated by `python3 scripts/validate_rules.py`. In the browser, select Reserved Capacity, move to Pressure regulator, then cast at simulated seconds 0, 1, 5, 6. Time advances only through explicit waits. Observe these results:

| simulated time | accepted | regulator pressure | energy | cooldown |
| --- | --- | --- | --- | --- |
| 0 | yes | 350 | 80 | 5 |
| 1 | no | 350 | 80 | 4 |
| 5 | yes | 200 | 60 | 5 |
| 6 | no | 200 | 60 | 4 |

Continue at 10 and 15 seconds to stabilize. Expected pressure 0, energy 20, health 1000. Choose each branch from a clean run; compare objectives, endings, and unchanged combat snapshot. Record commit, exact engine version, data versions, seed, ordered actions, expected/observed state, first divergent step and reproduction instructions. The local browser simulation is not authoritative networking, physics, collisions or 3D animation.

## UE handoff (future, not wired)

| Existing evidence | Future UE task |
| --- | --- |
| Temp hero ID hero_01 and original heat-steward brief | Third Person template stock mannequin / original placeholder; author silhouette and generic locomotion first, do not import Epic Paragon character assets |
| Three adjacent named positions and regulator target | Graybox small test arena; walkable stations, collision, focus indicator, readable status. Verify movement/range policy |
| Base cost, cooldown, optional +30 | Map JSON values to reviewed data assets, GAS attributes/effect/ability, store effect/cooldown/resource in authoritative component. Reject invalid casts without mutation. Run equivalent trace |
| Authored choices and objective IDs | Separate story state/controller; native text choice screen and explicit cost; same documented outcomes, no automatic competitive effect |
| Native browser controls and fixed reading mode | Design keyboard/controller/touch, remapping and text scaling; test with actual users and devices. No audio or color required for the essential state |
| Pure deterministic tests | Equivalent Unreal automation smoke trace, repeatable local setup and captured footage. Do not call cross-engine parity until observed |

Epic references: [Third Person template](https://dev.epicgames.com/documentation/en-us/unreal-engine/third-person-template-in-unreal-engine), [Gameplay Ability System](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-ability-system-for-unreal-engine). UE workstation, rigged character integration, toolchain, project packaging and physical acceptance remain open. Rights review precedes any optional Paragon asset acquisition or public production release. No final hero name, art, trademark clearance, endorsement, commercial result or license claim.

## Temperance concept portrait — editorial reference only

Owner requested the original AI-assisted concept portrait for the upper right of the existing playable page. Its visual brief interprets the documented civic heat steward: winter settlement, thermal infrastructure, practical coat and regulator instrumentation. No Epic character imagery, assets, names, or likeness references were used in this illustration. It is a provisional visual-design reference, not final game canon, a rigged asset, or an authorization to import any third-party material.

- Source: original portrait generated with AI assistance for the owner's requested review on December 26, 2026; original 1122 × 1402 PNG retained in the owner's workspace. SHA-256: `1b3a16e5c19a33a880a898b382d536edab2eb3681661c7acae2dd2a2711adae4`.
- Website derivative: [assets/temperance-concept.webp](../assets/temperance-concept.webp), 840 × 1050 WebP, 88,978 bytes, resized without cropping or overlay. SHA-256: `13cd92395f60a90eaac95bb5cf4ec58cda4d4ff638e5712c0ff9d0c015e2a22f`.
- Intended use: still portrait in the existing browser-proof hero, beside the left title/lede; stacked on narrow viewports and in enlarged reading mode. Descriptive alt text and explicit AI-assisted/provisional caption. No gameplay, rule data, existing licensing, canonical routes, or 3D production claims changed by this addition.
- Rights/production disposition: existing repository terms and source-code evaluation permission remain unchanged. This concept is not a released character model or clearance of marks, likenesses, merchandising, or other production uses. Separate human rights and asset-review gates remain.

## Validation and acceptance

Run `python3 scripts/validate_repo.py`, `python3 scripts/validate_rules.py`, `node --test tests/browser-proof.test.cjs`. The latter contains 14 tests of v2 validation, original fixture-equivalent replay, bounded state, movement, costs, cooldown, modifier, rejection, both successful paths, invalid/duplicate choices, fallback and snapshot/replay with separate combat state.

Review in browser at narrow and wide sizes, larger text, keyboard focus and rejection feedback, stabilization/choice/ending, repeat path and source links. Native iPad Safari/VoiceOver, screen magnification, human comprehension, Unreal execution, networking and market outcomes are separate pending gates. The new hero-card story text and placeholder graphic forms are new original material, AI-assisted in the approved prototype scope, not recovered canon or third-party material. Human owner approval of creative expression is required before publication.
