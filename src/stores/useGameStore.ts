import { create } from "zustand";
import { emitGameSounds } from "../audio/gameSounds";
import { applyBotAction, botActor } from "../game/bots/planner";
import {
  Command,
  State,
  initialState,
  loadSave,
  reduce,
} from "../game/domain/engine";
const key = "the-mirrors-save-v1";
interface Store {
  game: State | null;
  error: string;
  notice: string;
  botsPaused: boolean;
  botStatus: string;
  setBotsPaused: (paused: boolean) => void;
  setBotStatus: (status: string) => void;
  setController: (id: string, controller: "human" | "bot") => void;
  start: (
    names: string[],
    seed: string,
    controllers?: ("human" | "bot")[],
  ) => void;
  dispatch: (command: Command, source?: "human" | "bot") => boolean;
  resume: () => void;
  save: () => void;
  home: () => void;
}
export const useGameStore = create<Store>((set, get) => ({
  game: null,
  error: "",
  notice: "",
  botsPaused: false,
  botStatus: "",
  setBotsPaused: (botsPaused) => set({ botsPaused }),
  setBotStatus: (botStatus) => set({ botStatus }),
  setController: (id, controller) => {
    const current = get().game;
    if (!current) return;
    const game = structuredClone(current);
    const player = game.players.find((p) => p.id === id);
    if (!player) return;
    player.controller = controller;
    if (controller === "human" && game.players[game.active].id === id)
      game.privacy = true;
    set({ game, botStatus: "", error: "" });
    get().save();
  },
  start: (names, seed, controllers) => {
    try {
      // Generate fresh entropy only at the new-game boundary, keeping the engine
      // deterministic and saved expeditions reproducible.
      const game = initialState(
        names,
        seed.trim() ? seed : crypto.randomUUID(),
      );
      game.players.forEach((p, i) => {
        p.controller = controllers?.[i] ?? "human";
      });
      set({ game, error: "", notice: "", botsPaused: false, botStatus: "" });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },
  dispatch: (command, source = "human") => {
    try {
      const before = get().game!;
      const actor = botActor(before);
      if (source === "human" && actor?.controller === "bot")
        throw Error("Pause and take control of this bot to act for it.");
      if (source === "bot" && (actor?.controller !== "bot" || get().botsPaused))
        return false;
      const game =
        source === "bot"
          ? applyBotAction(before, {
              command,
              reason: get().botStatus,
              score: 0,
            })
          : reduce(before, command);
      set({ game, error: "", notice: "" });
      emitGameSounds(before, game, command);
      try {
        localStorage.setItem(key, JSON.stringify(game));
      } catch {
        set({ notice: "Autosave unavailable. Keep this tab open." });
      }
      return true;
    } catch (e) {
      set({ error: (e as Error).message });
      return false;
    }
  },
  resume: () => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) throw Error("No saved game yet. Begin a new expedition.");
      const game = loadSave(raw);
      game.privacy = true;
      set({
        game,
        error: "",
        notice: "Saved expedition restored.",
        botsPaused: false,
        botStatus: "",
      });
    } catch (e) {
      set({ error: (e as Error).message });
    }
  },
  save: () => {
    try {
      localStorage.setItem(key, JSON.stringify(get().game));
      set({ notice: "Expedition saved on this browser.", error: "" });
    } catch {
      set({ error: "This browser could not save the game." });
    }
  },
  home: () => set({ game: null, error: "", notice: "" }),
}));
