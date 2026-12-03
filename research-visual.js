(() => {
  const boardRecord = document.getElementById("board-log");
  if (!boardRecord) return;

  function revealBoardRecord() {
    if (location.hash !== "#board-log") return;
    const disclosure = boardRecord.closest("details");
    if (disclosure) disclosure.open = true;
    boardRecord.scrollIntoView({ block: "start" });
  }

  // A repeated fragment link does not fire hashchange after a reader closes the log.
  document.addEventListener("click", event => {
    const link = event.target.closest?.("a[href]");
    if (link?.hash === "#board-log" && location.hash === link.hash &&
        link.origin === location.origin && link.pathname === location.pathname) {
      revealBoardRecord();
    }
  });
  window.addEventListener("hashchange", revealBoardRecord);
  revealBoardRecord();
})();
