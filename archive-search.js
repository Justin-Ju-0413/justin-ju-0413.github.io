(() => {
  const search = document.querySelector(".archive-search");
  const input = document.querySelector("#archive-query");
  const clear = document.querySelector("#clear-query");
  const navigation = document.querySelector(".archive-nav");
  const empty = document.querySelector(".archive-empty");
  const countZh = search.querySelector('[role="status"] [data-copy="zh"]');
  const countEn = search.querySelector('[role="status"] [data-copy="en"]');

  function normalize(text) {
    return text.normalize("NFKC").toLowerCase().replace(/[‐‑–—]/g, "-");
  }

  const groups = Array.from(document.querySelectorAll(".archive-section"), section => {
    const category = section.querySelector("h2").textContent;
    const records = Array.from(section.querySelectorAll("article"), article => {
      const overview = article.cloneNode(true);
      for (const detail of overview.querySelectorAll("details")) {
        detail.replaceWith(detail.querySelector("summary")?.textContent || "");
      }
      return {
        article,
        detail: article.querySelector("details"),
        fullText: normalize(category + " " + article.textContent),
        overview: normalize(category + " " + overview.textContent)
      };
    });
    return { section, link: document.querySelector(`.archive-nav [href="#${section.id}"]`), records };
  });
  const total = groups.reduce((sum, group) => sum + group.records.length, 0);
  const openedBySearch = new Set();

  function update() {
    const words = normalize(input.value).trim().split(/\s+/).filter(Boolean);
    let matches = 0;
    for (const { section, link, records } of groups) {
      let visible = 0;
      for (const { article, detail, fullText, overview } of records) {
        const found = words.every(word => fullText.includes(word));
        article.hidden = !found;
        if (found) visible++;
        if (!detail) continue;

        // Reveal the passage when only the folded material explains a result.
        const reveal = found && words.some(word => !overview.includes(word));
        if (reveal && !detail.open) {
          detail.open = true;
          openedBySearch.add(detail);
        } else if (!reveal && openedBySearch.delete(detail)) {
          detail.open = false;
        }
      }
      section.hidden = link.hidden = !visible;
      link.querySelector(".category-count").textContent = visible;
      matches += visible;
    }
    navigation.hidden = !matches;
    empty.hidden = Boolean(matches);
    clear.hidden = !input.value;
    if (!words.length) {
      countZh.textContent = `${total} 条记录`;
      countEn.textContent = `${total} entries`;
    } else {
      countZh.textContent = matches ? `找到 ${matches} 条记录` : "未找到匹配记录";
      countEn.textContent = matches ? `${matches} matching ${matches === 1 ? "entry" : "entries"}` : "No matching entries";
    }
  }

  input.addEventListener("input", update);
  clear.addEventListener("click", () => {
    input.value = "";
    update();
    input.focus();
  });
  window.addEventListener("hashchange", () => {
    const target = document.getElementById(location.hash.slice(1));
    if (!target?.closest("[hidden]")) return;
    input.value = "";
    update();
    target.scrollIntoView();
  });
  window.addEventListener("pageshow", update);
  update();
  search.hidden = false;
})();
