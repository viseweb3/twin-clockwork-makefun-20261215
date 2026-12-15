// The Clockmaker's Double — game state, input, timer and rendering.
// Two canvases show the same scene; the right one carries the changes.

import { SCENES, PICTURE_W, PICTURE_H } from "./scenes.js";
import { sfx } from "./audio.js";

const leftCanvas = document.getElementById("leftPic");
const rightCanvas = document.getElementById("rightPic");
const leftCtx = leftCanvas.getContext("2d");
const rightCtx = rightCanvas.getContext("2d");
const els = {
  scene: document.querySelector("#scenePill b"),
  remain: document.querySelector("#remainPill b"),
  time: document.querySelector("#timePill b"),
  timePill: document.getElementById("timePill"),
  score: document.querySelector("#scorePill b"),
  streak: document.querySelector("#streakPill b"),
  hintCount: document.getElementById("hintCount"),
  hintBtn: document.getElementById("hintBtn"),
  message: document.getElementById("message"),
  foundList: document.getElementById("foundList"),
  menu: document.getElementById("menuOverlay"),
  end: document.getElementById("endOverlay"),
  pause: document.getElementById("pauseOverlay"),
  endTitle: document.getElementById("endTitle"),
  endBody: document.getElementById("endBody"),
  nextBtn: document.getElementById("nextBtn"),
};

const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const game = {
  sceneIndex: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsLeft: 3,
  timeLeft: 0,
  running: false,
  paused: false,
  finished: false,
  hintSpot: null,
  hintUntil: 0,
  wrongMarks: [],
  lens: { x: PICTURE_W / 2, y: PICTURE_H / 2, side: "right", visible: false },
  lastTickSecond: -1,
};

