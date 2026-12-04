import { data } from '../data.js';
import { titleCaseFromNamespace } from '../utils/format.js';
import { el, clear } from '../utils/dom.js';

/* ---------- Icon Map ---------- */
const ICON_MAP = {
  helmet: 'diamond_helmet',
  chestplate: 'diamond_chestplate',
  leggings: 'diamond_leggings',
  boots: 'diamond_boots',
  turtle_shell: 'turtle_helmet',
  sword: 'diamond_sword',
  axe: 'diamond_axe',
  pickaxe: 'diamond_pickaxe',
  shovel: 'diamond_shovel',
  hoe: 'diamond_hoe',
  spear: 'diamond_spear',
  crossbow: 'crossbow_standby',
  pumpkin: 'carved_pumpkin',
  book: 'book',
  enchanted_book: 'enchanted_book'
};

/* ---------- Icon Rendering ---------- */
const FALLBACK_COLORS = [
  '#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#6366f1',
];

function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = ((h << 5) - h + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function colorFor(namespace) {
  return FALLBACK_COLORS[hashString(namespace) % FALLBACK_COLORS.length];
}

function createFallback(namespace, size) {
  const span = el('span', { class: 'item-icon-fallback' });
  span.style.width = `${size}px`;
  span.style.height = `${size}px`;
  span.style.background = colorFor(namespace);
  span.style.fontSize = `${Math.round(size * 0.45)}px`;
  span.textContent = (namespace[0] || '?').toUpperCase();
  return span;
}

export function createItemIcon(namespace, size = 32) {
  const wrapper = el('span', { class: 'item-icon' });
  wrapper.style.width = `${size}px`;
  wrapper.style.height = `${size}px`;
  wrapper.appendChild(createFallback(namespace, size));

  const fileName = ICON_MAP[namespace] || namespace;

  const img = new Image(size, size);
  img.alt = '';
  img.decoding = 'async';
  img.onload = () => {
    clear(wrapper);
    wrapper.appendChild(img);
    wrapper.classList.add('has-image');
  };
  img.onerror = () => {
    wrapper.classList.add('no-image');
  };
  img.src = `assets/images/items/${fileName}.png`;

  return wrapper;
}

/* ---------- Custom Select Component ---------- */
export function createItemSelect(container, { onChange } = {}) {
  clear(container);

  let selectedValue = '';

  // 1. Build the UI structure
  const customSelect = el('div', { class: 'custom-select' });
  
  const trigger = el('div', { class: 'custom-select-trigger', tabindex: '0' });
  const triggerContent = el('div', { class: 'custom-select-trigger-content' });
  const triggerText = el('span', {}, 'Choose an item…');
  
  // SVG chevron for the trigger
  const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  chevron.setAttribute('class', 'custom-select-chevron');
  chevron.setAttribute('viewBox', '0 0 24 24');
  chevron.setAttribute('fill', 'none');
  chevron.setAttribute('stroke', 'currentColor');
  chevron.setAttribute('stroke-width', '2');
  chevron.setAttribute('stroke-linecap', 'round');
  chevron.setAttribute('stroke-linejoin', 'round');
  chevron.innerHTML = '<polyline points="6 9 12 15 18 9"></polyline>';

  triggerContent.appendChild(triggerText);
  trigger.appendChild(triggerContent);
  trigger.appendChild(chevron);

  const optionsContainer = el('div', { class: 'custom-select-options' });

  customSelect.appendChild(trigger);
  customSelect.appendChild(optionsContainer);

  const label = el('label', { class: 'field-label' }, 'Item');
  const field = el('div', { class: 'field' }, [label, customSelect]);
  const preview = el('div', { class: 'item-preview', hidden: true });

  container.appendChild(field);
  container.appendChild(preview);

  // 2. Populate options
  const allOptions = [{ value: '', label: 'Choose an item…' }];
  for (const ns of data.items) {
    allOptions.push({ value: ns, label: titleCaseFromNamespace(ns) });
  }

  allOptions.forEach(opt => {
    const optionEl = el('div', { class: 'custom-select-option', dataset: { value: opt.value } });
    
    // Add icon for items (but not for the "Choose..." placeholder)
    if (opt.value) {
      optionEl.appendChild(createItemIcon(opt.value, 24));
    }
    
    optionEl.appendChild(el('span', {}, opt.label));

    optionEl.addEventListener('click', (e) => {
      e.stopPropagation(); // Prevent closing immediately
      selectValue(opt.value);
      closeDropdown();
    });

    optionsContainer.appendChild(optionEl);
  });

  // 3. Logic
  function openDropdown() {
    customSelect.classList.add('open');
  }

  function closeDropdown() {
    customSelect.classList.remove('open');
  }

  function selectValue(value) {
    selectedValue = value;
    
    // Update trigger text
    const selectedLabel = allOptions.find(o => o.value === value)?.label || 'Choose an item…';
    triggerText.textContent = selectedLabel;

    // Update selected state in menu
    optionsContainer.querySelectorAll('.custom-select-option').forEach(el => {
      el.classList.toggle('selected', el.dataset.value === value);
    });

    // Update preview
    clear(preview);
    if (value) {
      preview.hidden = false;
      preview.appendChild(createItemIcon(value, 48));
      preview.appendChild(el('span', { class: 'item-preview-name' }, selectedLabel));
    } else {
      preview.hidden = true;
    }

    // Fire callback
    if (typeof onChange === 'function') onChange(value);
  }

  // 4. Event Listeners
  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    if (customSelect.classList.contains('open')) {
      closeDropdown();
    } else {
      openDropdown();
    }
  });

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    if (!customSelect.contains(e.target)) {
      closeDropdown();
    }
  });

  return {
    element: customSelect,
    getValue: () => selectedValue,
    setValue: (v) => selectValue(v),
  };
}