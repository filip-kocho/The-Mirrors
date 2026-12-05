# Bot players

Choose Human or Bot beside each hero's name during setup. Any mix of 2–5 heroes is supported, including an all-bot expedition. Bots run locally, without an account, model API or network service. They act once every 650 ms so the table and Chronicle remain readable.

The Bot controls panel supports pause/resume, taking over the current bot, and changing any hero's controller. A human takeover opens the normal privacy screen. Bots automatically reveal their own turns, but never reveal a human turn or accept a travel invitation for a human. Unrevealed bot Secrets and private scouting results remain hidden until takeover. Music continues across all turns.

## Playing priorities

1. Finish required curse, capacity, refresh and Portal choices; apply curses rather than skipping them. Complete pending fragment placement even if the curse kills the hero.
2. Claim eligible Secrets and recover blocked actions or movement. Penalize choices that kill heroes or unnecessarily harm other players.
3. Restore an unguarded mirror. Place accessible pairs to reveal discoveries and lure Occuldor away, keeping a Courage reserve for his arrival.
4. Pick Kaleidoscope cells with the most edge-adjacent tiles owned by the bot, with secondary preference for closing glass gaps. Install stored Gems and Wild Sigils when legal.
5. Learn affordable Spells in free slots, bind matching Sigils to useful Permanent abilities, and use Quick effects, Tools and Companions when available. Healing and removal of debilitating tokens have greater value at low Courage. Automatic target search is bounded, so complex combinations are not guaranteed to be optimal.
6. Carry useful resources, prioritizing complementary mirror halves and capacity items. Exchange redundant mirrors for the missing half. When opposite halves are held by different heroes and none is available in a known room, carry them to a shared unrestored room and leave them for assembly.
7. Move toward unguarded pairs, completable pairs, useful resources or unexplored rooms. Consider routes beyond this turn's movement range and discourage repeated visits. Finish mandatory movement before ending a turn unless the rules allow immobilization.
8. Use legal banishment or the existing configurable final-room Confront rule to free the last guarded mirror.

## Rules, fairness and persistence

`src/game/bots/planner.ts` is a deterministic heuristic policy, separate from the rules engine. Every selected command is validated by the same reducer as human commands. Bot preferences do not change game rules or supply additional resources. Hidden room findings and deck order are not scored. Opponent inventories and discovered rooms are public; private Secret identities are not used by the planner.

Hero `controller` and `botMemory` are serialized in saved games. Legacy saves default to human players. Memory records visits and actions already attempted this turn, preventing repeated command loops after save/resume. An optional-action budget bounds each turn; required resolutions, movement and ending the turn remain available. The UI cancels scheduled work when state changes, automation pauses, the table closes or the game ends. If no legal supported command can be found, automation pauses with a takeover message instead of silently skipping rules.

This is the first configurable-in-code playtest policy, not a guarantee of optimal play or victory. It does not search whole games or negotiate with human teammates. Obscure multi-target card combinations may be passed over if the bounded search does not find a valid beneficial choice. Existing unresolved card prerequisites and provisional rules remain in force.

## Validation

Tests cover old saves, deterministic hidden-information-independent exploration, all 35 Black Mirror resolutions, Permanent Spell assignment, multiple seeded autonomous sessions, and browser setup, pause/resume, human handoff, bot Secret privacy and takeover.

Final verification (2026-11-22): 480 unit/component tests and five browser tests pass. A full seeded bot expedition terminated in defeat after restoring 34 fragments; the targeted final-room handoff scenario reached victory. Bots are not guaranteed to win. TypeScript passes. The production build compiles and generates pages, then exits with the pre-existing Next.js security advisory.
