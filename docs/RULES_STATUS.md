# Rules status

Latest: [Secrets/Gems/Kaleidoscope v0.6](SECRETS_GEMS_IMPLEMENTATION_v0.6.md) supersedes earlier Secret conditions, adjacency bonuses, and automatic gem-closure awards. CONFIRMED: ten easy Secrets release ten physical Gems; five hard Secrets award +5 Courage; each hero starts with a Wild Sigil. Fragment placement +1, actual Diamond installation +3, central Wild installation +5. PROVISIONAL Gem policies are isolated in gemPolicies.

Latest designer revision: see [implemented changes and policies](DESIGNER_REVISIONS.md). CONFIRMED additions: carried-only Item abilities, automatic one-Hexlock-per-round removal, matching Portal pairs, five-color Sigil banishment, and +3/+5 resource installation. These override conflicting older source text. PROVISIONAL: oldest-first Hexlock expiry and lone Portal pairing policy are configurable. Existing unfinished Spell/Companion powers remain NOT IMPLEMENTED. Secret achievements v0.5 are now implemented; see SECRET_IMPLEMENTATION.md. Secret v0.6 replaces those conditions; SE-08 counts all attached Companions and SE-15 requires four learned Spells.

Updated 2026-10-31 for Item Catalog v0.3 and Black Mirror Catalog v0.4. See [Item implementation](ITEM_IMPLEMENTATION.md) for all 25 abilities, stable Tool prerequisites and review policies. The latest explicit designer clarification overrides the review specification on visibility: discovered Black Mirrors are publicly inspectable, including carried and placed cards. Inspection does not activate a curse; Collide still resolves it. Default penalty skipping remains disabled. See [Black Mirror implementation](BLACK_MIRROR_IMPLEMENTATION.md) for the executable catalog, lifecycle details and provisional A-N decisions.

