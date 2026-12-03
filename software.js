(() => {
  const tabList = document.querySelector(".software-tabs");
  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));

  function selectTab(index) {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
  }

  function selectFromFragment() {
    const target = document.getElementById(location.hash.slice(1));
    const index = tabs.findIndex((tab, i) => tab === target || panels[i] === target);
    if (index >= 0) selectTab(index);
    return index >= 0;
  }

  function activate(index, replace = false) {
    selectTab(index);
    const hash = "#" + panels[index].id;
    if (location.hash === hash) return;
    try {
      // Changing a tab leaves the tab bar in place while giving the panel a shareable URL.
      history[replace ? "replaceState" : "pushState"](history.state, "", hash);
    } catch {
      // Local file viewers can deny history updates. The tab still works.
    }
  }

  tabs.forEach((tab, i) => {
    panels[i].setAttribute("role", "tabpanel");
    panels[i].setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => activate(i));
    tab.addEventListener("keydown", event => {
      let next;
      switch (event.key) {
        case "ArrowLeft": next = (i + tabs.length - 1) % tabs.length; break;
        case "ArrowRight": next = (i + 1) % tabs.length; break;
        case "Home": next = 0; break;
        case "End": next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      activate(next, true);
      tabs[next].focus();
    });
  });

  if (!selectFromFragment()) selectTab(0);
  tabList.hidden = false;
  window.addEventListener("hashchange", () => {
    if (!selectFromFragment() && (location.hash === "#software" || !location.hash)) selectTab(0);
  });
})();
