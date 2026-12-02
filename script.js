(() => {
  const preferenceKey = "justin-ju.research.language";
  const languageButtons = document.querySelectorAll("button[data-locale]");
  const description = document.querySelector('meta[name="description"][data-en]');
  const chineseDescription = description?.content;
  const title = document.querySelector("title");
  const chineseTitle = title.textContent;
  const englishTitle = title.dataset.en;
  const translatedImages = Array.from(document.querySelectorAll("img[data-alt-en]"), image => ({
    image, chinese: image.alt, english: image.dataset.altEn
  }));
  const pageLinks = [...document.links].filter(link =>
    /^(?:\.\/)?(?:index|archive)\.html(?:[?#]|$)/.test(link.getAttribute("href"))
  );

  function textBounds(element) {
    const language = document.documentElement.lang === "en" ? "en" : "zh";
    const copy = element.querySelector(`:scope > [data-copy="${language}"]`);
    // A grid heading can stretch to the height of an entire column.
    return (copy || element).getBoundingClientRect();
  }

  function readingPosition() {
    if (window.scrollY === 0) return null;
    const scroller = document.scrollingElement;
    const distanceToBottom = scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
    if (distanceToBottom <= 8) return { atBottom: true };

    const header = document.querySelector(".masthead");
    const headerBottom = Math.max(0, header?.getBoundingClientRect().bottom ?? 0);
    const readingLine = Math.max(headerBottom, window.innerHeight * 0.2);
    const anchors = document.querySelectorAll(
      "main :is(h1, h2, h3, h4, p, li, summary, figure, table, .archive-entry, .project-row, .chapter-record, [data-reading-anchor])"
    );
    let nearest = null;
    for (const element of anchors) {
      if (element.closest(".chapter-rail, .archive-nav, [data-copy], [hidden], details:not([open]) > :not(summary)")) continue;
      const rect = textBounds(element);
      if (!rect.height || rect.bottom <= headerBottom || rect.top >= window.innerHeight) continue;

      const viewportOffset = Math.min(rect.bottom, Math.max(readingLine, rect.top));
      const distance = Math.abs(viewportOffset - readingLine);
      if (!nearest || distance < nearest.distance ||
          (distance === nearest.distance && rect.height < nearest.height)) {
        const fraction = (viewportOffset - rect.top) / rect.height;
        nearest = { element, fraction, viewportOffset, distance, height: rect.height };
      }
    }
    return nearest;
  }

  // Native fragment links handle jumps, focus and browser history. The rail
  // follows the record that has reached the reading line below the masthead.
  const chapter = document.querySelector("#scut, #archive");
  const masthead = document.querySelector(".masthead");
  const entries = Array.from(chapter.querySelectorAll(":is(.chapter-nav, .archive-nav) a[href^='#']"), link => ({
    link,
    record: document.getElementById(link.hash.slice(1))
  }));
  let currentEntry;
  let framePending = false;

  function updateChapter() {
    framePending = false;
    const header = masthead.getBoundingClientRect();
    masthead.classList.toggle("is-pinned", header.top <= 0);
    const readingLine = header.bottom + Math.min(96, window.innerHeight * 0.12);
    const bounds = chapter.getBoundingClientRect();
    let nextEntry;
    if (bounds.top <= readingLine && bounds.bottom > readingLine) {
      for (const entry of entries) {
        if (entry.record.hidden) continue;
        nextEntry ??= entry;
        if (entry.record.getBoundingClientRect().top > readingLine) break;
        nextEntry = entry;
      }
    }
    if (nextEntry === currentEntry) return;
    currentEntry?.link.removeAttribute("aria-current");
    nextEntry?.link.setAttribute("aria-current", "location");
    currentEntry = nextEntry;
  }

  function scheduleChapterUpdate() {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(updateChapter);
  }

  window.addEventListener("scroll", scheduleChapterUpdate, { passive: true });
  window.addEventListener("resize", scheduleChapterUpdate);
  window.addEventListener("pageshow", scheduleChapterUpdate);
  if ("ResizeObserver" in window) {
    const chapterLayout = new ResizeObserver(scheduleChapterUpdate);
    chapterLayout.observe(document.body);
    for (const entry of entries) chapterLayout.observe(entry.record);
  }

  function setLanguage(language) {
    const english = language === "en";
    const lang = english ? "en" : "zh-CN";
    const position = document.documentElement.lang !== lang ? readingPosition() : null;

    document.documentElement.lang = lang;
    document.title = english ? englishTitle : chineseTitle;
    for (const item of translatedImages) item.image.alt = english ? item.english : item.chinese;
    if (description) description.content = english ? description.dataset.en : chineseDescription;
    for (const button of languageButtons) {
      button.setAttribute("aria-pressed", String(button.dataset.locale === language));
    }
    // Include the language in cross-page links so local files and visits
    // with storage disabled work the same way as the hosted site.
    for (const link of pageLinks) {
      const target = new URL(link.href);
      target.searchParams.set("lang", language);
      link.href = target.href;
    }

    if (position?.atBottom) {
      window.scrollTo({ top: document.scrollingElement.scrollHeight, behavior: "instant" });
    } else if (position) {
      const rect = textBounds(position.element);
      const delta = rect.top + rect.height * position.fraction - position.viewportOffset;
      if (Math.abs(delta) >= 1) window.scrollBy({ top: delta, behavior: "instant" });
    }
    scheduleChapterUpdate();
  }

  function savedLanguage() {
    try {
      const value = localStorage.getItem(preferenceKey);
      return value === "en" || value === "zh" ? value : null;
    } catch {
      return null;
    }
  }

  function updateLanguageURL(language) {
    const url = new URL(location.href);
    if (url.searchParams.get("lang") === language) return;
    url.searchParams.set("lang", language);
    try {
      history.replaceState(history.state, "", url.href);
    } catch {
      // Some local-file viewers restrict history updates. Links still carry the language.
    }
  }

  const stored = savedLanguage();
  const requested = new URL(location.href).searchParams.get("lang");
  const linkLanguage = ["en", "zh"].includes(requested) ? requested : null;
  const returning = performance.getEntriesByType("navigation")[0]?.type === "back_forward";
  const initialLanguage = returning && stored ? stored : (linkLanguage ?? stored ?? "zh");
  setLanguage(initialLanguage);
  if (returning && stored) updateLanguageURL(stored);

  for (const button of languageButtons) {
    button.addEventListener("click", () => {
      setLanguage(button.dataset.locale);
      try {
        localStorage.setItem(preferenceKey, button.dataset.locale);
      } catch {
        // The selected language still applies for this visit.
      }
      updateLanguageURL(button.dataset.locale);
    });
  }
  window.addEventListener("pageshow", event => {
    if (!event.persisted) return;
    const language = savedLanguage();
    if (language) {
      setLanguage(language);
      updateLanguageURL(language);
    }
  });
})();
