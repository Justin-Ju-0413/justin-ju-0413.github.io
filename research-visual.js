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

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (!isIntersecting) target.classList.remove("is-motion-in-view");
        else if (intersectionRatio >= .8) target.classList.add("is-motion-in-view");
      }
    }, { threshold: [0, .8], rootMargin: "-64px 0px -56px" });

    const cycles = document.querySelector(".state-cycles");
    if (cycles) observer.observe(cycles);
  }

  const boardStrip = document.querySelector(".board-strip");
  const chapter = boardStrip?.closest("section");
  const masthead = document.querySelector(".masthead");
  const inputCount = boardStrip?.querySelector(".board-index")?.childElementCount ?? 0;
  if (!chapter || !masthead || !inputCount) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let framePending = false;
  let activeInput;
  boardStrip.classList.add("has-scroll-cursor");

  function updateBoardCursor() {
    framePending = false;
    if (reducedMotion.matches) return;

    const { top, bottom, height } = boardStrip.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const mastBottom = masthead.getBoundingClientRect().bottom;
    if (bottom <= mastBottom || top >= viewportHeight) return;

    // Start at the chapter opening, or when the whole strip fits on a shorter screen.
    const chapterOpening = mastBottom + top - chapter.getBoundingClientRect().top;
    const startLine = Math.min(chapterOpening, viewportHeight - height - 24);
    const travel = Math.max(1, startLine - mastBottom - 12);
    const step = Math.floor((startLine - top) / travel * inputCount);
    const index = Math.max(0, Math.min(inputCount - 1, step));
    if (index === activeInput) return;

    activeInput = index;
    boardStrip.style.setProperty("--board-step", String(index));
  }

  function scheduleBoardCursor() {
    if (framePending || reducedMotion.matches) return;
    framePending = true;
    requestAnimationFrame(updateBoardCursor);
  }

  window.addEventListener("scroll", scheduleBoardCursor, { passive: true });
  window.addEventListener("resize", scheduleBoardCursor);
  window.addEventListener("pageshow", scheduleBoardCursor);
  reducedMotion.addEventListener("change", scheduleBoardCursor);
  if ("ResizeObserver" in window) {
    const layout = new ResizeObserver(scheduleBoardCursor);
    for (const element of [masthead, document.body, ...chapter.children]) layout.observe(element);
  }
  scheduleBoardCursor();
})();
