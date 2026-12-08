// Striker Clash — rendering: stadium crowd, striped pitch, goals, players, ball,
// scoreboard with clock and stamina, menu / goal / full-time screens.
"use strict";
const Renderer = {
  crowdPhase: Math.random() * 1000,
  draw(ctx, game) {
    const W = CONFIG.width, H = CONFIG.height, P = CONFIG.pitch;
    ctx.save();
    if (game.shake > 0) ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
    this.drawStadium(ctx, W, H);
    this.drawPitch(ctx, P);
    this.drawGoals(ctx, P);
    for (const p of game.world.allPlayers()) this.drawPlayer(ctx, p, p === game.human);
    this.drawBall(ctx, game.world.ball);
    for (const pt of game.world.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / 22); ctx.fillStyle = pt.color; ctx.fillRect(pt.x - 2, pt.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
    this.drawHUD(ctx, game, W, H);
    if (game.state === "menu") this.drawMenu(ctx, W, H);
    if (game.state === "goal") this.drawBanner(ctx, game, W);
    if (game.state === "over") this.drawOver(ctx, game, W, H);
    ctx.restore();
  },
  drawStadium(ctx, W, H) {
    ctx.fillStyle = "#0a2413"; ctx.fillRect(0, 0, W, H);
    const cols = ["#e74c3c", "#f1c40f", "#3498db", "#ecf0f1", "#e67e22", "#2ecc71"];
    for (let y = 8; y < 70; y += 9) for (let x = 6; x < W - 6; x += 9) {
      ctx.fillStyle = cols[Math.floor(Math.abs(Math.sin(x * 12.9898 + y * 78.233 + this.crowdPhase)) * 6) % 6];
      ctx.fillRect(x + Math.sin(this.crowdPhase + x) * 0.7, y, 5, 5);
    }
    for (let y = H - 64; y < H - 8; y += 9) for (let x = 6; x < W - 6; x += 9) {
      ctx.fillStyle = cols[Math.floor(Math.abs(Math.sin(x * 3.7 + y * 51.3 + this.crowdPhase)) * 6) % 6];
      ctx.fillRect(x, y + Math.cos(this.crowdPhase + y) * 0.7, 5, 5);
    }
    this.crowdPhase += 0.004;
    const grd = ctx.createRadialGradient(480, 300, 80, 480, 300, 620);
    grd.addColorStop(0, "rgba(255,255,210,0.14)"); grd.addColorStop(1, "rgba(0,0,0,0.25)");
    ctx.fillStyle = grd; ctx.fillRect(0, 0, W, H);
  },
  drawPitch(ctx, P) {
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = i % 2 ? "#2e9e4f" : "#34b356";
      ctx.fillRect(P.x + i * P.w / 10, P.y, P.w / 10, P.h);
    }
    ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 3;
    ctx.strokeRect(P.x, P.y, P.w, P.h);
    ctx.beginPath(); ctx.moveTo(480, P.y); ctx.lineTo(480, P.y + P.h); ctx.stroke();
    ctx.beginPath(); ctx.arc(480, 300, 58, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(480, 300, 5, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
    ctx.strokeRect(P.x, P.y + P.h / 2 - 95, 110, 190);
    ctx.strokeRect(P.x + P.w - 110, P.y + P.h / 2 - 95, 110, 190);
    ctx.strokeRect(P.x, P.y + P.h / 2 - 50, 44, 100);
    ctx.strokeRect(P.x + P.w - 44, P.y + P.h / 2 - 50, 44, 100);
  },
  drawGoals(ctx, P) {
    const top = P.y + P.h / 2 - CONFIG.goalHeight / 2, bot = top + CONFIG.goalHeight;
    ctx.fillStyle = "#f8f9fa";
    ctx.fillRect(P.x - CONFIG.goalWidth, top, CONFIG.goalWidth, CONFIG.goalHeight);
    ctx.fillRect(P.x + P.w, top, CONFIG.goalWidth, CONFIG.goalHeight);
    ctx.strokeStyle = "#dee2e6"; ctx.lineWidth = 1;
    for (let y = top + 6; y < bot; y += 8) {
      ctx.beginPath(); ctx.moveTo(P.x - CONFIG.goalWidth, y); ctx.lineTo(P.x, y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(P.x + P.w, y); ctx.lineTo(P.x + P.w + CONFIG.goalWidth, y); ctx.stroke();
    }
  },
  drawPlayer(ctx, p, isHuman) {
    const kit = p.role === "keeper" ? TEAMS[p.team].keeperKit : TEAMS[p.team].kit;
    ctx.beginPath(); ctx.arc(p.x, p.y + 3, p.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.fill();
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fillStyle = kit; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = TEAMS[p.team].trim; ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x, p.y - 3, 5.5, 0, Math.PI * 2); ctx.fillStyle = "#f6c89f"; ctx.fill();
    if (isHuman) {
      ctx.beginPath();
      ctx.moveTo(p.x - 7, p.y - p.r - 14); ctx.lineTo(p.x + 7, p.y - p.r - 14); ctx.lineTo(p.x, p.y - p.r - 5);
      ctx.closePath(); ctx.fillStyle = "#ffe066"; ctx.fill();
    }
  },
  drawBall(ctx, ball) {
    ctx.beginPath(); ctx.arc(ball.x, ball.y + 2, ball.r, 0, Math.PI * 2); ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.fill();
    ctx.beginPath(); ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2); ctx.fillStyle = "#ffffff"; ctx.fill();
    ctx.strokeStyle = "#222"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(ball.x + Math.cos(ball.spin) * 3, ball.y + Math.sin(ball.spin) * 3, 3, 0, Math.PI * 2); ctx.fillStyle = "#222"; ctx.fill();
  },
  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  },
  drawHUD(ctx, game, W, H) {
    ctx.fillStyle = "rgba(0,0,0,0.6)"; this.roundRect(ctx, 235, 12, 490, 48, 10); ctx.fill();
    // stamina bar for the human's sprint, inside the scoreboard's left edge
    ctx.textAlign = "left"; ctx.font = "9px Segoe UI, Arial"; ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.fillText("STAMINA", 252, 32);
    ctx.fillStyle = "rgba(255,255,255,0.25)"; this.roundRect(ctx, 252, 38, 62, 7, 3); ctx.fill();
    ctx.fillStyle = game.stamina > 25 ? "#2ecc71" : "#e74c3c";
    if (game.stamina > 0) { this.roundRect(ctx, 252, 38, 62 * game.stamina / 100, 7, 3); ctx.fill(); }
    ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = "bold 20px Segoe UI, Arial";
    ctx.fillText("AZURE  " + game.score.azure + "  —  " + game.score.crimson + "  CRIMSON", 492, 45);
    ctx.font = "bold 15px Segoe UI, Arial"; ctx.fillStyle = game.timeLeft <= 10 ? "#ff6b6b" : "#ffe066";
    ctx.fillText("⏱ " + game.timeLeft + "s", 688, 45);
    // control hints on a dark strip so they stay readable over the crowd
    ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.fillRect(0, H - 26, W, 26);
    ctx.font = "13px Segoe UI, Arial"; ctx.fillStyle = "rgba(255,255,255,0.9)"; ctx.textAlign = "left";
    ctx.fillText("Move: WASD / Arrows · Sprint: Shift · Shoot: Space · Pass: X · Switch: Q", 62, H - 8);
    ctx.textAlign = "right"; ctx.fillText("You are AZURE (blue) — most goals in 90 seconds wins!", W - 62, H - 8);
    ctx.textAlign = "left";
  },
  drawMenu(ctx, W, H) {
    ctx.fillStyle = "rgba(3,20,8,0.72)"; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe066"; ctx.font = "900 54px Segoe UI, Arial";
    ctx.fillText("STRIKER CLASH", 480, 208);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 24px Segoe UI, Arial";
    ctx.fillText("Mini Soccer Showdown", 480, 246);
    ctx.font = "17px Segoe UI, Arial"; ctx.fillStyle = "#cfe8d4";
    ctx.fillText("AZURE FC (you) vs CRIMSON FC (CPU) — 90 seconds, most goals wins.", 480, 288);
    ctx.fillText("Move: WASD / Arrows · Sprint: Shift (watch your stamina!)", 480, 316);
    ctx.fillText("Shoot: Space · Pass to your teammate: X · Switch player: Q", 480, 344);
    ctx.fillStyle = "#2ecc71"; this.roundRect(ctx, 330, 376, 300, 54, 12); ctx.fill();
    ctx.fillStyle = "#06280f"; ctx.font = "bold 21px Segoe UI, Arial";
    ctx.fillText("▶  CLICK OR PRESS ENTER", 480, 411);
    ctx.textAlign = "left";
  },
  drawBanner(ctx, game, W) {
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(0,0,0,0.35)"; ctx.fillRect(0, 248, W, 96);
    ctx.fillStyle = "#ffe066"; ctx.font = "900 44px Segoe UI, Arial";
    ctx.fillText(game.goalText, 480, 308);
    ctx.textAlign = "left";
  },
  drawOver(ctx, game, W, H) {
    ctx.fillStyle = "rgba(3,20,8,0.78)"; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = "center";
    const win = game.score.azure > game.score.crimson, draw = game.score.azure === game.score.crimson;
    ctx.fillStyle = draw ? "#ffffff" : (win ? "#ffe066" : "#ff8080");
    ctx.font = "900 48px Segoe UI, Arial";
    ctx.fillText(draw ? "FULL-TIME: IT'S A DRAW!" : (win ? "🏆 FULL-TIME: YOU WIN!" : "FULL-TIME: CRIMSON WINS"), 480, 238);
    ctx.fillStyle = "#fff"; ctx.font = "bold 29px Segoe UI, Arial";
    ctx.fillText("AZURE " + game.score.azure + " : " + game.score.crimson + " CRIMSON", 480, 294);
    ctx.font = "18px Segoe UI, Arial"; ctx.fillStyle = "#cfe8d4";
    ctx.fillText(win ? "The blue side of the stadium is still singing." : (draw ? "Nobody blinked. Run it back." : "The keeper wants a rematch. So do you."), 480, 336);
    ctx.fillStyle = "#2ecc71"; this.roundRect(ctx, 370, 362, 220, 50, 12); ctx.fill();
    ctx.fillStyle = "#06280f"; ctx.font = "bold 20px Segoe UI, Arial";
    ctx.fillText("↻  PRESS R TO REMATCH", 480, 395);
    ctx.textAlign = "left";
  },
};
