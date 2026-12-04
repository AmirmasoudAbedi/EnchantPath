import { data } from "./data.js";
import { createItemSelect } from "./ui/item-select.js";
import { createEnchantGrid } from "./ui/enchant-grid.js";
import { createItem } from "./core/anvil.js";
import { renderSolution } from "./ui/solution.js";

const THEME_KEY = "enchantpath-theme";

/* ---------- Theme ---------- */
function getInitialTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(THEME_KEY, theme);
}

function setupTheme() {
  applyTheme(getInitialTheme());
  const btn = document.getElementById("theme-toggle");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const current = document.documentElement.dataset.theme;
    applyTheme(current === "dark" ? "light" : "dark");
  });
}

/* ---------- Icons ---------- */
function setupIcons() {
  if (window.feather && typeof window.feather.replace === "function") {
    window.feather.replace();
  }
}

/* ---------- App Logic ---------- */
function setupApp() {
  const itemMount = document.getElementById("item-select-mount");
  const enchantsPanel = document.getElementById("enchants-section");
  const solutionPanel = document.getElementById("solution-section");
  const calcBtn = document.getElementById("calculate-btn");
  const filterIncompat = document.getElementById("filter-incompatible");
  const filterMany = document.getElementById("filter-many");

  if (!itemMount || !enchantsPanel || !calcBtn || !solutionPanel) return;

  const worker = new Worker("./js/worker/optimizer.worker.js", {
    type: "module",
  });

  const grid = createEnchantGrid(enchantsPanel, {
    onChange: (selection) => {
      calcBtn.disabled = selection.length === 0;
      solutionPanel.hidden = true;
    },
  });

  filterIncompat.addEventListener("change", () => grid.refreshFilters());
  filterMany.addEventListener("change", () => grid.refreshFilters());

  calcBtn.addEventListener("click", () => {
    const selection = grid.getSelection();
    if (selection.length === 0) return;

    const books = selection.map((sel) =>
      createItem({ [sel.namespace]: sel.level }, 0),
    );

    calcBtn.disabled = true;
    calcBtn.innerHTML =
      '<i data-feather="loader" class="spin"></i> Calculating...';
    if (window.feather) window.feather.replace();

    solutionPanel.hidden = true;
    worker.postMessage({ books });
  });

  worker.onmessage = function (event) {
    const { success, result, error } = event.data;

    calcBtn.disabled = false;
    calcBtn.innerHTML = '<i data-feather="zap"></i> Calculate Optimal Path';
    if (window.feather) window.feather.replace();

    if (!success) {
      // If the worker itself crashed
      alert(`Critical Error: ${error}`);
      return;
    }

    // result could be { error: "Too Expensive" } or { path: [...], totalCost: X }
    renderSolution(solutionPanel, result);

    // Scroll to solution/error
    solutionPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  createItemSelect(itemMount, {
    onChange: (namespace) => {
      grid.render(namespace);
      filterIncompat.checked = false;
      filterMany.checked = false;
      calcBtn.disabled = true;
      solutionPanel.hidden = true;
    },
  });
}

/* ---------- Boot ---------- */
setupTheme();
setupIcons();
setupApp();