| Rule/system                                                                  | Authority                                | Implementation                                                                                                                                          |
| ---------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 155 catalog cards and stable card IDs                                        | CONFIRMED                                | Imported, schema-validated, inspectable outside play; discovered cards inspectable in play                                                              |
| Family/subtype counts, White slots, 70 learning icons, 132 Sigil sockets     | CONFIRMED                                | Startup validation and automated tests                                                                                                                  |
| 35 four-object multisets, 35+35 mirrors, 70 Elements, 14 each                | CONFIRMED                                | Seeded physical instances; conservation checked after commands                                                                                          |
| 35 room fragments, seven each of five colors                                 | CONFIRMED                                | Seeded assignment; public selector hides unexplored contents                                                                                            |
| 35 fixed circular rooms plus Hall                                            | CONFIRMED framework                      | Five wings (1+3+3 rooms each), reference-matched corridors and doors                                                                                    |
| Mandatory Courage movement; intermediate rooms are not entered               | CONFIRMED                                | Engine validation and destination-only exploration                                                                                                      |
| 2 Mirrors / 3 Elements / 2 Equipment+Tool / 1 Relic                          | CONFIRMED                                | Transfers and departure capacity checks                                                                                                                 |
| Accessible room resources may be used without carrying                       | CONFIRMED                                | Mirrors and Element payments combine room + carried resources. Latest request overrides local Item access: all Item bonuses/abilities require carrying. Required learning Tools must be carried.                                                     |
| Mirror inspection and public objects | CONFIRMED latest designer clarification | All discovered Mirrors and ordinary public cards inspectable, including carried/placed Black Mirrors; only Collide activates a curse. Secrets private. |
| Place selects exactly one accessible White+Black and reveals ALL White slots | CONFIRMED (latest request)               | Button beside character Mirror slots; requires both accessible colors; hand/room chooser; atomic ID validation; local discoveries, private Secrets                                       |
| Occuldor blocks newest pair and frees previous pair                          | CONFIRMED                                | Implemented                                                                                                                                             |
| Arrival punishment only hits heroes physically present                       | CONFIRMED                                | Implemented; no arrival Rage increment                                                                                                                  |
| Collide only unblocked placed pairs; personal curses | CONFIRMED v0.4, review content | All 35 typed effects; validated target choices; immediate curses before rewards, deferred effects after placement. |
| One restoration/Sigil per room, exact fragment color, Rage +1                | CONFIRMED                                | Sigil retained in hero collection and drawn in chosen mosaic cell; restored room no longer displays its Sigil                                           |
| Kaleidoscope: first on outer edge, all later pieces adjacent; +1 Courage per fragment                    | CONFIRMED                                | 35 traced pentagons, actual shared-edge graph, Hall-center zoom view                                                                                    |
| Permanent Knowledge unlock markers                                           | CONFIRMED                                | Immediate independent conditions: 1 Sigil, 3 different, 3 same, all 5 colors. Stored booleans never relock; legacy ordered variant remains configurable |
| All dead loses; all 35 pieces restores prison                                | CONFIRMED                                | Endgame screen and contribution summary                                                                                                                 |
| Seed, deck order, phase, hidden state, pending effects persist               | CONFIRMED requirement                    | Versioned Zod-validated browser save/load                                                                                                               |
| Movement 1/1/2/3/3, start at 18, action limit                                | PROVISIONAL                              | Validated persisted GameRulesConfig                                                                                                                     |
| Arrival loss by Rage: 0-6: 1, 7-13: 2, 14-20: 3, 21-27: 4, 28+: 5 Courage | CONFIRMED (latest request) | Every living hero in arrival room; independent of Sigil color; resumed saves use current tiers |
| Diamond and central gap rewards | CONFIRMED v0.6 | Surrounding a gap makes it ready. Installing a physical Diamond Gem grants +3; installing a free Wild in the center grants +5. No color-adjacency or automatic closure rewards. |
| Legal collision completes through death; no revival from placement           | PROVISIONAL                              | Implemented; corpse inventory drops in last room                                                                                                        |
| Final Confront costs 2 Courage                                               | PROVISIONAL                              | Only available in the final unrestored room                                                                                                             |
| Highest surviving Courage, then contributions, shared ties                   | PROVISIONAL                              | Endgame ranking                                                                                                                                         |
| Full six-stage turn machine                                                  | NOT IMPLEMENTED in full                  | PREPARE and POST_MOVE_ACTIONS plus blocking penalty/placement resolution; automatic entry and turn transition                                           |
| Spell learning, exact Elements and carried Tools                          | CONFIRMED; Tool not consumed PROVISIONAL | Atomic payment from hand/current room; automatic first free unlocked slot; 70 physical Elements conserved in active + spent pools                                     |
| Quick exhaustion and Permanent binding                                       | PARTIAL / REVIEW                          | Common activation and physical Sigil lifecycle implemented; 25 configurations executable, 45 explicitly unavailable. See SPELL_ACTIVATION_IMPLEMENTATION.md.                                                                                                   |
| Seven curse token types and board effects | CONFIRMED v0.4 mechanics; marked policies PROVISIONAL | Paralysis, Hexlocks, Fear, Corridor Blocks, Sigil Seals, Darkness and Portals implemented and saved. |
| Automatic Companion attachment; click-to-inspect Secrets                      | CONFIRMED (latest request)               | Character board ownership and inspection, companions follow owner; private turn handoff                                                                 |
| Secret achievements SE-01..15 | CONFIRMED v0.6 | Personal current collections; SE-01..10 each release one reserved Diamond Gem, SE-11..15 each grant +5 Courage. Voluntary private reveal, one-time completion and migration implemented. |
| Other Companion abilities                             | NOT IMPLEMENTED                          | Core v0.6 relationships implemented; individual source powers remain inspectable only                                                                                            |
| Revised Item/Tool/Relic effects                                              | IMPLEMENTED / REVIEW                     | All 25 revised effects; configurable assumptions documented in ITEM_IMPLEMENTATION.md                                                                                              |
| Modular layout, tiny scenario setup, full developer controls                 | NOT IMPLEMENTED                          | Deterministic test fixtures exist in tests; no production shortcuts                                                                                     |
| Glowing Collide and additional visual animation                              | IMPLEMENTED                          | Collide pulses when legal, with reduced-motion support; active hero, ready Tools and matching Portal pairs pulse with reduced-motion alternatives                                                               |

