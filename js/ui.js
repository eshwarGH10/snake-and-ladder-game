import { dom } from "./dom.js";
import { state } from "./state.js";

export function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

export function renderScoreboard() {
  dom.scoreboardBody.innerHTML = "";

  const sorted = [...state.players].sort(
    (a, b) => b.position - a.position
  );

  sorted.forEach(player => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>
        <div class="name-cell">
          <span class="token-dot" style="background:${player.color};"></span>
          <span>${escapeHtml(player.name)}</span>
        </div>
      </td>
      <td><b>${player.position}</b></td>
    `;

    dom.scoreboardBody.appendChild(tr);
  });
}

export function updateTurnUI(message = "Ready to roll") {
  const player = state.players[state.currentPlayerIndex];
  if (!player) return;

  dom.currentPlayerNameEl.textContent = player.name;
  dom.currentTokenEl.style.background = player.color;
  dom.turnTextEl.textContent = message;
}

export function addLog(message) {
  const item = document.createElement("div");
  item.className = "log-item";
  item.textContent = message;
  dom.gameLog.prepend(item);
}