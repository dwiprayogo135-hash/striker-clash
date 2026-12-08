// Striker Clash — world: players, ball physics, team AI (chase, press, support),
// passing, shooting, stamina, keepers and goal detection.
"use strict";
function createWorld() {
  const P = CONFIG.pitch;
  const goalTop = P.y + P.h / 2 - CONFIG.goalHeight / 2;
  const goalBot = goalTop + CONFIG.goalHeight;

  function makeOutfield(x, y, team, role) {
    return { x, y, r: CONFIG.playerRadius, team, role, homeX: x, homeY: y, kickCd: 0 };
  }
  function makeKeeper(x, y, team, side) {
    return { x, y, r: CONFIG.keeperRadius, team, role: "keeper", side, homeX: x, homeY: y, kickCd: 0 };
  }

  const world = {
    ball: null, azure: [], crimson: [], particles: [],
    lastTouch: null,
    reset(kickoffTo) {
      this.azure = [
        makeOutfield(300, 330, "azure", "striker"),
        makeOutfield(210, 210, "azure", "support"),
        makeKeeper(P.x + 22, 300, "azure", "L"),
      ];
      this.crimson = [
        makeOutfield(660, 270, "crimson", "striker"),
        makeOutfield(750, 390, "crimson", "support"),
        makeKeeper(P.x + P.w - 22, 300, "crimson", "R"),
      ];
      this.ball = { x: 480, y: 300, vx: kickoffTo === "crimson" ? 1.4 : -1.4, vy: 0, r: CONFIG.ballRadius, spin: 0 };
      this.particles = [];
      this.lastTouch = null;
    },
    allPlayers() { return this.azure.concat(this.crimson); },
    burst(x, y, n, color) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = 1 + Math.random() * 3;
        this.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 22, color });
      }
    },
    kickBall(p, power, dirX, dirY, isPass) {
      const dx = this.ball.x - p.x, dy = this.ball.y - p.y;
      if (Math.hypot(dx, dy) > p.r + this.ball.r + 9 || p.kickCd > 0) return false;
      const len = Math.hypot(dirX, dirY) || 1;
      this.ball.vx = (dirX / len) * power; this.ball.vy = (dirY / len) * power;
      p.kickCd = 18; this.lastTouch = p;
      if (isPass) Sound.pass(); else Sound.kick();
      this.burst(this.ball.x, this.ball.y, 5, "#ffffff");
      return true;
    },
    passTo(p, mate) {
      // lead the receiver a little so the pass travels into his run
      return this.kickBall(p, CONFIG.passPower, (mate.x - p.x) * 1.15, (mate.y - p.y) * 1.15, true);
    },
    touchBall(p, push) {
      const dx = this.ball.x - p.x, dy = this.ball.y - p.y, d = Math.hypot(dx, dy), min = p.r + this.ball.r;
      if (d > 0 && d < min) {
        this.ball.x = p.x + (dx / d) * min; this.ball.y = p.y + (dy / d) * min;
        this.ball.vx += (dx / d) * push * 0.4; this.ball.vy += (dy / d) * push * 0.4;
        this.lastTouch = p;
      }
    },
    moveToward(p, tx, ty, speed) {
      const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
      if (d > 4) { p.x += (dx / d) * speed; p.y += (dy / d) * speed; }
    },
    clamp(p) {
      p.x = Math.max(P.x + p.r, Math.min(P.x + P.w - p.r, p.x));
      p.y = Math.max(P.y + p.r, Math.min(P.y + P.h - p.r, p.y));
    },
    nearestOf(team, x, y) {
      let best = null, bd = 1e9;
      for (const p of team) { if (p.role === "keeper") continue; const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = p; } }
      return best;
    },
    updateKeeper(gk) {
      const targetY = Math.max(goalTop + gk.r, Math.min(goalBot - gk.r, this.ball.y));
      const dy = targetY - gk.y;
      gk.y += Math.max(-CONFIG.keeperSpeed, Math.min(CONFIG.keeperSpeed, dy));
      const baseX = gk.side === "L" ? P.x + 22 : P.x + P.w - 22;
      const danger = gk.side === "L" ? this.ball.x < 300 : this.ball.x > 660;
      gk.x = baseX + (danger ? (gk.side === "L" ? 16 : -16) : 0);
      const d = Math.hypot(this.ball.x - gk.x, this.ball.y - gk.y);
      if (d < gk.r + this.ball.r + 2) {
        const dir = gk.side === "L" ? 1 : -1;
        this.ball.vx = dir * (6 + Math.random() * 3); this.ball.vy = Math.random() * 6 - 3;
        this.lastTouch = gk; Sound.save();
        this.burst(this.ball.x, this.ball.y, 8, "#ffe066");
      }
    },
    // CPU brain: striker chases or dribbles, support presses the carrier or holds width,
    // and the carrier sometimes passes instead of always running alone.
    updateCPU() {
      const [striker, support] = this.crimson;
      const carrier = this.nearestOf(this.azure, this.ball.x, this.ball.y);
      const weNear = Math.hypot(this.ball.x - striker.x, this.ball.y - striker.y) <
                     Math.hypot(this.ball.x - carrier.x, this.ball.y - carrier.y);
      if (weNear || this.ball.x > 430) this.moveToward(striker, this.ball.x, this.ball.y, CONFIG.cpuSpeed);
      else this.moveToward(striker, striker.homeX, striker.homeY + Math.sin(performance.now() / 700) * 26, CONFIG.cpuSpeed * 0.7);
      // support presses when Azure carries it on our half, otherwise holds a passing lane
      if (this.ball.x > 520 && this.lastTouch && this.lastTouch.team === "azure")
        this.moveToward(support, this.ball.x, this.ball.y, CONFIG.cpuSpeed * 0.92);
      else this.moveToward(support, support.homeX, 300 + (this.ball.y - 300) * 0.45, CONFIG.cpuSpeed * 0.65);
      this.clamp(striker); this.clamp(support);
      for (const p of [striker, support]) {
        this.touchBall(p, 2.0);
        if (p.kickCd <= 0 && Math.hypot(this.ball.x - p.x, this.ball.y - p.y) < p.r + this.ball.r + 9) {
          const mate = p === striker ? support : striker;
          const distGoal = Math.hypot(P.x - p.x, 300 - p.y);
          if (distGoal < 330) this.kickBall(p, 10.5, P.x - p.x, 300 - p.y + (Math.random() * 80 - 40), false);
          else if (Math.random() < 0.45) this.passTo(p, mate);
          else this.kickBall(p, 7.5, P.x - p.x, 300 - p.y, false); // dribble-drive toward goal
        }
      }
    },
    // Azure support AI: offers a passing option, and returns the ball to the human.
    updateSupport(human) {
      const mate = this.azure.find((p) => p.role !== "keeper" && p !== human);
      if (!mate) return;
      const openX = Math.min(P.x + P.w - 60, human.x + 190), openY = human.y < 300 ? human.y + 120 : human.y - 120;
      this.moveToward(mate, openX, Math.max(P.y + 30, Math.min(P.y + P.h - 30, openY)), CONFIG.playerSpeed * 0.78);
      this.clamp(mate);
      this.touchBall(mate, 2.0);
      if (mate.kickCd <= 0 && Math.hypot(this.ball.x - mate.x, this.ball.y - mate.y) < mate.r + this.ball.r + 9) {
        if (this.ball.x > P.x + P.w - 260) this.kickBall(mate, 10, P.x + P.w - mate.x, 300 - mate.y, false);
        else this.passTo(mate, human);
      }
    },
    stepBall(onGoal) {
      const b = this.ball;
      b.x += b.vx; b.y += b.vy; b.vx *= 0.985; b.vy *= 0.985; b.spin += b.vx * 0.05;
      if (Math.abs(b.vx) < 0.02) b.vx = 0; if (Math.abs(b.vy) < 0.02) b.vy = 0;
      if (b.y - b.r < P.y) { b.y = P.y + b.r; b.vy *= -0.8; }
      if (b.y + b.r > P.y + P.h) { b.y = P.y + P.h - b.r; b.vy *= -0.8; }
      if (b.x - b.r < P.x) {
        if (b.y > goalTop && b.y < goalBot) onGoal("crimson"); else { b.x = P.x + b.r; b.vx *= -0.8; }
      }
      if (b.x + b.r > P.x + P.w) {
        if (b.y > goalTop && b.y < goalBot) onGoal("azure"); else { b.x = P.x + P.w - b.r; b.vx *= -0.8; }
      }
      this.particles = this.particles.filter((pt) => pt.life > 0);
      for (const pt of this.particles) { pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.05; pt.life--; }
    },
  };
  world.reset("azure");
  return world;
}