Black Mirror curses resolve automatically or through validated choices; no arbitrary manual state-editing form is used. Default games cannot skip curses. An explicit optional playtest configuration permits skipping. Other unimplemented card families do not claim execution.

Latest interface updates: take arrows use the same capacity validation as transfers; Spell learning costs appear at the upper-left of the card, and leaving remains a board action. Learned slots show the catalog's Quick/Permanent Sigil requirements with used-Sigil indicators; activate by opening the card. The opening page uses paired Mirror artwork, automatic random setup without a seed field, a tabbed 155-card collection and a detailed How to Play guide. Kaleidoscope focus follows cell geometry without a square frame.

Companion v0.6: CONFIRMED exact classifications, reciprocal eating/fear relationships, Carrier Item-slot occupancy, departure-only Stray transfer, and persistent linked Ghost Twins. PROVISIONAL overflow, fleeing and reunion claim defaults are isolated in companionPolicies. Individual proposed powers remain NOT IMPLEMENTED. See [Companion report](COMPANION_IMPLEMENTATION_v0.6.md).



## Spell activation and interface revision (2026-11-07)

CONFIRMED: exact physical Sigils, owner-next-turn Quick return, permanent binding/discard and Seal suppression are implemented. All 35 Spells use the common engine; 25/70 configurations have executable adapters, 45 explicitly unavailable. See SPELL_ACTIVATION_IMPLEMENTATION.md. Latest designer UI overrides: icon-only Sigil storage, clickable opened-card sockets, used markers below closed Spells, player-colored completed gems, matching Portal selection, pulsing eligible Secrets, Fear-tier bars/+movement and modal results.


## Spell catalog v0.4 (2026-11-08)

CONFIRMED: all 35 revised Spell cards and 70 configurations are implemented. Quick resolves immediately; Permanent hooks are persistent and Seal-aware. Discarded Spell-cost objects are left in the current room. Unresolved legacy Tool prerequisites remain blocked. PROVISIONAL: Portal supply 10, alternative-mode policy, one Quick per Spell/turn, additional movement does not replace mandatory movement. Full report: SPELL_IMPLEMENTATION_v0.4.md.

## Confirmed update — 2026-11-15
This supersedes earlier single-Gem storage and exclusive Spell-mode defaults.
- CONFIRMED: collected Diamond Gems cannot be voluntarily left in rooms.
- CONFIRMED: players may hold multiple Gems (storage accommodates the full ten-Gem supply), and install multiple Gems in one turn when distinct gaps are ready and empty.
- CONFIRMED: a Spell may retain its Permanent binding and activate Quick using separate free Sigils. Bound Sigils remain unavailable as payment.
- Existing elimination recovery remains unchanged: fallen heroes drop Gems so surviving heroes can recover them.
- Saved games normalize the obsolete capacity and mode settings when loaded.

## BM-34 Portal correction — 2026-11-15
CONFIRMED: BM-34 creates a matching pair with one endpoint in the current room and another chosen room, then summons Occuldor with punishment only for the acting hero.
Implementation interpretation: eligible destinations include explored and unexplored rooms without Portals, excluding the Hall and current room.
PROVISIONAL: if a complete pair cannot be placed (two tokens unavailable, current endpoint occupied, or no destination), place neither endpoint and still resolve the summon. This preserves existing pairs and prevents lone tokens.

## Latest card revision — 2026-11-16

