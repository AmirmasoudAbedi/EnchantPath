import { data } from '../data.js';

// Anvil operations fail if the cost is >= 40 levels (shows "Too Expensive!")
export const MAX_ANVIL_COST = 39;

// Calculate Prior Work Penalty based on work count (0, 1, 3, 7, 15, 31...)
export function getPwp(workLevel) {
  return Math.pow(2, workLevel) - 1;
}

// Create a fresh item (e.g., from a book or base item)
export function createItem(enchants = {}, work = 0) {
  return {
    enchants: { ...enchants }, // e.g., { sharpness: 5, mending: 1 }
    work,
    pwp: getPwp(work)
  };
}

// Combine two items on an anvil
export function combine(left, right) {
  const leftNs = Object.keys(left.enchants);
  const rightNs = Object.keys(right.enchants);

  // 1. Check for incompatibilities (e.g., Sharpness + Smite)
  for (const ns of rightNs) {
    if (left.enchants[ns]) continue; // Same enchant is fine (they merge)
    const meta = data.enchants[ns];
    if (meta.incompatible.some(inc => leftNs.includes(inc))) {
      return { success: false, reason: 'incompatible' };
    }
  }
  for (const ns of leftNs) {
    if (right.enchants[ns]) continue;
    const meta = data.enchants[ns];
    if (meta.incompatible.some(inc => rightNs.includes(inc))) {
      return { success: false, reason: 'incompatible' };
    }
  }

  // 2. Calculate new work level and PWP
  const newWork = Math.max(left.work, right.work) + 1;
  const newPwp = getPwp(newWork);

  // 3. Calculate enchantment costs
  let enchantCost = 0;
  const newEnchants = { ...left.enchants };

  for (const [ns, lvl] of Object.entries(right.enchants)) {
    const meta = data.enchants[ns];
    const weight = parseInt(meta.weight, 10);
    const maxLevel = parseInt(meta.levelMax, 10);

    if (newEnchants[ns]) {
      const oldLvl = newEnchants[ns];
      let newLvl = oldLvl;
      
      // If levels are equal and not maxed, upgrade by 1
      if (oldLvl === lvl && lvl < maxLevel) {
        newLvl = lvl + 1;
      } else {
        // Otherwise, keep the highest level
        newLvl = Math.max(oldLvl, lvl);
      }
      
      enchantCost += weight * newLvl;
      newEnchants[ns] = newLvl;
    } else {
      enchantCost += weight * lvl;
      newEnchants[ns] = lvl;
    }
  }

  // 4. Total Cost
  const totalCost = left.pwp + right.pwp + enchantCost;

  if (totalCost > MAX_ANVIL_COST) {
    return { success: false, reason: 'too_expensive', cost: totalCost };
  }

  return {
    success: true,
    cost: totalCost,
    result: createItem(newEnchants, newWork)
  };
}