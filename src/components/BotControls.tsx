"use client";
import { useEffect } from "react";
import { useGameStore } from "../stores/useGameStore";
import { chooseBotAction, botActor } from "../game/bots/planner";

/** One cancellable action per tick. No bot work during a human decision or after leaving the table. */
export function useBotDriver() {
  const game = useGameStore((s) => s.game);
  const paused = useGameStore((s) => s.botsPaused);
  useEffect(() => {
    if (
      !game ||
      paused ||
      game.outcome !== "playing" ||
      botActor(game)?.controller !== "bot"
    )
      return;
    const timer = setTimeout(() => {
      const store = useGameStore.getState();
      if (store.game !== game || store.botsPaused) return;
      try {
        const decision = chooseBotAction(game);
        if (!decision) {
          store.setBotStatus(
            "Bot could not find a legal action. Take control to review this position.",
          );
          store.setBotsPaused(true);
          return;
        }
        store.setBotStatus(decision.reason);
        if (!store.dispatch(decision.command, "bot")) store.setBotsPaused(true);
      } catch {
        store.setBotStatus(
          "Bot planning stopped. Take control to continue this position.",
        );
        store.setBotsPaused(true);
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [game, paused]);
}

export function BotControls() {
  const { game, botsPaused, botStatus, setBotsPaused, setController } =
    useGameStore();
  if (!game) return null;
  const actor = botActor(game)!;
  return (
    <section className="bot-controls" aria-label="Bot controls">
      <div>
        <strong>
          {actor.controller === "bot" ? `${actor.name} · BOT` : "Bot players"}
        </strong>
        <p role="status">
          {botsPaused ? "Automation paused. " : ""}
          {botStatus || "Bots play automatically when their turn begins."}
        </p>
      </div>
      <button onClick={() => setBotsPaused(!botsPaused)}>
        {botsPaused ? "Resume bots" : "Pause bots"}
      </button>
      {actor.controller === "bot" && (
        <button onClick={() => setController(actor.id, "human")}>
          Take control of {actor.name}
        </button>
      )}
      <details>
        <summary>Player controls</summary>
        {game.players.map((p) => (
          <label key={p.id}>
            {p.name}
            <select
              aria-label={`${p.name} controller`}
              value={p.controller}
              onChange={(e) =>
                setController(p.id, e.target.value as "human" | "bot")
              }
            >
              <option value="human">Human</option>
              <option value="bot">Bot</option>
            </select>
          </label>
        ))}
      </details>
    </section>
  );
}
