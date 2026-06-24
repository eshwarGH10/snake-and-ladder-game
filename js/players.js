import { dom } from "./dom.js";
import { PLAYER_COLORS, DEFAULT_NAMES } from "./config.js";

export function createPlayerInputs() {
  const count = Number(dom.playerCountEl.value);
  dom.playerConfigEl.innerHTML = "";

  for (let i = 0; i < 6; i++) {
    const row = document.createElement("div");
    row.className = "player-row";
    row.style.display = i < count ? "grid" : "none";

    const dot = document.createElement("div");
    dot.className = "token-dot";
    dot.style.background = PLAYER_COLORS[i];

    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 14;
    input.value = DEFAULT_NAMES[i] || `Player ${i + 1}`;
    input.id = `playerName${i}`;

    const badge = document.createElement("div");
    badge.className = "mini-badge";
    badge.textContent = i + 1;

    row.appendChild(dot);
    row.appendChild(input);
    row.appendChild(badge);

    dom.playerConfigEl.appendChild(row);
  }
}

export function createPlayersFromInputs() {
  const count = Number(dom.playerCountEl.value);
  const players = [];

  for (let i = 0; i < count; i++) {
    const name =
      document.getElementById(`playerName${i}`).value.trim() ||
      `Player ${i + 1}`;

    players.push({
      id: i,
      name,
      color: PLAYER_COLORS[i],
      position: 1
    });
  }

  return players;
}

export function randomizeNames() {
  const pool = [
    ...DEFAULT_NAMES,
    "Riya",
    "Arjun",
    "Sana",
    "Vihaan",
    "Isha",
    "Noah"
  ].sort(() => Math.random() - 0.5);

  for (let i = 0; i < 6; i++) {
    const input = document.getElementById(`playerName${i}`);
    if (input) {
      input.value = pool[i] || `Player ${i + 1}`;
    }
  }
}