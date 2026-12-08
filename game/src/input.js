// Striker Clash — keyboard input: movement, sprint, shoot, pass, player switch.
"use strict";
const Input = {
  keys: {},
  pressed: {}, // edge-triggered, consumed by the game loop once per frame
  init(onAnyKey) {
    addEventListener("keydown", (e) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
      if (!this.keys[e.code]) this.pressed[e.code] = true;
      this.keys[e.code] = true;
      if (onAnyKey) onAnyKey(e.code);
    });
    addEventListener("keyup", (e) => { this.keys[e.code] = false; });
  },
  axis() {
    let x = 0, y = 0;
    if (this.keys["ArrowLeft"] || this.keys["KeyA"]) x -= 1;
    if (this.keys["ArrowRight"] || this.keys["KeyD"]) x += 1;
    if (this.keys["ArrowUp"] || this.keys["KeyW"]) y -= 1;
    if (this.keys["ArrowDown"] || this.keys["KeyS"]) y += 1;
    return { x, y };
  },
  sprinting() { return !!(this.keys["ShiftLeft"] || this.keys["ShiftRight"]); },
  shooting() { return !!this.keys["Space"]; },
  consume(code) { const was = !!this.pressed[code]; this.pressed[code] = false; return was; },
  endFrame() { this.pressed = {}; },
};
