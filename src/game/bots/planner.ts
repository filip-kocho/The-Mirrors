import {
  reduce,
  movement,
  type State,
  type Command,
  type Token,
} from "../domain/engine";
import { byId } from "../cards/catalog";
import { castlePath } from "../map/castleConnections";
import { kaleidoscopeCells, kaleidoscopeGems } from "../map/kaleidoscopeCells";
import { statusOf, darkness } from "../systems/blackMirrorRuntime";
import { automaticLearningPlan } from "../systems/spells";
import { spellActivationPlan } from "../systems/spellActivation";
import { companionActionPlan } from "../systems/companionAbilities";
import { itemActionPlan } from "../systems/itemActions";
import { availableSigils } from "../systems/sigils";
import { occuldorArrivalLoss } from "../rules/gameRulesConfig";

export type BotDecision = { command: Command; reason: string; score: number };
export const botActor = (s: State) =>
  s.players.find(
    (p) => p.id === (s.spells.consent?.hero ?? s.players[s.active].id),
  );
const key = (command: Command) => JSON.stringify(command);
const attempt = <T>(fn: () => T): T | undefined => {
  try {
    return fn();
  } catch {
    return undefined;
  }
};

/** Bounded combinations, ordered by strategic target preference. */
function combinations(ids: string[], count: number, limit = 80): string[][] {
  const result: string[][] = [];
  const visit = (start: number, chosen: string[]) => {
    if (result.length >= limit) return;
    if (chosen.length === count) {
      result.push(chosen);
      return;
    }
    for (let i = start; i <= ids.length - (count - chosen.length); i++) {
      visit(i + 1, [...chosen, ids[i]]);
      if (result.length >= limit) break;
    }
  };
  visit(0, []);
  return result;
}

function tokenValue(s: State, token: Token): number {
  const p = s.players[s.active];
  if (token.kind.endsWith("Mirror")) {
    const same = p.inventory.filter((t) => t.kind === token.kind).length;
    const other = p.inventory.some(
      (t) => t.kind.endsWith("Mirror") && t.kind !== token.kind,
    );
    return same ? 3 : other ? 18 : 12;
  }
  if (token.kind === "Sigil") return 14;
  if (token.kind === "Element") {
    const useful = Object.values(s.rooms)
      .filter((r) => r.explored)
      .some((r) =>
        r.objects.some(
          (t) =>
            t.kind === "Spell" &&
            byId[t.card!]?.learn_elements?.includes(token.element!),
        ),
      );
    return useful ? 6 : 3;
  }
  if (token.kind === "Item")
    return ["IT-01", "IT-02", "IT-03", "IT-04", "IT-05", "IT-22"].includes(
      token.card!,
    )
      ? 14
      : 8;
  if (token.kind === "Companion") return 10;
  if (token.kind === "Secret") return 9;
  if (token.kind === "Spell") return 6;
  return 0;
}

/** Cooperate when the missing half is held by another hero, instead of orbiting empty rooms. */
function mirrorRendezvous(s: State): string | undefined {
  const p = s.players[s.active];
  const carried = p.inventory.filter((t) => t.kind.endsWith("Mirror"));
  if (!carried.length || new Set(carried.map((t) => t.kind)).size > 1) return;
  const missing =
    carried[0].kind === "White Mirror" ? "Black Mirror" : "White Mirror";
  if (
    Object.values(s.rooms).some(
      (r) => r.explored && r.objects.some((t) => t.kind === missing),
    )
  )
    return;
  if (
    !s.players.some(
      (h) =>
        h.id !== p.id && !h.dead && h.inventory.some((t) => t.kind === missing),
    )
  )
    return;
  return Object.values(s.rooms).find(
    (r) => r.id !== "Hall" && r.explored && !r.restored && !r.pair.length,
  )?.id;
}

