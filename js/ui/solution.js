import { data } from "../data.js";
import { titleCaseFromNamespace } from "../utils/format.js";
import { el, clear } from "../utils/dom.js";
import { createItemIcon } from "./item-select.js";

function formatEnchants(enchants) {
  return Object.entries(enchants)
    .map(([ns, lvl]) => {
      const name = titleCaseFromNamespace(ns);
      const max = parseInt(data.enchants[ns].levelMax, 10);
      return max > 1 ? `${name} ${lvl}` : name;
    })
    .join(", ");
}

function renderItem(itemObj, isBook) {
  const wrapper = el("div", { class: "step-item" });
  const nameRow = el("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      marginBottom: "4px",
    },
  });

  const iconNs = isBook ? "enchanted_book" : "book";
  nameRow.appendChild(createItemIcon(iconNs, 24));

  const title = el(
    "span",
    { class: "step-item-name" },
    isBook ? "Book" : "Item",
  );
  nameRow.appendChild(title);

  wrapper.appendChild(nameRow);
  wrapper.appendChild(
    el(
      "div",
      { class: "step-item-enchants" },
      formatEnchants(itemObj.enchants),
    ),
  );

  return wrapper;
}

export function renderSolution(container, result) {
  const section = container;
  const stepsList = section.querySelector("#solution-steps");
  const header = section.querySelector("#solution-header");
  const errorBox = section.querySelector("#solution-error");
  const errorMessage = section.querySelector("#error-message-text");

  clear(stepsList);

  // --- HANDLE ERROR STATE ---
  if (result.error) {
    section.hidden = false;
    header.hidden = true;
    stepsList.hidden = true;
    errorBox.hidden = false;

    errorMessage.textContent =
      "It is mathematically impossible to combine these enchantments within the 39-level anvil limit. Try using fewer books, lowering the levels, or combining them into two separate items.";

    if (window.feather) window.feather.replace();
    return;
  }

  // --- HANDLE SUCCESS STATE ---
  if (!result || !result.path || result.path.length === 0) {
    section.hidden = true;
    return;
  }

  section.hidden = false;
  header.hidden = false;
  errorBox.hidden = true;
  stepsList.hidden = false;

  section.querySelector("#total-cost-display").textContent =
    `${result.totalCost} Levels`;

  result.path.forEach((step) => {
    const li = el("li", { class: "step-card" });
    const leftItem = renderItem(step.left, true);
    const plus = el("div", { class: "step-operator" }, "+");
    const rightItem = renderItem(step.right, true);
    const resultItem = renderItem(step.result, true);
    resultItem.classList.add("step-result");

    const comboRow = el("div", { class: "step-combination" }, [
      leftItem,
      plus,
      rightItem,
      el("div", { class: "step-operator" }, "➜"),
      resultItem,
    ]);

    const costRow = el("div", { class: "step-cost" }, [
      "Cost: ",
      el("strong", {}, `${step.cost} levels`),
    ]);

    li.appendChild(comboRow);
    li.appendChild(costRow);
    stepsList.appendChild(li);
  });
}
