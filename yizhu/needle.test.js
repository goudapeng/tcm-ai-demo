var needle = require("./needle.js");
var assert = require("assert");
var cfg = { target: 100, gain: 1 };

function step(state, type, extra) {
  return needle.reduce(state, Object.assign({ type: type }, extra || {}), cfg);
}

var idle = needle.createState();
assert.strictEqual(idle.progress, 0);
assert.strictEqual(idle.phase, "idle");

var holding = step(idle, "press-down");
assert.strictEqual(holding.phase, "holding");
assert.strictEqual(holding.progress, 0);
assert.strictEqual(holding.pressing, true);

var needleOnly = step(step(idle, "needle-down"), "needle-move", { distance: 40 });
assert.strictEqual(needleOnly.progress, 0);

var armed = step(step(idle, "press-down"), "needle-down");
var moved = step(armed, "needle-move", { distance: 30 });
assert.strictEqual(moved.progress, 30);
assert.strictEqual(moved.phase, "advancing");

var paused = step(moved, "press-up");
assert.strictEqual(paused.progress, 30);
assert.strictEqual(paused.phase, "paused");
assert.strictEqual(paused.pressing, false);

var still = step(paused, "needle-move", { distance: 20 });
assert.strictEqual(still.progress, 30);

var resumed = step(step(paused, "press-down"), "needle-move", { distance: 10 });
assert.strictEqual(resumed.progress, 40);

var releasedNeedle = step(moved, "needle-up");
assert.strictEqual(releasedNeedle.progress, 30);
assert.strictEqual(releasedNeedle.phase, "paused");

var done = step(armed, "needle-move", { distance: 100 });
assert.strictEqual(done.phase, "done");
assert.strictEqual(done.progress, 100);
var after = step(done, "press-up");
assert.strictEqual(after.phase, "done");
assert.strictEqual(after.progress, 100);
assert.strictEqual(after.pressing, false);
var zeroed = needle.reduce(done, { type: "needle-move", distance: -50 }, cfg);
assert.strictEqual(zeroed.progress, 100);

console.log("needle.test.js ok");
