import { state } from "./state.js";
import { dom } from "./dom.js";
import { SNAKES, LADDERS } from "./config.js";

export function buildBoard() {
  dom.boardGrid.innerHTML = "";
  const bgColors = ["bg-green", "bg-blue", "bg-yellow", "bg-white"];

  for (let visualRow = 0; visualRow < 10; visualRow++) {
    const actualRowFromBottom = 9 - visualRow;

    for (let col = 0; col < 10; col++) {
      const cellNumber = actualRowFromBottom * 10 + col + 1;

      const cell = document.createElement("div");
      const colorClass = bgColors[(visualRow * 3 + col) % 4];
      cell.className = `cell ${colorClass}`;
      cell.dataset.number = cellNumber;

      const num = document.createElement("div");
      num.className = "cell-num";
      num.textContent = cellNumber;

      cell.appendChild(num);
      dom.boardGrid.appendChild(cell);
    }
  }
}

export function getCellCenter(cellNumber) {
  const rect = dom.boardArea.getBoundingClientRect();
  const cellSize = rect.width / 10;
  const index = cellNumber - 1;
  const rowFromBottom = Math.floor(index / 10);
  const col = index % 10;
  const visualRow = 9 - rowFromBottom;

  return {
    x: col * cellSize + cellSize / 2,
    y: visualRow * cellSize + cellSize / 2
  };
}

export function resizeCanvas() {
  const wrapRect = dom.boardWrap.getBoundingClientRect();
  const headHeight = dom.boardHead.offsetHeight;

  const availWidth = wrapRect.width - 24;
  const availHeight = wrapRect.height - headHeight - 24;
  const size = Math.max(150, Math.min(availWidth, availHeight));

  dom.boardArea.style.width = size + "px";
  dom.boardArea.style.height = size + "px";

  dom.canvas.width = size * window.devicePixelRatio;
  dom.canvas.height = size * window.devicePixelRatio;
  dom.canvas.style.width = size + "px";
  dom.canvas.style.height = size + "px";

  const ctx = dom.canvas.getContext("2d");
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);

  drawPaths();
  repositionAllTokens(true);
}

export function drawPaths() {
  const ctx = dom.canvas.getContext("2d");
  const rect = dom.boardArea.getBoundingClientRect();
  ctx.clearRect(0, 0, rect.width, rect.height);

  LADDERS.forEach(ladder => drawLadder(ladder.from, ladder.to));
  SNAKES.forEach(snake => drawSnake(snake.from, snake.to, snake.color));
}

function drawLadder(from, to) {
  const ctx = dom.canvas.getContext("2d");
  const start = getCellCenter(from);
  const end = getCellCenter(to);

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy);

  const ux = dx / len;
  const uy = dy / len;

  const px = -uy;
  const py = ux;
  const railOffset = Math.max(4, len * 0.035);

  const woodColor = "#d97706";
  const woodOutline = "#78350f";

  const drawRail = (sx, sy, ex, ey) => {
    ctx.strokeStyle = woodOutline;
    ctx.lineWidth = Math.max(3, len * 0.02);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = woodColor;
    ctx.lineWidth = Math.max(1.5, len * 0.012);
    ctx.stroke();
  };

  drawRail(
    start.x + px * railOffset,
    start.y + py * railOffset,
    end.x + px * railOffset,
    end.y + py * railOffset
  );

  drawRail(
    start.x - px * railOffset,
    start.y - py * railOffset,
    end.x - px * railOffset,
    end.y - py * railOffset
  );

  const rungsCount = Math.max(4, Math.floor(len / 18));

  for (let i = 1; i < rungsCount; i++) {
    const t = i / rungsCount;
    const cx = start.x + dx * t;
    const cy = start.y + dy * t;

    ctx.strokeStyle = woodOutline;
    ctx.lineWidth = Math.max(2, len * 0.016);
    ctx.beginPath();
    ctx.moveTo(cx + px * railOffset, cy + py * railOffset);
    ctx.lineTo(cx - px * railOffset, cy - py * railOffset);
    ctx.stroke();

    ctx.strokeStyle = woodColor;
    ctx.lineWidth = Math.max(1, len * 0.008);
    ctx.stroke();
  }
}

function drawSnake(from, to, color) {
  const ctx = dom.canvas.getContext("2d");
  const start = getCellCenter(from);
  const end = getCellCenter(to);

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy);

  const perpX = -dy / dist;
  const perpY = dx / dist;
  const wave = Math.min(30, dist * 0.22);

  const cp1x = start.x + dx * 0.3 + perpX * wave;
  const cp1y = start.y + dy * 0.3 + perpY * wave;
  const cp2x = start.x + dx * 0.7 - perpX * wave;
  const cp2y = start.y + dy * 0.7 - perpY * wave;

  const snakeWidth = Math.max(4, dist * 0.035);

  ctx.strokeStyle = "#020617";
  ctx.lineWidth = snakeWidth + 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, end.x, end.y);
  ctx.stroke();

  ctx.strokeStyle = color;
  ctx.lineWidth = snakeWidth;
  ctx.stroke();

  const angle = Math.atan2(dy, dx);

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(start.x, start.y, snakeWidth * 1.1, 0, Math.PI * 2);
  ctx.fill();

  const eyeOffsetX = Math.cos(angle - Math.PI / 2) * (snakeWidth * 0.4);
  const eyeOffsetY = Math.sin(angle - Math.PI / 2) * (snakeWidth * 0.4);

  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.arc(start.x + eyeOffsetX, start.y + eyeOffsetY, snakeWidth * 0.28, 0, Math.PI * 2);
  ctx.arc(start.x - eyeOffsetX, start.y - eyeOffsetY, snakeWidth * 0.28, 0, Math.PI * 2);
  ctx.fill();
}

export function buildTokenElementsDOM() {
  dom.tokensLayer.innerHTML = "";

  state.players.forEach((player, idx) => {
    const cone = document.createElement("div");
    cone.className = "token-cone";
    cone.id = `token-cone-${idx}`;
    cone.style.color = player.color;

    cone.innerHTML = `
      <svg viewBox="0 0 20 30" style="width:100%;height:100%;">
        <path d="M10,2 L2,25 Q10,29 18,25 Z" fill="currentColor"/>
        <path d="M10,2 L18,25 Q10,29 10,29 Z" fill="rgba(0,0,0,0.22)"/>
        <path d="M10,2 L2,25 Q10,29 10,29 Z" fill="rgba(255,255,255,0.18)"/>
      </svg>
    `;

    dom.tokensLayer.appendChild(cone);
  });
}

export function updateTokenDOMPosition(pIdx, cellNumber, snap = false) {
  const token = document.getElementById(`token-cone-${pIdx}`);
  if (!token) return;

  const coord = getCellCenter(cellNumber);

  const offsets = [
    { x: -3, y: 0 },
    { x: 3, y: 0 },
    { x: -3, y: -4 },
    { x: 3, y: -4 },
    { x: -3, y: 4 },
    { x: 3, y: 4 }
  ];

  const offset = offsets[pIdx] || { x: 0, y: 0 };

  if (snap) token.style.transition = "none";

  token.style.left = `${coord.x + offset.x}px`;
  token.style.top = `${coord.y + offset.y}px`;

  if (snap) {
    token.offsetHeight;
    token.style.transition = "";
  }
}

export function repositionAllTokens(snap = false) {
  state.players.forEach((player, idx) => {
    updateTokenDOMPosition(idx, player.position, snap);
  });
}