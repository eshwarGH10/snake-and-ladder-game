import { dom } from "./dom.js";

export function setDiceFace(value) {
  const pips = [...document.querySelectorAll(".pip")];
  pips.forEach(p => p.classList.remove("show"));

  const map = {
    1: [5],
    2: [1, 9],
    3: [1, 5, 9],
    4: [1, 3, 7, 9],
    5: [1, 3, 5, 7, 9],
    6: [1, 3, 4, 6, 7, 9]
  };

  (map[value] || []).forEach(pos => {
    const pip = document.querySelector(`.pip[data-pos="${pos}"]`);
    if (pip) pip.classList.add("show");
  });

  dom.diceValueText.textContent = value;
}

export function animateDice(finalValue, done) {
  let count = 0;
  const max = 8;

  const interval = setInterval(() => {
    const temp = Math.floor(Math.random() * 6) + 1;
    setDiceFace(temp);
    count++;

    if (count >= max) {
      clearInterval(interval);
      setDiceFace(finalValue);
      done();
    }
  }, 60);
}