CONFIRMED and implemented: all requested card changes listed in [the revision checklist](CARD_REVISIONS_2026_11_16.md), including owner-only Permanent effects on every turn and SP-16 returning bound Sigils rather than curse Seals. These supersede older per-card descriptions above. Quick and Permanent modes may coexist with separate assignments.

PROVISIONAL: discount socket selection and Companion action timing details are recorded in OPEN_DESIGN_DECISIONS.md. NOT IMPLEMENTED: CO-03/CO-10 proposed special powers remain outside this revision; unresolved obsolete Spell Tool prerequisites remain blocked.

## 2026-11-16 — Player-owned Kaleidoscope scoring

CONFIRMED: placing a Sigil marks its pentagonal tile with the placing player's color and awards +1 Courage, plus +1 for every occupied edge-adjacent tile owned by that player. Corner touches and other players' tiles award no adjacency bonus. Sigil color does not affect this bonus. Only the placing player scores; existing Item/Spell modifiers and resource installation rewards remain in force.

Ownership persists in saves and follows a fragment relocated by SP-28; relocation grants no placement reward. Older saves lack tile ownership, so their existing fragments remain neutral rather than being assigned an invented owner. New placements record ownership normally.

## 2026-11-16 — Discard leaves objects in the room

CONFIRMED: discarding means placing the physical object in the current room. It cannot be collected again during the remainder of that turn. Pickup, Spell learning, Companion recruitment and Spell exchanges enforce the same saved turn marker; moving does not clear it. The next turn releases it for normal collection. Voluntary leaving and forced abandonment use the same protection.

Implemented for Item discard costs, Spell leave costs, Black Mirror abandonment and normal leaving. Discarded Secrets become public room cards and return to the collecting player's Secret collection. Discarded Sigils retain physical identities and go to the collecting player's Sigil storage. Discarding a Spell ends its Permanent effect and leaves its bound Sigils in the room, blocked until next turn; this supersedes the older provisional removed-pool policy. Explicit removal (e.g. Companion's Bargain), consumed learning Elements and spent banishment Sigils remain distinct from discarding. Diamond Gems still cannot be voluntarily left.

Old saves receive an empty pickup-block ledger; already removed objects are not resurrected because the original discard turn/location cannot be recovered reliably.

## 2026-11-16 — Clarification: permanent discard means removal

CONFIRMED: discard leaves the object in the current room with pickup blocked for that turn. Remove and permanently discard both remove the object from play. IT-15 Sigil Sacrifice therefore removes its paid free Sigil permanently; its card now uses the unambiguous word Remove. Ordinary Spell abandonment still discards its bound Sigils into the room; permanently bound describes their assignment, not permanent disposal. This clarification supersedes the previous inclusion of IT-15 among recoverable room discards.

## Companion ability completion — 2026-11-16

Poe now privately scouts one adjacent unexplored room before mandatory movement. Results persist only in the scouting hero's saved knowledge; the room, findings and public log do not reveal its color. Julia now discounts one Earth/Water learning requirement while in the learner's room, minimum one Element remaining, with validated payment and passive status UI. All ten printed Companion abilities now have executable behavior; see COMPANION_ABILITIES.md.

PROVISIONAL: Julia refreshes once per player turn (configurable as TURN or ROUND in companionPolicies.juliaRefresh). Her discount does not stack with Grimoire; Grimoire takes precedence without consuming Julia's use. Poe permits one room per owner turn, following the catalog's one-room pre-movement scope; blocked corridors do not prevent visual scouting of a physically adjacent room.

## Bot automation

CONFIRMED: Each hero may be Human or Bot; bots use existing validated commands with no rules exemptions. Human prompts and private bot Secrets/visions remain protected. Controller and decision memory persist in saves.

PROVISIONAL: Deterministic weighted priorities, bounded target search and the optional-action budget are bot strategy tuning, not tabletop rules. See BOTS.md.
