const diceSound = new Audio("../assets/sounds/dice.mp3");
const moveSound = new Audio("../assets/sounds/move.mp3");
const ladderSound = new Audio("../assets/sounds/ladder.mp3");
const snakeSound = new Audio("../assets/sounds/snake.mp3");
const winSound = new Audio("../assets/sounds/win.mp3");

moveSound.volume = 0.35;
diceSound.volume = 0.7;
ladderSound.volume = 0.7;
snakeSound.volume = 0.7;
winSound.volume = 0.8;

export function playDice() {
  diceSound.currentTime = 0;
  diceSound.play();
}

export function playMove() {
  moveSound.currentTime = 0;
  moveSound.play();
}

export function playLadder() {
  ladderSound.currentTime = 0;
  ladderSound.play();
}

export function playSnake() {
  snakeSound.currentTime = 0;
  snakeSound.play();
}

export function playWin() {
  winSound.currentTime = 0;
  winSound.play();
}