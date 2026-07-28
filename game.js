(() => {
  "use strict";

  const canvas = document.querySelector("#game-canvas");
  const context = canvas && canvas.getContext("2d");
  const scoreElement = document.querySelector("#score");
  const highScoreElement = document.querySelector("#high-score");
  const statusElement = document.querySelector("#game-status");
  const startButton = document.querySelector("#start-game");
  const pauseButton = document.querySelector("#pause-game");
  const restartButton = document.querySelector("#restart-game");
  const directionButtons = document.querySelectorAll("[data-direction]");

  if (!canvas || !context || !scoreElement || !highScoreElement || !statusElement) return;

  const cellSize = 20;
  const columns = canvas.width / cellSize;
  const rows = canvas.height / cellSize;
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  let snake;
  let food;
  let direction;
  let nextDirection;
  let score;
  let highScore = readHighScore();
  let gameTimer = null;
  let isRunning = false;
  let isPaused = false;
  const enemyCount = 5;
  const enemyActiveMs = 5000;
  const enemyExplosionMs = 2000;
  let enemies = [];
  let enemyPhase = "active";
  let enemyPhaseStartedAt = 0;
  let enemyMoveAt = 0;

  function readHighScore() {
    try { return Number.parseInt(localStorage.getItem("parisiyenne-snake-high-score") || "0", 10) || 0; } catch { return 0; }
  }

  function saveHighScore() {
    try { localStorage.setItem("parisiyenne-snake-high-score", String(highScore)); } catch { /* storage may be unavailable */ }
  }

  function resetGame() {
    snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
    direction = directions.right;
    nextDirection = direction;
    score = 0;
    food = randomFood();
    resetEnemies();
    updateScore();
    draw();
  }

  function resetEnemies() {
    enemyPhase = "active";
    enemyPhaseStartedAt = Date.now();
    enemyMoveAt = enemyPhaseStartedAt;
    enemies = [];
    while (enemies.length < enemyCount) {
      const candidate = { x: Math.floor(Math.random() * columns), y: Math.floor(Math.random() * rows) };
      if (snake.some((segment) => segment.x === candidate.x && segment.y === candidate.y)) continue;
      if (food.x === candidate.x && food.y === candidate.y) continue;
      if (enemies.some((enemy) => enemy.x === candidate.x && enemy.y === candidate.y)) continue;
      enemies.push(candidate);
    }
  }

  function advanceEnemies(now) {
    if (enemyPhase === "active" && now - enemyPhaseStartedAt >= enemyActiveMs) {
      enemyPhase = "exploding";
      enemyPhaseStartedAt = now;
      return;
    }
    if (enemyPhase === "exploding" && now - enemyPhaseStartedAt >= enemyExplosionMs) {
      enemyPhase = "active";
      enemyPhaseStartedAt = now;
      enemyMoveAt = now;
      resetEnemies();
      return;
    }
    if (enemyPhase !== "active" || now - enemyMoveAt < 350) return;
    enemyMoveAt = now;
    enemies = enemies.map((enemy) => {
      const options = Object.values(directions).map((move) => ({ x: enemy.x + move.x, y: enemy.y + move.y }))
        .filter((candidate) => candidate.x >= 0 && candidate.x < columns && candidate.y >= 0 && candidate.y < rows);
      return options[Math.floor(Math.random() * options.length)] || enemy;
    });
  }

  function enemyCollision(head) {
    if (enemyPhase === "active") return enemies.some((enemy) => enemy.x === head.x && enemy.y === head.y);
    if (enemyPhase === "exploding") return enemies.some((enemy) => Math.abs(enemy.x - head.x) + Math.abs(enemy.y - head.y) <= 1);
    return false;
  }

  function randomFood() {
    let candidate;
    do { candidate = { x: Math.floor(Math.random() * columns), y: Math.floor(Math.random() * rows) }; }
    while (snake.some((segment) => segment.x === candidate.x && segment.y === candidate.y));
    return candidate;
  }

  function setDirection(name) {
    const candidate = directions[name];
    if (!candidate || (candidate.x + direction.x === 0 && candidate.y + direction.y === 0)) return;
    nextDirection = candidate;
  }

  function tick() {
    advanceEnemies(Date.now());
    direction = nextDirection;
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
    const hitWall = head.x < 0 || head.x >= columns || head.y < 0 || head.y >= rows;
    const hitSelf = snake.some((segment) => segment.x === head.x && segment.y === head.y);
    if (hitWall || hitSelf || enemyCollision(head)) { endGame(); return; }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) { score += 10; food = randomFood(); updateScore(); } else { snake.pop(); }
    draw();
  }

  function startGame() {
    if (isRunning && !isPaused) return;
    if (!isRunning) resetGame();
    isRunning = true;
    isPaused = false;
    if (gameTimer !== null) clearInterval(gameTimer);
    gameTimer = setInterval(tick, 150);
    pauseButton.disabled = false;
    pauseButton.textContent = "일시정지";
    statusElement.textContent = "게임 진행 중";
  }

  function togglePause() {
    if (!isRunning) return;
    isPaused = !isPaused;
    if (isPaused) { clearInterval(gameTimer); gameTimer = null; statusElement.textContent = "일시정지됨"; pauseButton.textContent = "계속"; }
    else { gameTimer = setInterval(tick, 150); statusElement.textContent = "게임 진행 중"; pauseButton.textContent = "일시정지"; }
  }

  function endGame() {
    isRunning = false;
    isPaused = false;
    if (gameTimer !== null) { clearInterval(gameTimer); gameTimer = null; }
    if (score > highScore) { highScore = score; saveHighScore(); updateScore(); }
    pauseButton.disabled = true;
    statusElement.textContent = "Game over / 게임 오버 — 재시작 버튼으로 다시 도전하세요.";
    draw();
  }

  function updateScore() { scoreElement.textContent = String(score); highScoreElement.textContent = String(highScore); }

  function draw() {
    context.fillStyle = "#061006";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = "#123012";
    for (let x = 0; x <= canvas.width; x += cellSize) { context.beginPath(); context.moveTo(x, 0); context.lineTo(x, canvas.height); context.stroke(); }
    for (let y = 0; y <= canvas.height; y += cellSize) { context.beginPath(); context.moveTo(0, y); context.lineTo(canvas.width, y); context.stroke(); }
    context.fillStyle = "#ffcc00";
    context.fillRect(food.x * cellSize + 3, food.y * cellSize + 3, cellSize - 6, cellSize - 6);
    if (enemyPhase === "active") {
      enemies.forEach((enemy) => { context.fillStyle = "#ff3355"; context.fillRect(enemy.x * cellSize + 3, enemy.y * cellSize + 3, cellSize - 6, cellSize - 6); });
    } else if (enemyPhase === "exploding") {
      enemies.forEach((enemy) => { context.fillStyle = "#ff9900"; context.beginPath(); context.arc(enemy.x * cellSize + cellSize / 2, enemy.y * cellSize + cellSize / 2, cellSize / 2 - 2, 0, Math.PI * 2); context.fill(); });
    }
    snake.forEach((segment, index) => { context.fillStyle = index === 0 ? "#00ff66" : "#00aa44"; context.fillRect(segment.x * cellSize + 2, segment.y * cellSize + 2, cellSize - 4, cellSize - 4); });
  }

  document.addEventListener("keydown", (event) => {
    const keys = { ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down", ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right" };
    if (keys[event.key]) { event.preventDefault(); setDirection(keys[event.key]); }
    if (event.key === "p" || event.key === "P") togglePause();
  });
  directionButtons.forEach((button) => button.addEventListener("click", () => setDirection(button.dataset.direction)));
  startButton.addEventListener("click", startGame);
  pauseButton.addEventListener("click", togglePause);
  restartButton.addEventListener("click", () => { if (gameTimer !== null) clearInterval(gameTimer); gameTimer = null; isRunning = false; isPaused = false; resetGame(); startGame(); });
  resetGame();
  highScoreElement.textContent = String(highScore);
})();
