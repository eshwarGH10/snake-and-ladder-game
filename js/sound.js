const BASE = "/snake-and-ladder-game/assets/sounds/";

const diceSound = new Audio(BASE + "dice.mp3");
const moveSound = new Audio(BASE + "move.mp3");
const ladderSound = new Audio(BASE + "ladder.mp3");
const snakeSound = new Audio(BASE + "snake.mp3");
const winSound = new Audio(BASE + "win.mp3");

moveSound.volume = 0.35;
diceSound.volume = 0.7;
ladderSound.volume = 0.7;
snakeSound.volume = 0.7;
winSound.volume = 0.8;

function safePlay(audio) {
  audio.currentTime = 0;
  audio.play().catch(err => console.log("Audio error:", err));
}

export function playDice() {
  safePlay(diceSound);
}

export function playMove() {
  safePlay(moveSound);
}

export function playLadder() {
  safePlay(ladderSound);
}

export function playSnake() {
  safePlay(snakeSound);
}

export function playWin() {
  safePlay(winSound);
}