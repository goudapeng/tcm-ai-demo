(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.YizhuNeedle = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  function createState() {
    return { pressing: false, needling: false, progress: 0, phase: "idle" };
  }

  function phaseAfterRelease(progress, pressing, needling) {
    if (progress > 0) return "paused";
    if (pressing) return "holding";
    if (needling) return "paused";
    return "idle";
  }

  function reduce(state, event, settings) {
    var cfg = settings || {};
    var target = cfg.target > 0 ? cfg.target : 100;
    var gain = typeof cfg.gain === "number" ? cfg.gain : 1;
    if (state.phase === "done" && event && event.type !== "reset") {
      if (event.type === "press-up") return { pressing: false, needling: state.needling, progress: state.progress, phase: "done" };
      if (event.type === "needle-up") return { pressing: state.pressing, needling: false, progress: state.progress, phase: "done" };
      if (event.type === "press-down") return { pressing: true, needling: state.needling, progress: state.progress, phase: "done" };
      if (event.type === "needle-down") return { pressing: state.pressing, needling: true, progress: state.progress, phase: "done" };
      return state;
    }
    if (!event || event.type === "reset") return createState();

    var next = {
      pressing: state.pressing,
      needling: state.needling,
      progress: state.progress,
      phase: state.phase
    };

    if (event.type === "press-down") {
      next.pressing = true;
      next.phase = next.progress > 0 ? "paused" : "holding";
      if (next.needling) next.phase = "advancing";
      return next;
    }
    if (event.type === "press-up") {
      next.pressing = false;
      next.phase = phaseAfterRelease(next.progress, false, next.needling);
      return next;
    }
    if (event.type === "needle-down") {
      next.needling = true;
      next.phase = next.pressing ? "advancing" : phaseAfterRelease(next.progress, next.pressing, true);
      return next;
    }
    if (event.type === "needle-up") {
      next.needling = false;
      next.phase = phaseAfterRelease(next.progress, next.pressing, false);
      return next;
    }
    if (event.type === "needle-move") {
      if (!next.pressing || !next.needling) return next;
      var distance = Math.abs(Number(event.distance) || 0);
      if (distance <= 0) return next;
      next.progress = Math.min(target, next.progress + distance * gain);
      next.phase = next.progress >= target ? "done" : "advancing";
      return next;
    }
    return next;
  }

  return { createState: createState, reduce: reduce };
});