/** Only public board information and this hero's own scouting are consulted. */
export function botRoomScore(s: State, id: string): number {
  const p = s.players[s.active],
    r = s.rooms[id];
  if (id === "Hall") return -10;
  const visits = s.botMemory[p.id]?.visits[id] ?? 0;
  if (!r.explored) return 30 - Math.min(10, visits * 2);
  let score = mirrorRendezvous(s) === id ? 95 : 0;
  if (r.pair.length === 2 && s.occuldor !== id && !r.restored) score += 90;
  const accessible = [...p.inventory, ...r.objects];
  if (
    !r.restored &&
    !r.pair.length &&
    accessible.some((t) => t.kind === "White Mirror") &&
    accessible.some((t) => t.kind === "Black Mirror")
  )
    score += 75;
  score += r.objects
    .filter((t) => t.kind.endsWith("Mirror"))
    .reduce((n, t) => n + tokenValue(s, t), 0);
  score += Math.min(
    14,
    r.objects
      .filter((t) => !t.kind.endsWith("Mirror"))
      .reduce((n, t) => n + tokenValue(s, t) / 3, 0),
  );
  if (s.occuldor === id) score -= 18;
  score -= darkness(s, id) * 7;
  return score - Math.min(18, visits * 3);
}

function utility(s: State, owner: string): number {
  const p = s.players.find((p) => p.id === owner)!;
  const st = statusOf(s, owner);
  return (
    (p.dead ? -10000 : 0) +
    p.courage * 3 -
    Math.max(0, 12 - p.courage) * 6 +
    p.inventory.reduce((n, t) => n + tokenValue(s, t), 0) +
    p.companions.length * 9 +
    p.secrets.length * 3 +
    p.restored * 80 +
    p.knowledge.filter(Boolean).length * 12 +
    Object.keys(s.blackMirror.bindings).filter((id) =>
      p.spellSlots.includes(id),
    ).length *
      16 +
    availableSigils(s, owner).length * 5 -
    st.paralysis.length * 24 -
    st.hexlocks.length * 9 -
    st.fear.length * 5 -
    darkness(s, p.room) * 9
  );
}

