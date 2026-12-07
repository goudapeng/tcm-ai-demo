(function () {
  var PASS06 = "yizhu-pass-06";
  var PASS07 = "yizhu-pass-07";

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

  function syncWide() {
    document.documentElement.classList.toggle("wide", window.matchMedia("(min-width: 900px)").matches);
  }

  fetch("questions.json")
    .then(function (res) { return res.json(); })
    .then(function (copy) {
      syncWide();
      window.addEventListener("resize", syncWide);
      document.getElementById("back-book").textContent = copy.shell.backToBook;
      document.getElementById("title").textContent = copy.shell.academyTitle;
      document.getElementById("lead").textContent = copy.shell.academyLead;
      document.getElementById("score").textContent = copy.shell.noScore;
      document.getElementById("learn-heading").textContent = copy.shell.learnHeading;

      var intro = document.getElementById("intro");
      intro.appendChild(el("h2", null, copy.intro.title));
      intro.appendChild(el("p", null, copy.intro.body));

      var list = document.getElementById("sections");
      copy.sections.forEach(function (section) {
        var card = el("article", { class: "panel section-card" });
        card.appendChild(el("p", { class: "note" }, section.kicker));
        card.appendChild(el("h2", null, section.title));
        card.appendChild(el("p", null, section.body));
        card.appendChild(el("a", { class: "text-btn", href: section.href }, section.action));
        list.appendChild(card);
      });

      var checks = document.getElementById("checks");
      [["examTitle", "exam-note"], ["exploreTitle", "explore-note"]].forEach(function (pair) {
        var block = el("section", { class: "panel" });
        var button = el("button", { class: "check-btn", type: "button" }, copy.checks[pair[0]]);
        var note = el("p", { class: "check-note", id: pair[1] }, "");
        button.addEventListener("click", function () {
          note.textContent = copy.checks.unwritten;
        });
        block.appendChild(button);
        block.appendChild(note);
        checks.appendChild(block);
      });

      var cleared = document.getElementById("cleared");
      var clearBtn = document.getElementById("clear-practice");
      clearBtn.textContent = copy.shell.clearPractice;
      clearBtn.addEventListener("click", function () {
        sessionStorage.removeItem(PASS06);
        sessionStorage.removeItem(PASS07);
        cleared.hidden = false;
        cleared.textContent = copy.shell.cleared;
      });
    });
})();
