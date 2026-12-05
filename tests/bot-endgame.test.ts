import { it, expect } from "vitest";
import { initialState } from "../src/game/domain/engine";
import { chooseBotAction, applyBotAction } from "../src/game/bots/planner";

it("finishes an autonomous expedition with a rules-valid victory or defeat", () => {
  let state = initialState(["A", "B", "C"], "bot-castle-a");
  state.players.forEach((p) => {
    p.controller = "bot";
  });
  for (let i = 0; i < 1400 && state.outcome === "playing"; i++) {
    const decision = chooseBotAction(state);
    expect(decision, `No bot action on turn ${state.turn}`).not.toBeNull();
    state = applyBotAction(state, decision!);
  }
  expect(state.outcome).not.toBe("playing");
  if (state.outcome === "victory")
    expect(state.mosaic.filter(Boolean)).toHaveLength(35);
  else expect(state.players.every((player) => player.dead)).toBe(true);
}, 120000);
