(() => {
  const study = document.getElementById("state-placement");
  const options = study.querySelector(".strategy-options");
  const buttons = options.querySelectorAll("[data-strategy-option]");
  const explanations = study.querySelectorAll("[data-explanation]");

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const strategy = button.dataset.strategyOption;
      study.dataset.strategy = strategy;
      for (const choice of buttons) {
        choice.setAttribute("aria-pressed", String(choice === button));
      }
      for (const explanation of explanations) {
        explanation.hidden = explanation.dataset.explanation !== strategy;
      }
    });
  }
  options.hidden = false;

  function revealLinkedRecord() {
    if (location.hash !== "#state-placement" && location.hash !== "#board-log") return;
    const target = document.getElementById(location.hash.slice(1));
    target.closest("details").open = true;
    target.scrollIntoView({ block: "start" });
  }
  for (const link of document.querySelectorAll('a[href="#state-placement"], a[href="#board-log"]')) {
    link.addEventListener("click", () => {
      if (link.hash === location.hash) revealLinkedRecord();
    });
  }
  window.addEventListener("hashchange", revealLinkedRecord);
  revealLinkedRecord();
})();