/** Pure deterministic policy. The reducer is the final legality gate, never a hidden-information evaluator. */
export function chooseBotAction(s: State): BotDecision | null {
  const actor = botActor(s);
  if (!actor || actor.controller !== "bot" || s.outcome !== "playing")
    return null;
  const p = s.players[s.active],
    playerId = p.id,
    r = s.rooms[p.room];
  const candidates: BotDecision[] = [];
  const used =
    s.botMemory[p.id]?.turn === s.turn ? s.botMemory[p.id].actions : [];
  const baseline = utility(s, p.id);
  const arrivalLoss = occuldorArrivalLoss(s.rage, s.rules);
  const delegatePlacement =
    p.courage <= arrivalLoss + 2 &&
    s.players.some(
      (hero) =>
        hero.id !== p.id && !hero.dead && hero.courage > arrivalLoss + 2,
    );
  const add = (
    command: Command,
    score: number,
    reason: string,
    evaluate = false,
    repeat = false,
  ) => {
    if (!repeat && used.includes(key(command))) return;
    if (!evaluate && candidates.some((candidate) => candidate.score >= score))
      return;
    const next = attempt(() => reduce(s, command));
    if (!next) return;
    if (evaluate) {
      score += utility(next, p.id) - baseline;
      for (const other of s.players.filter((h) => h.id !== p.id && !h.dead)) {
        const changed = next.players.find((h) => h.id === other.id)!;
        score -=
          Math.max(0, other.courage - changed.courage) * 3 +
          (changed.dead ? 1000 : 0);
      }
    }
    candidates.push({ command, score, reason });
  };
  const best = () => candidates.sort((a, b) => b.score - a.score)[0] ?? null;
  if (s.spells.consent) {
    // An invited bot never chooses on behalf of a human hero.
    const destination = s.spells.consent.targets.find((id) => s.rooms[id]);
    add(
      {
        type: "SPELL_CONSENT",
        playerId: actor.id,
        accept: !!destination && !darkness(s, destination),
      },
      100,
      "Answer the travel invitation",
      false,
      true,
    );
    return best();
  }
  if (s.privacy) {
    add({ type: "REVEAL", playerId }, 100, "Begin the bot turn", false, true);
    return best();
  }
  const choice = s.blackMirror.resolution?.choice;
  if (choice) {
    const objects = [...p.inventory, ...r.objects, ...p.companions];
    const optionIds = [...choice.options]
      .sort((a, b) => {
        const value = (id: string) => {
          const t = objects.find((t) => t.id === id);
          return t ? tokenValue(s, t) : 0;
        };
        return value(a.id) - value(b.id);
      })
      .map((o) => o.id);
    for (const ids of combinations(optionIds, choice.min, 160))
      add(
        { type: "CURSE_CHOICE", playerId, choiceId: choice.id, ids },
        100,
        "Resolve the required choice with the least harm",
        true,
        true,
      );
    return best();
  }
  if (s.pending) {
    if (s.pending.stage === "penalty")
      add(
        { type: "CONTINUE_COLLISION", playerId, penalty: "apply" },
        100,
        "Resolve the Black Mirror curse",
        false,
        true,
      );
    if (s.pending.stage === "placement")
      for (const cell of kaleidoscopeCells) {
        const neighbors = cell.neighbors.filter(
          (n) => s.mosaicOwners[n] === p.id,
        ).length;
        const closing = kaleidoscopeGems.filter(
          (g) =>
            g.cells.includes(cell.id) &&
            g.cells.every((n) => n === cell.id || s.mosaic[n]),
        ).length;
        add(
          { type: "PLACE", playerId, cell: cell.id },
          100 + neighbors * 10 + closing * 4 + cell.neighbors.length,
          "Place beside your tiles and complete glass gaps",
          false,
          true,
        );
      }
    return best();
  }
  if (s.spells.portalOffer) {
    for (const target of Object.values(s.rooms)
      .sort((a, b) => botRoomScore(s, b.id) - botRoomScore(s, a.id))
      .slice(0, 8))
      add(
        { type: "SPELL_PORTAL", playerId, accept: true, roomId: target.id },
        100 + botRoomScore(s, target.id),
        "Connect a useful destination with a Portal",
        false,
        true,
      );
    add(
      { type: "SPELL_PORTAL", playerId, accept: false },
      0,
      "Skip an unavailable Portal",
      false,
      true,
    );
    return best();
  }
  if (p.dead) {
    add(
      { type: "END", playerId },
      100,
      "Pass the eliminated hero's turn",
      false,
      true,
    );
    return best();
  }

  for (const secretId of p.secrets)
    add(
      { type: "REVEAL_SECRET", playerId, secretId },
      130,
      "Claim a completed Secret achievement",
    );
  if (darkness(s, p.room) && p.courage > 3)
    add(
      { type: "CLEAR_DARKNESS", playerId },
      45,
      "Clear Darkness to use this room",
      true,
      true,
    );
  add(
    { type: "COLLIDE", playerId },
    p.courage > 6 ? 120 : 38,
    "Restore an unguarded mirror and earn a Sigil",
  );
  if (
    !r.restored &&
    r.pair.length < 2 &&
    p.courage > arrivalLoss &&
    !delegatePlacement
  ) {
    const pool = [...p.inventory, ...r.objects];
    const whites = pool.filter((t) => t.kind === "White Mirror"),
      blacks = pool.filter((t) => t.kind === "Black Mirror");
    for (const white of whites.slice(0, 3))
      for (const black of blacks.slice(0, 3))
        add(
          {
            type: "PLACE_MIRRORS",
            playerId,
            whiteId: white.id,
            blackId: black.id,
          },
          105,
          "Place a pair, reveal its gifts, and lure Occuldor away",
        );
  }

  if (delegatePlacement && r.id !== "Hall" && !r.restored && !r.pair.length)
    for (const token of p.inventory.filter((t) => t.kind.endsWith("Mirror")))
      add(
        { type: "TRANSFER", playerId, tokenId: token.id, direction: "leave" },
        110,
        "Leave the mirror for a healthier teammate to place safely",
      );
  if (
    s.occuldor !== "Hall" &&
    (r.pair.length === 2 ||
      Object.values(s.rooms).filter((r) => r.id !== "Hall" && !r.restored)
        .length === 1)
  ) {
    add(
      { type: "BANISH_OCCULDOR", playerId },
      95,
      "Free Occuldor's guarded Black Mirror",
    );
    if (p.courage > s.rules.confrontCost)
      add(
        { type: "CONFRONT", playerId },
        90,
        "Free the final mirror using the configured final-room rule",
      );
  }

  if (candidates.some((candidate) => candidate.score >= 90)) return best();

  // Optional action search is bounded per turn; essential resolutions and movement never are.
  if (used.length < 36) {
    for (const t of r.objects) {
      if (
        delegatePlacement &&
        !r.restored &&
        !r.pair.length &&
        t.kind.endsWith("Mirror")
      )
        continue;
      if (t.kind === "Spell") {
        const plan = attempt(() => automaticLearningPlan(s, t.card!));
        if (plan)
          add(
            {
              type: "LEARN",
              playerId,
              spellId: t.card!,
              discount: plan.discount,
              elementIds: plan.elementIds,
            },
            50,
            "Learn an affordable Spell in a free slot",
          );
      } else if (t.kind === "Companion")
        add(
          { type: "RECRUIT", playerId, tokenId: t.id },
          28,
          "Recruit a useful Companion",
          true,
        );
      else
        add(
          { type: "TRANSFER", playerId, tokenId: t.id, direction: "take" },
          10 + tokenValue(s, t),
          "Collect useful supplies within carrying capacity",
        );
    }
    for (const t of p.inventory) {
      if (p.room === mirrorRendezvous(s) && t.kind.endsWith("Mirror"))
        add(
          { type: "TRANSFER", playerId, tokenId: t.id, direction: "leave" },
          100,
          "Leave a mirror at the shared meeting room so another hero can complete the pair",
        );
      const moreUseful = r.objects.some(
        (o) => o.kind === t.kind && tokenValue(s, o) > tokenValue(s, t) + 4,
      );
      if (
        moreUseful ||
        (t.kind.endsWith("Mirror") &&
          p.inventory.filter((o) => o.kind === t.kind).length > 1 &&
          r.objects.some((o) => o.kind.endsWith("Mirror") && o.kind !== t.kind))
      )
        add(
          { type: "TRANSFER", playerId, tokenId: t.id, direction: "leave" },
          32,
          "Make room for a missing mirror half or better object",
        );
    }
    for (const companion of p.companions) {
      const plan = attempt(() => companionActionPlan(s, companion.card!));
      if (!plan) continue;
      for (const ids of combinations(
        plan.options.map((o) => o.id),
        plan.min,
        12,
      )) {
        const token = Object.values(s.rooms)
          .flatMap((r) => (r.explored ? r.objects : []))
          .find((t) => t.id === ids[0]);
        add(
          { type: "USE_COMPANION", playerId, card: companion.card!, ids },
          token ? 18 + tokenValue(s, token) : 20,
          "Use a Companion's scouting, recovery, or supply ability",
          true,
        );
      }
    }
    for (const item of p.inventory.filter((t) => t.kind === "Item")) {
      const plan = attempt(() => itemActionPlan(s, item.card!));
      if (plan)
        for (const ids of combinations(
          plan.options.map((o) => o.id),
          plan.min,
          16,
        ))
          add(
            {
              type: "USE_ITEM",
              playerId,
              itemId: item.card!,
              ids,
              turn: s.turn,
              round: s.items.round,
            },
            -3,
            "Use a Tool when its benefit outweighs the cost",
            true,
          );
    }
    for (const spellId of p.spellSlots.filter((id): id is string => !!id)) {
      for (const action of [0, 1]) {
        const plan = attempt(() => spellActivationPlan(s, spellId, action));
        if (!plan) continue;
        for (const targets of combinations(
          plan.choices.map((c) => c.id),
          plan.min,
          32,
        )) {
          let score = plan.quick ? -1 : 18;
          const op = plan.adapter.operation;
          if (plan.quick && op.startsWith("PULL")) score = 18;
          if (plan.quick && op.startsWith("VISION") && !s.moved) score = 9;
          if (
            plan.quick &&
            (op.startsWith("TELEPORT") || op.startsWith("MOVE"))
          ) {
            const target = targets.find((id) => s.rooms[id]);
            score = target
              ? (botRoomScore(s, target) - botRoomScore(s, p.room)) * 0.6 - 4
              : -10;
          }
          if (op === "OCCULDOR" && r.pair.length === 2 && s.occuldor === r.id)
            score = 90;
          add(
            {
              type: "CAST_SPELL",
              playerId,
              spellId,
              action,
              sigilIds: plan.selected,
              targets,
            },
            score,
            "Activate a legal Spell with matching Sigils",
            true,
          );
        }
      }
    }
    for (const gem of s.magic.gems) {
      if (gem.location === "ROOM" && gem.room === p.room)
        add(
          { type: "MAGIC", playerId, action: "TAKE", resource: gem.id },
          30,
          "Collect a Diamond Gem",
        );
      if (gem.location !== "PLAYER_STORAGE" || gem.owner !== p.id) continue;
      add(
        {
          type: "MAGIC",
          playerId,
          action: "BREAK_PARALYSIS",
          resource: gem.id,
        },
        60,
        "Use a Gem to recover movement",
        true,
      );
      for (const lock of statusOf(s, p.id).hexlocks)
        add(
          {
            type: "MAGIC",
            playerId,
            action: "REMOVE_HEXLOCK",
            resource: gem.id,
            target: lock.id,
          },
          24,
          "Recover a blocked carrying slot",
          true,
        );
      for (const gap of kaleidoscopeGems)
        add(
          {
            type: "MAGIC",
            playerId,
            action: "INSTALL_GEM",
            resource: gem.id,
            target: gap.id,
          },
          80,
          "Install a Gem in a completed glass gap",
        );
    }
    for (const sigil of s.magic.wildStorage.filter((t) => t.owner === p.id))
      for (const gap of kaleidoscopeGems)
        add(
          {
            type: "MAGIC",
            playerId,
            action: "INSTALL_WILD",
            resource: sigil.id,
            target: gap.id,
          },
          90,
          "Complete the central pentagon",
        );
  }

  if (!s.moved) {
    const routes = Object.keys(s.rooms)
      .map((id) => castlePath(s, p.room, id))
      .filter((path) => path.length > 1);
    const allowance = movement(s);
    const targets = routes.map((path) => ({
      path,
      value: botRoomScore(s, path.at(-1)!),
    }));
    const legal = routes.filter((path) => path.length - 1 <= allowance);
    for (const path of legal) {
      const destination = path.at(-1)!;
      const progress = targets
        .filter((target) => target.path.includes(destination))
        .reduce(
          (best, target) =>
            Math.max(
              best,
              target.value /
                (1 +
                  (target.path.length - 1 - target.path.indexOf(destination)) *
                    0.4),
            ),
          -20,
        );
      const score =
        8 +
        Math.max(botRoomScore(s, destination), progress) * 0.55 -
        path.length * 0.1;
      add(
        { type: "MOVE", playerId, path },
        score,
        !s.rooms[destination].explored
          ? "Explore a new room"
          : "Travel toward useful supplies or an unguarded mirror",
      );
    }
  }
  add({ type: "END", playerId }, 0, "Finish the turn", false, true);
  return best();
}

/** Persist bounded decision memory so save/resume cannot restart action loops. */
export function applyBotAction(s: State, decision: BotDecision): State {
  const owner = botActor(s)!;
  const next = reduce(s, decision.command);
  const old = s.botMemory[owner.id];
  const actions = old?.turn === s.turn ? old.actions : [];
  const visits = { ...old?.visits };
  const hero = next.players.find((p) => p.id === owner.id)!;
  if (hero.room !== owner.room)
    visits[hero.room] = (visits[hero.room] ?? 0) + 1;
  next.botMemory[owner.id] = {
    turn: s.turn,
    actions: [...actions, key(decision.command)],
    visits,
  };
  return next;
}
