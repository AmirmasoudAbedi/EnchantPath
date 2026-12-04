import { data } from '../data.js';
import { titleCaseFromNamespace } from '../utils/format.js';
import { el, clear } from '../utils/dom.js';

const ENCHANTMENT_LIMIT = 10;

function getIncompatibleGroup(startNamespace) {
  const queue = [startNamespace];
  const grouped = [];
  while (queue.length) {
    const current = queue.shift();
    if (grouped.includes(current)) continue;
    grouped.push(current);
    const incompatibles = data.enchants[current]?.incompatible || [];
    for (const inc of incompatibles) {
      if (!grouped.includes(inc) && !queue.includes(inc)) queue.push(inc);
    }
  }
  return grouped.sort();
}

export function createEnchantGrid(container, { onChange } = {}) {
  const tableBody = container.querySelector('#enchants-table tbody');
  let selectedEnchants = []; 

  function getSelection() { return [...selectedEnchants]; }
  
  function notifyChange() {
    if (typeof onChange === 'function') onChange(getSelection());
  }

  function allowIncompatible() {
    return document.getElementById('filter-incompatible').checked;
  }

  function allowMany() {
    return document.getElementById('filter-many').checked;
  }

  function updateDisabledStates() {
    // 1. Clear existing disabled states
    tableBody.querySelectorAll('.level-btn').forEach(b => b.classList.remove('disabled'));

    // 2. If incompatible is allowed, we don't need to disable anything
    if (allowIncompatible()) return;

    // 3. Enforce compatibility: keep the first, remove subsequent conflicts
    const sanitizedSelection = [];
    for (const item of selectedEnchants) {
      let hasConflict = false;
      for (const kept of sanitizedSelection) {
        if (data.enchants[kept.namespace].incompatible.includes(item.namespace)) {
          hasConflict = true;
          break;
        }
      }
      if (!hasConflict) {
        sanitizedSelection.push(item);
      }
    }
    
    // If the sanitization removed some enchantments, update the UI
    if (sanitizedSelection.length !== selectedEnchants.length) {
      selectedEnchants = sanitizedSelection;
      
      // Turn off buttons that didn't make the cut
      tableBody.querySelectorAll('.level-btn').forEach(b => {
        const isSelected = selectedEnchants.some(e => e.namespace === b.dataset.ns && e.level == b.dataset.lvl);
        if (isSelected) {
          b.classList.add('on');
        } else {
          b.classList.remove('on');
        }
      });
      notifyChange(); // Update the Calculate button state
    }

    // 4. Now find and disable incompatibles based on the sanitized selection
    const activeNamespaces = selectedEnchants.map(item => item.namespace);
    const incompatibleNamespaces = new Set();

    activeNamespaces.forEach(activeNs => {
      const inc = data.enchants[activeNs].incompatible || [];
      inc.forEach(i => incompatibleNamespaces.add(i));
    });

    tableBody.querySelectorAll('.level-btn').forEach(b => {
      if (incompatibleNamespaces.has(b.dataset.ns)) {
        b.classList.remove('on'); 
        b.classList.add('disabled');
      }
    });
  }

  function render(itemNamespace) {
    clear(tableBody);
    selectedEnchants = [];
    notifyChange();

    if (!itemNamespace) {
      container.hidden = true;
      return;
    }
    container.hidden = false;

    const validNamespaces = [];
    let maxLevelOverall = 0;

    for (const [ns, meta] of Object.entries(data.enchants)) {
      if (itemNamespace === 'book' || meta.items.includes(itemNamespace)) {
        validNamespaces.push(ns);
        maxLevelOverall = Math.max(maxLevelOverall, parseInt(meta.levelMax, 10));
      }
    }

    const groups = [];
    const processed = new Set();

    validNamespaces.forEach(ns => {
      if (processed.has(ns)) return;
      let group = getIncompatibleGroup(ns);
      group = group.filter(g => validNamespaces.includes(g));
      group.forEach(g => processed.add(g));
      groups.push(group);
    });

    let toggleColor = true;
    groups.forEach(group => {
      group.forEach(ns => {
        const meta = data.enchants[ns];
        const maxLevel = parseInt(meta.levelMax, 10);
        const row = el('tr', { class: toggleColor ? 'group1' : 'group2' });
        
        row.appendChild(el('td', {}, titleCaseFromNamespace(ns)));

        for (let lvl = 1; lvl <= maxLevelOverall; lvl++) {
          const td = el('td');
          if (lvl <= maxLevel) {
            const btn = el('button', {
              class: 'level-btn',
              type: 'button',
              dataset: { ns, lvl: String(lvl) }
            }, String(lvl));
            td.appendChild(btn);
          }
          row.appendChild(td);
        }
        tableBody.appendChild(row);
      });
      toggleColor = !toggleColor;
    });
  }

  tableBody.addEventListener('click', (e) => {
    const btn = e.target.closest('.level-btn');
    if (!btn || btn.classList.contains('disabled')) return;

    const ns = btn.dataset.ns;
    const lvl = parseInt(btn.dataset.lvl, 10);
    
    const isCurrentlyOn = btn.classList.contains('on');
    if (!isCurrentlyOn && !allowMany() && selectedEnchants.length >= ENCHANTMENT_LIMIT) {
      alert(`You cannot select more than ${ENCHANTMENT_LIMIT} enchantments. Check "Allow > 10 enchantments" to override.`);
      return;
    }

    const isNowOn = btn.classList.toggle('on');

    selectedEnchants = selectedEnchants.filter(item => item.namespace !== ns);
    if (isNowOn) selectedEnchants.push({ namespace: ns, level: lvl });

    tableBody.querySelectorAll('.level-btn').forEach(b => {
      if (b.dataset.ns === ns && b !== btn) b.classList.remove('on');
    });

    updateDisabledStates();
    notifyChange();
  });

  function refreshFilters() {
    updateDisabledStates();
  }

  return {
    render,
    getSelection,
    refreshFilters
  };
}