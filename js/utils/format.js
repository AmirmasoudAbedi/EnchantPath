const SMALL_WORDS = new Set([
  'a', 'an', 'of', 'on', 'and', 'the', 'in', 'to', 'for', 'at', 'by',
]);

/**
 * "turtle_shell"          -> "Turtle Shell"
 * "carrot_on_a_stick"     -> "Carrot on a Stick"
 * "warped_fungus_on_a_stick" -> "Warped Fungus on a Stick"
 * "flint_and_steel"       -> "Flint and Steel"
 */
export function titleCaseFromNamespace(namespace) {
  return namespace
    .split('_')
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index > 0 && SMALL_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

export function commaify(n) {
  const str = String(n);
  let out = '';
  let i = str.length;
  while (i > 3) {
    out = ',' + str.slice(i - 3) + out;
    i -= 3;
  }
  return str.slice(0, i) + out;
}