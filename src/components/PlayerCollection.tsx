import { availableSigils } from "../game/systems/sigils";
import { isCarrier } from "../game/systems/companions";
import type { State, Token } from "../game/domain/engine";
import { GameIcon } from "./GameIcon";
import { TokenIcon } from "./TokenIcon";
import { evaluateSecretCondition } from "../game/systems/secrets";
import { secretById } from "../game/cards/secrets";

export function PlayerCollection({
  player,
  onInspect,
  state,
}: {
  player: State["players"][number];
  onInspect: (token: Token) => void;
  state?: State;
}) {
  return (
    <div className="player-collection">
      <h3>
        Followers - {player.companions.filter((t) => !isCarrier(t)).length}
      </h3>
      <div className="collection-icons">
        {player.companions
          .filter((t) => !isCarrier(t))
          .map((token) => (
            <TokenIcon
              key={token.id}
              token={token}
              onInspect={onInspect}
              context={
                token.linkedGroupId
                  ? "Linked Ghost Twins - Stray Follower"
                  : "attached companion"
              }
            />
          ))}
      </div>
      <h3>SECRETS · {player.secrets.length}</h3>
      <div className="collection-icons">
        {player.secrets.map((id, i) => (
          <button
            disabled={player.controller === "bot"}
            className={`inventory-icon${player.controller !== "bot" && state && !state.privacy && state.players[state.active].id === player.id && evaluateSecretCondition(secretById[id], player.id, state).eligible ? " secret-eligible" : ""}`}
            key={id}
            aria-label={`Inspect private Secret ${i + 1}`}
            title={player.controller === "bot" ? "This bot's unrevealed Secret is private" : `Private Secret ${i + 1}`}
            onClick={() => onInspect({ id, card: id, kind: "Secret" })}
          >
            <GameIcon name="Secret" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function PlayerSigils({
  player,
  state,
}: {
  player: State["players"][number];
  state?: State;
}) {
  return (
    <div className="sigils-above-knowledge">
      {" "}
      <h3>
        Mirror Sigils ·{" "}
        {state
          ? availableSigils(state, player.id).length
          : player.sigils.length}
      </h3>
      <div className="player-sigils" aria-label="Your Mirror Sigils">
        {(state
          ? availableSigils(state, player.id).map((t) => t.color)
          : player.sigils
        ).map((color, i) => (
          <span
            key={i}
            title={`${color} Sigil · available for future Spells`}
            aria-label={`${color} Sigil`}
          >
            <GameIcon name={color} />
          </span>
        ))}
      </div>
      {!(state
        ? availableSigils(state, player.id).length
        : player.sigils.length) && (
        <p className="empty">
          {state &&
          (state.spells.quick.some((q) => q.owner === player.id) ||
            player.spellSlots.some(
              (id) => id && state.blackMirror.bindings[id]?.length,
            ))
            ? "No free Sigils."
            : "Restore a fragment to gain its Sigil."}
        </p>
      )}
    </div>
  );
}
