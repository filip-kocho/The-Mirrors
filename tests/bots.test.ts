import { describe, expect, it } from "vitest";
import { initialState, loadSave, reduce } from "../src/game/domain/engine";
import { applyBotAction, chooseBotAction } from "../src/game/bots/planner";
import { blackMirrors } from "../src/game/cards/blackMirrors";
import { byId } from "../src/game/cards/catalog";
import { grantSigil } from "../src/game/systems/sigils";

describe("automatic bot players", () => {
  it("hands the final pair to a healthier teammate and completes the expedition", () => {
    let s = initialState(["Wounded", "Healthy"], "bot-final-pair");
    const all = Object.values(s.rooms).flatMap((r) => r.findings);
    for (const room of Object.values(s.rooms)) {
      room.explored = true;
      room.objects = [];
      room.restored = room.id !== "Hall" && room.id !== "R01";
    }
    s.removed = all.filter((t) => !["WM-01", "BM-01"].includes(t.id));
    s.players[0].inventory = all.filter((t) =>
      ["WM-01", "BM-01"].includes(t.id),
    );
    s.players.forEach((p) => {
      p.controller = "bot";
      p.room = "R01";
    });
    s.players[0].courage = 7;
    s.players[1].courage = 30;
    s.rage = 34;
    const colors = Object.values(s.rooms)
      .filter((r) => r.restored)
      .map((r) => r.color!);
    s.mosaic = [...colors, null];
    s.mosaicOwners = [...colors.map(() => "P2"), null];
    expect(chooseBotAction(s)?.command.type).toBe("TRANSFER");
    for (let i = 0; i < 60 && s.outcome === "playing"; i++) {
      const decision = chooseBotAction(s);
      expect(decision).not.toBeNull();
      s = applyBotAction(s, decision!);
    }
    expect(s.outcome).toBe("victory");
    expect(s.players[0].dead).toBe(false);
  });
  it("uses owned matching Sigils to activate a learned permanent Spell", () => {
    const s = initialState(["A", "B"], "bot-spell");
    const p = s.players[0];
    p.controller = "bot";
    s.moved = true;
    s.phase = "POST_MOVE_ACTIONS";
    s.decks.Spell = s.decks.Spell.filter((id) => id !== "SP-03");
    p.inventory.push({ id: "SP-03", card: "SP-03", kind: "Spell" });
    p.spellSlots[0] = "SP-03";
    p.knowledge[0] = true;
    for (const color of byId["SP-03"].casting_modes![1].sigil_slots)
      grantSigil(s, p.id, color);
    const decision = chooseBotAction(s)!;
    expect(decision.command.type).toBe("CAST_SPELL");
    const after = applyBotAction(s, decision);
    expect(after.blackMirror.bindings["SP-03"]).toBeDefined();
    expect(chooseBotAction(loadSave(JSON.stringify(after)))?.command).toEqual(
      chooseBotAction(after)?.command,
    );
  });
  it.each(blackMirrors.map((card) => card.id))(
    "resolves %s without a human dialog or skipping the curse",
    (card) => {
      let s = initialState(["A", "B"], `bot-curse-${card}`);
      for (const room of Object.values(s.rooms)) {
        room.explored = true;
        room.objects = structuredClone(room.findings);
      }
      s.players[0].room = "R01";
      for (const id of ["WM-01", card]) {
        const room = Object.values(s.rooms).find((r) =>
          r.objects.some((t) => t.id === id),
        )!;
        s.players[0].inventory.push(
          ...room.objects.splice(
            room.objects.findIndex((t) => t.id === id),
            1,
          ),
        );
      }
      s = reduce(s, {
        type: "PLACE_MIRRORS",
        playerId: "P1",
        whiteId: "WM-01",
        blackId: card,
      });
      s.occuldor = "Hall";
      s = reduce(s, { type: "COLLIDE", playerId: "P1" });
      s.players[0].controller = "bot";
      for (let i = 0; i < 40 && (s.pending || s.blackMirror.resolution); i++) {
        const decision = chooseBotAction(s);
        expect(
          decision,
          JSON.stringify(s.blackMirror.resolution?.choice),
        ).not.toBeNull();
        if (decision!.command.type === "CONTINUE_COLLISION")
          expect(decision!.command.penalty).toBe("apply");
        s = applyBotAction(s, decision!);
      }
      expect(s.pending).toBeNull();
      expect(s.blackMirror.resolution).toBeNull();
      expect(s.rooms.R01.restored).toBe(true);
      expect(s.mosaic.filter(Boolean)).toHaveLength(1);
    },
  );
  it("leaves human turns untouched and migrates old saves to human control", () => {
    const s = initialState(["Human", "Bot"], "bot-save");
    expect(chooseBotAction(s)).toBeNull();
    s.players[1].controller = "bot";
    expect(loadSave(JSON.stringify(s)).players[1].controller).toBe("bot");
    const legacy = JSON.parse(JSON.stringify(s));
    delete legacy.botMemory;
    legacy.players.forEach((p: { controller?: string }) => delete p.controller);
    expect(
      loadSave(JSON.stringify(legacy)).players.every(
        (p) => p.controller === "human",
      ),
    ).toBe(true);
  });
  it("does not use hidden findings, hidden colors or shuffled decks to choose exploration", () => {
    const s = initialState(["A", "B"], "fair-bot");
    s.players[0].controller = "bot";
    const hidden = structuredClone(s);
    const ids = Object.keys(hidden.rooms).filter((id) => id !== "Hall");
    const rooms = ids.map((id) => structuredClone(hidden.rooms[id]));
    ids.forEach((id, i) => {
      hidden.rooms[id].findings = rooms[(i + 1) % rooms.length].findings;
      hidden.rooms[id].color = rooms[(i + 1) % rooms.length].color;
    });
    Object.values(hidden.decks).forEach((deck) => deck.reverse());
    expect(chooseBotAction(hidden)?.command).toEqual(
      chooseBotAction(s)?.command,
    );
  });
  it.each(["bot-castle-a", "bot-castle-b", "bot-castle-c"])(
    "plays legal autonomous turns and handles required dialogs: %s",
    (seed) => {
      let s = initialState(["Rowan", "Elara", "Mira"], seed);
      s.players.forEach((p) => {
        p.controller = "bot";
      });
      const trace: string[] = [];
      for (let i = 0; i < 180 && s.outcome === "playing"; i++) {
        const decision = chooseBotAction(s);
        expect(
          decision,
          JSON.stringify({
            turn: s.turn,
            pending: s.pending,
            choice: s.blackMirror.resolution?.choice,
            trace: trace.slice(-12),
          }),
        ).not.toBeNull();
        const expected = reduce(s, decision!.command);
        trace.push(JSON.stringify(decision!.command));
        s = applyBotAction(s, decision!);
        expect(s.turn).toBe(expected.turn);
      }
      expect(s.turn).toBeGreaterThan(8);
      expect(
        Object.values(s.rooms).filter((r) => r.explored).length,
      ).toBeGreaterThan(8);
      expect(s.mosaic.filter(Boolean).length).toBeGreaterThan(2);
    },
    120000,
  );
});
