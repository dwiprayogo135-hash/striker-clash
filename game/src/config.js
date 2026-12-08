// Striker Clash — configuration: field geometry, match rules, team identity.
"use strict";
const CONFIG = {
  width: 960,
  height: 600,
  pitch: { x: 60, y: 90, w: 840, h: 440 },
  goalWidth: 14,          // net depth in pixels
  goalHeight: 130,        // goal mouth height
  matchSeconds: 90,
  playerRadius: 14,
  keeperRadius: 13,
  ballRadius: 9,
  playerSpeed: 3.6,
  cpuSpeed: 3.15,
  keeperSpeed: 2.7,
  shootPower: 11.5,
  passPower: 8.5,
  dribblePush: 2.2,
  staminaMax: 100,
  staminaDrainPerTick: 0.55,
  staminaRegenPerTick: 0.32,
  sprintMultiplier: 1.35,
};
const TEAMS = {
  azure:   { name: "AZURE",   fullName: "Azure FC",   kit: "#2470ff", trim: "#ffffff", keeperKit: "#ffd23e" },
  crimson: { name: "CRIMSON", fullName: "Crimson FC", kit: "#ff4040", trim: "#ffffff", keeperKit: "#19c37d" },
};
