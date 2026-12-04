import { combine } from "./anvil.js";

export function findOptimalPath(books) {
  const n = books.length;

  if (n === 0) return { path: [], totalCost: 0, finalItem: null };
  if (n === 1) return { path: [], totalCost: 0, finalItem: books[0] };

  // 1. If there are too many books (>15), Bitmask DP becomes too memory-heavy (3^15).
  // We fall back to a very fast "Greedy" algorithm for massive lists.
  if (n > 15) {
    return greedyPath(books);
  }

  // 2. Bitmask Dynamic Programming
  // dp[mask] will store the best result for the subset of books represented by 'mask'
  const dp = new Array(1 << n).fill(null);

  // Base cases: Single books
  for (let i = 0; i < n; i++) {
    dp[1 << i] = {
      minCost: 0,
      path: [],
      resultItem: books[i],
    };
  }

  // Iterate through all possible combinations of books
  for (let mask = 1; mask < 1 << n; mask++) {
    // Ignore power-of-2 masks (single books), we already handled them
    if ((mask & (mask - 1)) === 0) continue;

    let bestForMask = null;

    // Try every way to split the current 'mask' into two smaller groups (sub and other)
    for (let sub = (mask - 1) & mask; sub > 0; sub = (sub - 1) & mask) {
      const other = mask ^ sub;
      if (sub < other) continue; // Avoid checking the exact same pair twice (A+B vs B+A)

      const leftState = dp[sub];
      const rightState = dp[other];

      if (!leftState || !rightState) continue;

      // We must try both: (Left + Right) and (Right + Left)
      // because the anvil treats the left item differently than the right!
      const combos = [
        { l: leftState.resultItem, r: rightState.resultItem },
        { l: rightState.resultItem, r: leftState.resultItem },
      ];

      for (const combo of combos) {
        const res = combine(combo.l, combo.r);
        if (!res.success) continue; // Skip if Too Expensive or Incompatible

        const cost = leftState.minCost + rightState.minCost + res.cost;

        // If this is the cheapest way to build this mask, save it
        if (!bestForMask || cost < bestForMask.minCost) {
          bestForMask = {
            minCost: cost,
            path: [
              ...leftState.path,
              ...rightState.path,
              {
                left: combo.l,
                right: combo.r,
                cost: res.cost,
                result: res.result,
              },
            ],
            resultItem: res.result,
          };
        }
      }
    }
    dp[mask] = bestForMask;
  }

  // The final mask with all bits set (e.g., 1111 for 4 books)
  const finalState = dp[(1 << n) - 1];

  if (!finalState) {
    return { path: [], totalCost: Infinity, error: "Too Expensive" };
  }

  return {
    path: finalState.path,
    totalCost: finalState.minCost,
    finalItem: finalState.resultItem,
  };
}

/* ---------- Fallback for > 15 books ---------- */
// A greedy algorithm that constantly combines the two items that produce the lowest immediate cost.
function greedyPath(books) {
  let currentItems = [...books];
  let path = [];
  let totalCost = 0;

  while (currentItems.length > 1) {
    let bestPair = null;
    let minCost = Infinity;

    for (let i = 0; i < currentItems.length; i++) {
      for (let j = i + 1; j < currentItems.length; j++) {
        // Try L + R
        const resLR = combine(currentItems[i], currentItems[j]);
        if (resLR.success && resLR.cost < minCost) {
          minCost = resLR.cost;
          bestPair = { i, j, res: resLR };
        }
        // Try R + L
        const resRL = combine(currentItems[j], currentItems[i]);
        if (resRL.success && resRL.cost < minCost) {
          minCost = resRL.cost;
          bestPair = { i, j, res: resRL, swapped: true };
        }
      }
    }

    if (!bestPair) {
      return { path: [], totalCost: Infinity, error: "Too Expensive" };
    }

    const { i, j, res, swapped } = bestPair;
    const left = swapped ? currentItems[j] : currentItems[i];
    const right = swapped ? currentItems[i] : currentItems[j];

    path.push({ left, right, cost: res.cost, result: res.result });
    totalCost += res.cost;

    // Remove the combined items and add the result
    const nextItems = currentItems.filter((_, idx) => idx !== i && idx !== j);
    nextItems.push(res.result);
    currentItems = nextItems;
  }

  return { path, totalCost, finalItem: currentItems[0] };
}
