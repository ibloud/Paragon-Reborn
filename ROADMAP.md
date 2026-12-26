# Roadmap

This roadmap prioritizes evidence over breadth. Dates are intentionally omitted until maintainers assign owners and capacity.

## Phase 0 — Repository foundation

- [x] Clarify that this repository is a project hub in pre-production
- [x] Document repository boundaries
- [x] Add contribution guidance and automated repository checks
- [x] Separate licensing from Paragon asset notes
- [ ] Protect `main` and require pull-request review
- [ ] Create issue and pull-request templates
- [ ] Publish a maintained project board

## Phase 1 — Rules contract

- [x] Define versioned hero, ability, and card schemas
- [x] Specify deterministic rule examples
- [x] Add schema validation and behavioral tests
- [x] Identify the canonical implementation for each shared rule

Exit criterion: the same example data produces documented outcomes in a headless test suite.

**Current evidence:** `docs/rules/` contains the v1 contract, a deterministic first-slice fixture, and a dependency-free validator.

## Phase 1b — Isolated browser rehearsal

- [x] One original hero placeholder, adjacent-station movement, energy/cooldown and optional modifier.
- [x] One authored decision with distinct next objectives and endings; combat and narrative separated.
- [x] Deterministic replay and unchanged v1 fixture; [handoff and tests](docs/BROWSER_PROOF_HANDOFF.md).
- [x] Maintainer approved prototype-specific noncommercial code evaluation permission, retaining commercial rights.
- [ ] Native iPad/VoiceOver acceptance and observed learner comprehension.

This browser review candidate is not Phase 2 Unreal completion or networking proof.

## Phase 2 — Vertical slice

- [ ] One playable original hero with generic/original assets
- [ ] One ability with cooldown and resource cost
- [ ] One small arena and target dummy
- [ ] One card modifier loaded from shared data
- [ ] Repeatable local setup
- [ ] Automated smoke test and recorded demo

Use the [v1 scenario](docs/rules/fixtures/first-slice-v1.json) as the demo script. Cast at 0, 1, 5 and 6 seconds. Only 0 and 5 should succeed. Each spends 20 resource and deals 120 + 30 card damage. Expect 60 resource and 200 target health at the end. Record commit, engine version, seed, expected and observed state per step, failures and reproduction steps. Require executable checks, repeatable local playback and human accessibility review. A fixture pass alone leaves these gates open.

Exit criterion: a new contributor can run and verify the slice from written instructions.

## Phase 3 — Network validation

Repeat the Phase 2 trace on two clients and compare each client with the server after reconciliation. Record divergent steps and latency alongside the original seed.

- [ ] Server-authoritative ability execution
- [ ] Two-client replication test
- [ ] Basic latency and reconciliation measurements
- [ ] Threat model for cheating and trust boundaries

Exit criterion: two remote clients complete the documented gameplay scenario consistently.

## Non-goals until the vertical slice passes

- full hero roster;
- matchmaking at production scale;
- monetization;
- esports infrastructure;
- large asset imports;
- custom launcher or account platform.

## Original hero-card and story track — 2026-10-08

Direction: [original hero-card design](docs/ORIGINAL_HERO_CARD_DIRECTION.md).

- [x] Document tarot/build/story separation and original-IP transition.
- [x] Mark historical roster research as non-production.
- [ ] Review original character briefs and provenance records.
- [x] Propose separately versioned exact mechanics without changing v1 fixtures.
- [x] Implement browser-only one original hero, one modifier and one consequential authored choice (human acceptance and 3D proof remain open).
- [x] Verify deterministic replay, invalid-choice rejection and safe fallback in browser rules tests.
- [ ] Expand to three heroes / twelve cards only after the first proof passes.
- [ ] Human accessibility and balance playtest; publish evidence and limitations.
- [ ] Audit historical public branding/downloads and clear intended release scope.

The isolated browser rehearsal is playable; no complete tarot system, real-time combat, Unreal integration or completed IP migration is claimed.
