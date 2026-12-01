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

  function revealLinkedStudy() {
    if (location.hash === "#state-placement") {
      study.closest("details").open = true;
      study.scrollIntoView({ block: "start" });
    }
  }
  window.addEventListener("hashchange", revealLinkedStudy);
  revealLinkedStudy();
})();