function scene() {
  return SCENES[game.sceneIndex];
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function say(html) {
  els.message.innerHTML = html;
}

function refreshHud() {
  const sc = scene();
  els.scene.textContent = `${game.sceneIndex + 1} / ${SCENES.length}`;
  els.remain.textContent = String(sc.differences.length - game.found.size);
  els.time.textContent = fmtTime(game.timeLeft);
  els.timePill.classList.toggle("danger", game.timeLeft <= 20 && game.running);
  els.score.textContent = String(game.score);
  els.streak.textContent = `×${game.streak}`;
  els.hintCount.textContent = String(game.hintsLeft);
  els.hintBtn.disabled = game.hintsLeft <= 0 || !game.running || game.finished;
  const labels = [...game.found].map((i) => sc.differences[i].label);
  els.foundList.textContent = labels.length
    ? `Found: ${labels.join(" · ")}`
    : "Nothing found yet — trust nothing, not even the cat.";
}

function startScene(index, keepScore = true) {
  game.sceneIndex = index;
  game.found = new Set();
  game.streak = 0;
  game.mistakes = 0;
  game.hintsLeft = 3;
  game.timeLeft = scene().seconds;
  game.running = true;
  game.paused = false;
  game.finished = false;
  game.hintSpot = null;
  game.wrongMarks = [];
  game.lastTickSecond = -1;
  if (!keepScore) game.score = 0;
  els.menu.classList.remove("open");
  els.end.classList.remove("open");
  els.pause.classList.remove("open");
  say(`<b>${scene().title}</b> — ${scene().subtitle} ` +
      `<b>${scene().differences.length} differences</b> are hiding.`);
  refreshHud();
}

function endScene(won) {
  game.finished = true;
  game.running = false;
  const sc = scene();
  const foundCount = game.found.size;
  if (won) {
    const bonus = Math.ceil(game.timeLeft) * 10;
    game.score += bonus;
    sfx.win();
    els.endTitle.textContent = "✦ Every lie uncovered ✦";
    els.endBody.innerHTML =
      `You found all <b>${sc.differences.length}</b> differences in ` +
      `<b>${sc.title}</b> with ${fmtTime(game.timeLeft)} to spare.<br>` +
      `Time bonus <b>+${bonus}</b> · Mistakes ${game.mistakes} · ` +
      `Best streak ×${game.bestStreak}<br>Total score <b>${game.score}</b>`;
  } else {
    sfx.lose();
    const missing = sc.differences
      .filter((_, i) => !game.found.has(i))
      .map((d) => d.label)
      .join(" · ");
    els.endTitle.textContent = "The sand ran out";
    els.endBody.innerHTML =
      `You found <b>${foundCount} of ${sc.differences.length}</b> in ` +
      `<b>${sc.title}</b>.<br>Still hiding: ${missing}<br>` +
      `Total score <b>${game.score}</b>`;
  }
  els.nextBtn.textContent =
    game.sceneIndex + 1 < SCENES.length ? "Next painting →" : "Back to the first painting →";
  els.end.classList.add("open");
  refreshHud();
}

function markAt(x, y) {
  if (!game.running || game.paused || game.finished) return;
  const sc = scene();
  let best = -1;
  let bestDist = Infinity;
  sc.differences.forEach((d, i) => {
    if (game.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  });
  if (best >= 0) {
    game.found.add(best);
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const points = 100 + (game.streak - 1) * 25;
    game.score += points;
    if (game.hintSpot === best) game.hintSpot = null;
    sfx.found(game.streak);
    const left = sc.differences.length - game.found.size;
    say(`<span class="good">✓ ${sc.differences[best].label}!</span> ` +
        `+${points} points — ${left} still hidden.`);
    refreshHud();
    if (left === 0) endScene(true);
  } else {
    game.streak = 0;
    game.mistakes += 1;
    game.timeLeft = Math.max(0, game.timeLeft - 5);
    game.wrongMarks.push({ x, y, until: performance.now() + 900 });
    sfx.wrong();
    say(`<span class="bad">✗ Nothing changed there.</span> Five seconds melt away…`);
    refreshHud();
    if (game.timeLeft <= 0) endScene(false);
  }
}

function useHint() {
  if (!game.running || game.paused || game.finished || game.hintsLeft <= 0) return;
  const remaining = scene().differences
    .map((d, i) => i)
    .filter((i) => !game.found.has(i));
  if (!remaining.length) return;
  game.hintsLeft -= 1;
  game.score = Math.max(0, game.score - 50);
  game.hintSpot = remaining[Math.floor(Math.random() * remaining.length)];
  game.hintUntil = performance.now() + 2600;
  sfx.hint();
  say("🔎 The lens glows around one hiding place — look at both pictures!");
  refreshHud();
}

function drawMarkers(ctx, now) {
  const sc = scene();
  for (const i of game.found) {
    const d = sc.differences[i];
    ctx.beginPath();
    ctx.arc(d.x, d.y, Math.min(d.r, 34), 0, Math.PI * 2);
    ctx.strokeStyle = "#8fd0a0";
    ctx.lineWidth = 4;
    ctx.setLineDash([]);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x, d.y, Math.min(d.r, 34) + 5, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(20,40,24,0.75)";
    ctx.lineWidth = 2;
    ctx.stroke();
    // little tick badge
    ctx.beginPath();
    ctx.arc(d.x + Math.min(d.r, 34) * 0.72, d.y - Math.min(d.r, 34) * 0.72, 11, 0, Math.PI * 2);
    ctx.fillStyle = "#2f7d4f";
    ctx.fill();
    ctx.strokeStyle = "#f7ecd2";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const bx = d.x + Math.min(d.r, 34) * 0.72;
    const by = d.y - Math.min(d.r, 34) * 0.72;
    ctx.moveTo(bx - 5, by);
    ctx.lineTo(bx - 1, by + 4);
    ctx.lineTo(bx + 6, by - 5);
    ctx.stroke();
  }
  if (game.hintSpot !== null && now < game.hintUntil) {
    const d = sc.differences[game.hintSpot];
    const pulse = 40 + Math.sin(now / 160) * 8;
    ctx.beginPath();
    ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "#ffd166";
    ctx.lineWidth = 5;
    ctx.setLineDash([12, 9]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const mark of game.wrongMarks) {
    if (now > mark.until) continue;
    ctx.strokeStyle = "#e56b8c";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(mark.x - 13, mark.y - 13);
    ctx.lineTo(mark.x + 13, mark.y + 13);
    ctx.moveTo(mark.x + 13, mark.y - 13);
    ctx.lineTo(mark.x - 13, mark.y + 13);
    ctx.stroke();
  }
}

function drawLens(ctx) {
  if (!game.lens.visible) return;
  const { x, y } = game.lens;
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 42, y); ctx.lineTo(x - 18, y);
  ctx.moveTo(x + 18, y); ctx.lineTo(x + 42, y);
  ctx.moveTo(x, y - 42); ctx.lineTo(x, y - 18);
  ctx.moveTo(x, y + 18); ctx.lineTo(x, y + 42);
  ctx.stroke();
}

function render(now) {
  const sc = scene();
  sc.paint(leftCtx, false);
  sc.paint(rightCtx, true);
  drawMarkers(leftCtx, now);
  drawMarkers(rightCtx, now);
  if (game.lens.side === "left") drawLens(leftCtx);
  else drawLens(rightCtx);
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.running && !game.paused && !game.finished && !shotMode) {
    game.timeLeft -= dt;
    const whole = Math.ceil(game.timeLeft);
    if (whole !== game.lastTickSecond) {
      game.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) sfx.tick();
      refreshHud();
    }
    if (game.timeLeft <= 0) {
      game.timeLeft = 0;
      refreshHud();
      endScene(false);
    }
  }
  game.wrongMarks = game.wrongMarks.filter((m) => now <= m.until);
  render(now);
  requestAnimationFrame(frame);
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * PICTURE_W,
    y: ((event.clientY - rect.top) / rect.height) * PICTURE_H,
  };
}

