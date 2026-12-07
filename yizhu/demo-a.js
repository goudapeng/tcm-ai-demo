(function () {
  var PASS06 = "yizhu-pass-06";
  var PASS07 = "yizhu-pass-07";
  var HAND = "yizhu-hand";
  var copy = null;
  var dragUp = null;

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        if (key === "class") node.className = attrs[key];
        else node.setAttribute(key, attrs[key]);
      });
    }
    if (text != null) node.textContent = text;
    return node;
  }

  function fill(template, vars) {
    return String(template).replace(/\{(\w+)\}/g, function (_, key) {
      return vars[key] == null ? "" : String(vars[key]);
    });
  }

  function syncWide() {
    document.documentElement.classList.toggle("wide", window.matchMedia("(min-width: 900px)").matches);
  }

  function playSoft() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      var ctx = new AudioCtx();
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.frequency.value = 660;
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.14);
    } catch (err) { /* 瀏覽器擋住音效時，完成句仍要留下 */ }
  }

  function sceneId() {
    var hash = (location.hash || "").replace("#", "");
    if (hash === "s07" || hash === "s08" || hash === "s13") return hash;
    return "s06";
  }

  function render() {
    if (dragUp) {
      window.removeEventListener("pointerup", dragUp);
      dragUp = null;
    }
    var app = document.getElementById("app");
    app.textContent = "";
    document.getElementById("back-academy").textContent = copy.shell.backToAcademy;
    document.getElementById("score").textContent = copy.shell.noScore;
    var id = sceneId();
    if (id === "s07" && sessionStorage.getItem(PASS06) !== "1") {
      renderGate(app, copy.gates.needMeridian, "demo-a.html#s06", copy.gates.backToMeridian);
      return;
    }
    if (id === "s08" && sessionStorage.getItem(PASS07) !== "1") {
      renderGate(app, copy.gates.needPoint, "demo-a.html#s07", copy.gates.backToFigure);
      return;
    }
    if (id === "s07") render07(app);
    else if (id === "s08") render08(app);
    else if (id === "s13") render13(app);
    else render06(app);
  }

  function renderGate(app, message, href, label) {
    var panel = el("section", { class: "panel dialogue" });
    panel.appendChild(el("p", { id: "reply" }, message));
    panel.appendChild(el("a", { class: "text-btn", href: href }, label));
    app.appendChild(panel);
  }

  function layout(title, ask) {
    var root = el("div", { class: "layout" });
    var talk = el("section", { class: "panel dialogue" });
    talk.appendChild(el("h1", null, title));
    if (ask) talk.appendChild(el("p", { id: "ask" }, ask));
    var reply = el("p", { class: "reply", id: "reply", "aria-live": "polite" }, "");
    talk.appendChild(reply);
    var figure = el("section", { class: "figure-pane" });
    root.appendChild(talk);
    root.appendChild(figure);
    return { root: root, talk: talk, reply: reply, figure: figure };
  }

  function render06(app) {
    var data = copy.scene06;
    var view = layout(data.title, data.ask);
    var passed = false;

    var groups = el("div", { class: "groups" });
    data.groups.forEach(function (group) {
      var box = el("div", { class: "group" });
      var toggle = el("button", { class: "group-toggle", type: "button" }, group.label);
      var body = el("div", { class: "group-body" });
      toggle.addEventListener("click", function () {
        if (!document.documentElement.classList.contains("wide")) box.classList.toggle("is-open");
      });
      group.items.forEach(function (item) {
        var button = el("button", { class: "choice", type: "button" }, item.name);
        button.addEventListener("click", function () {
          var correct = item.id === data.correctId;
          view.root.querySelectorAll(".choice").forEach(function (node) {
            node.classList.remove("is-correct", "is-wrong");
          });
          button.classList.add(correct ? "is-correct" : "is-wrong");
          var mark = document.getElementById("meridian-mark");
          var name = document.getElementById("meridian-name");
          mark.setAttribute("class", "meridian " + (correct ? "is-correct" : "is-wrong"));
          name.textContent = item.name;
          view.reply.className = "reply " + (correct ? "is-correct" : "is-wrong");
          view.reply.textContent = correct ? data.correctReply : fill(data.wrongReply, { name: item.name });
          if (correct) {
            passed = true;
            sessionStorage.setItem(PASS06, "1");
          }
          var go = document.getElementById("go-find");
          go.hidden = !(passed && correct);
          button.scrollIntoView({ block: "nearest" });
        });
        body.appendChild(button);
      });
      box.appendChild(toggle);
      box.appendChild(body);
      groups.appendChild(box);
    });
    view.talk.appendChild(groups);

    var go = el("a", { class: "text-btn", id: "go-find", href: "demo-a.html#s07" }, data.goFind);
    go.hidden = true;
    view.talk.appendChild(go);

    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 200 360");
    svg.setAttribute("class", "body-svg");
    svg.innerHTML = ""
      + "<ellipse class='body-shape' cx='100' cy='40' rx='24' ry='28'></ellipse>"
      + "<path class='body-shape' d='M78 68 C70 140 74 210 88 250 L112 250 C126 210 130 140 122 68 Z'></path>"
      + "<path id='meridian-mark' class='meridian' d='M112 78 C138 130 132 200 124 270'></path>"
      + "<text id='meridian-name' class='meridian-name' x='100' y='320' text-anchor='middle'></text>";
    var figureBox = el("div", { class: "figure" });
    figureBox.appendChild(svg);
    view.figure.appendChild(figureBox);
    svg.querySelector("#meridian-name").textContent = data.figureIdle;
    app.appendChild(view.root);
  }

  function render07(app) {
    var data = copy.scene07;
    var view = layout(data.title, data.ask);
    var found = new Map();
    var yaw = 0;

    var figureBox = el("div", { class: "figure", id: "figure" });
    var rotator = el("div", { class: "rotator" });
    rotator.style.setProperty("--yaw", "0deg");
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 200 360");
    svg.setAttribute("class", "body-svg");
    svg.innerHTML = "<ellipse class='body-shape' cx='100' cy='46' rx='26' ry='30'></ellipse>"
      + "<path class='body-shape' d='M70 78 C60 150 68 230 86 300 L114 300 C132 230 140 150 130 78 Z'></path>";
    rotator.appendChild(svg);
    data.points.forEach(function (point) {
      var button = el("button", {
        class: "point",
        type: "button",
        id: "point-" + point.id,
        "aria-label": data.unnamed
      });
      button.style.left = point.x + "%";
      button.style.top = point.y + "%";
      var name = el("span", { class: "point-name" }, "");
      button.appendChild(name);
      button.addEventListener("click", function () {
        found.set(point.id, point);
        button.classList.remove("is-correct", "is-wrong");
        button.classList.add(point.correct ? "is-correct" : "is-wrong");
        name.textContent = point.name;
        button.setAttribute("aria-label", point.name);
        showCard(point);
        if (point.correct) {
          sessionStorage.setItem(PASS07, "1");
          var ask = document.getElementById("ask");
          if (ask) ask.textContent = data.foundAsk;
        }
      });
      rotator.appendChild(button);
    });
    figureBox.appendChild(rotator);
    view.figure.appendChild(figureBox);
    view.figure.appendChild(el("p", { class: "hint" }, data.rotate));
    view.figure.appendChild(el("p", { class: "hint" }, data.disclaimer));
    var range = el("input", { class: "range", type: "range", min: "-55", max: "55", value: "0", "aria-label": data.rotate });
    range.addEventListener("input", function () {
      yaw = Number(range.value);
      rotator.style.setProperty("--yaw", yaw + "deg");
    });
    view.figure.appendChild(range);

    var dragging = false;
    var lastX = 0;
    figureBox.addEventListener("pointerdown", function (event) {
      if (event.target.classList && event.target.classList.contains("point")) return;
      dragging = true;
      lastX = event.clientX;
    });
    figureBox.addEventListener("pointermove", function (event) {
      if (!dragging) return;
      yaw = Math.max(-55, Math.min(55, yaw + (event.clientX - lastX) * 0.4));
      lastX = event.clientX;
      range.value = String(Math.round(yaw));
      rotator.style.setProperty("--yaw", yaw + "deg");
    });
    dragUp = function () { dragging = false; };
    window.addEventListener("pointerup", dragUp);

    var card = el("aside", { class: "card", id: "card" });
    card.hidden = true;
    var cardReply = el("p", { id: "card-reply" });
    var cardList = el("ul", { id: "card-lines" });
    var cardPending = el("p", { class: "hint", id: "card-pending" });
    var back = el("button", { class: "text-btn", type: "button", id: "card-back" }, data.back);
    var next = el("a", { class: "text-btn", id: "continue", href: "demo-a.html#s08" }, data.next);
    next.hidden = true;
    back.addEventListener("click", function () { card.hidden = true; });
    card.appendChild(cardReply);
    card.appendChild(cardList);
    card.appendChild(cardPending);
    card.appendChild(back);
    view.talk.appendChild(card);
    view.talk.appendChild(next);

    function showCard(point) {
      card.hidden = false;
      card.className = "card " + (point.correct ? "is-correct" : "is-wrong");
      cardList.textContent = "";
      if (point.correct) {
        cardReply.textContent = point.reply;
        point.lines.forEach(function (line) { cardList.appendChild(el("li", null, line)); });
        cardPending.textContent = "";
        next.hidden = false;
        view.reply.className = "reply is-correct";
        view.reply.textContent = point.reply;
      } else {
        cardReply.textContent = fill(data.wrongReply, { name: point.name });
        cardPending.textContent = data.pending;
        view.reply.className = "reply is-wrong";
        view.reply.textContent = fill(data.wrongReply, { name: point.name });
      }
    }

    app.appendChild(view.root);
  }

  function render08(app) {
    var data = copy.scene08;
    var panel = el("section", { class: "panel dialogue" });
    panel.appendChild(el("h1", null, data.title));
    panel.appendChild(el("p", { id: "reply" }, data.stem));
    panel.appendChild(el("p", { class: "note" }, data.placeholder));
    panel.appendChild(el("p", { class: "note" }, data.retry));
    app.appendChild(panel);
  }

  function render13(app) {
    var data = copy.scene13;
    if (localStorage.getItem(HAND) !== "right" && localStorage.getItem(HAND) !== "left") {
      var ask = el("section", { class: "panel dialogue" });
      ask.appendChild(el("h1", null, data.title));
      ask.appendChild(el("p", null, data.handPrompt));
      var row = el("div", { class: "hand-row" });
      [["right", data.handRight], ["left", data.handLeft]].forEach(function (pair) {
        var button = el("button", { class: "choice", type: "button" }, pair[1]);
        button.addEventListener("click", function () {
          localStorage.setItem(HAND, pair[0]);
          render();
        });
        row.appendChild(button);
      });
      ask.appendChild(row);
      app.appendChild(ask);
      return;
    }

    var view = layout(data.title, null);
    view.talk.appendChild(el("p", { class: "hint", id: "technique-hint" }, data.techniqueHint));
    view.talk.appendChild(el("p", { class: "hint", id: "ui-hint" }, data.uiHint));
    var status = el("p", { id: "status", "aria-live": "polite" }, "");
    view.talk.appendChild(status);
    view.reply.id = "done-line";

    var stage = el("div", { class: "stage" });
    var track = el("div", { class: "needle-track" });
    var shaft = el("div", { class: "needle-shaft" });
    track.appendChild(shaft);
    var zones = el("div", { class: "zones" });
    if (localStorage.getItem(HAND) === "left") zones.style.flexDirection = "row-reverse";
    var press = el("button", { class: "zone", type: "button", "data-zone": "press" }, data.pressZone);
    var needle = el("button", { class: "zone", type: "button", "data-zone": "needle" }, data.needleZone);
    zones.appendChild(press);
    zones.appendChild(needle);
    stage.appendChild(track);
    stage.appendChild(zones);
    view.figure.appendChild(stage);
    app.appendChild(view.root);

    var state = window.YizhuNeedle.createState();
    var pointers = new Map();
    var played = false;
    var last = new Map();

    function paint() {
      press.classList.toggle("is-hot", state.pressing);
      var parts = [];
      if (state.phase === "done") {
        view.reply.className = "reply is-correct";
        view.reply.textContent = data.done;
        stage.classList.add("is-done");
      } else {
        view.reply.className = "reply";
        view.reply.textContent = "";
        stage.classList.remove("is-done");
        if (state.pressing) parts.push(data.holding);
        if (state.phase === "paused") parts.push(data.paused);
      }
      status.textContent = parts.join(" ");
      var depth = (state.progress / data.settings.target) * 110;
      shaft.style.setProperty("--depth", depth + "px");
    }

    function sync() {
      var wantPress = false;
      var wantNeedle = false;
      pointers.forEach(function (zone) {
        if (zone === "press") wantPress = true;
        if (zone === "needle") wantNeedle = true;
      });
      if (wantPress !== state.pressing) {
        state = window.YizhuNeedle.reduce(state, { type: wantPress ? "press-down" : "press-up" }, data.settings);
      }
      if (wantNeedle !== state.needling) {
        state = window.YizhuNeedle.reduce(state, { type: wantNeedle ? "needle-down" : "needle-up" }, data.settings);
      }
      if (state.phase === "done" && !played) {
        played = true;
        playSoft();
      }
      paint();
    }

    function down(event) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      event.preventDefault();
      pointers.set(event.pointerId, event.currentTarget.getAttribute("data-zone"));
      last.set(event.pointerId, { x: event.clientX, y: event.clientY });
      try { event.currentTarget.setPointerCapture(event.pointerId); } catch (err) { /* synthetic events */ }
      sync();
    }
    function move(event) {
      if (pointers.get(event.pointerId) !== "needle") return;
      var prev = last.get(event.pointerId) || { x: event.clientX, y: event.clientY };
      var dist = Math.hypot(event.clientX - prev.x, event.clientY - prev.y);
      last.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (dist <= 0) return;
      state = window.YizhuNeedle.reduce(state, { type: "needle-move", distance: dist }, data.settings);
      if (state.phase === "done" && !played) {
        played = true;
        playSoft();
      }
      paint();
    }
    function up(event) {
      if (!pointers.has(event.pointerId)) return;
      pointers.delete(event.pointerId);
      last.delete(event.pointerId);
      sync();
    }
    [press, needle].forEach(function (zone) {
      zone.addEventListener("pointerdown", down);
      zone.addEventListener("pointermove", move);
      zone.addEventListener("pointerup", up);
      zone.addEventListener("pointercancel", up);
      zone.addEventListener("contextmenu", function (event) { event.preventDefault(); });
    });
    paint();
  }

  fetch("questions.json")
    .then(function (res) { return res.json(); })
    .then(function (json) {
      copy = json;
      syncWide();
      window.addEventListener("resize", syncWide);
      window.addEventListener("hashchange", render);
      render();
    });
})();
