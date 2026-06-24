import { state } from "./state.js";
import { dom } from "./dom.js";
import { SNAKES, LADDERS } from "./config.js";
import { createPlayersFromInputs } from "./players.js";
import { renderScoreboard, updateTurnUI, addLog } from "./ui.js";
import { setDiceFace, animateDice } from "./dice.js";
import {
  buildTokenElementsDOM,
  repositionAllTokens,
  updateTokenDOMPosition
} from "./board.js";
import {
  playDice,
  playMove,
  playLadder,
  playSnake,
  playWin
} from "./sound.js";

const delay = ms => new Promise(res => setTimeout(res, ms));

export function applySnakesAndLadders(pos) {
  const snake = SNAKES.find(s => s.from === pos);
  if (snake) return { final: snake.to, type: "snake", to: snake.to };

  const ladder = LADDERS.find(l => l.from === pos);
  if (ladder) return { final: ladder.to, type: "ladder", to: ladder.to };

  return null;
}

export function lockControls(lock) {
  state.isAnimating = lock;
  dom.rollBtn.disabled = lock || state.gameOver;
  dom.resetBtn.disabled = lock;
  dom.newGameBtn.disabled = lock;
  dom.randomizeBtn.disabled = lock;
  dom.playerCountEl.disabled = lock;
}

export function completeTurn() {
  if (state.gameOver) return;

  if (state.lastDice === 6) {
    const player = state.players[state.currentPlayerIndex];
    addLog(`🎉 ${player.name} rolled 6 and gets another turn!`);
    updateTurnUI("Bonus Roll!");
    lockControls(false);
    return;
  }

  state.currentPlayerIndex =
    (state.currentPlayerIndex + 1) % state.players.length;

  updateTurnUI("Ready to roll");
  lockControls(false);
}

export function resetGame() {
  state.players = createPlayersFromInputs();
  state.currentPlayerIndex = 0;
  state.gameOver = false;
  state.lastDice = null;

  dom.winnerOverlay.style.display = "none";
  dom.gameLog.innerHTML = "";

  setDiceFace(1);
  dom.diceValueText.textContent = "-";

  buildTokenElementsDOM();
  repositionAllTokens(true);

  renderScoreboard();
  updateTurnUI("Ready to roll");
  addLog("New match initialized. Tokens placed at step 1.");
  lockControls(false);
}

export async function rollDice() {
  if (state.gameOver || state.isAnimating) return;

  lockControls(true);
  playDice();

  const pIdx = state.currentPlayerIndex;
  const player = state.players[pIdx];
  const diceValue = Math.floor(Math.random() * 6) + 1;
  state.lastDice = diceValue;

  animateDice(diceValue, async () => {
    let currentPos = player.position;
    let target = currentPos + diceValue;

    if (target > 100) {
      addLog(
        `${player.name} rolled ${diceValue}. Needs exact roll to reach 100.`
      );
      await delay(600);
      completeTurn();
      return;
    }

    addLog(`${player.name} rolled ${diceValue}. Moving forward...`);

    const tokenEl = document.getElementById(`token-cone-${pIdx}`);

    if (tokenEl) {
      tokenEl.style.transition = "left 0.22s linear, top 0.22s linear";
    }

    for (let step = currentPos + 1; step <= target; step++) {
      player.position = step;
      updateTokenDOMPosition(pIdx, step);
      playMove();
      await delay(240);
    }

    const jump = applySnakesAndLadders(target);

    if (jump) {
      await delay(400);

      if (tokenEl) {
        if (jump.type === "ladder") {
          tokenEl.style.transition = "left 0.8s ease-out, top 0.8s ease-out";
          playLadder();
          addLog(`✨ ${player.name} found a Ladder! Climbs to ${jump.to}.`);
        } else {
          tokenEl.style.transition =
            "left 0.65s cubic-bezier(0.4, 0, 1, 1), top 0.65s cubic-bezier(0.4, 0, 1, 1)";
          playSnake();
          addLog(`⚠ Snake bite! ${player.name} slides to ${jump.to}.`);
        }
      }

      player.position = jump.final;
      updateTokenDOMPosition(pIdx, jump.final);
      await delay(850);
    } else {
      addLog(`${player.name} settled on step ${player.position}.`);
      await delay(200);
    }

    if (tokenEl) tokenEl.style.transition = "";

    renderScoreboard();

    if (player.position === 100) {
      state.gameOver = true;
      dom.winnerOverlay.style.display = "flex";
      dom.winnerMessage.textContent =
        `${player.name} has crossed the threshold and claimed victory!`;

      playWin();
      addLog(`🏆 ${player.name} wins the match!`);
      updateTurnUI("Winner!");
      lockControls(false);
    } else {
      completeTurn();
    }
  });
}