for (const [canvas, side] of [[leftCanvas, "left"], [rightCanvas, "right"]]) {
  canvas.addEventListener("pointerdown", (event) => {
    const p = canvasPoint(canvas, event);
    game.lens = { x: p.x, y: p.y, side, visible: false };
    markAt(p.x, p.y);
  });
}

document.addEventListener("keydown", (event) => {
  const step = event.shiftKey ? 6 : 22;
  const key = event.key.toLowerCase();
  if (["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)) {
    event.preventDefault();
  }
  game.lens.visible = true;
  if (key === "arrowleft") game.lens.x = Math.max(0, game.lens.x - step);
  else if (key === "arrowright") game.lens.x = Math.min(PICTURE_W, game.lens.x + step);
  else if (key === "arrowup") game.lens.y = Math.max(0, game.lens.y - step);
  else if (key === "arrowdown") game.lens.y = Math.min(PICTURE_H, game.lens.y + step);
  else if (key === "tab") {
    event.preventDefault();
    game.lens.side = game.lens.side === "left" ? "right" : "left";
  } else if (key === "enter" || key === " ") markAt(game.lens.x, game.lens.y);
  else if (key === "h") useHint();
  else if (key === "p") togglePause();
  else if (key === "m") toggleMute();
});

function togglePause() {
  if (!game.running || game.finished) return;
  game.paused = !game.paused;
  els.pause.classList.toggle("open", game.paused);
  sfx.click();
}

function toggleMute() {
  const muted = sfx.toggleMute();
  document.getElementById("muteBtn").textContent = muted ? "Sound off" : "Sound on";
}

document.getElementById("hintBtn").addEventListener("click", useHint);
document.getElementById("pauseBtn").addEventListener("click", togglePause);
document.getElementById("resumeBtn").addEventListener("click", togglePause);
document.getElementById("muteBtn").addEventListener("click", toggleMute);
document.getElementById("menuBtn").addEventListener("click", () => {
  els.menu.classList.add("open");
  sfx.click();
});
document.getElementById("endMenuBtn").addEventListener("click", () => {
  els.end.classList.remove("open");
  els.menu.classList.add("open");
});
document.getElementById("replayBtn").addEventListener("click", () => startScene(game.sceneIndex));
els.nextBtn.addEventListener("click", () =>
  startScene((game.sceneIndex + 1) % SCENES.length));

const sceneButtons = document.getElementById("sceneButtons");
SCENES.forEach((sc, i) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.innerHTML = `${i + 1}. ${sc.title}<small>${sc.differences.length} differences · ${fmtTime(sc.seconds)}</small>`;
  btn.addEventListener("click", () => {
    sfx.click();
    startScene(i, i !== 0);
  });
  sceneButtons.appendChild(btn);
});

// Deterministic screenshot scenes: some differences already found, several
// still hiding, the counter mid-count — exactly what a player sees.
const SHOTS = {
  workshop: { scene: 0, found: [3, 4, 9, 7], time: 96, score: 475, streak: 4 },
  greenhouse: { scene: 1, found: [4, 5, 0], time: 82, score: 350, streak: 3 },
  harbour: { scene: 2, found: [3, 4, 0, 8], time: 74, score: 900, streak: 4 },
  observatory: { scene: 3, found: [0, 1, 6], time: 63, score: 1250, streak: 3 },
};

if (shotMode && SHOTS[shotMode]) {
  const shot = SHOTS[shotMode];
  startScene(shot.scene, false);
  game.found = new Set(shot.found);
  game.timeLeft = shot.time;
  game.score = shot.score;
  game.streak = shot.streak;
  game.bestStreak = shot.streak;
  const left = scene().differences.length - game.found.size;
  say(`<span class="good">✓ ${scene().differences[shot.found[shot.found.length - 1]].label}!</span> ` +
      `${left} differences still hidden — keep looking.`);
  refreshHud();
} else {
  startScene(0, false);
  els.menu.classList.add("open");
}

requestAnimationFrame(frame);
