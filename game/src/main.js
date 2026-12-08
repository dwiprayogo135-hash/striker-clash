// Striker Clash — match flow: states (menu, play, goal, full-time), the human's
// controls with stamina, the clock, scoring and the main loop.
"use strict";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const game = {
  world: createWorld(),
  state: "menu",
  human: null,
  score: { azure: 0, crimson: 0 },
  timeLeft: CONFIG.matchSeconds,
  stamina: CONFIG.staminaMax,
  exhausted: false,
  goalTimer: 0,
  goalText: "",
  shake: 0,
  lastTick: 0,
};
game.human = game.world.azure[0];

function startMatch() {
  game.score = { azure: 0, crimson: 0 };
  game.timeLeft = CONFIG.matchSeconds;
  game.stamina = CONFIG.staminaMax; game.exhausted = false;
  game.world.reset("azure");
  game.human = game.world.azure[0];
  game.state = "play";
  Sound.whistle(2);
}
canvas.addEventListener("click", () => { if (game.state === "menu" || game.state === "over") startMatch(); });
Input.init((code) => {
  if (game.state === "menu" && (code === "Enter" || code === "Space")) startMatch();
  else if (game.state === "over" && code === "KeyR") startMatch();
});

function onGoal(team) {
  if (game.state !== "play") return;
  game.score[team]++;
  game.goalText = team === "azure" ? "GOAL! AZURE FC SCORES!" : "GOAL! CRIMSON FC SCORES!";
  game.state = "goal"; game.goalTimer = 110; game.shake = 14;
  game.world.burst(game.world.ball.x, game.world.ball.y, 42, team === "azure" ? "#66aaff" : "#ff7777");
  game.world.burst(480, 300, 26, "#ffe066");
  Sound.goalJingle();
  const scorer = team;
  setTimeout(() => { game.world.reset(scorer === "azure" ? "crimson" : "azure"); game.human = nearestHuman(); }, 900);
}
function nearestHuman() {
  return game.world.nearestOf(game.world.azure, game.world.ball.x, game.world.ball.y) || game.world.azure[0];
}

function updateHuman(dt) {
  const p = game.human, axis = Input.axis();
  const wantSprint = Input.sprinting() && (axis.x || axis.y) && !game.exhausted;
  if (wantSprint) {
    game.stamina -= CONFIG.staminaDrainPerTick;
    if (game.stamina <= 0) { game.stamina = 0; game.exhausted = true; }
  } else {
    game.stamina = Math.min(CONFIG.staminaMax, game.stamina + CONFIG.staminaRegenPerTick);
    if (game.exhausted && game.stamina > 25) game.exhausted = false;
  }
  const speed = CONFIG.playerSpeed * (wantSprint ? CONFIG.sprintMultiplier : 1);
  const len = Math.hypot(axis.x, axis.y) || 1;
  if (axis.x || axis.y) { p.x += (axis.x / len) * speed; p.y += (axis.y / len) * speed; }
  game.world.clamp(p);
  game.world.touchBall(p, CONFIG.dribblePush);
  if (Input.consume("KeyQ")) {
    const mate = game.world.azure.find((q) => q.role !== "keeper" && q !== p);
    if (mate) game.human = mate;
  }
  if (Input.shooting()) {
    const P = CONFIG.pitch;
    game.world.kickBall(p, CONFIG.shootPower, P.x + P.w - p.x, 300 - p.y + axis.y * 120, false);
  }
  if (Input.consume("KeyX") || Input.consume("KeyK")) {
    const mate = game.world.azure.find((q) => q.role !== "keeper" && q !== p);
    if (mate) game.world.passTo(p, mate);
  }
  if (p.kickCd > 0) p.kickCd--;
}

function update() {
  const w = game.world;
  if (game.state === "goal") {
    game.goalTimer--;
    w.stepBall(() => {});
    if (game.goalTimer <= 0) game.state = "play";
    return;
  }
  if (game.state !== "play") return;
  const now = performance.now();
  if (now - game.lastTick >= 1000) {
    game.lastTick = now; game.timeLeft--;
    if (game.timeLeft <= 0) { game.timeLeft = 0; game.state = "over"; Sound.whistle(3); }
  }
  updateHuman();
  w.updateSupport(game.human);
  w.updateCPU();
  for (const team of [w.azure, w.crimson]) for (const p of team) if (p.kickCd > 0 && p !== game.human) p.kickCd--;
  w.updateKeeper(w.azure[2]); w.updateKeeper(w.crimson[2]);
  w.stepBall(onGoal);
  if (game.shake > 0) game.shake--;
  Input.endFrame();
}

function loop() { update(); Renderer.draw(ctx, game); requestAnimationFrame(loop); }
loop();

// Screenshot / demo hooks: ?shot=play shows a live mid-match scene, ?shot=goal the
// goal celebration, ?shot=over the full-time screen. Used to take the entry's
// screenshots of the real game; normal play never passes these parameters.
(function applyShotHook() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (!shot) return;
  startMatch();
  const w = game.world;
  if (shot === "play" || shot === "goal") {
    game.score = { azure: 1, crimson: 0 }; game.timeLeft = 63;
    w.azure[0].x = 560; w.azure[0].y = 310; w.azure[1].x = 430; w.azure[1].y = 190;
    w.crimson[0].x = 640; w.crimson[0].y = 260; w.crimson[1].x = 760; w.crimson[1].y = 380;
    w.ball.x = 592; w.ball.y = 302; w.ball.vx = 4; w.ball.vy = 1;
    game.human = w.azure[0];
    if (shot === "goal") {
      game.score = { azure: 2, crimson: 1 }; game.timeLeft = 41;
      game.goalText = "GOAL! AZURE FC SCORES!"; game.state = "goal"; game.goalTimer = 9999;
      w.burst(w.ball.x, w.ball.y, 42, "#66aaff"); w.burst(480, 300, 26, "#ffe066");
    }
  } else if (shot === "over") {
    game.score = { azure: 2, crimson: 1 }; game.timeLeft = 0; game.state = "over";
  }
})();
