const filters = document.querySelector(".tool-filters");
const catalog = document.querySelector(".tool-groups");
const groups = Array.from(catalog.querySelectorAll("[data-category]"));
const buttons = Array.from(filters.querySelectorAll("[data-filter]"));
const results = document.getElementById("tool-results");

function selectCategory(category) {
  const showAll = category === "all";
  catalog.classList.toggle("is-filtered", !showAll);

  for (const group of groups) {
    group.hidden = !showAll && group.dataset.category !== category;
  }

  for (const button of buttons) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === category));
  }

  const heading = groups.find(group => group.dataset.category === category)?.querySelector("h3");
  results.textContent = heading ? `Showing ${heading.textContent.toLowerCase()} tools.` : "Showing all tool categories.";
}

for (const button of buttons) {
  button.addEventListener("click", () => selectCategory(button.dataset.filter));
}

window.addEventListener("hashchange", () => {
  const target = document.getElementById(location.hash.slice(1));
  const group = target?.closest("[data-category]");
  if (group?.hidden) {
    selectCategory(group.dataset.category);
    target.scrollIntoView();
  }
});

filters.hidden = false;
