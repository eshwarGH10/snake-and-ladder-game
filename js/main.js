import { dom } from "./dom.js";
import { createPlayerInputs, randomizeNames } from "./players.js";
import { buildBoard, resizeCanvas } from "./board.js";
import { resetGame, rollDice } from "./game.js";

console.log("Snake & Ladder initialized");

dom.playerCountEl.addEventListener("change", () => {
  createPlayerInputs();
  resetGame();
});

dom.newGameBtn.addEventListener("click", resetGame);
dom.randomizeBtn.addEventListener("click", randomizeNames);
dom.rollBtn.addEventListener("click", rollDice);
dom.resetBtn.addEventListener("click", resetGame);
dom.playAgainBtn.addEventListener("click", resetGame);

window.addEventListener("resize", resizeCanvas);

// Bootstrap
createPlayerInputs();
buildBoard();

setTimeout(() => {
  resizeCanvas();
  resetGame();
}, 60);